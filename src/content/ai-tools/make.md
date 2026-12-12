---
title: "Make完整使用教程：官方入口、核心功能、注册配置与实操案例"
toolName: "Make"
developer: "Make (Celonis)"
officialUrl: "https://www.make.com"
category: "AI自动化与智能体"
platforms: ["Web"]
pricingModel: "免费版（按每月操作次数限额）+ Core/Pro/Teams 订阅制"
description: "老司机笔记关于Make（Make (Celonis)）的独立使用教程，涵盖官方网站、注册安装、账号配置、操作案例、免费与付费区别及故障排查。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Make", "AI自动化与智能体", "AI工具教程"]
primaryKeyword: "Make使用教程"
secondaryKeywords: ["Make官网入口","Make免费版与付费区别"]
tertiaryKeywords: ["Make怎么注册","Make支持哪些平台","Make常见问题排查"]
lastVerified: "2026-12-12"
---

## Make 是什么：从 Integromat 演进来的精密可视化连线平台

在海外 SaaS 自动化圈子里，**Make**（前身为业界知名的 Integromat，现隶属于流程挖掘巨头 **Celonis** 旗下）凭借独特的“圆形泡泡节点图”画布设计，成为兼顾零代码易用性与复杂数据编排深度的代表性工具。通过这份 **Make 完整使用教程**，你可以快速掌握如何将它的视觉化引擎投入真实业务。如果说传统线性自动化工具像一条只能从上往下走的传送带，那么 Make 的 **Scenario（场景编辑器）** 更像一张可以自由分支、循环拆包、聚合汇总和异常捕获的电路板。

随着 AI 浪潮兴起，Make 官方深度整合了 OpenAI、Anthropic Claude、Google Gemini、Perplexity 以及 Pinecone 等向量与推理模块，让业务人员无需部署服务器，就能把邮件、表格、CRM 客户系统和大模型推理无缝编成一条条全天候运转的云端流水线。

## 官网官方入口、数据中心区选择与团队空间设置

- **官方入口地址**：[https://www.make.com](https://www.make.com)
- **平台运行特性**：Make 为纯云端 **Web** 平台，不提供本地桌面安装版，在 Chrome、Edge、Safari 等主流浏览器中直接打开即可绘制并托管所有场景。
- **访问网络提示**：Make 服务器主要位于欧盟（EU）与美国（US）节点，国内访问建议使用稳定的海外线路。注册时会让你选择托管区域（EU1/EU2 或 US1/US2），对于需要与欧洲 GDPR 合规客户对接的团队可选 EU 区，其余用户根据常用 SaaS 延迟选择即可（注意一旦创建账号，区域无法直接跨区迁移）。
- **基础配置建议**：登录后点击左下角 Profile 进入设置，第一时间将 **Time zone（时区）** 校准为 `Asia/Shanghai`，以免定时触发器偏差十几个小时；同时在安全中心开启两步验证（2FA），保护已授权的谷歌、Notion、Slack 等外部 OAuth 凭证。

## 读懂 Make 核心功能与独有逻辑单元

要把 Make 用出比普通工具高十倍的效率，必须掌握它内置在底部 **Tools** 与 **Flow Control** 栏里的几个核心引擎组件：

### 3.1 Router（路由器）与 Filter（条件过滤器）

一条流程跑到一半需要根据条件分流时，拖入一个 **Router** 即可分出多条平行支线。在每一条连接线上点击小扳手图标（Set up a filter），可以设定复杂的“且（AND）/或（OR）”逻辑判断——比如“当 AI 情绪评分低于 3 分且客户等级为 VIP 时走紧急告警支线，其余走常规归档支线”，甚至可以勾选 **Fallback route** 作为兜底默认分支。

### 3.2 Iterator（迭代器）与 Aggregator（聚合器）

这是 Make 处理批量列表的看家本领。当上游接口一次性吐出一个包含 20 封附件或 50 条订单明细的数组（Array）时，直接映射会丢失后续项。先经过 **Iterator** 节点，它会自动把一个数组拆分成 20 个独立的 Bundle（数据包）依次往下游传递；处理完毕后，如果需要把这 20 条结果重新合并成一封汇总邮件发送，就在末端放一个 **Array Aggregator** 或 **Text Aggregator** 将其打包还原。

### 3.3 Error Handler（异常处理指令）

网络接口难免偶发超时或限流。Make 允许你右键任意一个工作模块点击 **Add error handler**，配置五种专业容错动作：**Resume**（用预设兜底值替补后继续执行）、**Ignore**（忽略该条报错不中断整体队列）、**Break**（把当前出错任务存入待重试队列稍后自动恢复）、**Rollback** 与 **Commit**。这种颗粒度的容错机制在纯无代码工具中极为少见。

### 3.4 Data Store（内置轻量数据库）

无需额外申请外部 MySQL，在 Make 左侧菜单直接新建一个 **Data Store** 定义好表结构，就能在任意场景中实现增量记录、去重校验（防止重复处理同一篇文章）以及跨场景状态共享。

## 在 Make 中串联 OpenAI / Claude 与常见办公套件

Make 的模块连接极度直观：每个模块的字段映射框里会自动弹出上游模块输出的所有 JSON 属性标签（气泡形式），鼠标点选即可完成变量绑定。接入 AI 模型时，通常有两种用法：
- **官方原生 AI 模块**：选择 `OpenAI (ChatGPT, Whisper, DALL-E)` 或 `Anthropic Claude`，填入官网申请的 API Key，在 `Create a Completion` 中选择模型并配置 System / User Message。如果希望下游稳定读取 AI 提取出的字段，强烈建议在模块高级选项中把 **Response Format** 设为 `JSON Object`，再接一个 `JSON -> Parse JSON` 模块把文本变成可直接映射的结构化变量。
- **通用 HTTP 模块补位**：即便遇到官方尚未收录的新兴国产大模型或私有接口，也可以直接拖入通用 **HTTP -> Make a request** 模块，手动填入 Endpoint URL、Bearer Token 与 JSON Payload，同样能完美融入整张画布。

## 实战案例：自动抓取邮件附件发票、AI 提取字段并写入 Notion 数据库

下面以财务日常报销最头疼的发票整理为例，展示 Make 如何把半小时的机械劳动压缩为全自动流水线：

1. **邮件触发与附件拆包**：新建一个 Scenario，起点拖入 **Gmail -> Watch Emails**（也可替换成通用 IMAP 监听国内邮箱），筛选条件设为“包含附件且主题含‘发票’或‘Invoice’”。因为一封邮件可能附带多张 PDF，紧接着串联 **Flow Control -> Iterator** 对 `Attachments[]` 数组进行逐个拆包。
2. **过滤器剔除签名小图**：在 Iterator 与下一节点之间点击连线设置 Filter，限制 `File Name` 必须以 `.pdf`、`.jpg` 或 `.png` 结尾，且文件大小大于 10KB，避免把邮件正文里的公司 Logo 小图标误送去分析耗费点数。
3. **调用多模态 AI 提取结构化数据**：连接 **OpenAI -> Analyze Images / Create a Completion**（或利用 PDF 转文本模块配合大模型），在提示词中要求模型识别“开票日期、销售方名称、含税金额、发票号码、费用归属类别”，并强制按固定 JSON 键名返回。
4. **解析 JSON 并写入 Notion 台账**：接上 **JSON -> Parse JSON** 把 AI 返回的字符串解析为独立气泡变量，末尾连入 **Notion -> Create a Database Item**，将日期、金额、供应商等字段一一对应填入你的“月度报销数据库”属性列中，顺带把原附件通过 Google Drive 或云盘模块上传并把分享链接填回 Notion 页面正文。
5. **开启定时调度并试运行**：点击左下角 **Run once** 发送一封测试邮件观察每个圆球上方跳出的气泡数字（代表处理的 Bundle 数与耗时），确认无误后开启下方 **Scheduling** 开关设为每 15 分钟自动巡检一次。

## Operations（操作次数）计费逻辑与免费/付费档位区别

Make 采用 **Operations（操作次数）** 核心计费模型，新手在设计流程前务必理解其算账逻辑：
- **什么算一次 Operation**：除了不满足条件的 Filter 拦截之外，触发器每次成功拉取数据、以及后续每一个模块每执行一个 Bundle，都会消耗 **1 Operation**。举个例子：一条包含 4 个模块的流程，如果 Iterator 拆出了 10 个元素并全部走完后面 3 个模块，那么单次运行就会消耗 `1 + 1 + 10 + 10 + 10 = 32 Operations`。
- **免费版 vs Core / Pro / Teams**：免费版每月提供基础操作额度，并限制最多同时开启 **2 个活跃场景（Active Scenarios）**、最小轮询间隔为 15 分钟；升级到 Core 或更高订阅后，不仅活跃场景数量不再受限于 2 个，还能解锁更短的分钟级调度间隔、自定义变量、全文本执行日志检索以及团队权限协作。**具体月费与实时配额以官网定价页为准（动态价格待实时核实）**。

## Make 与 Zapier、n8n 的可视化流程能力对比

- **对比 Zapier**：Zapier 胜在生态应用连接数最多（7000+），线性搭建两三步同步极快；但一旦遇到需要拆分数组、多条件路由和异常断点续传的复杂流程，Zapier 要么做不到，要么需要写代码或升级到高阶付费档，而 Make 在中等订阅下就能把所有路由器、迭代器和 JSON 解析器全部放开，单次操作性价比通常更高。
- **对比 n8n**：Make 全托管免运维，开箱即用几乎不碰服务器；n8n 支持 Docker 自托管在内网，且按整条流程 Execution 计费而非单个节点 Operation，适合海量循环任务和要求数据不出内网的团队。

## 场景运行报错排查：限流 429、JSON 解析异常与数据映射错位

1. **频繁报错 `429 Too Many Requests`**：当 Iterator 一次拆分几十条数据并发请求 Notion 或 OpenAI 时极易触发对方接口限流。解决办法是在循环链路中间插入一个 **Tools -> Sleep** 模块强制暂停 1–2 秒，或者为该模块挂载 **Break** 异常处理并设置自动延迟重试。
2. **Parse JSON 节点提示格式无效**：大模型即使被要求输出 JSON，有时仍会在首尾包裹 ```` ```json ... ``` ```` 代码块标记。可以在传入 Parse JSON 前用 Make 内置字符串函数 `replace()` 剔除 Markdown 标记，或直接使用支持严格 JSON Schema 的模型参数。
3. **测试跑通了，开启后台自动运行却抓不到新数据**：检查起点触发器左上角的小时钟图标（Choose where to start），若之前选过“All emails”导致配额耗尽或光标停留在旧时间戳，可在右键触发器后重新指定起始日期点，再点击 `Run once` 刷新游标。
4. **中文字符传到第三方接口变成乱码**：排查 HTTP 模块 Request Content-Type 是否显式声明为 `application/json; charset=utf-8`，若表单提交含特殊符号需套用 `encodeURL()` 函数编码。
