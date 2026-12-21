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

| 技能 | 调用名称 | 内容 |
| --- | --- | --- |
| [研究01 专题文献检索与研究证据整理](skills/research-01-evidence/SKILL.md) | `$research-01-evidence` | 围绕研究问题筛选文献、安排阅读顺序，整理可独立使用的证据表，判断样本能否合并、数据能否支持趋势判断。 |
| [研究03 技术原理通解与路线比较](skills/research-03-tech-routes/SKILL.md) | `$research-03-tech-routes` | 结合具体案例通俗讲解技术原理，说明输入、学习过程和输出结果，按需比较不同技术路线的成本、适用条件与局限。 |
| [研究05 实验数据复算与结论核验](skills/research-05-experiment-audit/SKILL.md) | `$research-05-experiment-audit` | 核对实验基线、指标口径、单位和测试条件，复算关键数据，指出结论的证据边界，并给出可直接引用的表述。 |
| [战略02 对标企业全景与发展路径研究](skills/strategy-02-company-path/SKILL.md) | `$strategy-02-company-path` | 梳理对标企业的团队、业务、客户和发展历程，还原关键决策及其影响，提炼可借鉴的做法与验证建议。 |
| [战略03 企业产品、商业模式与经营分析](skills/strategy-03-product-economics/SKILL.md) | `$strategy-03-product-economics` | 梳理产品矩阵与客户需求，拆解交付方式、计价单位、收入来源和成本结构，区分已披露数据与估算结果。 |
| [战略04 商业模式类比与迁移条件分析](skills/strategy-04-model-transfer/SKILL.md) | `$strategy-04-model-transfer` | 拆解成熟企业的商业模式，对照目标企业的客户需求、资源和交付能力，判断哪些做法可以迁移，并设计试点方案。 |

**组合使用**　做技术调研时，先用研究01筛选文献并整理证据，再用研究03比较路线。做企业对标时，先用战略02找出关键转折，再把产品和财务材料交给战略03。最后将前两步的结论、证据缺口和自身约束交给战略04，判断哪些做法值得试。只想核实实验数字时，直接用研究05。

## 安装

将 `skills/` 下需要的技能文件夹复制到个人 Codex 技能目录 `~/.codex/skills/`，保留 `SKILL.md`、`agents/` 及随附的 `references/`（如有）。

## 使用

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

## 六项研究与战略技能怎么用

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

#### 使用案例：读完论文后，怎样判断模型生成了什么？

**准备材料**　给出两条路线的输入、输出和运行条件，注明读者的技术背景。

```text
$research-03-tech-routes 两套系统都接受“识别猫狗图片”的文字要求。甲生成训练脚本，乙生成适配器权重。请用产品经理能听懂的话解释，拿到结果后各要做什么才能预测一张新图片？
```

**预期输出**　对照两条路线的交付物、后续步骤和依赖，说明怎样公平比较。 [查看示范结果](skills/research-03-tech-routes/references/usage-example.md)

### 研究05 实验数据复算与结论核验

**准备材料**　提供待核验原句、实验表和图注，尽量保留基线、单位、硬件、数据集和训练终点。

```text
$research-05-experiment-audit 旧方案用 4 张卡跑 96 小时，新方案用 8 张同型号卡跑 24 小时，训练步数相同。能否写“算法提速 4 倍”？请列算式并改写。
```

**预期输出**　分别计算耗时和 GPU 时，指出硬件变化对归因的影响，给出证据支持的表述。

#### 使用案例：准确率提高了多少？

**准备材料**　提供两次评测的样本数、答对数和待核验的宣传语。

```text
$research-05-experiment-audit 同一批 500 道题，旧模型答对 400 道，新模型答对 410 道。文案说“准确率显著提升 2%”，请复算，给出可直接使用的改写。
```

**预期输出**　区分百分点和相对增幅，说明判断显著性还缺什么。 [查看示范结果](skills/research-05-experiment-audit/references/usage-example.md)

### 战略02 对标企业全景与发展路径研究

**准备材料**　给出公司主体、研究截止日、关注的转折和可用资料。需要借鉴建议时，补充自己公司的现状。

```text
$strategy-02-company-path 甲公司 2019 年做咨询，2021 年成立算法组，2023 年上线订阅工具，2024 年签下两家银行。只依据这些信息梳理转折，哪些原因还需要补证？
```

**预期输出**　整理公司画像、团队和客户变化、里程碑及决策证据，区分事件顺序和因果推断。

#### 使用案例：企业从哪一年开始有付费产品？

**准备材料**　按时间列出产品公告、客户试用记录和合同信息，注明研究截止日。

```text
$strategy-02-company-path 乙公司 2021 年承接算法外包，2022 年发布开发工具，2023 年有三家客户免费试用，2024 年签下首份年度授权合同。请梳理截至 2024 年底的产品化路径，判断能否说它已经完成业务转型。
```

**预期输出**　按时间梳理关键转折，区分产品发布、客户采用和付费签约。 [查看示范结果](skills/strategy-02-company-path/references/usage-example.md)

### 战略03 企业产品、商业模式与经营分析

**准备材料**　给出产品目录、合同或报价、统计期间、币种和成本口径。标明数据属于集团、子公司还是单一产品。

```text
$strategy-03-product-economics 某公司全年验收 2 个部署项目，每个 20 万元，另有 10 份完整年度订阅，每份 3 万元。假设上述收入均在当年确认，直接成本共 28 万元。请拆解收入、毛利率和无法推断的单品指标。
```

**预期输出**　按产品列交付与计价方式，复核收入和成本。示例中总收入 70 万元，综合毛利率 60%，缺少成本分摊数据时无法计算单品毛利率。

#### 使用案例：签约额、回款和当年收入为什么不同？

**准备材料**　给出合同金额、服务期间、验收节点、回款及收入确认假设。

```text
$strategy-03-product-economics 丙公司 10 月 1 日收齐年度软件费 12 万元，服务期 12 个月，按月确认收入。另签 8 万元部署合同，次年验收后才收款并确认收入。按自然年、不计税，列出当年签约额、回款和收入。
```

**预期输出**　按业务拆分三种金额，解释差额从哪里来。 [查看示范结果](skills/strategy-03-product-economics/references/usage-example.md)

### 战略04 商业模式类比与迁移条件分析

**准备材料**　说明参照公司的具体做法、自己要改善的指标、客户采购习惯和交付限制。

```text
$strategy-04-model-transfer 云厂商按调用次数收费，我们做定制研发，每单都需工程师驻场。能否按调用量计费？请列出成立条件，设计一个有停止标准的试点。
```

**预期输出**　逐项对照机制和前提，说明可直接采用、需要改造或应暂缓的部分，并列出试点指标与停止条件。

#### 使用案例：定制项目能否改成按年授权？

**准备材料**　提供参照模式、可复用模块、单客成本、客户预算和试点目标。

```text
$strategy-04-model-transfer 同行按年授权。我们的标准模块每客户年维护费为 2 万元，首年还要投入 5 万元定制成本。客户首年总预算 6 万元。请判断能否直接改收年费，提出一个可验证的调整方案。
```

**预期输出**　核算首年可行性，列出迁移条件、试点指标和停止标准。 [查看示范结果](skills/strategy-04-model-transfer/references/usage-example.md)

## 目录

```text
skills/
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
