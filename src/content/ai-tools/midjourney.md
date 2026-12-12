---
title: "Midjourney完整使用教程：官方入口、核心功能、注册配置与实操案例"
toolName: "Midjourney"
developer: "Midjourney, Inc."
officialUrl: "https://www.midjourney.com"
category: "AI绘画与图像生成"
platforms: ["Web","Discord（全平台客户端）"]
pricingModel: "纯付费订阅制（Basic / Standard / Pro / Mega 等档位，以官网为准）"
description: "老司机笔记关于Midjourney（Midjourney, Inc.）的独立使用教程，涵盖官方网站、注册安装、账号配置、操作案例、免费与付费区别及故障排查。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Midjourney", "AI绘画与图像生成", "AI工具教程"]
primaryKeyword: "Midjourney使用教程"
secondaryKeywords: ["Midjourney官网入口","Midjourney免费版与付费区别"]
tertiaryKeywords: ["Midjourney怎么注册","Midjourney支持哪些平台","Midjourney常见问题排查"]
lastVerified: "2026-12-12"
---

在 AI 图像生成赛道百花齐放的当下，**Midjourney** 依然稳居商业美学与光影质感的第一梯队。它没有走开源本地折腾的路径，而是依靠 Midjourney, Inc. 持续打磨的审美微调数据集与极其直观的交互控制，成为视觉设计师、插画师与品牌策划团队的首选灵感引擎。随着官方网页端工作台的全面成熟，创作者如今不再被迫忍受 Discord 聊天室刷屏。本篇 **Midjourney 完整使用教程** 将梳理官方入口与账号规则、核心参数命令体系、角色与风格一致性秘籍以及商业落地实操案例。

## Midjourney 审美引擎：从 Discord 指令到 Web 创作台

早期 Midjourney 完全依托 Discord 机器人运行，新人刚进频道常常被海量滚动的他人作品淹没。现在，官方已经把创作重心全面迁回至独立网页端（[https://www.midjourney.com](https://www.midjourney.com)）的 **Create** 界面，同时继续保留 Discord 指令系统以满足老用户的自动化习惯。

在 Web 创作台上，原本需要死记硬背的后缀参数被可视化成了直观的滑块、长宽比拖拽框和图片拖拽槽（Image Prompt / Style Reference / Character Reference）；图片管理也支持类似 Pinterest 的瀑布流浏览、按项目建立 Folders（文件夹）归档以及内置网页端重绘编辑器。无论是直接拖拽垫图，还是对某张成图执行局部修改，全流程均可在浏览器内一站式完成。

## 官方入口、账号体系与纯付费准入规则

与提供每日打卡积分的同类工具不同，Midjourney 执行严格的**纯付费订阅制**（仅在极少数版本大更新期间短暂开放过限时体验，日常无常驻免费额度）。访问官网与完成注册配置的核心路径如下：

1. **官网入口与注册方式**：打开官方唯一主页 [https://www.midjourney.com](https://www.midjourney.com)，点击右下角 Sign In。系统支持使用 **Google 账号**直接授权登录，也支持绑定既有的 **Discord 账号**登录（若你以前在 Discord 买过会员，绑定同一个账号即可无缝继承所有历史图库与残余算力）。
2. **订阅支付与网络环境**：进入 Manage Subscription 页面挑选档位后，支持国际主流信用卡（Visa / Mastercard）及部分 Apple Pay / Link 渠道结算。由于官方服务器与图床位于海外 CDN，国内访问时需保持顺畅稳定的跨境网络连接；建议避免在支付环节频繁更换代理节点地区，以免触发 Stripe 风控拦截扣款。
3. **跨平台协同**：Web 端适配 Windows、macOS 与移动端浏览器；如果偏好在手机端快速发指令出图，则可在 iOS / Android 下载 Discord 客户端并私聊 Midjourney Bot（或者将官方 Bot 邀请进自己建的私人 Discord 服务器，彻底隔绝公共频道刷屏）。

## 核心生成命令与关键后缀参数详解

无论是在 Web 端输入框还是 Discord 的 `/imagine` 指令中，理解 Midjourney 的参数语法都是摆脱“随机抽卡”、实现可控出图的关键。

### 基础出图参数（--ar、--stylize、--chaos、--weird、--no）

- **`--ar`（Aspect Ratio 画幅比例）**：默认输出 1:1 方图。常见电商海报或手机壁纸用 `--ar 9:16` 或 `--ar 3:4`，影视分镜与网页横幅用 `--ar 16:9` 或 `--ar 21:9`。
- **`--stylize` 简写 `--s`（风格化强度，范围 0–1000，默认 100）**：数值越低（如 `--s 50`），模型越死板地听从你的每一个文字描述；数值越高（如 `--s 400` 以上），Midjourney 会主动注入强烈的艺术构图、光影氛围和细节修饰，适合追求视觉惊艳但允许一定自由发挥的场景。
- **`--chaos` 简写 `--c`（发散度，范围 0–100，默认 0）**：决定初次生成的四宫格（Grid）之间差异有多大。当你想探索多种意想不到的构图思路时，加入 `--c 35` 能让四张图呈现完全不同的视角与配色。
- **`--weird` 简写 `--w`（奇异度，范围 0–3000）**：适合超现实主义、怪诞艺术、先锋潮流海报，打破常规大众审美套路。
- **`--no`（负向排除）**：例如生成极简风景时加上 `--no people, text, watermark`，告知模型尽量避开路人、文字或水印元素（注意不要写“without people”这类否定句，模型往往只看到“people”反而画出来）。
- **模型版本切换**：真人摄影与商业质感默认使用 V6.1 系列（`--v 6.1`）；若制作二次元动漫、日系厚涂或潮玩插画，务必切换为专用动漫引擎 `--niji 6`。

### 角色与画风锁定（--cref、--sref 与个性化 --p）

连环画、IP 盲盒设计或电商连续剧情海报最怕人物换个姿势就“整容”，V6 时代引入的三大引用参数彻底扭转了这一痛点：

1. **角色一致性 `--cref <图片URL>` + `--cw <0-100>`**：把你满意的角色正脸图链接放入 `--cref`，模型会锁定这个人物的五官、发型和衣着特征。配合 `--cw`（Character Weight，默认 100）：设为 `--cw 100` 会连同服装一起继承；若你想让同一个角色换一套新衣服出镜，必须把权重降到 `--cw 0` 或 `--cw 20`（只保留面部与发型特征）。
2. **风格参考 `--sref <图片URL 或 数字代码>` + `--sw <0-1000>`**：想复刻某张插画的笔触、胶片颗粒或赛博朋克霓虹调色盘？把参考图丢进 `--sref` 槽位即可迁移画风而不抄袭构图。更有趣的是 `--sref random`，它会每次随机分配一个 10 位数字风格种子码，遇到惊艳画风时记下这串数字，以后随时随地复用同一套视觉语言。
3. **个性化品味码 `--p`（Personalization）**：在官网 Rate Images 页面完成约 200 次图片二选一偏好投票后，系统会为你生成专属的隐式美学模型。出图时加上 `--p`，每一张图都会自动向你的个人审美偏好靠拢，大幅减少提示词调试次数。

### 局部重绘 Vary (Region) 与画面延展操作

出图产生四宫格后，除了常规的 **Upscale（放大高清化）** 与 **Vary (Subtle/Strong)（微调/大幅变体）**，真正用于生产环境修图的是以下三项空间操作：

- **Vary (Region) / Editor 局部重绘**：用套索或矩形笔刷涂抹模特手里的咖啡杯、不合时宜的领带或多余路人，改写提示词框内容即可在保持周边光影完全融合的前提下局部替换物体。
- **Zoom Out（1.5x / 2x / Custom）缩放出图**：原图主体切得太近？向四周等比例扩展画面背景，补全环境叙事。
- **Pan（上/下/左/右平移扩展）**：单向延展画布，把 1:1 的立绘一步步接成长卷或宽银幕横版构图。

## 实操案例：电商主视觉海报与统一 IP 角色三视图制作

下面结合品牌视觉落地场景，演示一套可复用的商业提示词工程流程：

1. **定义品牌 IP 基础形象**：打开 Web 端 Create 栏，输入英文提示词：`A cheerful young designer girl wearing round tortoiseshell glasses, mint green oversized hoodie, holding a ceramic mug, Pixar and clean 3D clay render style, soft studio rim lighting, pure off-white background --ar 3:4 --s 150 --v 6.1`。生成四张后挑选五官最干净、肢体结构无误的一张执行 **Upscale (Subtle)** 放大，右键复制该图直链作为后续种子图。
2. **生成同一角色不同动态与换装**：在第二轮提示词中写入：`Full body shot, the same girl running joyfully on a sunny city street, wearing a yellow windbreaker and white sneakers, dynamic motion blur --cref [刚才的种子图URL] --cw 15 --ar 16:9 --v 6.1`。因为设置了低权重 `--cw 15`，模型成功保住了主角标志性的圆框眼镜与脸型，同时顺利换上了黄色风衣并切换为奔跑全景。
3. **局部精修与排版留白**：如果希望在画面左侧保留大面积纯色空间用于后期在 Photoshop 里加品牌标语，可使用 Web 端 **Editor** 将画面向左侧 `Pan` 延展 30%，并在右侧使用 `Vary (Region)` 擦除背景中杂乱的路牌。
4. **提取风格码批量生产系列配图**：将定稿主图放入 `--sref` 并配合 `--sw 250`，批量生成产品详情页的图标插画与公众号配图，整套物料呈现高度统一的调色与材质语言。

## 订阅档位、GPU 算力模式与隐身模式区别

Midjourney 目前提供 Basic、Standard、Pro 与 Mega 四个主要会员层级。**具体月费与实时配额以官网定价页为准（动态价格待实时核实）**，选型核心在于理解“Fast GPU 小时数”、“Relax 无限慢速队列”以及“隐私权限”三条边界：

| 权益差异项 | Basic（基础档） | Standard（标准档） | Pro / Mega（高阶团队档） |
| :--- | :--- | :--- | :--- |
| **Fast 快速出图算力** | 仅含少量每月快速 GPU 小时数 | 提供适中快速 GPU 配额 | 提供大额度快速算力，并发队列数翻倍 |
| **Relax 无限慢速模式** | **不支持**（额度用完即停或需单买算力） | **支持无限次 Relax 慢速出图** | **支持无限次 Relax 慢速出图** |
| **Stealth Mode（隐身私有模式）** | 不支持（所有出图在官网社区流公开可见） | 不支持 | **支持开启隐身模式，保密商用项目必备** |
| **同时并行任务上限** | 并发任务数受限 | 标准并发 | 高并发（适合批量抽卡筛选） |

## Midjourney、FLUX 与 Stable Diffusion 三强横评

- **Midjourney**：开箱即用的审美天花板，不需折腾显卡和繁杂插件，极短的提示词就能渲染出电影级光影构图；短板是缺乏对人物骨架姿势、精确三视图空间尺寸的像素级控制，且不支持中文原生超精准排版（虽然 V6 已能较好拼写短英文单词，但长段排版依然吃力）。
- **FLUX**：在英文海报排版文字准确度、真实物理摄影质感以及开放生态可控性上表现极佳，配合 ComfyUI 可以免费本地跑图，是 Midjourney 在开源和文字设计领域最强劲的挑战者。
- **Stable Diffusion**：胜在彻底的本地开源掌控力与 ControlNet 空间精密控制（例如严丝合缝按照 CAD 建筑线稿出图、指定精确手部骨骼姿态），适合工业化流水线和隐私要求极高的内部项目，但学习与硬件维护成本高出数倍。

## 常见出图异常与隐私合规排查

1. **提示词里的英文单词拼写混乱或乱码**：V6.1 已经支持英文文字渲染，但必须把需要出现的文字严格放进英文双引号 `""` 内（例如 `a neon sign reading "OPEN 24H"`），且单词数量尽量控制在 3–5 个以内；同时调低 `--stylize`（例如 `--s 50`）能减少艺术变形对字母笔画的干扰。
2. **使用 `--cref` 时人物脸部变模糊或像贴图**：不要用远景全身小图当作 `--cref` 参考图，参考图里人脸占画面比例越大、光线越正，还原度越高；如果直接垫真人照片，由于 Midjourney 对真实人物隐私与相似度存在刻意偏移保护，往往不会 100% 像本人，更适合固定自己创作出来的虚拟角色或二次元 IP。
3. **商业敏感客户项目担心出图泄露**：Basic 与 Standard 用户的每一张图默认都会进入 Midjourney 社区 Explore 流供所有人检索查看提示词；凡涉及未发布新品包装、游戏未公开原画等保密需求，务必升级至支持 **Stealth Mode** 的高阶档位，并在输入框加上 `--stealth` 参数（或开启 Web 端隐身开关）。
4. **Discord 机器人无响应或提示“Interaction failed”**：通常源于本地连接 Discord Gateway WebSocket 握手超时，或者当日服务器处于大规模版本维护期；此时直接切换至 `midjourney.com` Web 端生成通常更加稳定顺滑。
