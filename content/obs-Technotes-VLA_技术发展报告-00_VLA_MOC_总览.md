---
{"title": "VLA 技术发展报告总览 (MOC)", "date": "2026-12-04", "category": "VLA", "path": "/2026/12/04/obs-Technotes-VLA_技术发展报告-00_VLA_MOC_总览/", "summary": "从看懂图像和语言，到让机械臂动起来，五篇笔记串起 VLA 的学习路线。"}
---


**一句话理解 VLA**

**VLA（视觉-语言-动作模型）**是将预训练的多模态大模型（VLM）从“看图说话的旁观者”升级为“能在物理世界中执行操作的具身智能体”的核心范式：它以**相机视觉观测 + 自然语言指令（+ 机器人自身状态）**为输入，直接输出**底层的机器人控制动作**，实现感知、语义推理与运动控制的端到端（或紧耦合）统一。


本知识库面向具备深度学习、Transformer、LLM/VLM 基础但刚接触具身智能（Embodied AI）的 **AI 领域研究生**，采用由浅入深、拆解经典模型内部细节的方式，系统梳理 2022 年末至 2026 年 VLA 技术的发展脉络。

---

## 1. 知识库导航与推荐阅读路径

建议按以下顺序逐步深入，各篇文档均已通过 Obsidian 双链互联：

1. **[01_基础概念与范式演进](/2026/12/04/obs-Technotes-VLA_技术发展报告-01_基础概念与范式演进/)** — *零基础入门必读*
   - 从你熟悉的 LLM/VLM 过渡到机器人控制，讲透**动作空间、本体感知、多模态动作分布、复合误差**等核心概念，以及 **ACT** 和 **Diffusion Policy** 如何为现代 VLA 铺路。
2. **[02_经典VLA模型深度解析](/2026/12/04/obs-Technotes-VLA_技术发展报告-02_经典VLA模型深度解析/)** — *吃透奠基之作（2022–2024）*
   - 逐层拆解 **RT-1、RT-2、Octo、OpenVLA、OpenVLA-OFT** 的内部架构、张量流向、动作 Token 化数学细节与微调配方。
3. **[03_前沿架构与最新突破_2025_2026](/2026/12/04/obs-Technotes-VLA_技术发展报告-03_前沿架构与最新突破_2025_2026/)** — *直击当前最前沿（2024.10–2026）*
   - 深入剖析 **π0（Flow Matching）、π0-FAST（DCT+BPE）、π0.5（知识隔离与开放世界泛化）、π0.6/RECAP（经验强化学习）**，以及 **Helix、GR00T N1/N1.5、Gemini Robotics 1.5、SmolVLA** 所代表的双系统架构、思考型 VLA 与世界模型融合趋势。
4. **[04_数据_训练与评估体系](/2026/12/04/obs-Technotes-VLA_技术发展报告-04_数据_训练与评估体系/)** — *科研实验与工程落地指南*
   - 梳理 **Open X-Embodiment、BridgeData V2、AgiBot World** 等核心数据集、跨本体数据对齐技巧、Co-training/RL 后训练范式，以及 **LIBERO、SIMPLER、Real-to-Sim** 评测体系。
5. **[05_核心挑战与研究生入门指南](/2026/12/04/obs-Technotes-VLA_技术发展报告-05_核心挑战与研究生入门指南/)** — *选题灵感与动手路线*
   - 总结 VLA 的六大核心瓶颈、按研究生背景划分的 2026–2027 潜在科研切入点、单卡消费级 GPU 复现路线与必读论文清单。

---

## 2. VLA 技术演进全景（2022–2026）


```mermaid
flowchart TD
    A["2022.12 RT-1<br/>大规模真机数据 + 动作离散化<br/>(VLA 前夜)"] --> B["2023.07 RT-2<br/>动作即语言 Token + Web-Robot 联合训练<br/>(VLA 范式确立)"]
    B --> C["2023.10 Open X-Embodiment<br/>跨 22 种本体 100 万+ 轨迹<br/>(确立跨本体缩放议程)"]
    C --> D1["2024.05 Octo<br/>模块化 Transformer + Diffusion Head<br/>(开源连续生成探索)"]
    C --> D2["2024.06 OpenVLA<br/>SigLIP+DINOv2 + Llama2-7B + LoRA<br/>(开源离散自回归基线)"]
    D1 --> E1["2024.10 π0<br/>PaliGemma + Flow Matching Expert<br/>(50Hz 高频灵巧控制突破)"]
    D2 --> E2["2025.01–02 π0-FAST & OpenVLA-OFT<br/>DCT+BPE 轨迹压缩 / 并行解码提速 26x"]
    E1 --> F1["2025.02–03 双系统浪潮<br/>Figure Helix / NVIDIA GR00T N1<br/>(System 2 慢思考 + System 1 快执行)"]
    E1 --> F2["2025.04–10 推理与开放世界<br/>π0.5 知识隔离 / Gemini Robotics 1.5 Thinking VLA"]
    F1 --> G["2025.11–2026 融合与进化<br/>π0.6 RL 经验学习 / SmolVLA 轻量化<br/>世界模型×VLA / 单步流匹配蒸馏"]
    F2 --> G
```



---

## 3. 主流代表性 VLA 模型核心规格对比

| 模型名称 | 发布时间 | 机构 | 主干网络 (Backbone) | 动作生成机制 | 控制频率 / Chunk | 核心创新亮点 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RT-1** | 2022.12 | Google | EfficientNet + Transformer (35M) | 离散 256-bin 自回归 | 3 Hz / 单步 | 首个大规模真机 Transformer 策略，引入 TokenLearner |
| **RT-2** | 2023.07 | Google DeepMind | PaLI-X (55B) / PaLM-E (12B) | 动作伪装为文本 Token | 1–5 Hz / 单步 | 首次提出 VLA 概念，验证 Web 语义向物理控制的涌现迁移 |
| **Octo** | 2024.05 | UC Berkeley 等 | 模块化 Transformer (93M) | Diffusion Policy Head | ~10–15 Hz / Chunk=4 | Block-wise 注意力支持灵活增减相机与更换动作空间 |
| **OpenVLA** | 2024.06 | Stanford 等 | SigLIP + DINOv2 + Llama 2 (7B) | 分位数 256-bin 自回归 | ~5 Hz / 单步 | 开源 7B 事实基线，双视觉编码器融合 + 消费级 GPU LoRA 微调 |
| **π0** | 2024.10 | Physical Intelligence | PaliGemma (3B) + Expert (300M) | Conditional Flow Matching | 50 Hz / Chunk=50 | VLM 与 Action Expert 共享注意力，10 步流匹配实现灵巧叠衣 |
| **π0-FAST** | 2025.01 | Physical Intelligence | PaliGemma (3B) | DCT + 量化 + BPE 自回归 | 高频轨迹压缩 | 证明轨迹级 Token 化可消除自回归在高频任务上的退化 |
| **OpenVLA-OFT** | 2025.02 | Stanford 等 | OpenVLA (7B) | 并行解码 + L1 连续回归 | 吞吐提升 26× / Chunk | LIBERO 平均成功率从 76.5% 跃升至 97.1% |
| **Helix** | 2025.02 | Figure AI | 双系统 (7B VLM + 高速策略) | S2 潜变量引导 S1 连续控制 | S2 低频 / S1 高频 | 首个高频控制人形机器人整个上半身（含灵巧手指）的双系统 VLA |
| **GR00T N1 / N1.5** | 2025.03 / 06 | NVIDIA | Eagle VLM (S2) + DiT (S1) | Flow Matching (DiT) | 高频 Chunk | 开源人形基础模型，融合真机 + DreamGen 合成 + 人类视频 |
| **π0.5** | 2025.04 | Physical Intelligence | PaliGemma (3B) + Expert (300M) | 分层语言规划 + Flow Matching | 50 Hz / Chunk=50 | 知识隔离（Stop-Gradient + FAST 预训练），泛化至未见真实家庭 |
| **SmolVLA** | 2025 | Hugging Face | 紧凑 VLM (450M) | Flow Matching + 异步推理 | 轻量高速 | 基于社区 LeRobot 数据训练，单卡消费级 GPU 民主化 VLA |
| **Gemini Robotics 1.5** | 2025.09 | Google DeepMind | Gemini 多模态大模型 | Thinking VLA + Motion Transfer | 跨本体端到端 | 行动前显式思考，支持跨 ALOHA/Franka/Apollo 零样本技能迁移 |

---

## 4. 核心术语速查表（面向 AI 研究生）


**快速建立直觉**

如果你熟悉 LLM/CV，可以把下面这些具身智能高频术语直接映射到你已知的机制中：


- **Embodiment（本体 / 具身形态）**：机器人的物理硬件形态（如单臂夹爪、双臂 ALOHA、带灵巧手的人形机器人）。**Cross-Embodiment（跨本体）**指用一个模型权重同时控制多种不同形态的机器人。
- **Proprioception（本体感知）**：机器人通过内部编码器读到的“自己身体在哪”的状态向量（如各关节当前角度、末端位置、夹爪开合度），类似人类闭眼也能感知手臂位置。
- **End-Effector / EEF（末端执行器）**：机械臂最末端的“手”（通常是二指平行夹爪或五指灵巧手）。常见动作空间 **Delta EEF (7-DoF)** 指末端执行器在三维空间中的位置增量 $(\Delta x, \Delta y, \Delta z)$、姿态欧拉角增量 $(\Delta r, \Delta p, \Delta y)$ 以及夹爪开合状态 $g$。
- **Action Chunking（动作分块）**：模型不是每次只预测下一帧的 1 个动作，而是一次性预测未来 $H$ 步的动作序列（如 $H=50$ 步，在 50Hz 下代表未来 1 秒的轨迹）。既能大幅缓解**复合误差**，又能摊薄大模型的推理延迟。
- **Flow Matching（流匹配）**：一种连续生成建模方法，可看作 Diffusion 模型的“直线加速版”。通过学习从高斯噪声到真实动作分布的最优传输速度场，仅需约 10 步 ODE 积分即可生成丝滑的高维连续动作块。
- **Dual-System（双系统架构 / System 2 + System 1）**：借鉴认知心理学“快思考与慢思考”的架构设计——**System 2（大脑）**是参数量大的 VLM，以较低频率理解场景与指令并输出高层潜变量或子任务；**System 1（小脑）**是轻量级动作专家，以 20–200 Hz 的高频率将潜变量转化为流畅的底层电机指令。
