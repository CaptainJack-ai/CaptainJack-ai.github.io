---
{"title": "02. 经典 VLA 模型深度解析 (2022–2024)", "date": "2026-12-04", "category": "VLA", "path": "/2026/12/04/obs-Technotes-VLA_技术发展报告-02_经典VLA模型深度解析/", "summary": "对照 RT-1 和 RT-2 的内部结构，看看机器人动作如何被编码成语言模型能读的符号。"}
---

> 上一篇：[01_基础概念与范式演进](/2026/12/04/obs-Technotes-VLA_技术发展报告-01_基础概念与范式演进/) | 返回总览：[00_VLA_MOC_总览](/2026/12/04/obs-Technotes-VLA_技术发展报告-00_VLA_MOC_总览/) | 下一篇：[03_前沿架构与最新突破_2025_2026](/2026/12/04/obs-Technotes-VLA_技术发展报告-03_前沿架构与最新突破_2025_2026/)

本篇深度拆解奠定 VLA 范式的五个里程碑模型：**RT-1、RT-2、Octo、OpenVLA** 及其高效进化版 **OpenVLA-OFT**。我们将重点剖析它们内部的**张量流向、关键模块设计直觉、数学细节与工程痛点**。

---

## 1. RT-1（Robotics Transformer 1, Google, 2022.12）

- **论文**：*RT-1: Robotics Transformer for Real-World Control at Scale*（[arXiv:2212.06817](https://arxiv.org/abs/2212.06817)）
- **历史定位**：严格来说 RT-1 还不是基于大 VLM 的 VLA，但它是**首个验证“大规模真机数据 + Transformer 架构 + 动作离散化”可以扩展（Scale）的奠基之作**，直接催生了 RT-2。

### 1.1 内部架构拆解

RT-1 只有 **35M 参数**，在 13 台移动操作机器人上历时 17 个月采集了 **13 万条真机演示轨迹**（覆盖 700+ 任务）。其内部数据流设计得非常紧凑高效：


```mermaid
flowchart LR
    L["语言指令"] --> USE["Universal Sentence Encoder<br/>(512维句向量)"]
    I["6帧历史 RGB 图像<br/>(300×300)"] --> EFF["FiLM-Conditioned<br/>EfficientNet-B3"]
    USE -->|"逐层调制 γ, β"| EFF
    EFF -->|"每帧 9×9=81 个特征"| TL["TokenLearner<br/>(空间注意力压缩 81 → 8 Token)"]
    TL -->|"6×8 = 48 个视觉 Token"| TR["8 层 Decoder-only Transformer"]
    TR --> ACT["11 维离散动作 Token<br/>(每维 256 个 Bin)"]
```



### 1.2 三个值得记住的内部细节
1. **早期语言融合（FiLM, Feature-wise Linear Modulation）**：
   - 语言指令编码为向量 $e\_l$ 后，不放在最后才和图像拼接，而是通过轻量 MLP 生成缩放系数 $\gamma(e\_l)$ 和偏置 $\beta(e\_l)$，直接插入 EfficientNet 的每个 MBConv 卷积块内部进行特征调制：$h' = \gamma(e\_l) \odot h + \beta(e\_l)$。这让视觉主干在提取特征的早期阶段就知道“该重点关注指令里提到的那个物体”。
2. **TokenLearner 视觉压缩**：
   - 6 帧图像每帧输出 $9 \times 9 = 81$ 个空间特征，全送进 Transformer 会导致序列过长、实时控制太慢。RT-1 引入 **TokenLearner**（一组可学习的空间注意力掩码），将每帧 81 个特征压缩成 **8 个最具任务相关性的 Token**，使 6 帧总长度仅为 48 个 Token，推理频率达到 **3 Hz**。
3. **256-bin 均匀离散化**：
   - 将机器人的 11 维动作（机械臂 6-DoF + 夹爪 + 底盘 3-DoF + 模式切换）各自均匀划分为 **256 个离散桶（Bins）**，从而把回归问题转化为标准的多分类 Cross-Entropy 问题。

---

## 2. RT-2（Google DeepMind, 2023.07）

- **论文**：*RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control*（[arXiv:2307.15818](https://arxiv.org/abs/2307.15818)）
- **历史定位**：**正式提出 VLA（Vision-Language-Action）概念**，首次证明只要把动作表示为文本 Token，就能直接解锁几十亿参数 VLM 的互联网级涌现能力。

### 2.1 核心魔法：把动作“伪装”成自然语言

RT-2 没有给 VLM（PaLI-X 55B 或 PaLM-E 12B）添加任何新的神经网络层，而是采用了一个极其巧妙的 Trick：
- 将每一步的连续动作（如末端位姿变化、夹爪、终止标志共 8 维）先做 256-bin 离散化，得到 8 个 `0~255` 之间的整数。
- **直接把这 8 个整数写成空格分隔的文本字符串**，作为 VLM 的目标输出！例如：
  $$\text{Input: } \texttt{[Image]} + \text{"Q: what action should the robot take to pick up the apple? A:"}$$
  $$\text{Target Output: } \texttt{"1 128 91 241 5 101 127 217"}$$
- 在 **PaLI-X**（使用整数对应的原数字 Token）或 **PaLM-E**（覆写词表中最不常用的 256 个 Token）中，模型完全无需修改架构与损失函数，直接用标准的 **Next-Token Prediction（交叉熵损失）** 训练。

### 2.2 Web-Robot Co-Training 与涌现泛化

如果只拿机器人数据去微调 55B 的 VLM，模型很快就会发生**灾难性遗忘（Catastrophic Forgetting）**，忘掉自己认识的互联网世界知识。RT-2 的核心训练策略是 **Co-Fine-Tuning（联合微调）**：
- 在同一个训练 Batch 中，同时混合 **互联网多模态图文数据（VQA、Image Captioning）** 与 **机器人轨迹数据**。
- 推理时，限制解码器的输出词表只允许从这 256 个动作 Token 中采样，确保输出永远是合法的机器人指令。


**涌现能力（Emergent Capabilities）示例**

尽管机器人训练数据里从未出现过“给疲惫的人拿饮料”或“把香蕉放到数字 2 加 1 等于几的卡片上”，RT-2 依然能够依靠 VLM 的语义推理，直接抓起能量饮料或识别出数字 3 的卡片。相比 RT-1，RT-2 在**未见物体、未见背景、未见指令**上的泛化成功率几乎翻倍。


- **局限性**：模型过于庞大（55B），推理速度极慢（仅 **1–3 Hz**），完全闭源，且只能控制单步低频抓取，无法完成高速灵巧动作。

---

## 3. Octo（UC Berkeley / Stanford 等, 2024.05）

- **论文**：*Octo: An Open-Source Generalist Robot Policy*（[arXiv:2405.12213](https://arxiv.org/abs/2405.12213)）
- **历史定位**：首个在 **Open X-Embodiment（80 万条跨本体轨迹）** 上预训练的**完全开源通用机器人策略（93M 参数）**，开创了“模块化 Transformer + Diffusion 动作头”的开源范式。

### 3.1 为什么 Octo 强调“模块化（Modular）”？

科研实验室里每个团队的机器人配置五花八门：有人只有 1 个第三人称相机，有人多加了 1 个腕部相机和本体关节读数；有人用 7-DoF 末端控制，有人用 14-DoF 关节控制。如果把输入输出写死，预训练模型根本没法微调到新机器上。

Octo 设计了一套精巧的 **Block-wise Attention（分块注意力）Transformer 架构**：


```mermaid
flowchart TD
    subgraph Inputs["灵活可插拔输入 Token"]
        T["Task Tokens<br/>(T5 语言指令 或 目标图像)"]
        O1["Obs Tokens (t-1)<br/>(第三人称/腕部图 + 本体状态)"]
        O2["Obs Tokens (t)<br/>(第三人称/腕部图 + 本体状态)"]
        R1["Readout Token (t-1)"]
        R2["Readout Token (t)"]
    end
    Inputs --> TR["Octo Transformer<br/>(定制 Block-wise 因果掩码)"]
    TR -->|"仅提取 Readout 嵌入"| DH["轻量级 Diffusion Action Head<br/>(3层 MLP 条件去噪)"]
    DH --> ACT["连续动作块 Action Chunk<br/>(未来 H=4 步)"]
```



### 3.2 内部核心机制解析
1. **Readout Token（读出令牌）与掩码设计**：
   - 每个时间步在观测 Token 后面附加一个可学习的 `Readout Token`（类似 ViT 的 `[CLS]` Token）。
   - **注意力掩码规则**：观测 Token 只能看到任务 Token 以及当前及之前的观测 Token（不能偷看 Readout Token）；而 `Readout Token` 可以看到之前所有的任务和观测 Token。
   - **好处**：当你在下游微调时，想新增一个腕部相机或本体状态输入，只需挂接一个轻量的 CNN/MLP 编码器吐出新的观测 Token，完全不破坏原有 Transformer 权重；想换新机器人的动作空间，只需换掉 Readout Token 后面的轻量 **Diffusion Action Head** 即可！
2. **用小型 Diffusion Head 取代离散分类**：
   - Readout Token 的输出嵌入作为条件，送入一个轻量的 3 层残差 MLP 扩散去噪头，一次生成未来 4 步的连续动作块（Action Chunk），彻底消除了离散化误差与模式平均问题。
- **局限性**：Octo 是从头（From Scratch）训练的 93M 模型，虽然视觉/语言编码器部分借用了预训练权重（如冻结的 T5），但缺乏大型 VLM 的深层语义推理能力，面对复杂自然语言指令和开放世界常识时明显弱于基于 VLM 的大模型。

---

## 4. OpenVLA（Stanford / UC Berkeley / TRI, 2024.06）

- **论文**：*OpenVLA: An Open-Source Vision-Language-Action Model*（[arXiv:2406.09246](https://arxiv.org/abs/2406.09246)）
- **历史定位**：**开源 VLA 领域的里程碑与学术界事实基线（7B 参数）**。它用比 RT-2-X（55B）小 **7 倍** 的参数量，在真机评测中反超 RT-2-X 达 **16.5%**，且支持在单张消费级 GPU 上用 LoRA 高效微调。

### 4.1 内部架构拆解

OpenVLA 基于开源 VLM 框架 **Prismatic VLM** 构建，在 Open X-Embodiment 的 **97 万条轨迹** 上预训练。它的内部结构极其清晰，由三大模块组成：


```mermaid
flowchart LR
    IMG["RGB 图像<br/>(224×224)"] --> SIG["SigLIP ViT<br/>(高层语义特征)"]
    IMG --> DINO["DINOv2 ViT<br/>(细粒度空间几何特征)"]
    SIG --> CAT["通道维度拼接<br/>(256 个融合 Patch Token)"]
    DINO --> CAT
    CAT --> PROJ["2层 MLP 投影器"]
    TXT["语言指令 Token"] --> LLM["Llama 2 (7B)"]
    PROJ --> LLM
    LLM -->|"自回归串行生成 7 个 Token"| DETOK["反分位数解码"]
    DETOK --> ACT["7-DoF 末端增量动作<br/>(Δx,Δy,Δz,Δr,Δp,Δy,g)"]
```



### 4.2 三个极具启发性的设计细节
1. **双视觉编码器融合（SigLIP + DINOv2）**：
   - 这是 OpenVLA 精度碾压许多单编码器 VLM 的关键洞察！
   - **SigLIP**（对比学习预训练）擅长**语义对齐**（知道“这是绿色杯子”），但对精确的空间位置和几何边缘不敏感。
   - **DINOv2**（自监督视觉表征）擅长**像素级空间几何感知**（精确感知杯子边缘、物体相对深度与朝向）。
   - OpenVLA 将两者输出的 Patch 特征在**通道维度直接拼接（Concatenate）**，再通过 2 层 MLP 投影到 Llama 2 的词嵌入空间，一次性解决了机器人“懂任务但抓不准”的痛点。
2. **分位数分桶（Quantile Binning）与词表覆写**：
   - RT-1/RT-2 使用简单的最小-最大值均匀分桶，但机器人动作数据高度集中在 0 附近（大量精细微调动作），且偶发异常离群值（Outliers）会拉大整个区间，导致精细区域分辨率极差。
   - OpenVLA 统计整个数据集各维度的分布，**截取第 1% 分位数（$q\_{01}$）到第 99% 分位数（$q\_{99}$）**之间的区间进行 256 等分（分位数截断分桶），极大提升了常用微操区间的控制精度。
   - 与 PaLM-E 类似，这 256 个动作 Token 直接**覆写了 Llama 2 词表中最不常用的最后 256 个 Token**。
3. **高效微调配方（LoRA）**：
   - OpenVLA 系统验证了在下游新机器人上微调 7B 模型时，**LoRA（仅更新约 1.4% 的低秩参数，rank=32）** 就能达到与全量微调持平甚至更优的效果，且有效防止灾难性遗忘。配合 4-bit 量化，单张消费级 GPU（如 RTX 3090/4090）即可完成微调与推理。

### 4.3 OpenVLA 的核心短板
- **单帧输入 & 无本体感知**：原版 OpenVLA 仅输入单张第三人称相机图像，不输入历史帧、腕部相机和本体状态。
- **自回归串行解码瓶颈**：每生成一个 7-DoF 动作必须串行跑 **7 次** 7B LLM 的前向解码，导致控制频率被卡死在 **~5 Hz**，无法胜任高速、双臂灵巧操作任务。

---

## 5. OpenVLA-OFT（Optimized Fine-Tuning, 2025.02）

- **论文**：*Fine-Tuning Vision-Language-Action Models: Optimizing Speed and Success*（[arXiv:2502.19645](https://arxiv.org/abs/2502.19645)）
- **核心问题**：原版 OpenVLA 在 LIBERO 仿真基准上的平均成功率只有 **76.5%**，推理只有 5 Hz，很多人一度以为“自回归 VLM 主干天生不适合高频连续控制”。OpenVLA 原班人马用一篇极具工程指导价值的论文打破了这一刻板印象。

### 四招“开挂”微调配方（OFT Recipe）
1. **Parallel Decoding（并行解码）+ Action Chunking（动作分块）**：
   - 取消逐 Token 自回归串行生成！在输入序列末尾直接拼接 $H \times D$ 个空的动作占位符（Empty Action Embeddings），将因果注意力掩码改为**双向注意力（Bidirectional Attention）**，**仅需 1 次前向传播**就并行吐出整个未来 $H$ 步的动作块！
2. **连续 L1 回归动作头（Continuous Action Head）**：
   - 抛弃 256-bin 离散化和交叉熵损失，在动作占位符对应的隐藏状态后接一个轻量级 MLP 直接回归连续动作，用 **L1 损失** 训练，彻底消除离散化截断误差。
3. **多视角与本体状态融合**：
   - 灵活接入腕部相机图像与机器人本体感知向量（经 MLP 投影为单个 Token），并引入 **FiLM 语言特征调制**强化视觉对语言指令的聚焦。


**惊人收益**

在完全不重训预训练底座的情况下，OpenVLA-OFT 将 LIBERO 四大任务套件的平均成功率从 **76.5% 飙升至 97.1%**，动作生成吞吐量提升了 **26 倍**，并在双臂 ALOHA 真机高频灵巧任务上展现出了媲美甚至超越同期连续生成模型的表现。


---

## 小结：经典时代留给前沿时代的问题

截至 2024 年中，经典 VLA 已经跑通了“VLM 底座 + 机器人控制”的闭环，但仍有三个核心瓶颈悬而未决：
1. 如何原生支持 **50 Hz 以上的高频双臂/人形灵巧控制**（如叠衣服、收拾餐桌）？
2. 如何在预训练阶段就优雅地结合 **VLM 的语义推理** 与 **连续动作的多模态高精度生成**？
3. 如何让机器人面对从未见过的真实家庭环境，做到**先规划思考、再灵活执行**？

这些问题正是下一篇 [03_前沿架构与最新突破_2025_2026](/2026/12/04/obs-Technotes-VLA_技术发展报告-03_前沿架构与最新突破_2025_2026/) 的主角们（π0 系列、Helix、GR00T N1、Gemini Robotics 1.5 等）要解决的核心战场。
