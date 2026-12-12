---
title: "n8n完整使用教程：官方入口、核心功能、注册配置与实操案例"
toolName: "n8n"
developer: "n8n GmbH"
officialUrl: "https://n8n.io"
category: "AI自动化与智能体"
platforms: ["Docker / Linux / macOS / Windows（自托管）","n8n Cloud Web"]
pricingModel: "开源自托管核心免费（Sustainable Use License）；官方 Cloud 按执行次数订阅"
description: "老司机笔记关于n8n（n8n GmbH）的独立使用教程，涵盖官方网站、注册安装、账号配置、操作案例、免费与付费区别及故障排查。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["n8n", "AI自动化与智能体", "AI工具教程"]
primaryKeyword: "n8n使用教程"
secondaryKeywords: ["n8n官网入口","n8n免费版与付费区别"]
tertiaryKeywords: ["n8n怎么注册","n8n支持哪些平台","n8n常见问题排查"]
lastVerified: "2026-12-12"
---

## 认识 n8n：面向开发者与极客的可自托管自动化引擎

这篇 **n8n 完整使用教程** 面向希望兼顾可视化编排与工程自主权的读者。在众多自动化工具里，**n8n** 占据着一个极为独特的生态位：它既拥有类似商业 SaaS 的拖拽式画布体验，又允许你在自己的服务器或本地电脑上通过容器完整私有化运行，同时还原生集成了基于 LangChain 的 **AI Agent 节点体系**。由德国团队 **n8n GmbH** 打造的这套工作流引擎，最初就是为了解决传统无代码平台“黑盒运行、按步骤昂贵计费、复杂逻辑写起来憋屈”的痛点。

如果你既想把飞书、Notion、Gmail、Slack、MySQL 等数以百计的服务串起来，又希望在流程中途随时插入一段 JavaScript 或 Python 代码清洗 JSON，甚至把本地大模型与向量数据库接入作为智能体记忆体，那么 n8n 往往比纯 SaaS 自动化工具更顺手。

## 官方入口、GitHub 仓库与两种运行形态

- **官方入口主站**：[https://n8n.io](https://n8n.io)（文档中心与模板市场均在官网顶栏直达）
- **运行形态选择**：
  1. **n8n Cloud（官方托管云）**：直接在官网注册即可在浏览器中使用，省去运维服务器、SSL 证书和 Webhook 公网穿透的麻烦，适合想快速验证工作流或不想管后端维护的小团队。
  2. **Self-hosted（开源自托管）**：支持 Docker、npm 全局运行以及 Kubernetes 集群部署。国内网络直连自托管实例本身完全畅通；仅当你的工作流需要调用 OpenAI、Claude、Telegram 或 Google Workspace 等海外 API 时，才需要在宿主机或容器网络层配置相应的代理环境变量。

## Docker Compose 私有化部署与初始注册配置

### 1. 官方云端注册与自托管初始化区别

如果选择 **n8n Cloud**，访问 `https://n8n.io` 点击注册，使用邮箱或 GitHub/Google 账号即可创建一个带独立二级域名（如 `xxx.app.n8n.cloud`）的实例。而对于大多数技术用户，更推荐在本地电脑或一台轻量级云服务器上部署自托管版。首次打开自托管 Web 界面时，系统会引导你填写邮箱、姓名与高强度密码以创建 **Owner 管理员账号**，所有凭证加密存储在本地 SQLite 或外接 PostgreSQL 数据库中。

### 2. Docker 启动关键环境变量

在生产环境部署 n8n 时，务必在 `docker-compose.yml` 中配置好以下三类核心参数，避免后续回调出错：
- `WEBHOOK_URL`：填写绑定了 HTTPS 的公网域名（例如 `https://n8n.yourdomain.com/`），否则第三方平台回调 Webhook 和 OAuth2 授权时会指向内网 `localhost` 导致失败。
- `GENERIC_TIMEZONE`：显式设为 `Asia/Shanghai`，确保 Schedule Cron 定时任务按北京时间准确触发。
- `N8N_ENCRYPTION_KEY`：固定一段随机加密密钥并妥善备份。n8n 用它加密所有 API Key 与数据库密码，一旦更换容器且未保留该密钥，原有凭证将全部失效。

## n8n 核心功能、节点体系与 LangChain AI Agent 架构

### 触发器节点：Webhook、Cron 与轮询监听

每条 n8n 工作流都必须由一个 Trigger 节点启动。高频使用的包括：接收外部 POST/GET 请求的 **Webhook 节点**（常用于对接企业微信机器人、表单提交或支付回调）、按固定周期执行的 **Schedule Trigger**，以及监听 Gmail 新邮件、GitHub Issue 更新或 Postgres 新行插入的应用触发器。

### AI Agent、Memory 与 Tool 子节点的连接逻辑

n8n 内置的 **AI Agent 节点** 并非孤立的黑盒，而是采用主节点下方挂载四个子节点插槽的直观拓扑：
- **Chat Model**：接入 OpenAI、Anthropic Claude、Google Gemini、DeepSeek 或本地 Ollama。
- **Memory**：配置窗口缓冲记忆（Window Buffer Memory）或接入 Postgres/Redis，实现跨轮次上下文保存。
- **Tool**：可以把任意 HTTP Request、数据库查询、甚至“另一条封装好的 n8n 子工作流（Call n8n Workflow Tool）”暴露给 Agent 自主决策调用。
- **Output Parser**：强制大模型输出符合 JSON Schema 规范的结构化字段，便于下游节点直接读取。

### Code 节点与 Expressions 数据表达式技巧

n8n 最受工程师青睐的功能在于它不强迫你用几十个低效的图形节点拼字符串。在任何节点参数框内切换至 **Expression** 模式，即可使用 `{{ $json.body.email }}` 语法动态引用上游数据，或调用内置的 `$now`、`.split()` 等函数。如果遇到嵌套数组重构或加解密签名计算，直接拖入一个 **Code 节点**，用十几行 JavaScript 或 Python 就能一步到位处理完整个数据列表。

## 实操案例：搭建带知识库检索的工单自动分拣与回复流

下面以“接收客户邮件工单 -> AI 检索产品文档并起草回复 -> 人工确认后发信”为例，拆解 n8n 的标准构建方法：

1. **触发与文本标准化**：拖入 **Gmail Trigger** 监听带“Support”标签的未读邮件，后接一个 **Set（Edit Fields）节点**，只保留发件人邮箱、邮件主题与纯文本正文，剔除冗长的 HTML 签名字串以节省大模型 Token。
2. **搭建 RAG Tool 与 AI Agent**：拖入 **AI Agent** 节点，Chat Model 挂接 DeepSeek 或 GPT 模型；在 Tool 插槽中连接 **Vector Store Retriever**（预先通过另一条工作流把产品 FAQ 切块存入 Qdrant 或 Supabase 向量库）。在 Agent 的 System Prompt 中明确规定：“仅依据检索到的文档片段作答；若文档未提及，则输出需要转人工标记”。
3. **条件分支（If 节点）路由**：使用 **Structured Output Parser** 让 Agent 返回 `{"needHuman": boolean, "draftReply": string, "category": string}`。随后接入 **If 节点**：若 `needHuman` 为 `false`，自动调用 Gmail 节点创建草稿或发送；若为 `true`，则调用飞书/Slack 节点把工单摘要与草稿推送给值班客服群。
4. **测试与激活发布**：点击画布底部的 **Test Workflow** 单步观察每个节点右侧的 Input/Output JSON 视图，确认字段映射无误后，拨动右上角 **Active** 开关使工作流进入后台常驻运行。

## n8n Cloud 与自托管版本差异及动态定价说明

n8n 采取 **开源核心自托管免费（遵循 Sustainable Use License 协议）+ 官方 Cloud 订阅制** 的双轨模式：
- **自托管社区版**：核心工作流引擎、400+ 官方节点、AI Agent 节点及社区节点不限执行次数，只需承担自己的服务器资源开销；但若企业需要多环境 Git 版本同步、SSO 单点登录、外部密钥库或审计日志等高阶治理能力，则需联系官方购买 Enterprise 授权。
- **n8n Cloud**：按每月工作流**执行次数（Executions）**与活跃工作流数量划分档位（注意：在 n8n 中，一次完整的流程运行无论内部包含 3 个节点还是 50 个节点，只计作 1 次 Execution，这与按单步操作数计费的平台截然不同）。**具体月费与实时配额以官网定价页为准（动态价格待实时核实）**。

## 与 Make、Dify 的工程取舍对比

在 **AI自动化与智能体** 选型时，很多人会在 n8n、Make 与 Dify 之间犹豫：
- **对比 Make**：Make 的界面对非技术运营人员更友好，SaaS 预设模板丰富；但 Make 按单个模块操作次数（Operations）扣费，遇到循环百次的数组很容易瞬间耗尽额度，且无法私有部署在内网。n8n 自托管成本极低，且 Code 节点与数据流调试体验远胜纯无代码平台。
- **对比 Dify**：Dify 专精于 LLM 应用本身（Prompt 工程、RAG 文档切片管理、开箱即用的 Web 对话前端），而 n8n 强在“跨外部系统的动作执行与业务集成”。实践中常见组合是：**用 Dify 维护复杂知识库并暴露 API，再由 n8n 负责定时任务、Webhook 监听与多系统读写联动**。

### 凭证安全与子工作流模块化治理

当团队在 n8n 中沉淀了二十条以上生产级流水线后，强烈建议善用 **Execute Workflow（子工作流调用）** 将“发送企业告警通知”“统一清洗手机号格式”或“调用大模型提取标签”等高频逻辑抽离成公共子模块。这样一旦告警渠道从钉钉切换成飞书，只需修改子工作流一处节点，所有上游主流程即可同步生效。同时，日常备份应当定期导出工作流 JSON 定义并同步备份加密环境变量，避免宿主机磁盘损坏导致长期积累的编排资产付诸东流。对于需要多人协作评审变更的研发团队，还可结合社区脚本定期将工作流 JSON 推送至 Git 仓库做版本留痕与回滚审计。

## 部署与运行期故障排查清单

1. **Webhook 监听测试正常，激活后外部却请求超时**：检查自托管反向代理（如 Nginx 或 Caddy）是否正确透传了 `Host`、`X-Forwarded-Proto` 请求头，并确认环境变量 `WEBHOOK_URL` 与实际访问协议（HTTPS）一致，同时留意测试模式路径（`/webhook-test/`）与正式激活路径（`/webhook/`）的区别。
2. **OAuth2 连接 Google / Notion 提示 `redirect_uri_mismatch`**：去对应开发者后台核对回调地址是否完整复制了 n8n Credentials 弹窗给出的 URL，确保域名末尾没有多余斜杠或协议混用。
3. **处理大文件或海量数据时容器 OOM 崩溃**：n8n 默认将中间节点的二进制文件存放在内存中，可在环境变量中设置 `N8N_DEFAULT_BINARY_DATA_MODE=filesystem` 将二进制缓存落盘，或把大列表拆分为子工作流分批执行（Execute Sub-workflow）。
4. **AI Agent 死循环或重复调用同一个 Tool**：在 Agent Options 中限制 `Max Iterations`（最大推理步数，建议设为 5–8），并在 Tool 描述（Description）里写清该工具的输入格式与适用边界，减少模型误判。
