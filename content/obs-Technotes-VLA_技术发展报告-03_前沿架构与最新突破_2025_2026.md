---
{"title": "03. 前沿架构与最新突破 (2024.10–2026)", "date": "2026-12-04", "category": "VLA", "path": "/2026/12/04/obs-Technotes-VLA_技术发展报告-03_前沿架构与最新突破_2025_2026/", "summary": "从 π₀ 到 π₀-FAST，连续动作生成和离散编码各自解决了什么问题？"}
---

> 上一篇：[02_经典VLA模型深度解析](/2026/12/04/obs-Technotes-VLA_技术发展报告-02_经典VLA模型深度解析/) | 返回总览：[00_VLA_MOC_总览](/2026/12/04/obs-Technotes-VLA_技术发展报告-00_VLA_MOC_总览/) | 下一篇：[04_数据_训练与评估体系](/2026/12/04/obs-Technotes-VLA_技术发展报告-04_数据_训练与评估体系/)

2024 年底至 2026 年，VLA 领域发生了决定性的范式跃迁：从单步低频抓取全面迈向 **50 Hz+ 高频灵巧控制、双系统（System 2 + System 1）协同、显式推理（Thinking VLA）、真机经验强化学习，以及世界模型与 VLA 的深度融合**。

---

## 1. $\pi\_0$（Physical Intelligence, 2024.10）：Flow Matching 与双专家混合注意力

- **论文**：*$\pi\_0$: A Vision-Language-Action Flow Model for General Robot Control*（[arXiv:2410.24164](https://arxiv.org/abs/2410.24164)）
- **历史定位**：将 **Conditional Flow Matching（条件流匹配）** 与 **VLM + Action Expert 混合架构** 引入 VLA 的里程碑之作，首次让通用基础模型在真机上流畅完成**叠衣服、收拾餐桌、组装纸盒**等高自由度、接触密集型灵巧任务。

### 1.1 内部架构：PaliGemma (3B) + Action Expert (300M) 的 MoE 共享注意力

$\pi\_0$ 没有把动作专家简单地挂在 VLM 最后一层后面，而是设计了一种优雅的 **Transfusion / Mixture-of-Experts 风格双路耦合 Transformer**：


```mermaid
flowchart TD
    subgraph VLM["VLM 主干权重 (PaliGemma 3B: SigLIP + Gemma 2.6B)"]
        V1["多视角图像 Token<br/>(全局相机 + 左右腕部相机)"]
        L1["自然语言指令 Token"]
    end
    subgraph EXP["Action Expert 权重 (Gemma 300M)"]
        S1["机器人本体感知状态 q_t"]
        N1["带噪声动作块 A_τ<br/>(H=50 步, 注入流时间步 τ)"]
    end
    V1 --> ATTN["共享自注意力层 (Shared Self-Attention)<br/>VLM与Expert拥有独立 QKV/FFN 权重，在注意力矩阵内交互"]
    L1 --> ATTN
    S1 --> ATTN
    N1 --> ATTN
    ATTN -->|"仅 Action Expert 路输出"| VEL["预测速度场 v_θ(A_τ, o_t)<br/>10步欧拉积分 → 50步连续动作块"]
```



- **注意力掩码设计（Block-wise Causal Mask）**：
  1. `[图像 + 语言]` 块内部做**双向注意力**，且**不能看到**后面的本体状态和带噪声动作块（这样在 10 步去噪循环中，VLM 前缀的 **KV Cache 只需计算 1 次**并全程复用，推理极大提速！）。
  2. `[本体状态 q_t]` 块可以看到前缀，不能看到动作块。
  3. `[带噪声动作块 A_τ]` 内部做**双向注意力**（因为要同时协调未来 50 步轨迹的连贯性），同时可以 Attend 到前面所有视觉、语言和本体状态 KV Cache。

### 1.2 核心数学细节：Conditional Flow Matching（条件流匹配）

为什么 $\pi\_0$ 选择 **Flow Matching** 而不是传统 DDPM Diffusion？
- 传统 Diffusion 沿弯曲的随机微分方程（SDE）去噪，通常需要 50–100 步；
- **Conditional Flow Matching** 在高斯噪声 $\epsilon \sim \mathcal{N}(0, I)$ 与真实未来动作块 $A\_t$ 之间构造**直线最优传输路径（Optimal Transport Path）**：

$$A\_t^\tau = \tau A\_t + (1 - \tau)\epsilon, \quad \tau \in [0, 1]$$

这条直线路径上的真实“速度矢量”非常简单，就是一个常数向量 $u(A\_t^\tau \mid A\_t) = A\_t - \epsilon$。因此，Action Expert 网络 $v\_\theta(A\_t^\tau, o\_t)$ 的训练目标就是直接回归这个速度场：

$$\mathcal{L}_{\text{FM}}(\theta) = \mathbb{E}_{p(A_t \mid o_t), \, q(\epsilon), \, \tau} \left[ \left\| v_\theta(A_t^\tau, o_t) - (A_t - \epsilon) \right\|^2 \right]$$


**推理只需 10 步欧拉积分**

推理时，从纯噪声 $A\_t^0 \sim \mathcal{N}(0, I)$ 出发，取步长 $\delta = 0.1$，仅需迭代 **10 步前向欧拉积分**：
$$A\_t^{\tau + \delta} = A\_t^\tau + \delta \, v\_\theta(A\_t^\tau, o\_t)$$
即可输出未来 $H = 50$ 步的高精度连续动作块，在真机上稳定实现 **50 Hz** 流畅控制！


---

## 2. $\pi\_0$-FAST（2025.01）：用信号处理给离散自回归正名

- **论文**：*FAST: Efficient Action Tokenization for Vision-Language-Action Models*（[arXiv:2501.09747](https://arxiv.org/abs/2501.09747)）
- **核心洞察**：为什么 RT-2 / OpenVLA 这类逐时间步分桶的自回归模型在 50 Hz 高频控制下会崩溃？
  - 在 50 Hz 下，相邻两帧的动作 $a\_t$ 和 $a\_{t+1}$ 高度相关（几乎相等）。如果直接逐帧自回归预测，模型只需无脑学会“复读上一帧动作”（$a\_{t+1} \approx a\_t$）就能让交叉熵损失降得很低，导致策略在真机上完全静止不动（**零边际信息量陷阱**）！
- **FAST（Frequency-space Action Sequence Tokenization）的巧妙解法**：
  1. **DCT 频域变换**：对整个动作块（例如 $H=50, D=14$）的每个维度沿时间轴做**离散余弦变换（Discrete Cosine Transform, DCT）**——就像 JPEG 压缩图像一样，把平滑的时间序列能量高度集中在少数低频系数上，高频系数几乎全为 0。
  2. **量化与展平**：对 DCT 系数进行缩放与取整量化，去掉冗余的零值。
  3. **BPE 压缩**：在量化后的系数序列上训练 **Byte-Pair Encoding（BPE）** 词表，将一整段 50 步、14 维的高频动作块压缩为仅仅 **~30–50 个高信息密度 Token**！
- **意义**：$\pi\_0$-FAST 证明了自回归范式并非天生低能——通过轨迹级频域压缩，自回归 VLA 的训练速度比 Flow Matching 快了数倍，同时在灵巧任务上达到了与 $\pi\_0$ 接近的性能。

---

## 3. $\pi\_{0.5}$（2025.04）与 $\pi\_{0.6}$ / RECAP（2025.11）：开放世界泛化与经验强化学习

### 3.1 $\pi\_{0.5}$：为什么它能打扫“从未见过的真实家庭”？

很多读者以为 $\pi\_{0.5}$ 只是 $\pi\_0$ 换了更多数据，实际上它在架构和训练范式上有两项极其关键的底层突破（[Pi0 vs Pi0.5 技术对比解析](https://www.ay-robots.com/blog/en/pi0-vs-pi0-5-what-actually-changed)）：

1. **知识隔离（Knowledge Insulation）与 Stop-Gradient**：
   - 在 $\pi\_0$ 中，Action Expert 的 Flow Matching 连续回归梯度会直接反向传播进 3B 的 VLM 主干。研究发现，这种随机噪声回归梯度非常“脏”，会严重破坏 VLM 原本的语言理解能力，且收敛很慢。
   - **$\pi\_{0.5}$ 的革新**：在 Action Expert 与 VLM 主干之间插入 **Stop-Gradient（梯度截断）**！
     - **VLM 主干**：仅通过 **FAST 离散动作 Token**（交叉熵损失）+ 语言子任务预测 + 图文多模态数据进行表示学习（28 万步预训练），既学会了运动表征，又完美保护了预训练语义知识（收敛速度提升约 7.5 倍！）。
     - **Action Expert**：在后训练阶段（8 万步）联合训练，只用 Flow Matching 损失更新自身 300M 权重（内部时间步注入升级为 Adaptive RMSNorm），同时将机器人本体状态离散化为 256-bin 写入语言 Prompt。
2. **分层推理（Hierarchical Inference）**：
   - 面对长程复杂指令（如“把这间陌生的厨房收拾干净”），$\pi\_{0.5}$ 同一套权重分两步走：**先自回归生成高层语言子任务**（如 `"pick up the dirty dish and put it in the sink"`），再以该子任务为条件，通过 Flow Matching Expert 生成 50Hz 底层动作。

### 3.2 $\pi\_{0.6}$ 与 RECAP（2025.11）：超越纯模仿学习的 RL 后训练

纯模仿学习（Behavior Cloning）永远受限于人类遥操作数据的天花板。2025 年底 Physical Intelligence 推出 $\pi\_{0.6}$ 与 **RECAP** 方法，探索让 VLA 从机器人自身的试错经验中通过强化学习（RL）自我进化：
- **核心难题**：Flow Matching 模型没有显式的解析动作对数概率 $\log \pi\_\theta(a \mid s)$，难以直接套用标准 PPO 策略梯度。
- **解法直觉**：RECAP 训练价值函数评估动作的优劣（区分“好动作”与“坏动作”），将其转化为条件标签注入 Flow Matching 训练中；部署时直接**以“高优势 / 好动作”为条件进行采样**，在叠衣服、制作浓缩咖啡等困难长程任务上显著提升了成功率与吞吐量。

---

## 4. 双系统（System 2 + System 1）与思考型 VLA 浪潮（2025）

2025 年被称为“机器人基础模型元年”，工业界与学术界在**慢思考（大脑 VLM）+ 快执行（小脑策略）**的双系统范式上殊途同归：

### 4.1 Figure AI — Helix（2025.02）
- 首个能够高频连续控制人形机器人**整个上半身（双臂、躯干、头部及多指灵巧手）**的通用 VLA（[Wikipedia: Vision-language-action model](https://en.wikipedia.org/wiki/Vision%E2%80%93language%E2%80%93action_model)）。
- **System 2（S2）**：约 7B 互联网规模预训练 VLM，运行在较低频率（~7–9 Hz），负责理解开放词汇语言指令与场景语义，输出连续的潜空间向量（Latent Vector）。
- **System 1（S1）**：轻量级高速视觉运动策略（约 80M 参数），运行在 **200 Hz** 高频控制闭环中，实时融合 S2 传来的最新潜向量与实时视觉/本体反馈，输出全身关节控制指令。两个系统端到端联合训练，仅用约 500 小时遥操作数据即实现了双机器人协作整理杂货等复杂任务。

### 4.2 NVIDIA — GR00T N1 & N1.5（2025.03 / 2025.06）
- **论文**：*GR00T N1: An Open Foundation Model for Generalist Humanoid Robots*（[arXiv:2503.14734](https://arxiv.org/abs/2503.14734)）
- **架构拆解**：
  - **System 2**：NVIDIA 自研开源 VLM（N1 采用 Eagle-2，N1.5 升级为 Eagle 2.5），编码视觉与自然语言指令。
  - **System 1**：基于 **DiT（Diffusion Transformer）的 Flow Matching 动作头**，通过跨注意力（Cross-Attention）读取 S2 的隐藏特征，生成高频连续动作块；并通过**本体专属（Embodiment-specific）的编码/解码投影层**兼容单臂夹爪、双臂乃至 Fourier GR-1 等不同自由度的人形机器人。
- **核心亮点——三路异构数据金字塔**：除了真机遥操作数据外，重点整合了 **DreamGen 神经轨迹合成数据** 与 **海量无动作标签的互联网人类第一视角视频**（通过 Latent Action 潜在动作预训练提取运动先验）。

### 4.3 Google DeepMind — Gemini Robotics & 1.5（2025.03–10）
- **论文与发布**：*Gemini Robotics 1.5: Pushing the Frontier of Generalist Robots with Advanced Embodied Reasoning, Thinking, and Motion Transfer*（[DeepMind Blog](https://deepmind.google/blog/gemini-robotics-15-brings-ai-agents-into-the-physical-world/) | [ResearchGate / arXiv:2510.03342](https://www.researchgate.net/publication/396250245_Gemini_Robotics_15_Pushing_the_Frontier_of_Generalist_Robots_with_Advanced_Embodied_Reasoning_Thinking_and_Motion_Transfer)）
- **两大核心突破**：
  1. **Thinking VLA（思考型 VLA）**：类似 LLM 的深度思考（Chain-of-Thought），Gemini Robotics 1.5 在执行物理动作之前会**先显式生成内部思考过程**，评估环境约束、拆解长程步骤并自我纠错；配合 **Gemini Robotics-ER 1.5**（具备强空间推理与数字工具调用能力的具身 VLM，例如上网查当地垃圾分类规则再指挥机器人分类投放），真正迈向物理世界 Agent。
  2. **Motion Transfer（跨本体运动迁移）**：学习跨本体的统一物理运动表征，无需针对特定机器人做额外后训练，即可同时控制 **ALOHA、双臂 Franka 以及 Apollo 人形机器人**，甚至实现在一个机器人上学到的技能**零样本迁移**到另一个形态完全不同的机器人上。
  3. 同时推出 **Gemini Robotics On-Device**，将高灵巧度（折纸、玩扑克牌）压缩至端侧本地低延迟运行。

---

## 5. 轻量化与 2026 年最新演进趋势

进入 2025 下半年至 2026 年，VLA 的研究焦点正沿着四条主线快速推进：

1. **轻量化与开源民主化（SmolVLA 等）**：
   - Hugging Face 推出的 **SmolVLA（450M 参数）**完全基于社区开源的 LeRobot 数据集训练，采用 Flow Matching + **异步推理（Asynchronous Inference，将 VLM 视觉感知与动作执行解耦）**，让实验室单张消费级显卡也能跑出媲美大模型的灵巧操作性能；同时 2026 年初中国开源社区（如智元 GO-1/AgiBot World、RDT-1B、小米/宇树等开源 VLA）也迎来密集爆发。
2. **世界模型 $\times$ VLA 融合（World-Action Models）**：
   - 单纯的“视觉 $\to$ 动作”映射缺乏对物理因果规律的显式预测。2026 年的重要范式是将**视频生成世界模型（World Model）**与 VLA 结合：在输出动作前（或联合训练时），同步预测“执行这个动作后未来几帧的视觉世界会变成什么样”，从而大幅提升物理常识理解与长程规划鲁棒性。
3. **单步/极少步流匹配蒸馏（One-Step Flow Matching）**：
   - 现有 Flow Matching VLA（如 $\pi\_0$、$\pi\_{0.5}$、SmolVLA）虽然只需 10 步 ODE 去噪，但这 10 步仍占了现代 GPU 端到端推理耗时的 **80%**（[alphaXiv:2604.05656](https://www.alphaxiv.org/zh/abs/2604.05656v1)）。2026 年大量研究正通过**渐进式自蒸馏 / 一致性流匹配**将其压缩至 **1 步生成**，进一步释放控制频率。
4. **高效视觉 Token 压缩（Object-Agent-Centric Tokenization）**：
   - 传统 VLA 把整张图几百个 Patch 全喂给 LLM，计算冗余极大。以 **Oat-VLA**（[arXiv:2509.23655](https://arxiv.org/html/2509.23655v1)）为代表的前沿工作，仅保留**物体中心（Object-centric）掩码池化 Token** 与 **夹爪周围精细区域（Agent-centric）Token**，**削减了 93.75% 的视觉 Token**，不仅推理和训练速度翻倍，准确率还略有提升。
