---
{"title": "01. 基础概念与范式演进", "date": "2026-12-04", "category": "VLA", "path": "/2026/12/04/obs-Technotes-VLA_技术发展报告-01_基础概念与范式演进/"}
---

> 返回总览：[00_VLA_MOC_总览](/2026/12/04/obs-Technotes-VLA_技术发展报告-00_VLA_MOC_总览/) | 下一篇：[02_经典VLA模型深度解析](/2026/12/04/obs-Technotes-VLA_技术发展报告-02_经典VLA模型深度解析/)

对于熟悉 NLP、CV 或多模态大模型（VLM）的 AI 研究生而言，切入 VLA（Vision-Language-Action）最顺畅的方式是先理解**“机器人控制究竟难在哪里”**，以及为什么不能简单地给 VLM 接一个回归头就完事。

---

## 1. 为什么传统机器人控制需要 VLA？

在 VLA 出现之前，机器人操作（Robotic Manipulation）主要经历过两个时代：

1. **经典模块化流水线（Modular Pipeline）**：
   - 流程：`感知（目标检测/6D位姿估计）` $\to$ `任务规划（符号规划/LLM高层拆解）` $\to$ `运动规划（RRT/逆运动学 IK）` $\to$ `底层 PID 控制`。
   - **痛点**：误差逐级放大；对柔性物体（叠衣服、捏海绵）、接触密集型任务（插拔接口、切菜）几乎无法精确建模物理状态；每换一个新物体或场景都要重新写规则。
2. **专用端到端模仿学习（Task-Specific Imitation Learning）**：
   - 流程：人类通过遥操作（Teleoperation）采集几百条“视觉 $\to$ 动作”演示数据，用 ResNet + MLP 或小 Transformer 拟合策略 $\pi(a\_t \mid o\_t)$。
   - **痛点**：**严重过拟合、缺乏常识泛化**。模型只在训练过的桌面上认识训练过的红色杯子；换个背景灯光、换个杯子颜色，或者用户说一句“把桌上能解渴的东西拿起来”，小模型立刻失效。

**VLA 的核心直觉**：互联网规模预训练的 VLM 已经拥有了极其丰富的世界知识、视觉语义和指令跟随能力。如果我们把物理动作也纳入 VLM 的学习范式中，让机器人策略站在巨人的肩膀上，就能把**互联网级的语义泛化能力**迁移到**物理世界的操作控制**中。

---

## 2. 从 LLM $\to$ VLM $\to$ VLA：架构的直观过渡


```mermaid
flowchart LR
    subgraph LLM["LLM (大语言模型)"]
        T1["文本 Token"] --> LM1["Transformer"] --> T2["下一个文本 Token"]
    end
    subgraph VLM["VLM (视觉语言模型)"]
        I1["图像 Patch"] --> VE1["ViT 视觉编码器"] --> P1["MLP 投影"]
        T3["文本指令"] --> LM2["Transformer"]
        P1 --> LM2 --> T4["文本回答 Token"]
    end
    subgraph VLA["VLA (视觉-语言-动作模型)"]
        I2["多视角相机图像"] --> VE2["视觉编码器"] --> P2["投影层"]
        T5["语言指令"] --> LM3["VLM 主干"]
        S1["本体感知状态 s_t"] --> LM3
        P2 --> LM3
        LM3 --> H1["动作解码器 / Action Expert"] --> A1["未来动作块 a_{t:t+H}"]
    end
```



从形式上看，VLA 学习的依然是一个条件概率分布策略：

$$\pi\_\theta(a\_{t:t+H} \mid o\_{t-k:t}, \, l, \, s\_t)$$

其中：
- $o\_{t-k:t}$：当前帧（及可选的历史帧）的多视角 RGB 图像观测（常见组合为：**第三人称全局视角相机 + 腕部手眼相机 Wrist Camera**）。
- $l$：自然语言任务指令（如 `"Pick up the ripe banana and place it in the bowl"`）。
- $s\_t$：**本体感知状态（Proprioception）**，如机器人当前各关节角度、末端位姿、夹爪开合度。
- $a\_{t:t+H}$：输出动作（单步动作 $H=1$，或连续动作块 $H > 1$）。

---

## 3. 机器人动作空间（Action Space）详解

理解 VLA 论文时，第一件事就是看清它的输出向量 $a\_t$ 到底代表什么物理量。主流有两种表示：

1. **末端执行器空间（End-Effector Space, EEF）**：
   - 最常见于单臂操作任务（如 RT-1、RT-2、OpenVLA、Octo）。
   - 典型为 **7 自由度（7-DoF）增量动作**：
     $$a\_t = [\Delta x, \Delta y, \Delta z, \Delta \text{roll}, \Delta \text{pitch}, \Delta \text{yaw}, g]$$
     前 6 维表示下一帧末端夹爪相对于当前位置的平移和旋转变化量，第 7 维 $g \in \{0, 1\}$（或连续值）控制夹爪闭合/张开。
   - **优点**：语义与相机坐标系对齐良好，不同机械臂的 7-DoF EEF 动作可以直接统一，非常适合**跨本体预训练**。
   - **缺点**：底层仍需依赖逆运动学（IK）解算关节角，在奇异点或高自由度人形/灵巧手场景下受限。

2. **关节空间（Joint Space）**：
   - 常见于双臂灵巧操作（如 ALOHA 的 14-DoF：左臂 6 关节 + 夹爪，右臂 6 关节 + 夹爪）以及人形机器人（20–50+ DoF，含躯干、双臂与五指灵巧手）。
   - 直接输出目标关节角度 $q\_{t+1}$ 或关节角度增量 $\Delta q\_t$。
   - **优点**：无需 IK 求解，适合高频、高灵巧度控制（如 π0、Helix、GR00T N1）。
   - **缺点**：不同机器人的关节数量和物理长度完全不同，跨本体统一难度大（通常需要零填充对齐最大维度，或使用本体专属的 Action Head）。

---

## 4. VLA 诞生前的两大算法基石：ACT 与 Diffusion Policy

在直接进入 VLA 模型之前，必须理解两个困扰传统模仿学习多年的核心数学难题——现代 VLA 的架构设计（尤其是动作头设计）几乎全部围绕解决这两个难题展开。

### 4.1 难题一：复合误差（Compounding Error） $\to$ ACT 的动作分块

在监督模仿学习（Behavior Cloning）中，模型每步根据当前观测预测单步动作 $a\_t$。哪怕单步误差极小，执行几步后机器人就会稍微偏离训练数据的轨迹分布（Out-of-Distribution, OOD）；一旦偏离，模型没见过这种状态，误差就会雪球般越滚越大，最终撞翻物体或停滞不前。

**解法：Action Chunking（动作分块）**  
由 Tony Zhao 等人在 **ACT（Action Chunking with Transformers, 2023）**（[arXiv:2304.13705](https://www.researchgate.net/publication/370295831_Learning_Fine-Grained_Bimanual_Manipulation_with_Low-Cost_Hardware)）中发扬光大：
- 模型不再只预测 $a\_t$，而是一次性预测未来 $H$ 步的动作序列 $A\_t = (a\_t, a\_{t+1}, \dots, a\_{t+H-1})$。
- **为什么有效？**
  1. 将有效决策步长（Effective Horizon）缩短了 $H$ 倍，大幅抑制复合误差。
  2. 人类遥操作数据中常包含停顿（非马尔可夫性），预测一整段动作块能自然平滑掉停顿噪声。
  3. **时间集成（Temporal Ensembling）**：每步推理得到的新动作块与上一步剩余的动作块重叠，按指数加权平均融合，让机械臂运动极其丝滑。
  4. **对大模型的额外红利**：对于几十亿参数的 VLA，前向推理一次耗时可能高达 50–100ms；通过一次吐出 $H=50$ 步的动作块，就能在后台异步推理的同时，让底层电机保持 **50 Hz** 的高频平滑控制！

### 4.2 难题二：多模态动作分布（Multimodal Action Distribution） $\to$ Diffusion Policy


**为什么不能直接用 MSE 回归预测连续动作？**

想象桌面中间有一个障碍物，目标在障碍物后面。人类演示数据中，50% 的轨迹**从左边绕过**，50% 的轨迹**从右边绕过**。
如果你用普通的确定性网络 + MSE 损失训练，模型为了最小化均方误差，会输出左右两条轨迹的**数学平均值**——也就是**直直撞向障碍物正中间**！这就是著名的**模式平均（Mode Averaging）**问题。


**解法：条件生成建模（Diffusion Policy, 2023）**  
Chi 等人提出的 **Diffusion Policy** 将机器人策略重构为一个**条件去噪扩散过程**：
- 不再直接预测动作均值，而是从标准高斯噪声 $A\_t^K \sim \mathcal{N}(0, I)$ 出发，在视觉观测条件 $O\_t$ 的引导下，通过 $K$ 步迭代去噪，采样出一条完整的、符合真实人类演示分布的动作块 $A\_t^0$：

$$A\_t^{k-1} = \alpha \left( A\_t^k - \gamma \, \epsilon\_\theta(O\_t, A\_t^k, k) + \mathcal{N}(0, \sigma^2 I) \right)$$

其中 $\epsilon\_\theta$ 是噪声预测网络，训练目标为标准的均方噪声预测损失：

$$\mathcal{L}_{\text{diff}} = \mathbb{E}_{A_t^0, k, \epsilon} \left[ \| \epsilon - \epsilon_\theta(O_t, \sqrt{\bar{\alpha}_k} A_t^0 + \sqrt{1 - \bar{\alpha}_k} \epsilon, k) \|^2 \right]$$

- **核心优势**：生成式模型天然能够表达**任意复杂的多模态分布**（要么果断从左绕，要么果断从右绕，绝不取平均），且对高维连续动作空间（如双臂 14-DoF）表现极佳。后来 **π0** 和 **GR00T N1** 进一步将 Diffusion 升级为更快的 **Flow Matching（流匹配）**，详见 [03_前沿架构与最新突破_2025_2026](/2026/12/04/obs-Technotes-VLA_技术发展报告-03_前沿架构与最新突破_2025_2026/)。

---

## 5. VLA 的技术路线分化与合流

理解了上述背景后，你可以非常清晰地看懂 2023–2026 年整个 VLA 领域的核心架构之争：

| 维度 | 路线 A：离散自回归派 (Autoregressive) | 路线 B：连续生成派 (Diffusion / Flow Matching) | 2025–2026 合流趋势：双系统与混合表征 |
| :--- | :--- | :--- | :--- |
| **代表模型** | RT-2、OpenVLA、π0-FAST | Octo、π0、RDT-1B、SmolVLA | π0.5、Helix、GR00T N1、Gemini Robotics 1.5 |
| **核心哲学** | “动作即语言”：离散化为词表 Token，用 Cross-Entropy 预测 | “大脑理解、小脑生成”：VLM 输出语义条件，专家头连续去噪 | 结合两者之长：离散 Token/语言做高层表征与推理，连续流匹配做底层高频执行 |
| **多模态分布建模** | 通过 Softmax 分类分布天然支持 | 通过随机噪声采样天然支持，且无量化截断误差 | 高层语义推理多模态 + 底层运动轨迹平滑多模态 |
| **核心优势** | 架构极简，无缝复用 LLM 推理、CoT 与基础设施 | 连续控制精度极高、支持 50Hz+ 高频灵巧操作 | 兼顾开放世界语义泛化（System 2）与毫秒级灵巧控制（System 1） |
| **主要短板** | 离散化精度受限；逐 Token 串行解码延迟高（除非用 FAST/OFT 优化） | 连续回归梯度可能破坏预训练 VLM 的语义空间（π0.5 用 Stop-Gradient 解决） | 训练数据配比与双系统异步对齐工程复杂度较高 |

掌握了这些基础概念后，接下来我们进入 [02_经典VLA模型深度解析](/2026/12/04/obs-Technotes-VLA_技术发展报告-02_经典VLA模型深度解析/)，像拆解发动机一样看清每一个经典 VLA 模型的内部构造。
