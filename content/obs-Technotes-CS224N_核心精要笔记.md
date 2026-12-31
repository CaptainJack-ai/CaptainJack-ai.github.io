---
{"title": "Stanford CS224N 核心精要笔记", "date": "2026-11-26", "category": "技术笔记", "path": "/2026/11/26/obs-Technotes-CS224N_核心精要笔记/", "summary": "从词向量到注意力机制，回顾自然语言处理模型如何利用上下文理解词义。"}
---

> 基于 Stanford CS224N（Natural Language Processing with Deep Learning）课程讲义与经典开源中文笔记（LooperXX、Datawhale、ApacheCN）提炼整理。聚焦**核心原理、关键推导、工程直觉与易错点**，辅以实例帮助理解。

---

## 一、词表示与词向量（Word Vectors）

### 1.1 为什么需要词向量？
* **传统离散表示（One-Hot Vector）的缺陷**：
  * 词表大小 $|V|$ 通常达数十万，向量维度极高且极度稀疏。
  * **正交性（无语义相似性）**：任意两个不同词的 One-Hot 向量内积为 0。
  * *例子*：`motel = [0,0,0,0,1,0,0,0]`，`hotel = [0,0,0,0,0,0,0,1]`，两者语义相近但内积为 0，模型无法泛化。
* **分布式语义（Distributional Semantics）**：
  * 核心思想（J.R. Firth）：*"You shall know a word by the company it keeps."*（一个词的语义由其经常出现的上下文决定）。
  * 目标：为每个词学习一个**低维稠密向量（Dense Vector）**，使相似上下文的词在向量空间中距离相近。

---

### 1.2 Word2Vec（基于局部上下文预测）
Word2Vec 包含两种架构（**Skip-gram** 与 **CBOW**）和两种高效训练方法（**Negative Sampling** 与 **Hierarchical Softmax**）。

#### 1) Skip-gram 核心机制
* **思想**：给定中心词 $c$，预测窗口大小 $m$ 内的上下文词 $o$。
* **双向量设计**：每个词 $w$ 维护两个向量——作为中心词时的 $v\_w \in \mathbb{R}^d$ 和作为上下文词时的 $u\_w \in \mathbb{R}^d$（训练后通常取两者平均或直接用 $v\_w$）。
* **条件概率（Softmax）**：
  $$P(o \mid c) = \frac{\exp(u\_o^T v\_c)}{\sum\_{w \in V} \exp(u\_w^T v\_c)}$$
* **目标函数（平均负对数似然）**：
  $$J(\theta) = -\frac{1}{T} \sum\_{t=1}^{T} \sum\_{-m \le j \le m,\, j \neq 0} \log P(w\_{t+j} \mid w\_t; \theta)$$
* **梯度直觉**（以对 $v\_c$ 求偏导为例）：
  $$\frac{\partial}{\partial v\_c} \log P(o \mid c) = u\_o - \sum\_{w \in V} P(w \mid c) u\_w = \text{真实上下文向量} - \text{模型期望的上下文向量}$$
  当预测概率 $P(o \mid c) \to 1$ 时梯度趋近于 0，停止更新；否则把 $v\_c$ 拉向真实上下文 $u\_o$，推离错误词。

#### 2) 为什么需要负采样（Negative Sampling）？
* **痛点**：普通 Softmax 分母需要对整个词表 $|V|$ 求和，每次梯度更新复杂度为 $O(|V|)$，词表很大时极慢。
* **负采样做法**：将多分类转化为二分类（判断 $(c, o)$ 是否为真实共现词对）。每次只采样 $K$ 个负样本（通常 $K = 5 \sim 20$），目标函数变为：
  $$J_{\text{neg-sample}}(u_o, v_c, U) = -\log \sigma(u_o^T v_c) - \sum_{k=1}^{K} \log \sigma(-\tilde{u}_k^T v_c)$$
  其中 $\sigma(x) = \frac{1}{1 + e^{-x}}$，复杂度降至 $O(K)$。
* **噪声分布为什么取 $U(w)^{3/4}$**？
  * 若直接按词频 $U(w)$ 采样，高频停用词（如 `"the"`, `"is"`）会被过度采样；取 $3/4$ 次方能**相对抬高低频词的被采样概率**。
  * *例子*：假设 $P(\text{"is"})=0.9$、$P(\text{"bombastic"})=0.01$。取 $3/4$ 次方后：$0.9^{3/4} \approx 0.92$（几乎不变），而 $0.01^{3/4} \approx 0.032$（提升约 3 倍），让罕见词获得更多负样本训练机会。

---

### 1.3 GloVe（全局共现矩阵分解 + 局部建模）
* **Word2Vec vs SVD 共现矩阵**：
  * SVD 直接对全局共现矩阵 $X$ 分解，利用了全局统计量，但计算复杂度高（$O(mn^2)$）且词频极度不平衡。
  * Word2Vec 利用局部滑动窗口，扩展性强，但未直接利用全局共现计数。
* **GloVe 核心公式**：结合两者优点，直接用词向量内积拟合共现次数的对数：
  $$J = \sum\_{i,j=1}^{V} f(X\_{ij}) \left( w\_i^T \tilde{w}\_j + b\_i + \tilde{b}\_j - \log X\_{ij} \right)^2$$
  其中加权函数 $f(x) = \min\left(1, (x / x\_{\max})^\alpha\right)$（经典取 $x\_{\max}=100, \alpha=3/4$），既避免 $\log(0)$ 无意义（$f(0)=0$），又防止高频停用词主导损失。
* *例子（3 句小语料构建共现矩阵）*：
  语料：`I like deep learning.` / `I like NLP.` / `I enjoy flying.`（窗口=1）。中心词 `like` 左右共出现 2 次 `I`、1 次 `deep`、1 次 `NLP`，则 `like` 对应行向量在 `I, deep, NLP` 列分别为 `2, 1, 1`。

---

### 1.4 Subword 模型与 BPE（解决 OOV 与词形变化）
* **Word-level 痛点**：词表外未登录词（OOV，Out-of-Vocabulary）只能映射为 `<UNK>`；同词根的不同形态（如 `learn / learned / learning`）无法共享参数。
* **Byte Pair Encoding（BPE）核心步骤**：
  1. 初始化词表为所有单个字符（加词尾标记）。
  2. 统计语料中相邻符号对（bigrams）的出现频率。
  3. 将频率最高的符号对合并为新符号加入词表。
  4. 重复步骤 2–3，直到达到预设词表大小。
* *手算例子*：假设语料词频为 `{'l o w': 5, 'l o w e r': 2, 'n e w e s t': 6, 'w i d e s t': 3}`：
  1. `('e', 's')` 共出现 $6 + 3 = 9$ 次（最高）$\to$ 合并为 `es`；
  2. 此时 `('es', 't')` 共出现 $6 + 3 = 9$ 次（最高）$\to$ 合并为 `est`；
  3. 下一步 `('l', 'o')` 共出现 $5 + 2 = 7$ 次 $\to$ 合并为 `lo`；
  最终即使遇到未见过的 `"newest"` 或 `"lowest"`，也能切分为高频子词组合，无需 `<UNK>`。

---

## 二、反向传播与矩阵求导核心要点

在手推神经网络梯度（CS224N Assignment 1/2 重点）时，最容易出错的是**矩阵维度对齐**。

1. **Shape Convention（形状约定）**：
   * 若函数 $f: \mathbb{R}^n \to \mathbb{R}^m$，其雅可比矩阵（Jacobian）$J = \frac{\partial f}{\partial x}$ 的维度为 $m \times n$，其中 $J\_{ij} = \frac{\partial f\_i}{\partial x\_j}$。
   * **实用技巧（直接看维度）**：标量损失 $L$ 对矩阵 $W \in \mathbb{R}^{m \times n}$ 的梯度 $\frac{\partial L}{\partial W}$，**维度必须与 $W$ 完全相同（$m \times n$）**。推导链式法则时，先算清楚各中间变量的维度，再通过转置（Transpose）和矩阵乘法顺序把维度凑对，几乎可以避免 90% 的推导错误。
2. **链式法则的模块化（计算图）**：
   * 每个节点只需计算：**上游梯度（Upstream Gradient）$\times$ 局部梯度（Local Gradient）**。
   * **常见门/操作梯度口诀**：
     * 加法门（`+`）：原封不动把上游梯度**分发**给两个分支。
     * 乘法门（`*`）：把上游梯度乘以**另一个分支的输入**（交叉传递）。
     * Max 门：只把上游梯度传给**前向传播时较大的那个分支**，其余为 0。

---

## 三、循环神经网络（RNN）、LSTM 与 GRU

### 3.1 普通 RNN 的梯度消失与爆炸
基础 RNN 在时间步 $t$ 的状态更新：
$$h^{(t)} = \sigma\left(W\_h h^{(t-1)} + W\_x x^{(t)} + b\right)$$
当损失 $J^{(i)}$ 反向传播到较早的时间步 $j$（$j < i$）时，根据链式法则：
$$\frac{\partial J^{(i)}}{\partial h^{(j)}} = \frac{\partial J^{(i)}}{\partial h^{(i)}} \prod_{j < t \le i} \frac{\partial h^{(t)}}{\partial h^{(t-1)}} = \frac{\partial J^{(i)}}{\partial h^{(i)}} \prod_{j < t \le i} \text{diag}\left(\sigma'(\cdot)\right) W_h$$
* **梯度爆炸**：若 $W\_h$ 的最大特征值 $> 1$，连乘导致梯度指数级暴涨，参数更新飞出合理区域（出现 `NaN` / `Inf`）。
  * **解法：梯度裁剪（Gradient Clipping）**——当梯度的范数 $\|g\| \ge \text{threshold}$ 时，保持方向不变，将其缩放为 $\frac{\text{threshold}}{\|g\|} g$。
* **梯度消失**：若 $W\_h$ 最大特征值 $< 1$（且 $\sigma'$ 通常 $< 1$），连乘导致远距离梯度指数衰减至 0，模型**只能学到近期依赖，学不到长距离依赖**。
  * *例子（主谓一致）*：`"The writer of the books ___ (is/are) planning a sequel."`
    正确主语是远处的单数 `writer`（应填 `is`），但受梯度消失影响，普通 RNN 更容易被近处的复数 `books` 误导（顺序近因 > 语法近因），错填为 `are`。

---

### 3.2 LSTM（Long Short-Term Memory）
为解决梯度消失，LSTM 引入了独立存储长期信息的**细胞状态（Cell State）$c^{(t)}$** 以及 3 个动态门控（值域均为 $(0,1)$）：
$$\begin{aligned}
f^{(t)} &= \sigma(W\_f h^{(t-1)} + U\_f x^{(t)} + b\_f) && \text{（遗忘门：保留多少旧记忆）} \\\\
i^{(t)} &= \sigma(W\_i h^{(t-1)} + U\_i x^{(t)} + b\_i) && \text{（输入门：写入多少新信息）} \\\\
o^{(t)} &= \sigma(W\_o h^{(t-1)} + U\_o x^{(t)} + b\_o) && \text{（输出门：向隐藏状态输出多少）} \\\\
\tilde{c}^{(t)} &= \tanh(W\_c h^{(t-1)} + U\_c x^{(t)} + b\_c) && \text{（候选新记忆）} \\\\
c^{(t)} &= f^{(t)} \odot c^{(t-1)} + i^{(t)} \odot \tilde{c}^{(t)} && \text{（细胞状态更新）} \\\\
h^{(t)} &= o^{(t)} \odot \tanh(c^{(t)}) && \text{（隐藏状态输出）}
\end{aligned}$$

* **为什么 LSTM 能缓解梯度消失？**
  * 普通 RNN 每一步都在做矩阵乘法并重写 $h^{(t)}$；而 LSTM 的 $c^{(t)}$ 更新是**逐元素加法**（$f^{(t)} \odot c^{(t-1)} + \dots$）。
  * 只要模型学到在需要保留长期记忆时让 $f^{(t)} \approx 1$、$i^{(t)} \approx 0$，细胞状态就能像“传送带”一样把早期的信息与梯度几乎无损地传到很远的时间步。

---

### 3.3 GRU（Gated Recurrent Unit）与进阶变体
* **GRU**：取消了独立的 $c^{(t)}$，合并遗忘门与输入门为**更新门 $u^{(t)}$**，并引入**重置门 $r^{(t)}$**：
  $$\begin{aligned}
  u^{(t)} &= \sigma(W\_u h^{(t-1)} + U\_u x^{(t)} + b\_u) \\\\
  r^{(t)} &= \sigma(W\_r h^{(t-1)} + U\_r x^{(t)} + b\_r) \\\\
  \tilde{h}^{(t)} &= \tanh\left(W\_h (r^{(t)} \odot h^{(t-1)}) + U\_h x^{(t)} + b\_h\right) \\\\
  h^{(t)} &= (1 - u^{(t)}) \odot h^{(t-1)} + u^{(t)} \odot \tilde{h}^{(t)}
  \end{aligned}$$
  * **选型经验**：LSTM 表达能力更强（适合超长依赖和大数据集）；GRU 参数更少、训练更快，算力受限时优先用 GRU。
* **双向 RNN（Bidirectional RNN）**：拼接正向与反向隐藏状态 $h^{(t)} = [\overrightarrow{h}^{(t)}; \overleftarrow{h}^{(t)}]$。
  * *例子*：`"the movie was terribly exciting!"`，单向 RNN 读到 `"terribly"` 时只看到左侧，容易误判为负面；双向 RNN 能看到右侧的 `"exciting"`，从而理解 `"terribly"` 在此表示“极其”（正面）。
  * **适用限制**：必须能看到完整输入序列（如文本分类、命名实体识别、机器翻译编码器），**不能用于自回归语言模型**（会泄露未来词）。

---

## 四、Seq2Seq、Attention 与解码策略

### 4.1 Seq2Seq 的信息瓶颈问题
* **结构**：Encoder RNN 读取源句，将最后一个隐藏状态作为固定长度向量传给 Decoder RNN（条件语言模型），逐词生成目标句：
  $$P(y \mid x) = \prod\_{t=1}^{T} P(y\_t \mid y\_1, \dots, y\_{t-1}, x)$$
* **核心痛点**：无论源句有多长，Encoder 都必须把全部语义压缩进**单一固定维度向量**中，形成**信息瓶颈（Bottleneck）**——句子超过 20–30 词时翻译质量急剧下降。

---

### 4.2 Attention 机制（打破信息瓶颈）
* **核心思想**：Decoder 在每一步生成时，不再只看 Encoder 的最后一个状态，而是**直接与 Encoder 所有时间步的隐藏状态 $h\_1, \dots, h\_N$ 建立连接**，动态计算加权和。
* **通用计算三步走**（给定 Query $s\_t \in \mathbb{R}^{d\_2}$ 和 Values $h\_1, \dots, h\_N \in \mathbb{R}^{d\_1}$）：
  1. **算得分（Attention Scores）**：$e^t = [\text{score}(s\_t, h\_1), \dots, \text{score}(s\_t, h\_N)] \in \mathbb{R}^N$
  2. **归一化（Attention Distribution）**：$\alpha^t = \text{softmax}(e^t) \in \mathbb{R}^N$
  3. **加权求和（Attention Output）**：$a\_t = \sum\_{i=1}^{N} \alpha\_i^t h\_i \in \mathbb{R}^{d\_1}$，再与 $s\_t$ 拼接 $[a\_t; s\_t]$ 用于预测下一个词。
* **三种常见打分函数对比**：
  * **点乘（Dot-product）**：$e\_i = s^T h\_i$（要求 $d\_1 = d\_2$，无额外参数，最快）。
  * **乘法注意力（Multiplicative / Luong）**：$e\_i = s^T W h\_i$（$W \in \mathbb{R}^{d\_2 \times d\_1}$，维度可不同，计算高效）。
  * **加法注意力（Additive / Bahdanau）**：$e\_i = v^T \tanh(W\_1 h\_i + W\_2 s)$（引入超参数注意力维度 $d\_3$，小维度时效果好）。
* **Attention 的四大优势**：显著提升长句性能、消除信息瓶颈、缩短梯度回传路径（缓解梯度消失）、自带“软对齐”可解释性（如翻译法语 `"il a m'entarté"` 时，生成 `"pie"` 瞬间注意力权重自动聚焦到 `"entarté"`）。

---

### 4.3 解码策略与 BLEU 评估
* **贪心解码（Greedy Decoding）**：每步选概率最大的词（$\arg\max$）。缺点：**无法撤销错误**。
  * *例子*：法语 `"il a m'entarté"`（他用派砸了我）。若第 3 步错选成 `"he hit a"`，后面就再也无法修正回 `"he hit me with a pie"`。
* **束搜索（Beam Search）**：每步保留得分（对数概率之和）最高的 $k$ 个候选前缀（Hypotheses，通常 $k = 5 \sim 10$），扩展后从 $k \times |V|$（或每分支取 top-$k$ 共 $k^2$）中再筛选 top-$k$。
  * **关键修正（长度归一化）**：因为 $\log P \le 0$，序列越长累加得分越低。最终选择最优序列时必须除以长度 $t$：
    $$\text{score}(y_1, \dots, y_t) = \frac{1}{t} \sum_{i=1}^{t} \log P_{\text{LM}}(y_i \mid y_1, \dots, y_{i-1}, x)$$
* **BLEU 评估指标**：通过计算候选译文与参考译文的 $n$-gram 精确度（通常 $n=1 \sim 4$）的几何平均，并乘以**过短惩罚因子（Brevity Penalty）** $\beta = \exp\left(\min\left(0, 1 - \frac{\text{len}_{\text{ref}}}{\text{len}_{\text{MT}}}\right)\right)$，防止模型靠输出极短句子刷高精确度。

---

## 五、Transformer 与 Self-Attention

### 5.1 为什么 Transformer 能取代 RNN？
1. **并行化能力**：RNN 必须等 $t-1$ 步算完才能算 $t$ 步，无法并行；Self-Attention 对序列中所有位置**一次矩阵乘法并行计算**。
2. **长距离交互路径**：RNN 中相距 $n$ 个词的交互路径长度为 $O(n)$；Self-Attention 中任意两个词只需 **1 步**直接交互，路径长度恒为 $O(1)$。

| 层类型 | 每层计算复杂度 | 序列化操作数 | 最大路径长度 |
| :--- | :---: | :---: | :---: |
| **Self-Attention** | $O(n^2 \cdot d)$ | $O(1)$ | $O(1)$ |
| **RNN (LSTM)** | $O(n \cdot d^2)$ | $O(n)$ | $O(n)$ |
| **CNN（核宽 $k$）** | $O(k \cdot n \cdot d^2)$ | $O(1)$ | $O(\log\_k n)$ |

*(注：在常规 NLP 任务中，隐层维度 $d$ 常大于序列长度 $n$，此时 Self-Attention 计算甚至比 RNN 更便宜；但当 $n$ 极大时，$n^2$ 会成为显存与算力瓶颈。)*

---

### 5.2 Transformer 核心组件精解
1. **Scaled Dot-Product Attention**：
   $$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$
   * **为什么要除以 $\sqrt{d\_k}$？**
     假设 $q, k$ 各分量独立且均值为 0、方差为 1，则点积 $q^T k$ 的均值为 0、方差为 $d\_k$。当 $d\_k$ 较大（如 64 或 512）时，点积数值极大，会导致 `softmax` 进入两端极其平缓的饱和区，**梯度几乎消失**。除以 $\sqrt{d\_k}$ 可将方差拉回 1。
2. **Multi-Head Attention（多头注意力）**：
   * 仅用一组 $Q, K, V$ 映射，词与词之间只能学习一种加权模式。多头注意力将向量拆分为 $h$ 个子空间并行做 Attention，相当于 CNN 中的**多个卷积核**，各自提取不同特征。
   * *例子*：在句子 `"I kicked the ball"` 中处理 `"kicked"` 时，Head 1 可以专注 **Who**（指向 `"I"`），Head 2 专注 **Did what**（指向 `"kicked"`），Head 3 专注 **To whom**（指向 `"ball"`）。
3. **Positional Encoding（位置编码）与残差连接（Residual）**：
   * Self-Attention 本身具有**置换不变性**（打乱词序输出集合不变），因此必须在输入端加入位置编码。
   * **残差连接 + LayerNorm** 的双重作用：不仅缓解深层网络梯度消失，还把底层注入的位置编码信息无损传递到更高层。
4. **Masked Self-Attention（Decoder 专用）**：
   * 生成第 $t$ 个词时不能偷看 $t+1$ 及之后的词，因此要在 `softmax` 之前把上三角区域（未来位置）的注意力得分设为 $-\infty$（`softmax` 后变为 0）。

---

## 六、预训练范式演进：ELMo → GPT → BERT

静态词向量（Word2Vec / GloVe）的致命缺陷是**一词一向量，无法处理一词多义**（例如 `"bank"` 在 `"river bank"` 和 `"bank account"` 中语义完全不同）。上下文预训练模型（Contextual Representations）解决了这一问题：

| 模型 | 核心架构 | 预训练任务 | 上下文方向 | 典型定位 |
| :--- | :--- | :--- | :--- | :--- |
| **ELMo** | 多层双向 LSTM | 前向 LM + 后向 LM | 浅层拼接双向（各自单向后拼接） | 作为特征输入下游模型，各层权重可学习 |
| **GPT** | Transformer **Decoder** | 自回归语言模型（预测下一词） | **单向**（仅左侧上下文） | 擅长文本生成（NLG） |
| **BERT** | Transformer **Encoder** | **MLM**（掩码预测）+ **NSP**（下句预测） | **深度双向**（同时融合左右上下文） | 擅长文本理解（NLU），微调范式奠基者 |

> **学习路线建议**：掌握上述理论后，强烈建议配合已下载的 `km1994-NLP_CS224n/Assignments/` 中的 PyTorch 作业（从手写 Word2Vec、依存句法到实现 NMT + Attention）动手实践；完成经典基础后，可进一步对照 [CS224N 官网](https://web.stanford.edu/class/cs224n/) 最新大纲补充 **Instruction Tuning、LoRA、RLHF** 等现代大模型章节。
