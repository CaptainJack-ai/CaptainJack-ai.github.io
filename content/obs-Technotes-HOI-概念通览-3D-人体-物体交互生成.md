---
{"title": "HOI 概念通览：3D 人体-物体交互生成", "date": "2026-12-11", "category": "技术笔记", "path": "/2026/12/11/obs-Technotes-HOI-概念通览-3D-人体-物体交互生成/", "summary": "手要落在物体的什么位置？从接触关系入手理解三维人体与物体的联合运动。"}
---

> 这份文档是一个**入门地图**，用 InterAct（Xu 等, 2025）这篇论文作为主线，把 HOI 领域里"没写出来但必须懂"的东西补齐：术语、形式化、表示、任务谱系、方法流派、评测陷阱。
> 凡是"论文说的"和"我补充的领域常识"会尽量分开标注。

---

## 1. HOI 到底指什么

**HOI = Human-Object Interaction**，字面就是"人与物体的交互"。在 3D 视觉/图形学里，它通常指一段**时间序列**：

$$
\mathcal S = \{(H\_t, O\_t)\}\_{t=1}^{L}
$$

- $H\_t$：第 $t$ 帧的人体状态（网格 / 参数 / 关节 / marker）；
- $O\_t$：第 $t$ 帧的物体状态（6-DoF 位姿 + 形状）。

**它和相邻概念的区别**（这是最容易混淆的地方）：

| 概念 | 交互对象 | 典型数据 | 关键难点 |
| --- | --- | --- | --- |
| 人体运动生成（text-to-motion） | 无 / 只有地面 | HumanML3D、AMASS | 语言-运动对齐 |
| **手-物交互（HOI，狭义）** | 小物体、手部 | GRAB、DexYCB | 手指精细接触、抓握稳定性 |
| **全身-物交互（whole-body HOI）** | 可移动的中大型物体 | BEHAVE、OMOMO、InterAct | 全身多部位接触 + 物体动力学 |
| 人-场景交互（HSI） | 静态场景/家具 | PROX、Replica | 场景几何约束、导航 |
| 人-人交互（HHI） | 另一个虚拟人 | InterHuman、Inter-X | 双人耦合、避免互穿 |
| 物理角色控制（physics-based control） | 物体 + 仿真器 | 同上 + IsaacGym | 可执行性、sim-to-real |

> 论文的定位（原文）：聚焦**单人对单个动态物体的全身交互**，从"接近、操作"这类低动态，到"多身体部位参与"的高动态。

---

## 2. 为什么 HOI 比"生成一段走路"难得多

原文列了四个难点，我把它展开成"设计决策"：

1. **自由度**：人要控几十个关节，手再叠 15×2 个手指关节，物体还有 6-DoF + 形状。→ 输出空间巨大，必须先选一个**低维但不丢接触信息**的表示。
2. **几何多样性**：同一个"坐下"动作，凳子、沙发、箱子、瑜伽球的接触部位完全不同。→ 模型必须**以物体为条件**，而物体形状要编码成固定维度（BPS、点云、SDF、隐式场）。
3. **动态性**：接触是**随时间建立/保持/释放**的事件，不是静态姿态。→ 需要时序模型 + 接触状态序列。
4. **物理正确性**：贴住（contact）而不能穿进去（penetration），也不能悬空（floating）。→ 需要显式的接触/穿透损失，或者干脆放进物理仿真里。

**一句话总结**：运动生成的目标是"看起来对"，HOI 的目标是"看起来对 **且** 物理上成立"。

---

## 3. 形式化：几个必须会的量

### 3.1 接触（contact）
人体顶点集 $\{v\_h^j\}$ 与物体表面之间的最小距离：
$$
d = \min\_{j,k}\|v\_h^j - v\_o^k\|
$$
当 $d < \epsilon$（常用 0.02 m，来自 BEHAVE 约定）判定为接触。真实数据里接触是"标签/指示量"，生成时要预测它。

### 3.2 有符号距离（signed distance / SDF）
某点相对物体表面的距离，**内部为负**。于是：
- **穿透深度** = 所有人体顶点 SDF 的**负值最大值**；
- InterAct 的穿透损失就是 $E_{\mathrm{pene}} = -\sum_i\sum_k \min(\mathrm{sdf}_i(v_{o}[k]),0)$ —— 只罚"陷进去的那部分"。

> 门槛点：为什么用 SDF 而不是欧氏距离？因为欧氏距离无法区分"贴着"和"陷进去"，而 SDF 的符号天然编码了内外。所有"接触建模"的论文最终都要落到这个量上。

### 3.3 接触率（contact ratio）
人体顶点中距离小于阈值的比例，序列上平均。**它没有方向性**——不是越高越好，而是要匹配真值。这一点在 InterAct 的 Table 5 里就能看到：marker 表示的 contact ratio（0.028）低于 joint（0.032），但穿透更低、整体伪影更少。

### 3.4 接触不变性（contact / interaction invariance）
InterAct 提出的概念：**核心交互在运动细节扰动下应当保持不变**。抱箱子的步态变了，手-箱接触关系不该变。它被用作数据增强的理论依据，也用 $\mathbf D\_{jk}$ 距离矩阵的加权保真来实现（近距离顶点对权重 $\propto 1/(D+\epsilon)^2$）。

---

## 4. 表示层：HOI 论文的"坐标系统一"问题

这是读 HOI 论文时**最容易被跳过、但最影响复现**的一层。

### 4.1 人体表示

| 表示 | 是什么 | 优点 | 缺点 |
| --- | --- | --- | --- |
| SMPL 参数（$\beta,\theta$） | 形状 + 关节旋转 | 紧凑、可驱动 | 位置需 FK 计算；不直接给表面 |
| 关节位置/速度（joints） | 关键点轨迹 | 简单、通用（HumanML3D） | **关节在体表内，不参与接触** |
| 网格顶点 | 6890/10475 个点 | 最精确 | 维度高、冗余 |
| **Marker（本文选择）** | 一组选定的体表顶点 | 低维 + 在表面上 + 能直接算穿透/接触 | 与形状耦合，不能独立控体型 |

**SMPL 家族的区别**（必背）：
- **SMPL**：身体，无手部细节；
- **SMPL-H**：SMPL + MANO 手；
- **SMPL-X**：SMPL + 手 + 表情 + 更细关节。

七个源数据集里，有的用 SMPL-H、有的用 SMPL-X，**必须先把人体表示对齐**，否则不能混训。InterAct 的做法是：在 SMPL-H 上定义 marker，再用官方顶点映射取 SMPL-X 最近点，实测最大对应误差 < 1 cm；因为 marker 刚性附着、关闭软形变，同一刚性变换即可保持对应。

### 4.2 物体表示

| 表示 | 说明 | 用在哪 |
| --- | --- | --- |
| 6-DoF 位姿（R, t） | 物体的运动本身 | 所有任务的输出/输入 |
| 点云 / mesh | 原始几何 | 需要接触计算时 |
| **BPS**（Basis Point Set） | 到一组固定基点的距离向量 | InterAct 用它替代 PointNet++ |
| SDF / 隐式场 | 连续内外场 | 穿透损失、接触查询 |

> 门槛点：为什么 BPS 好用？它对点云重采样、密度变化鲁棒，维度固定，且**不需要预训练**——而 PointNet++ 如果在与交互无关的数据上预训练，编码出来的形状特征对"该抓哪里"没有帮助（论文正是这个理由换掉了它）。

### 4.3 交互表示：把"关系"显式化
InterAct 的关键招式：给每个人体 marker 到物体表面的**最近点向量** $\eta$，作为额外输入/输出。
- 它把"隐性学到的空间关系"变成**显式监督**；
- 于是五个运动学任务可以统一成 $\mathcal G(\cdot)\mapsto\langle h,o,\eta\rangle$；
- 实验里 $\eta$ 用**连续值**（距离+方向）优于**离散接触标签**（Table 6：MPMPE 35.69 vs 36.95）。

---

## 5. 任务谱系：HOI 能"生成"什么

InterAct 定义了 6 个任务，可以按"输入是什么"排成一条谱：


```mermaid
flowchart TD
    T[文本 t] --> T2I[Text-to-Interaction<br/>生成 人+物]
    A[动作标签 a] --> A2I[Action-to-Interaction<br/>生成 人+物]
    O[物体运动 o] --> O2H[Object-to-Human<br/>生成 人体]
    H[人体运动 h] --> H2O[Human-to-Object<br/>生成 物体]
    P[历史 h_p, o_p] --> P2F[Interaction Prediction<br/>预测未来]
    R[参考交互 h,o] --> I2F[Interaction Imitation<br/>物理仿真控制]
    T2I --> K[运动学 kinematic<br/>全都可以用扩散模型]
    A2I --> K
    O2H --> K
    H2O --> K
    P2F --> K
    I2F --> PH[物理 physics<br/>RL + 仿真器]
```



**任务的血缘**（按论文的引用说明）：
- Text-to-Interaction / Interaction Prediction → 由 InterDiff（Xu et al., 2023）开创，HOI-Diff（Peng et al., 2023）等推进；
- Object-to-Human → OMOMO（Li et al., 2023）提出；
- Interaction Imitation → PhysHOI（Wang et al., 2023）一系；
- CHOIS（Li et al., 2023）做"可控"HOI，但需要文本之外的条件，所以本文没拿它做基线。

> 注意：**任务 1 和任务 2 高度重叠**。action label 只有 15 类（Carry/Sit/Swing/.../Manipulate），本质是"粗粒度文本条件"。它的价值是提供一个可控接口，而不是新的科学问题。

---

## 6. 方法流派：两条路

### 6.1 运动学生成（kinematic, 扩散模型为主）
思路：直接在人体/物体参数空间上做条件扩散，条件可以是文本、物体、历史。
- 代表：InterDiff、HOI-Diff、CHOIS、OMOMO、InterDreamer；
- 优点：多样性好、可控、能生成"风格"；
- 缺点：**不保证物理可行**（会有滑步、穿透、漂浮），需要额外的接触损失/引导来补救。

**InterAct 的做法**（本文）：HOI-Diff 骨架（transformer 扩散）+ 四处改动
1. 换成对比学习预训练的 HOI-aware 文本编码器；
2. 用 BPS 编码物体形状；
3. 用多任务回归 $\eta$（而不是 affordance 引导）；
4. 在去噪**最后 30/1000 步**用"直接从人体推物体"的一致性损失做 classifier guidance。

### 6.2 物理控制（physics-based, RL 为主）
思路：在仿真器里学策略，奖励 = 跟踪参考动作 + 保持接触。
- 代表：PhysHOI、InterMimic（Xu et al., 2025）、各类技能学习工作；
- 优点：**物理必然成立**（穿模会被仿真器拒绝）；
- 缺点：多样性差、训练慢、依赖参考动作质量。

> 关键洞察（本文用它做卖点）：**物理方法对数据质量极其敏感**。修正后数据把模仿成功率从 84.4% 提到 90.7%——几毫米的穿透在运动学指标上微不足道，但对 RL 策略是致命的。

### 6.3 混合与"以数据为中心"的第三条路
InterAct 的路线不属于上面两条：它**不提出新的生成范式**，而是：
1. 先修数据（优化式纠错）；
2. 再扩数据（接触不变性合成）；
3. 最后用最简单的多任务统一建模证明"数据本身就能带来 SOTA"。

这在方法论文泛滥的领域里是一种"基础设施型"贡献——它的价值会随别人使用而增长。

---

## 7. 数据：HOI 领域的真正瓶颈

### 7.1 为什么数据比模型更卡
- 采集难：要同时捕捉**人体 + 物体**的 6-DoF，多视角 RGBD / Vicon / IMU 混合；
- 标注贵：要标"哪个部位碰哪里"，还要写自然语言描述；
- 伪影多：遮挡导致手部姿态错，物体跟踪漂移导致"漂浮"，重建误差导致"穿透"。

### 7.2 伪影的三种典型形态（论文的动机）
1. **穿透（penetration）**：人体陷进物体，或物体陷进人体；
2. **漂浮（floating）**：接触时手/身体悬在物体外 2–5 cm，运动学上"看起来在摸"，物理上没接触；
3. **手部错误**：手指姿态不自然，抓握不符合物体形状。

### 7.3 InterAct 的修法，抽象成通用配方
```text
contact 促进  +  penetration 惩罚  +  smoothness  +  physiological prior  +  reconstruction 锚定
```

这是"带物理约束的轨迹优化"：不做学习，直接在每条序列上做梯度下降。**任何 MoCap 后处理都能借用这个配方**——这是我认为本文最可迁移的部分。

---

## 8. 评测：HOI 指标里的陷阱

| 指标 | 衡量 | 陷阱 |
| --- | --- | --- |
| FID | 生成分布 vs 真值分布 | 依赖特征提取器；**换了提取器就不能跨论文比** |
| R-Precision | 文-动检索对齐 | 受 batch 大小影响（本文用 64） |
| MM Dist | 文本-运动语义距离 | 不同编码器不可比 |
| Multimodality / Diversity | 多样性 | 提高多样性可能牺牲真实度，两者要一起看 |
| MPMPE | 位置误差 | global 与 local 差别大，报告要说明 |
| Foot Sliding | 脚滑 | 只测脚，不测手-物滑移 |
| $C_{\mathrm{prec}}/C_{\mathrm{rec}}/F_1$ | 接触质量 | 阈值敏感（0.02 m） |
| Penetration / Contact Ratio | 数据质量 | **接触率没有方向性**，需与真值对照 |
| User Study | 主观质量 | 样本小，只能说明相对排序 |

**读表的三条纪律**：
1. 先看"真值行"：真值的 FID 恒为 0，所以 FID 只能看**相对差距**；
2. 看消融是否**同设定**：本文 Table 3 的逐行消融比跨论文对比可信得多；
3. 看"代价"：接触率升高时，穿透是否也升高？本文增强数据就出现了这个权衡（OMOMO 0.009 → 0.011）。

---

## 9. 术语速查表

| 术语 | 含义 |
| --- | --- |
| MoCap | 动作捕捉，HOI 数据的主要来源 |
| SMPL / -H / -X | 参数化人体模型（身体 / +手 / +手+表情） |
| marker | 选定的一组体表顶点，本文的统一人体表示 |
| BPS | Basis Point Set，点云到固定基点的距离编码 |
| SDF | 有符号距离场，内部为负 |
| contact ratio | 处于接触阈值内的人体顶点比例 |
| penetration | 最大负 SDF（穿透深度） |
| floating | 该接触却悬空 |
| contact invariance | 接触结构在运动扰动下保持不变 |
| classifier guidance | 用分类器/损失梯度在去噪中修正采样 |
| PD target | 物理仿真里的关节比例-微分控制目标 |
| p2f / i2f | past-to-future（预测）/ interaction-to-force（模仿） |

---

## 10. 建议的阅读路径

1. **先读数据**：InterAct 的 Sec. 3 + 补充材料 B（数据修正配方最完整）；
2. **再读任务定义**：Sec. 4，把 6 个任务的输入/输出抄成一张表（本文档第 5 节）；
3. **然后读基线**：OMOMO（物体条件）、HOI-Diff（文本条件）、InterDiff（预测）——这三篇把"运动学 HOI 生成"的框架讲清楚了；
4. **最后读物理路线**：PhysHOI、InterMimic，理解"为什么物理方法对数据质量这么敏感"；
5. **回到本文的 Table 5/6/7**，体会"表示选择 > 网络结构"这个在 HOI 领域反复出现的规律。

---

## 11. 与本文的关系（一页总结）

| 维度 | InterAct 的答案 |
| --- | --- |
| 数据从哪来 | 合并 7 个既有 MoCap 数据集，统一到 marker + 30fps + 全局坐标 |
| 数据质量怎么修 | 手部修正 → 全身修正（接触/穿透/平滑/重建） |
| 数据怎么扩 | 物体位移 + 距离矩阵保真的对齐优化 + 过滤（+≈9 小时） |
| 人体怎么表示 | 体表 marker（跨 SMPL-H/SMPL-X，误差 < 1 cm） |
| 物体怎么表示 | 位姿 + BPS 形状编码 |
| 任务怎么统一 | 显式接触特征 $\eta$ + 多任务回归，$\mathcal G(\cdot)\mapsto\langle h,o,\eta\rangle$ |
| 模型 | transformer 扩散（HOI-Diff 骨架）+ 四处改造 + 30 步引导 |
| 证据 | 6 任务 SOTA；预测任务上验证规模定律；物理模仿 90.7% vs 84.4% |
| 局限 | 217 物体仍有限；大幅漂浮无法修正；统一超参；marker 与体型耦合 |

---

## References

- Xu, S., Li, D., Zhang, Y., Xu, X., Long, Q., Wang, Z., Lu, Y., Dong, S., Jiang, H., Gupta, A., Wang, Y.-X., & Gui, L.-Y. (2025). *InterAct: Advancing Large-Scale Versatile 3D Human-Object Interaction Generation.* arXiv:2509.09555.
- 本文引用的相关数据集/方法（按论文参考文献）：GRAB（Taheri et al., ECCV 2020）、BEHAVE（Bhatnagar et al., CVPR 2022）、InterCap（Huang et al., GCPR 2022）、Chairs（Jiang et al., ICCV 2023）、HODome/NeuralDome（Zhang et al., CVPR 2023）、OMOMO（Li et al., TOG 2023）、IMHD（Zhao et al., CVPR 2024）、InterDiff（Xu et al., ICCV 2023）、InterDreamer（Xu et al., 2024）、InterMimic（Xu et al., CVPR 2025）、HOI-Diff（Peng et al., 2023）、CHOIS（Li et al., 2023）、PhysHOI（Wang et al., 2023）、BPS（Prokudin et al., ICCV 2019）、SAGA（Wu et al., ECCV 2022）。

---
*Written by LLM-for-Zotero.*
