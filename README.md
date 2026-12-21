# Meta-Circle Strategy

用于研究与战略工作的可复用 Codex 技能。

## 论文翻译技能

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [论文完整翻译](skills/paper-full-translation/SKILL.md) | `$paper-full-translation` | 逐段翻译全文、附录、图表文字及参考文献题名，提供可批注离线阅读器、快速阅读与教程式导读。 |
| [论文简要翻译](skills/paper-brief-translation/SKILL.md) | `$paper-brief-translation` | 完整翻译摘要、序言／引言、总结／结论，提供逐段中英对照、可批注离线阅读器和教程式导读。 |

简要翻译缩小的是章节范围，所选章节仍然逐段完整翻译。

## 论文解读技能

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [论文解读小红书版本](skills/paper-reading-xiaohongshu/SKILL.md) | `$paper-reading-xiaohongshu` | 围绕切入点制作机制图解、实验结果与领域缺口分析，交付图卡、同步发布文案、预览和来源说明。 |
| [论文解读公众号版本](skills/paper-reading-wechat/SKILL.md) | `$paper-reading-wechat` | 参考个人原创分析风格，默认约2000—2500字，解读论文图表与研究洞察，交付可编辑Word。 |

解读任务可以直接使用论文或已有译文。只要求要点时提供提纲；要求完整内容时生成对应发布材料。研究关联按主题需要加入。

## 事件推广方案技能

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [事件推广方案制作Skill](skills/event-promotion-plan/SKILL.md) | `$event-promotion-plan` | 梳理核心内容、受众、渠道分工、传播指标与发布时间，按需制作可编辑 PPT 和执行文档，并跟进复盘。 |

包含[两页成果发布方案示例](skills/event-promotion-plan/references/two-slide-launch-example.md)，说明原始材料核对、两页 PPT 的结构和修改要点，供团队按具体事件复用。

## 文章审查技能

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [文章审查](skills/article-review/SKILL.md) | `$article-review` | 识别文章类型与参考案例，分别列出研究员需补的内容和编辑需调整的部分，给出调整后的章节及详细审查依据。 |

适用于研究、技术与商业文章的结构审查和研究员来稿验收，涵盖产品发布、实验成果、技术创新、观点论证、行业研究和生态倡议等类型。

## 技术研究与企业战略技能

| 类别 | 号段 | 已发布技能（点击查看用法） | 数量 |
| --- | :---: | --- | ---: |
| **[基础研究](#基础研究)** | 100–199 | [101 文献检索](#研究01-专题文献检索与研究证据整理) · [103 技术路线](#研究03-技术原理通解与路线比较) · [104 出处追溯](#研究04-原始出处与图表追溯) · [105 实验复算](#研究05-实验数据复算与结论核验) | 4 |
| **战略长文** | 200–299 | 本组暂无已发布技能 | 0 |
| **[商业战略](#商业战略)** | 300–399 | [302 企业对标](#战略02-对标企业全景与发展路径研究) · [303 经营分析](#战略03-企业产品商业模式与经营分析) · [304 模式迁移](#战略04-商业模式类比与迁移条件分析) | 3 |
| **组织管理** | 400–499 | 本组暂无已发布技能 | 0 |

目录编号首位表示类别，后两位沿用原序号。安装与调用仍使用原技能名。

### 基础研究

| 编号与原编号 | 技能 | 适用场景 | 调用名 |
| --- | --- | --- | --- |
| **101**<br>研究01 | [专题文献检索与研究证据整理](skills/research-01-evidence/SKILL.md) | 按研究问题筛选文献、安排阅读顺序，列出每条证据能支持的结论。 | `$research-01-evidence` |
| **103**<br>研究03 | [技术原理通解与路线比较](skills/research-03-tech-routes/SKILL.md) | 用同一任务解释各条路线如何工作，比较成本、适用条件和局限。 | `$research-03-tech-routes` |
| **104**<br>研究04 | [原始出处与图表追溯](skills/research-04-source-tracing/SKILL.md) | 从转述或截图找回原话、原图和上下文，判断稿件能否这样引用。 | `$research-04-source-tracing` |
| **105**<br>研究05 | [实验数据复算与结论核验](skills/research-05-experiment-audit/SKILL.md) | 核对实验条件和基线，复算关键数字，给出证据支持的写法。 | `$research-05-experiment-audit` |

**组合使用**　先用 101 筛选文献，再用 103 比较技术路线。需要追溯引文或图表时用 104，需要核算实验数字时用 105。

### 商业战略

| 编号与原编号 | 技能 | 适用场景 | 调用名 |
| --- | --- | --- | --- |
| **302**<br>战略02 | [对标企业全景与发展路径研究](skills/strategy-02-company-path/SKILL.md) | 梳理团队、产品、客户与里程碑，还原关键决策及影响。 | `$strategy-02-company-path` |
| **303**<br>战略03 | [企业产品、商业模式与经营分析](skills/strategy-03-product-economics/SKILL.md) | 拆解产品交付、收费方式、收入和成本，区分披露数据与估算。 | `$strategy-03-product-economics` |
| **304**<br>战略04 | [商业模式类比与迁移条件分析](skills/strategy-04-model-transfer/SKILL.md) | 判断哪些商业做法值得借鉴、需要哪些条件，设计验证方案。 | `$strategy-04-model-transfer` |

**组合使用**　先用 302 找出对标企业的关键转折，再用 303 拆解经营数据，最后用 304 判断哪些做法适合自己的业务。

## AI Native 自测

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [AI Native 水平评估](skills/ai-native-assessment/SKILL.md) | `$ai-native-assessment` | 回顾本人可访问的 AI 对话，核算每工作一小时对应的 Agent 工时，结合具体任务评估五项能力并提出改进建议。 |

## 安装

将 `skills/` 下需要的技能文件夹复制到个人 Codex 技能目录 `~/.codex/skills/`，保留 `SKILL.md`、`agents/` 及随附的 `references/` 和 `scripts/`。

## 使用

### AI Native 水平评估

安装完整的 [ai-native-assessment 文件夹](skills/ai-native-assessment) 后，在新会话中输入

```text
请用 $ai-native-assessment 评估我的 AI Native 水平。
```

**使用方式**　所有岗位使用同一入口。技能先查找本人可读的 Codex、Claude Code、Gemini CLI 历史及常见 AI 对话导出文件，只在记录不足时补问实际工时等信息。计时脚本建议使用 Node.js 24，无需额外安装 npm 包。

**预期输出**　按最近五个完整周的实际工时和每周 40 小时分别计算 Agent 运行倍数，分析周际波动和大型项目占比。结合历史案例评估问题描述、质量判断、并行协作、团队复用和成果转化，最后给出岗位建议。只有聊天文本的来源用于能力分析，不能据此推算运行时间。详见[计时和数据源](skills/ai-native-assessment/references/runtime.md)及[五项能力与复测](skills/ai-native-assessment/references/evidence.md)。

**隐私范围**　脚本在本机只读运行。默认自测会将筛选后的历史片段带入当前 AI 对话，自动过滤可能遗漏敏感信息。如只需统计，可在请求中注明“只统计运行时间，不读取对话摘录”。

### 论文翻译与解读、推广和审查

提供论文文件或链接，输入：

```text
使用 $paper-full-translation 翻译这篇论文：[文件或链接]
```

或：

```text
使用 $paper-brief-translation 翻译这篇论文：[文件或链接]
```

每篇论文默认使用“序号＋论文标题”独立文件夹，英文原文与中文译文上下对照，并附教学导读与支持高亮、划线、笔记、备份恢复的离线阅读器。具体任务中指定的范围与格式优先。

解读论文时，输入：

```text
使用 $paper-reading-xiaohongshu 解读这篇论文：[文件或链接]，切入点是：[问题或角度]
```

或：

```text
使用 $paper-reading-wechat 将这篇论文写成公众号解读：[文件或链接]，参考我的原创文章风格
```

制作事件推广方案时，输入：

```text
使用 $event-promotion-plan 根据这些研究材料制作两页成果发布方案，面向全球 AI 研究员，明确内容、渠道、预期结果和关键时间线：[材料]
```

审查文章时，输入：

```text
使用 $article-review 审查这篇文章：[正文、文件或链接]
```

默认依次输出：①文章类别与参考案例；②缺什么内容的 List，供研究员补充；③需要调整哪部分内容的 List，供编辑修改；④调整后的章节 List；⑤标题与章节关系、完整性、逻辑及优先级等详细说明。涉及两类同事的事项会注明依赖关系。

## 七项研究与战略技能怎么用

安装后，在新会话中复制下面任一示例，把案例替换成自己的材料。也可以直接描述任务，让 Codex 自动选择。需要指定某一项时，保留示例开头的 `$技能名`。示例均为模拟场景。

### 研究01 专题文献检索与研究证据整理

**准备材料**　给出想判断的问题、时间范围和可用来源。已有论文索引或数据表时，可指定只用附件。

```text
$research-01-evidence 围绕“自然语言能否直接生成模型”选出最值得先读的 3 篇论文。说明每篇实际生成了什么，按阅读顺序整理成证据表，附原文链接。
```

**预期输出**　给出阅读顺序和理由，逐条列出材料出处、实际产物与证据能支持的判断。涉及跨年统计时，按[可比性检查](skills/research-01-evidence/references/comparability.md)核对样本、去重规则和时间口径。

### 研究03 技术原理通解与路线比较

**准备材料**　说明读者背景、具体任务和限制条件。比较多种方法时，给出相同的质量目标和资源预算。

```text
$research-03-tech-routes 给采购同事讲讲，如何识别合同里的付款条款？用同一句话比较关键词规则和训练分类器。我们只有 50 份标注合同，应该先试哪种？
```

**预期输出**　用一个样例跟踪输入到输出，区分训练和使用，列出两种路线的失效条件和最小对照测试。

### 研究04 原始出处与图表追溯

**准备材料**　提供记得的说法、引文或截图，附上稿件中想核实的句子。若已知候选作者、论文版本或大致日期，可以一并提供。

```text
$research-04-source-tracing 找到这张截图对应的论文原图，给出原文链接、页码和图号。稿件写“这套方案已通过实验验证，成本更低”，图和正文能支持这句话吗？
```

**预期输出**　标出原图位置、图注和相关段落，区分方案示意与实验结果，给出能直接用于稿件的表述。核对访谈时，分别标明提问者和受访者的原话。

有本地图片和候选 PDF 时，可选用[图片比对脚本](skills/research-04-source-tracing/scripts/match_pdf_image.py)定位像素一致的嵌入图片。脚本需要 Python、pypdf 和 Pillow。裁切、缩放或重绘过的图片需结合原页核对。

### 研究05 实验数据复算与结论核验

**准备材料**　提供待核验原句、实验表和图注，尽量保留基线、单位、硬件、数据集和训练终点。

```text
$research-05-experiment-audit 旧方案用 4 张卡跑 96 小时，新方案用 8 张同型号卡跑 24 小时，训练步数相同。能否写“算法提速 4 倍”？请列算式并改写。
```

**预期输出**　分别计算耗时和 GPU 时，指出硬件变化对归因的影响，给出证据支持的表述。

### 战略02 对标企业全景与发展路径研究

**准备材料**　给出公司主体、研究截止日、关注的转折和可用资料。需要借鉴建议时，补充自己公司的现状。

```text
$strategy-02-company-path 甲公司 2019 年做咨询，2021 年成立算法组，2023 年上线订阅工具，2024 年签下两家银行。只依据这些信息梳理转折，哪些原因还需要补证？
```

**预期输出**　整理公司画像、团队和客户变化、里程碑及决策证据，区分事件顺序和因果推断。

### 战略03 企业产品、商业模式与经营分析

**准备材料**　给出产品目录、合同或报价、统计期间、币种和成本口径。标明数据属于集团、子公司还是单一产品。

```text
$strategy-03-product-economics 某公司全年验收 2 个部署项目，每个 20 万元，另有 10 份完整年度订阅，每份 3 万元。假设上述收入均在当年确认，直接成本共 28 万元。请拆解收入、毛利率和无法推断的单品指标。
```

**预期输出**　按产品列交付与计价方式，复核收入和成本。示例中总收入 70 万元，综合毛利率 60%，缺少成本分摊数据时无法计算单品毛利率。

### 战略04 商业模式类比与迁移条件分析

**准备材料**　说明参照公司的具体做法、自己要改善的指标、客户采购习惯和交付限制。

```text
$strategy-04-model-transfer 云厂商按调用次数收费，我们做定制研发，每单都需工程师驻场。能否按调用量计费？请列出成立条件，设计一个有停止标准的试点。
```

**预期输出**　逐项对照机制和前提，说明可直接采用、需要改造或应暂缓的部分，并列出试点指标与停止条件。

## 目录

```text
skills/
├── ai-native-assessment/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   ├── references/
│   │   ├── evidence.md
│   │   └── runtime.md
│   └── scripts/
│       ├── assess.mjs
│       ├── claude.mjs
│       ├── codex.mjs
│       ├── evidence.mjs
│       ├── other.mjs
│       └── runtime.mjs
├── article-review/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── paper-full-translation/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/reading-package.md
├── paper-brief-translation/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/reading-package.md
├── paper-reading-xiaohongshu/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/research-checks.md
├── paper-reading-wechat/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/research-checks.md
├── research-01-evidence/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/comparability.md
├── research-03-tech-routes/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── research-04-source-tracing/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── scripts/match_pdf_image.py
├── research-05-experiment-audit/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── strategy-02-company-path/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── strategy-03-product-economics/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── strategy-04-model-transfer/
│   ├── SKILL.md
│   └── agents/openai.yaml
└── event-promotion-plan/
    ├── SKILL.md
    ├── agents/openai.yaml
    └── references/two-slide-launch-example.md
```
