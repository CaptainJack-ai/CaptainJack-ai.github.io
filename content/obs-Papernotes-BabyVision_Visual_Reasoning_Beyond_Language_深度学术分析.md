---
{"title": "超越语言瓶颈的早期视觉推理：对《BabyVision: Visual Reasoning Beyond Language》的学术精读与深度评析", "date": "2026-11-26", "category": "论文精读", "path": "/2026/11/26/obs-Papernotes-BabyVision_Visual_Reasoning_Beyond_Language_深度学术分析/", "summary": "有些视觉任务很难用语言描述，BabyVision 如何把这类能力单独测出来？"}
---

**文献溯源与研究定位**

本文针对论文《BabyVision: Visual Reasoning Beyond Language》（arXiv:2601.06521v2，2026年7月修订版；项目基准与官方博客于2026年1月发布，排行榜持续更新至2026年8月）展开系统性学术梳理与深层理论剖析。该研究由 UniPat AI 联合北京大学、清华大学、阿里巴巴集团、月之暗面（MoonShot AI）、阶跃星辰（StepFun）、xbench、威斯康星大学麦迪逊分校、普林斯顿大学、南洋理工大学及 0G Labs 的研究团队共同完成，Liang Chen、Weichu Xie、Yiyan Liang、Hongfeng He 与 Hans Zhao 为共同核心第一作者，Liang Chen 与 Kuan Li 担任通讯作者。作为面向多模态大语言模型（Multimodal Large Language Models, MLLMs）及视觉生成模型的基础能力诊断基准，该工作直指当前多模态人工智能领域最核心的认知悖论：为何在博士级知识问答与奥数级符号推理上所向披靡的前沿模型，却在三岁人类幼童即可轻松完成的纯视觉基础任务上频频失守。

---

## 一、引言与核心问题意识：多模态大模型的“能力倒挂悖论”

在认知科学与发展心理学视域下，人类视觉智能的演进顺序与当今多模态大模型的构建路径截然相反。人类婴儿在习得任何语言符号与形式逻辑之前，便已在生命最初数月内构建起稳固的早期视觉表征机制。正如论文在引言开篇所指出的：

> "Human visual understanding emerges remarkably early in life—well before children acquire language or formal symbolic reasoning. Within the first months, infants can already discriminate shapes and textures, track moving objects, infer occlusion and depth, and form expectations about simple physical events."（Section 1, Introduction）

论文进一步阐明，这种先于语言而存在的“早期视觉能力”（early-vision abilities）并非孤立的感知模块，而是支撑后续高级认知功能的地基：

> "These early-vision abilities form a foundation for later cognitive functions—including language, abstract reasoning, and motor planning—by supporting structured representations of the physical world."（Section 1, Introduction）

然而，当代以“视觉编码器+投影层+大语言模型基座”为主流范式的多模态大模型，却呈现出一种与生物智能发展序列严重背离的畸形图谱。论文在摘要与引言中一针见血地揭示了这一“能力倒挂现象”（inverted profile of competence）：

> "While humans develop core visual skills long before acquiring language, contemporary Multimodal LLMs (MLLMs) still rely heavily on linguistic priors to compensate for their fragile visual understanding. We uncovered a crucial fact: state-of-the-art MLLMs consistently fail on basic visual tasks that humans, even 3-year-olds, can solve effortlessly."（Abstract）

> "In contrast, contemporary Multimodal Large Language Models (MLLMs) appear to exhibit an inverted profile of competence. They achieve strong performance on many high-level, knowledge-intensive benchmarks that typically demand substantial education or domain expertise (e.g., HLE, MMMU), including multi-step geometric and mathematical reasoning (e.g., MathVista, MathVision), large-scale recognition of people and places (e.g., MME), and even medically styled question answering (e.g., DrVD-Bench). Yet, despite these successes, our studies reveal a consistent weakness in basic visual tasks that children (ages 3–12) can solve with little or no language mediation—such as visual discrimination, visual tracking, spatial understanding, and simple visual pattern recognition."（Section 1, Introduction）

从计算机视觉评估方法论的演变脉络来看，这一论断深刻回应了近年来基准测试领域日益凸显的“虚假繁荣”危机。在文献综述部分（Section 2.1），作者将本研究置于此前对多模态基准“语言泄漏”（language leakage）与“感知盲区”的反思谱系之中。例如，Gemini 3 Pro 在大学学科级多模态基准 MMMU 上取得了高达 92.8% 的优异成绩，但 MMStar 的研究表明模型在完全不输入图像的情况下即可凭借文本先验在 MMMU 上获得 42.9% 的准确率；与此同时，BLINK 与 MMVP 也先后揭示了前沿模型在无需专业知识的基础感知辨别上的脆弱性。基于此，论文指出既有评测体系存在结构性盲点：

> "However, strong results on semantic and knowledge-driven benchmarks do not necessarily translate into robust visual perception. This inverted competence profile—where models excel at expert-level tasks but struggle with basic perception—has been documented across several studies."（Section 2.1, Related Work）

> "These findings reveal a recurring blind spot: existing benchmarks predominantly draw from tasks designed for adult experts and rely on semantic recognition rather than perceptual primitives. BabyVision addresses this gap by targeting pre-linguistic visual abilities—the foundational competencies humans develop before language acquisition—and comparing model performance directly to children aged 3–12."（Section 2.1, Related Work）

UniPat AI 官方技术博客中的表述则更为直白地凝练了基准设计的“去语言化”原则：当一个视觉任务能够被完整地转化为文字描述时，它实际上便退化为一道纯语言推理题，模型只需调动庞大的语言推理能力即可绕过真实的视觉感知：

> "When a visual task can be fully verbalized, it effectively becomes a language problem, allowing models to lean on strong textual reasoning rather than genuine visual understanding. Robust vision benchmarks must therefore be designed to minimize such linguistic shortcuts."（UniPat AI Official Blog）

由此可见，《BabyVision》的核心学术贡献首先在于其认识论上的范式校准：它不再试图通过更晦涩的微积分几何题或专业医学影像来“难倒”模型，而是将标尺倒回至人类视觉智能的起点——去测度那些不依赖百科知识、难以通过语言转述投机取巧的“原子视觉能力”（atomic capabilities）。正如作者在博客中所强调的：

> "Our philosophy is not to stump the model, but to measure the 'atomic capabilities' of a model's visual reasoning—those fundamental tasks that are intuitive to humans but serve as the building blocks of visual intelligence."（UniPat AI Official Blog）

---

## 二、理论基石与数据构建方法论：测度“前语言视觉原语”的科学架构

为了使“早期视觉”这一概念超越经验主义的直觉挑选，《BabyVision》在理论源头上直接对接发展心理学中的经典实证成果。论文在 Section 2.2 引述了 Baillargeon 关于五个月大婴儿物体恒存性（object permanence）的研究、Johnson 关于遮挡条件下物体追踪的研究、Kellman 与 Braddick 关于婴儿深度与形状辨别的综述，以及 Elizabeth Spelke 提出的“核心知识假说”（core knowledge hypothesis），将对象、空间、数量与关系表征确立为独立于语言中介的先天视觉原语系统。在此基础上，作者将视觉中心推理（vision-centric reasoning）严密划分为四大一级维度与二十二个基础子类型，并通过三阶段数据管线构建了包含 388 道精选试题的评测基准（同时采用同源更广渠道的图像构建了 1,400 道用于训练探索的辅助数据集）。

在第一阶段“分类体系定义与种子收集”中，研究团队并非拍脑袋凑题，而是系统查阅面向 12 岁以下儿童的教材与标准化视觉发展测验：

> "We first define the scope of 'early vision' grounded in developmental psychology. Consulting textbooks designed for children under 12 and standardized visual development tests, we identify core visual competencies and establish four top-level categories with 22 specific subtypes. For each subtype, we manually select 4–5 'seed images' that exemplify the visual task, yielding approximately 100 high-quality seed examples that serve as prototypes for data expansion."（Section 3.1, Data Curation Pipeline；注：正文中表述为约 100 个种子样本，Figure 4 流程图示意标注为约 50 个种子图像）

上述四大一级维度在全集中呈现出高度结构化的能力覆盖。其一为细粒度辨别（Fine-grained Discrimination，共 163 题，占全集 42.0%），涵盖二维图案补全（2D Pattern Completion, 20 题）、簇群计数（Count Clusters, 18 题）、相同图案计数（Count Same Patterns, 35 题）、找不同（Find the Different, 16 题）、找相同（Find the Same, 17 题）、局部重构拼接（Reconstruction, 14 题）、影子匹配（Find the Shadow, 23 题）以及图案与色彩补全（Pattern and Color Completion, 20 题）等八个子类，专门考察像素级轮廓对齐与亚语义差异捕捉。其二为视觉追踪（Visual Tracking，共 83 题，占 21.4%），涵盖地铁线路图最短路径（Metro Map, 12 题）、纠缠字母数字识别（Recognize Numbers and Letters, 23 题）、迷宫路径（Maze, 20 题）、交错线条观察（Lines Observation, 9 题）与连线配对（Connect the Lines, 19 题）五个子类，旨在测试模型沿连续一维流形穿越交叉与遮挡的能力。其三为空间感知（Spatial Perception，共 91 题，占 23.5%），包括折纸剪裁展开（Paper Folding, 12 题）、三视图与指定方向投影（3D Views, 27 题）、三维方块计数（Count 3D Blocks, 22 题）、三维缺损结构补全（3D Pattern Completion, 18 题）以及正方体展开图折叠（3D Cube Unfold, 12 题）五个子类，要求模型在二维像素平面中建构稳固的三维心理体素模型并执行仿射变换。其四为视觉模式识别（Visual Pattern Recognition，共 51 题，占 13.1%），涵盖旋转规律（Rotation Patterns, 10 题）、叠加规律（Overlay Patterns, 17 题）、镜像规律（Mirroring Patterns, 10 题）与逻辑矩阵推理（Logic Patterns, 14 题）四个子类，用于检验从稀疏样本中剥离表面属性、抽象出变换规则的能力。

在第二阶段“数据收集与过滤”及第三阶段“标注与质量保障”中，研究团队先以种子图像为索引通过以图搜图与关键词检索爬取互联网图像并严格筛选学术可用版权，剔除含大量文字、依赖特定文化背景知识或不适内容的图片后得到约 4,000 张候选图；随后要求训练有素的标注员筛选有效视觉问题、撰写极简题干（最终基准题干平均长度仅为 25.9 个词）并必须附带证明答案唯一性与正确性的详细“解题过程”（solution process）。尤为关键的是其双盲专家复核机制：

> "All annotations then pass through a double-blind review: two independent experts verify that the answer is unambiguous and derivable largely from visual analysis rather than language. A question is included only if both experts agree on the answer and reasoning logic. Disagreements are returned to the original annotator for revision; questions that remain contentious after revision are permanently discarded."（Section 3.1, Data Curation Pipeline）

从计算视觉评测的严谨度来看，《BabyVision》在题型设计上还做出了极为明智的去偏置安排：全集包含 135 道选择题（34.8%）与高达 253 道填空题（65.2%），并在选择题中均衡选项分布以消除位置偏好。将近三分之二的高比例填空题极大压缩了多模态模型在闭集选项间利用“排除法”和“统计猜测”的投机空间。不仅如此，在推理评测协议上，所有模型均被授予最大可调推理预算（highest reasoning effort），以 Avg@3 报告均值与标准差，并采用经验证与人类裁判达到 100% 一致性的 Qwen3-Max 作为语义等价判定器。然而，以苛刻的审稿人视角审视，该数据集仍留有两处值得学界留意的边界特征：其一，用于儿童发育对比的 BabyVision-Mini（20 题）受试儿童（3 岁、6 岁、10 岁、12 岁各 20 人）均采样自单一学校群体，正如作者在脚注中坦诚提示的，不同教育背景或文化环境下的儿童基线可能存在波动；其二，部分涉及字母数字的子类（如 Recognize Numbers and Letters）或离散矩阵推理（Logic Patterns）仍不可避免地引入了极轻量级的符号读出环节，从而在实验结果中呈现出比纯连续几何追踪更高的可解性。

---

## 三、实证图景与深层机理剖析：“语言化瓶颈”如何瓦解基础视觉

实验结果无情地击碎了当前多模态领域关于“强推理语言基座可自然泛化为强视觉理解”的乐观幻觉。在涵盖 20 道核心视觉题目的 BabyVision-Mini 发育对比测试中（Figure 1），一个极具震撼力的事实浮出水面：除 Gemini3-Pro-Preview 之外，参测的全部前沿商业与开源多模态大模型均整体落在平均 3 岁幼童水平线之下；从 Figure 1 的柱状图读数可见，3 岁幼儿组准确率大致位于 40% 刻度处，而作为唯一突围者的 Gemini3-Pro-Preview 仅略高于 40% 线（仍处于 40% 至 50% 区间内），且大幅落后于 6 岁儿童群体（柱高处于 60% 至 70% 区间）近 20 个百分点，更远逊于 10 岁组（超过 70%）与 12 岁组（接近 90%）。论文对此作出了极其深刻的定位：

> "Even the strongest model we tested, Gemini3-Pro-Preview, remains approximately 20% behind 6-year-old children in our pilot study, as shown in Figure 1. This discrepancy suggests that current MLLMs still lack the atomic visual competencies that underlie human vision from its earliest stages."（Section 1, Introduction）

> "This highlights a core limitation: the issue is not solving 'hard problems,' but struggling with pre-language visual primitives—the early perceptual and spatial abilities humans acquire before language becomes the main reasoning tool."（Section 5.2, Comparison with Young Humans）

将视野扩展至完整的 388 题基准（Table 1 与 Table 2），16 位具有本科及以上学历的成人测试者取得了 94.1% 的平均准确率，且四大核心类别高度均衡（细粒度辨别 92.3%、视觉追踪 94.6%、空间感知 94.7%、视觉模式识别 97.8%）。与之形成刺眼反差的是，表现最佳的闭源模型 Gemini3-Pro-Preview 总分仅为 49.7%（标准差 2.6），与成人基线之间横亘着高达 44.4% 的绝对鸿沟；GPT-5.2 以 34.4%（±1.7）位列第二，Doubao-1.8 取得 30.2%（±0.3），而其余闭源旗舰模型则断崖式跌落至二十分位以下，包括 Qwen3-VL-Plus（19.2%）、Grok-4（16.2%）以及 Claude-4.5-Opus（14.2%）。开源阵营的表现更为严峻，表现最优的 Qwen3VL-235B-Thinking 仅获 22.2%（±1.0），InternVL3.5-241B 为 19.2%，GLM4.6V 为 17.6%，MimoVL-7B-RL 为 15.1%，Step3 为 14.7%，KimiVL-A3B 为 12.4%。论文指出这种全面落后并非某个孤立模块的局部故障，而是跨全维度的系统性缺陷：

> "Specifically, the best-performing model achieves an overall accuracy of 49.7%, whereas adult human testers reach 94.1% (a 44.4% absolute gap), with consistent deficits across all four domains... These results indicate that strong high-level multimodal reasoning does not imply robust foundational visual competence, and that BabyVision exposes a distinct failure mode not captured by existing benchmarks."（Section 1, Introduction）

在 Qwen3VL 家族的消融实验中（Table 6），作者进一步揭示了两项反直觉却极具启发性的实证规律。首先，在同参数量级（235B）下，开启显式推理链的 Thinking 变体（22.2%）确实优于非思考版 Instruct 变体（19.5%），证明只要视觉前端成功捕获了部分证据，测试时（test-time）的中间文本思考能够一定程度上缓解视觉不确定性——但在空间感知这一高度依赖心理模拟的维度上，235B-Instruct（23.4%）反而略微反超 235B-Thinking（20.9%），暗示冗长的语言推演有时甚至会因错误文字前提而产生负向干扰。其次，模型规模的缩放并不呈严格单调性：尽管 235B-Thinking（22.2%）高于 32B-Thinking（17.4%）及 8B-Thinking（13.1%），但最小规模的 4B-Thinking（14.6%）却反超了 8B-Thinking（尤其在迷宫任务上 4B 达 28.3%，高于 8B 的 20.0% 与 235B 的 11.7%）。正如作者在分析中所警示的：

> "However, the 4B-Thinking model (14.6%) slightly exceeds 8B-Thinking, suggesting that scaling alone does not guarantee monotonic improvement on these fundamental perceptual tasks. These results indicate that improvements in early-vision competencies may require architectural or training innovations beyond simply increasing model parameters."（Section 5.2, Impact of Model Scaling）

为了解释前沿模型为何在如此基础的视觉任务上出现全线溃败，论文在 Section 6.1 结合 Gemini3-Pro-Preview（及博客中展示的 Qwen3-VL-Plus）的真实思维链失败案例（Figure 6），提炼出四大系统性失败模式，并将其全部归因于一个统一的理论根源——**语言化瓶颈（The Verbalization Bottleneck）**。作者对这一核心理论作出了极具穿透力的界定：

> "A unifying theme across all four failure modes is what we term the verbalization bottleneck. Current MLLMs process visual inputs by translating them into language representations before reasoning. While this approach leverages the powerful reasoning capabilities of large language models, it introduces a fundamental limitation: visual information that cannot be faithfully expressed in language is lost."（Section 6.1, The Verbalization Bottleneck）

> "Consider the distinction between describable and undescribable visual properties. Semantic content ('a red car on a road') translates well to language, but geometric relationships (the precise curvature of a boundary, the exact position of an intersection point) resist verbalization. BabyVision specifically targets these undescribable properties, which explains why models that excel at language-heavy benchmarks fail here."（Section 6.1, The Verbalization Bottleneck）

在官方博客中，研究团队更进一步以“不可言说性”（unspeakable）来概括这类任务对文本表征空间的天然抗拒：

> "Why do MLLMs fail at these seemingly simple tasks? The key insight is that these problems are 'unspeakable'—they cannot be fully described in language without information loss. When models try to reason through text, they lose critical visual details."（UniPat AI Official Blog）

若从多模态大模型底层表征几何与信息论的视角深究，这四大失败模式恰恰精准对应了视觉信号在“图像分块（Patchify）→ 特征压缩 → 文本自回归推理”流水线中的四重失真机制。

第一种模式是**细粒度细节丢失（Loss of Fine-Grained Detail）**。在“找相同”（Find the Same，人类 80.0%，闭源最佳 Doubao-1.8 仅 26.5%，Gemini3-Pro-Preview 仅 14.7%）与精细形状拼合等任务中，决定正确与否的往往是像素级边界曲率、微小偏移或锯齿缺口等亚语义线索。论文精准对比了人类与模型在机制上的根本差异：

> "While humans solve these tasks via direct shape matching—a parallel geometric operation that verifies congruence without intermediate description—MLLMs rely on implicit semantic compression, attempting to discretize continuous shapes into lossy linguistic tokens. This process creates a resolution gap where fine spatial structure is flattened into semantic space, rendering micro-differences indistinguishable and forcing the model to reason through a low-fidelity proxy rather than end-to-end perceptual comparison."（Section 6.1, Loss of Fine-Grained Detail）

在 Figure 6(a) 的六边形嵌合推理日志中，Gemini3-Pro-Preview 试图用“底部的岛状块”、“右侧狭窄的颈部（neck）”、“左侧凸起的手臂（arm）”等拟物化语言标签来编码空缺边界，一旦进入离散语义描述，模型便对选项 B 与 D 的真实六边形网格相位产生了幻觉，最终将错就错地选择了错误项 D。

第二种模式是**流形身份丧失（Loss of Manifold Identity）**。视觉追踪是多数模型溃败最惨烈的重灾区：在 Lines Observation 子类上，人类满分 100%，Gemini3-Pro-Preview 拿到 83.3%，GPT-5.2 拿到 55.6%，Doubao-1.8 骤降至 11.1%，而 Qwen3-VL-Plus、Claude-4.5-Opus、Grok-4 以及除 Qwen3VL-235B-Thinking（7.4%）外的几乎所有开源模型均得分为 **0.0%**；在更为复杂的 Connect the Lines 任务中，人类达 89.5%，而连 Gemini3-Pro-Preview 也跌至 13.2%。论文从拓扑连续性与轮廓整合的视角剖析了这一“换轨”（track-switching）病理：

> "Unlike humans, who utilize primitive contour integration to 'lock onto' a curve and track it through occlusions, MLLMs attempt to map these 1D manifolds into discrete instruction sequences. Without a persistent, distinct representation of the specific curve, the model faces combinatorial branching at every intersection; consequently, it often 'switches tracks' or hallucinates endpoints, revealing an inability to separate overlapping signals or preserve perceptual identity across extended spatial trajectories."（Section 6.1, Loss of Manifold Identity）

审视 Figure 6(b) 的垃圾分类连线错误轨迹即可发现，当三条棕色曲线相互缠绕交叉时，模型只能以“向左弯曲、沿最外侧路径向下、沿着底部边缘穿过”等离散方位词进行局部近似，一旦经过多线交叉点，局部切线方向与曲率连续性在低分辨率视觉 Token 中早已混叠，模型在毫无觉察的情况下直接“串线”，最终将本应对应的端点 A（蓝）与 C（绿）完全颠倒。

第三种模式是**空间想象失效（Failure of Spatial Imagination）**。在空间感知类目下，三维方块计数（Count 3D Blocks）成为全评测集中所有模型共同的噩梦：人类达 100%，而闭源最佳的 Gemini3-Pro-Preview 仅得 20.5%，GPT-5.2 仅 15.9%，其余模型多徘徊在 9% 至 14% 之间。在三视图投影任务（Figure 6(c)）中，Gemini3-Pro-Preview 虽具备几何投影意识，却仍旧将最右侧台阶错误估测为低矮柱体而错选 C（正确答案为 A）。论文指出，语言根本不足以充当三维体积约束与遮挡关系的坐标载体：

> "While humans solve these tasks via non-verbal mental simulation that retains geometric fidelity, MLLMs attempt to approximate 3D states through descriptive logic: summarizing components and inferring views via language. This fails because language acts as an insufficient coordinate system for volumetric constraints; by substituting physics-compliant rendering with probabilistic text generation, models inevitably hallucinate hidden structures or deduce impossible projections."（Section 6.1, Failure of Spatial Imagination）

官方博客更凝练地总结道：**“narration is not a faithful spatial state”**（文本叙事并非忠实的空间状态）。在没有内部三维几何渲染引擎或隐式体素缓冲区的条件下，依靠自然语言对柱高与深度进行文本演绎，一旦某个被遮挡或视角畸变的局部高度读错，后续纯符号推演便会将误差精确地放大为一个逻辑自洽却物理错误的答案。

第四种模式是**视觉模式归纳混淆（Failure of Visual Pattern Induction）**。尽管整体而言模型在视觉模式识别上的得分相对最高（GPT-5.2 达 54.9%，Gemini3-Pro-Preview 达 53.9%，人类为 97.8%），但这种表面强势往往源自部分旋转与逻辑规律可被符号化拆解；一旦涉及连续空间变形或结构角色替换（如 Overlay Patterns 与 Mirroring Patterns 最高分仅 50.0%），模型便暴露出将“表面样式”与“抽象结构”混为一谈的痼疾：

> "Humans readily disentangle abstract relational structures (such as rotation or nesting) from specific visual attributes, but MLLMs frequently conflate style with structure. By approaching induction through attribute enumeration rather than relational mapping, models fixate on spurious surface correlations (e.g., specific colors) instead of the underlying transformation logic, failing to treat objects as variables in a logical operation and missing the compositional generalization required for these tasks."（Section 6.1, Failure of Visual Pattern Induction）

在 Figure 6(d) 与博客展示的八边形序列推理案例中，真正的视觉规律涉及内凸块与颜色组合之间的几何结构映射，而模型却机械地枚举“每个八边形由两个绿色、两个棕色和四个橙色扇区组成”，进而强行编造出“棕色块每步逆时针移动两格”的表面颜色计数规则，完全忽略了内部阶梯状拓扑凹陷的位置冲突。这种从“关系映射”退化为“属性点算”的倾向，深刻印证了当前 MLLM 仍停留在以语义标签为中心的认知浅层。

---

## 四、强化学习（RLVR）的边界检验：语言链条强化能否突破感知瓶颈？

针对开源模型与闭源顶尖模型及人类之间的巨大鸿沟，论文在 Section 6.2 提出了一个具有重大方法论检验价值的问题：既然带有可验证奖励的强化学习（Reinforcement Learning with Verifiable Rewards, RLVR）近年来在纯语言数学与代码推理上取得了巨大成功，那么对开源 MLLM 施加视觉推理 RLVR 训练，是否能够补齐 BabyVision 所测度的早期视觉能力？

研究团队为此构建了 1,400 道同风格但来源更广、去重且难度略低（基础模型在其上的初始准确率为 34.2%，而在 BabyVision 评测集上仅为 13.1%）的训练样本，以 Qwen3-VL-8B-Thinking 为基座，在 EasyR1 框架下使用 GRPO 算法于 8 张 H800 GPU 上训练约 3 天（18 个 epoch，rollout 次数 n=10，最大响应长度设为 16,384 个 token，clip higher 设为 0.28，全局与 rollout 批大小均为 64），并以 LLM 裁判判定输出与真值的一致性作为奖励信号。

训练结果（Figure 7、Figure 8 与附录 Table 7）呈现出极为耐人寻味的“能力分化效应”。从总体均值看，GRPO 微调使 Qwen3-VL-8B-Thinking 在 BabyVision 上的准确率从 13.1% 提升至 17.9%（净增 +4.8 个百分点），其中细粒度辨别由 12.7% 跃升至 19.4%（+6.7%），空间感知由 15.0% 升至 20.9%（+5.9%），视觉模式识别同样由 15.0% 升至 20.9%（+5.9%）。细分至具体子类型，那些允许通过多步比对、局部排查或规则假设检验来收敛答案的任务受益最为显著，例如二维图案补全暴涨 +21.7%（23.3% 升至 45.0%）、三维图案补全提升 +14.8%（22.2% 升至 37.0%）、逻辑模式提升 +14.3%（11.9% 升至 26.2%）、找相同提升 +11.8%（3.9% 升至 15.7%）。

然而，极具诊断意义的反转发生在**视觉追踪（Visual Tracking）**维度上：它是四大领域中唯一在 RLVR 训练后发生退步的类别，准确率从 10.8% 下降至 9.6%（-1.2%）。深入 Table 7 的子类明细可以发现，连线配对（Connect the Lines）从 12.3% 暴跌至 3.5%（-8.8%），迷宫（Maze）从 20.0% 降至 15.0%（-5.0%），线条观察（Lines Observation）依然纹丝不动地停留在 0.0%；与此同时，空间感知中的折纸（Paper Folding）亦微降 2.8%，模式识别中的旋转图案（Rotation Patterns）甚至从 40.0% 大幅回撤至 26.7%（-13.3%）。论文对此给出了高度自洽的机理解释：

> "The model achieves a +4.8-point overall accuracy improvement after RLVR training. We also observe consistent gains across most task subtypes, with the sole exception of visual tracking, for which RL fine-tuning yields little to even negative improvement. We think that this is because visual tracking is the least amenable to verbalization; since RLVR primarily enhances performance by encouraging longer and more structured 'thinking-token' reasoning, it provides less benefit on tasks that depend on continuous perceptual tracking rather than language-mediated reasoning."（Section 6.2, Results and Analysis）

从视觉表征学习与强化学习优化的底层机制来看，这一实验构成了全篇最具方法论穿透力的实证之一。当视觉编码器本身冻结或无法在像素空间形成高保真拓扑保持的表征时，GRPO 实质上仅仅是在激励语言策略网络生成更长、更具反思性的文本思考序列（thinking tokens）。对于已经能够捕获部分离散局部线索的任务，延长文本思维链条相当于在假设空间内进行更充分的试错、排错与一致性校验；但对于必须依赖连续轮廓整合与像素坐标锁定的“不可言说”任务，视觉前端未能向语言层传递保真轨迹，强化学习强行拉长的 16K 级文本推导反而变成了一连串“无根的坐标幻想”，导致模型在交叉路口处进行更多毫无依据的自我修正与反复换轨，最终引发准确率不升反降的过思考退化（over-verbalization degradation）。这一发现明确划定了纯文本奖励强化学习的边界：它只能放大“可语言化推理”的上限，却无法凭空创造出缺失的早期视觉原语。

---

## 五、超越语言输出：BabyVision-Gen 与“视觉外化”的范式探索

如果语言本身构成了视觉推理的信息瓶颈，那么出路究竟在何方？作者将目光再次投向人类儿童的认知行为：正如 Rhoda Kellogg（1969）与 Claire Golomb（2003）在儿童绘画发展心理学中所揭示的，儿童在能够用语言清晰阐述迷宫路径或图形规律之前，往往率先通过“画”来完成推理——用笔尖追踪曲线、直接圈出异同、在空白处补绘图形。论文将这种机制精炼为**“视觉外化”（visual externalization）**，并以此催生了极具前瞻性的生成式评测扩展 **BabyVision-Gen**：

> "A key observation from BabyVision is that many tasks admit solutions that are most naturally expressed visually. When humans solve maze navigation or pattern completion problems, they often draw trajectories or complete shapes rather than verbalizing step-by-step reasoning. Similarly, in find-the-difference tasks, solutions are typically conveyed by directly circling the differing regions in the image. This observation motivates BabyVision-Gen, a generative extension that evaluates whether models can perform visual reasoning through image (or video) generation, providing an alternative pathway that bypasses the verbalization bottleneck."（Section 4, BabyVision-Gen）

> "This suggests an alternative paradigm: instead of reasoning in language space and outputting a verbal answer, models could reason in visual space and output a visual solution."（Section 6.3, Beyond Language: Visual Externalization）

在工程与评测设计上，BabyVision-Gen 从原基准中精选并重构了 280 道天然适配视觉作答的任务（覆盖 21 个子类，仅排除了不适于直接叠加绘制的 Lines Observation 子类；其中细粒度辨别 128 题、视觉追踪 55 题、空间感知 59 题、视觉模式识别 38 题），为每道题配备平均 22.9 词的图像编辑提示词，严格要求生成模型在不篡改、不重绘原图任何像素的前提下，仅以鲜艳线条、圆圈、箭头或字符覆盖标注答案，并以三位人类标注员达成共识的标注图为评估真值。为实现规模化客观评估，团队构建了以 Gemini-3-Flash 为裁判的三图对比自动评估工具（同时输入原图、人类真值标注图与模型生成图，按 21 项子类型定制判别准则）。在基于全部 280 条 NanoBanana-Pro 输出的博士级人类交叉验证中（Appendix B.5, Table 5），该自动评测器与人类判断取得 **96.1%**（269/280）的高一致性（精确率 0.957，召回率 0.893，F1 值达 0.924），确立了生成式推理自动评测的可靠性。

在具体实验表现上（Table 3），受测的三款前沿图像生成与编辑模型展现出耐人寻味的“行为拟人但精度受限”的双重面相。总体准确率方面，NanoBanana-Pro 取得 18.3%（±2.2），领先 GPT-Image-1.5（9.8% ±1.0）与 Qwen-Image-Edit-2511（4.8% ±0.7）。分维度观察，NanoBanana-Pro 在需要直接点选或局部视觉标记的任务上表现出明显潜能，例如细粒度辨别均分达 24.5%（其中“找不同”达 35.4%，“相同图案计数”达 31.2%，“重构”达 30.8%），在空间感知中的“三维方块计数”（26.7%，该子类在生成集含 5 题）与“折纸”（20.0%）上亦呈现非平凡能力，在视觉模式识别（22.8%）的逻辑模式上达 30.3%（GPT-Image-1.5 在镜像模式上达 44.4% 但标准差高达 15.7%）。

然而，在最具标志性的**视觉追踪**任务上，当前图像生成模型却暴露出致命的几何脆弱性：三款模型在“迷宫”（Maze）与“连线配对”（Connect the Lines）上的准确率全部归零（**0.0%**），致使 NanoBanana-Pro 在视觉追踪大类仅得 6.7%。结合 Figure 9 与官方博客展示的 Sora-2、Veo-3 视频生成定性案例可以看到极具启示意义的画面：无论是 NanoBanana-Pro 绘制的动物连线，还是 Sora-2 与 Veo-3 在视频帧演化中以红色光迹逐帧推进迷宫或连线轨迹，这些生成模型都表现出了高度类似人类用笔探索路径的“视觉思考过程”；但它们往往在行进至半途交叉口或障碍墙体时发生穿墙、断线、绕回起点或中途偏航。正如论文在 Section 6.3 中清醒指出的：

> "Models like Sora-2 and NanoBanana-Pro exhibit human-like visual thinking processes, explicitly drawing trajectories along paths. However, their solutions still contain noticeable errors, indicating that visual generation alone is insufficient—the generation process must be guided by robust visual understanding."（Section 6.3, Beyond Language: Visual Externalization）

作者进一步由此勾勒出一条超越当前“视觉-语言分离瓶颈”的未来架构蓝图——**将原生统一理解生成模型与视频物理建模模型视作“视觉空间中的推理者”**：

> "This points to a compelling research direction: visual generation models as multimodal reasoners. If models can learn to manipulate images directly—tracing paths, completing patterns, transforming shapes—they may bypass the verbalization bottleneck entirely. Recent unified multimodal models that natively integrate visual understanding and generation, such as Bagel, offer a new path forward. Unlike traditional MLLMs that compress visual inputs through a language bottleneck, these natively multimodal architectures maintain visual representations throughout the reasoning process, enabling them to explicitly think in visual space—sketching intermediate steps, highlighting regions, or drawing solution trajectories. Similarly, frontier video generation models like Sora 2 and Veo 3 demonstrate emergent capabilities in modeling physical dynamics and spatial relationships, allowing the generative process itself to serve as a form of visual reasoning."（Section 6.3, Beyond Language: Visual Externalization）

从生成模型表征机理上看，BabyVision-Gen 之所以在纯生成模式下依然步履维艰，原因在于现有的扩散（Diffusion）或流匹配（Flow Matching）生成目标主要受“全局语义一致性与感知美感”驱动，缺乏像素级拓扑不变量约束与多步状态回溯机制。因此，在单步图像编辑中模型极易产生背景像素漂移或局部几何塌缩，而在视频生成中虽能借助时间轴模拟出连续“运笔”的动态隐状态（latent visual scratchpad），却缺少显式的验证与剪枝机制。唯有将高保真视觉理解、几何一致的图像操作以及可回溯的推理搜索融于一体，才能真正实现以“视觉草稿纸”替代“纯语言思维链”的质变。

---

## 六、演进追踪与学界反思：从“工具外挂突破”回到“具身原语本质”

结合 UniPat AI 官方排行榜（`https://unipat.ai/benchmarks/BabyVision`，数据更新至 2026 年 8 月 3 日）的跨时间轴记录，我们可以将《BabyVision》的学术意义置于 2026 年多模态大模型真实演进的动态坐标中加以审视。自 2026 年 1 月榜单首次发布以来，短短七个月间，前沿模型在 BabyVision 全集上的得分经历了爆发式跃升，而这一跃升清晰地分化为两条截然不同的技术路线。

第一条路线是**无外部工具辅助的原生模型进化**。从 2025 年底至 2026 年初，闭源基准由 Gemini-3.0-Pro 的 49.7% 起步，历经 2026 年 2 月 Seed-2.0-Pro（high）提升至 60.6%、Gemini-3.1-Pro 达到 51.6%、3 月 GPT-5.4（xhigh）达到 49.7%，直至 2026 年 6 月 Seed-2.1-Pro 攀升至 73.7%，而 2026 年 8 月发布的开源旗舰 Qwen3.8-Max 在不使用任何外部工具的情况下单模型一举突破至 **82.0%**（相较年初同系最强开源模型 Qwen3VL-235B-Thinking 的 22.2% 实现了近四倍的跃迁）。这一曲线有力证明，一旦学术界与工业界直面 BabyVision 暴露的盲区，通过高分辨率原生视觉编码、细粒度空间对齐训练与非语义感知数据配比，多模态模型本身的前语言感知能力确实存在巨大的可修复空间。

第二条路线则是更为凌厉的**工具增强与程序化视觉推理（with tools / Python tools）**。自 2026 年 4 月起，一系列融合代码执行与图像操作工具链的推理模型迅速逼近乃至逼平人类成人 94.1% 的基准线：Kimi-K2.6（with tools）于 4 月取得 68.5%，GPT-5.5（xhigh, with tools）达到 83.6%，Claude-Opus-4.8（max, with tools）在 5 月跃升至 81.2%（对比此前纯文本版 Claude-4.5-Opus 的 14.2% 与 Claude-Opus-4.6 的 14.8%，跃升幅度高达 67.0 个百分点），6 月 Fable 5（max, with tools）高达 90.5%，GPT-5.6 Sol（max, with tools）达 88.9%，7 月 Kimi K3（with Python tools）达 85.7%，而 8 月的 Qwen3.8-Max（with tools）更创下 **91.3%** 的榜单纪录（较其无工具版本 82.0% 再高出 9.3 个百分点）。

作为多模态智能领域的研究者，我们必须对这“91.3% 的胜利”保持高度的学术审慎与方法论自觉。为何引入 Python 图像工具能够如此剧烈地跨越语言化瓶颈？原因在于“图像裁剪放大（zoom-in）、像素网格比对、连通域泛洪填充（flood-fill）与坐标辅助线绘制”实质上充当了外置的**工程化视觉工作记忆**——模型将原本会在自然语言压缩中失真的几何细节、交叉曲线与三维坐标，外包给了确定性的像素计算程序来提取特征与验证假设。这固然验证了“思考以图像为媒介（thinking with images）”的巨大工程威力，却也引出了一个更深层的科学拷问：当模型依靠编写 OpenCV 脚本去解迷宫或数方块时，它究竟是真正长出了类似人类三岁幼童的“生物级早期视觉原语”，还是在用成人程序员的符号工具去“作弊式绕过”自身视觉皮层的贫瘠？

对于这一问题，研究团队在官方博客结语中关于**具身智能（Embodied AI）**的警示至今依然振聋发聩：

> "These atomic visual abilities are also critical for embodied AI: it is difficult to imagine a robot with visual competence below that of a three-year-old being able to reliably assist humans in the physical world. BabyVision provides a diagnostic lens and a research direction: to advance multimodal intelligence, future models must rebuild vision from the ground up rather than linguistic shortcuts."（UniPat AI Official Blog）

在真实物理世界的高频闭环控制、物体抓取、遮挡预测与即时避障中，具身机器人不可能在每一个 50 毫秒感知周期内停下来编写一段 Python 脚本去追踪曲线或重建三维遮挡体素。程序化工具可以解决静态基准的离线解题问题，但无法替代原生、低延迟、几何保真的内生视觉表征架构。因此，后续研究在追踪 BabyVision 排行榜时，有必要将“纯内生视觉推理（tool-free）”与“工具辅助视觉推理（tool-augmented）”进行严格解耦评估，前者测度多模态感知表征基座的真实成熟度，后者则测度智能体系统调用视觉运算原语的规划协同能力。

---

## 七、结语

《BabyVision: Visual Reasoning Beyond Language》是一篇兼具科学锐度与体系完成度的诊断性杰作。通过将评测标尺锚定在人类前语言发育期的核心视觉能力之上，该研究成功揭穿了当前多模态大模型“博士级语言推理、婴儿级基础视觉”的能力倒挂假象，并以严密的双盲构建流程（388 题主基准与 280 题生成扩展）、详实的跨代际人类对照实验、针对性的 GRPO 强化学习消融以及开创性的生成式自动评测框架（96.1% 人类一致性），完成了对“语言化瓶颈”的全方位实证解剖。

论文在结论部分给出了冷静而清晰的学术判断：

> "Error analysis identifies four failure modes—loss of fine-grained detail, loss of manifold identity, failure of spatial imagination, and confusion of appearance with structure—all stemming from a verbalization bottleneck that discards undescribable visual information. These findings suggest that strong performance on language-heavy benchmarks does not imply robust visual foundations. Progress will likely require architectural innovations that preserve visual fidelity throughout reasoning, rather than compressing perception into language."（Section 7, Conclusion）

站在计算机视觉与多模态大模型交叉发展的当下，《BabyVision》留给学界的不仅是一份揭示 44.4% 人机代差的成绩单，更是一张通往下一代原生多模态架构的路线图。唯有当未来的模型能够如同人类幼童一般，不依赖词句转译即可在连续空间中锁定流形、保真想象三维结构、通过视觉草稿与生成外化直接完成感知推演时，多模态人工智能才算真正跨过了“看得见却看不清”的童年门槛，迈向与物理世界深度耦合的通用视觉智能。
