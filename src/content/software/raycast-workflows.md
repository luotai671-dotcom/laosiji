---
title: "Raycast 窗口分屏管理、Script Commands 自定义脚本与高频扩展实战"
softwareName: "Raycast"
softwareId: "raycast"
subSlug: "workflows"
topicSection: "窗口分屏与脚本扩展"
platforms: ["macOS", "iOS"]
unsupportedPlatforms: ["Linux", "Android", "iPadOS"]
officialUrl: "https://www.raycast.com/"
category: "系统与效率软件"
description: "深度剖析如何用 Raycast 内置窗口管理完全替代付费分屏软件，从零编写带动态参数的 Bash/Python Script Command，并精选开发者扩展生态。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Raycast", "窗口管理", "Script Commands", "macOS自动化", "效率扩展"]
primaryKeyword: "Raycast窗口分屏与脚本扩展"
secondaryKeywords: ["Raycast窗口分屏快捷键", "Raycast Script Command编写", "Raycast扩展商店推荐"]
tertiaryKeywords: ["Mac替代Magnet免费分屏", "Raycast Quicklinks传参", "Raycast脚本权限报错排查"]
lastVerified: "2026-12-12"
---

## 从启动器跃迁为系统调度台：适用平台说明

当用户把应用快速启动和剪贴板检索习惯内化后，**Raycast** 真正拉开与同类工具代差的能力开始显现——它无需额外后台守护进程就能直接接管多屏窗口布局，还能把任意一段本地 Shell 或 Python 脚本变成拥有精致界面的系统指令。

### macOS 与 iOS 的扩展执行权限差异

在构建复杂自动化工作流前，仍需准确把握设备支持范围。依据 [Raycast 官网](https://www.raycast.com/) 定位，全功能的窗口分屏调度、自定义本地脚本（Script Commands）以及社区 React/TypeScript 插件商店均运行在 **macOS 桌面环境**；而官方配套的 **iOS 端** 侧重于随身便签、Snippets 呼出与参数化 Quicklinks 访问，并不具备直接调度本地操作系统脚本或移动系统应用窗口的底层权限。

### 不受支持的平台清单

同时必须重申平台边界：**Linux、Android 与 iPadOS 均明确不受 Raycast 官方支持**，目前无任何上述三系统的客户端或扩展兼容层；至于 Windows 桌面系统，其具体可用状况遵循官网实时发布状态（macOS 为主力稳定版，iOS 提供伴侣端；Windows 版以官网实时发布状态为准），因此在本地编写跨设备脚本工作流时，切勿假定可以在 Linux 笔记本或安卓平板上直接复用 Raycast 的指令体系。

## 零第三方软件实现极致窗口分屏管理

尽管 macOS 近年在系统原生层面补上了基础边缘贴靠拖拽，但对于追求“双手不离键盘”的工程师而言，纯快捷键分屏依然不可替代。Raycast 内建的 **Window Management** 模块免费提供三十余种精细窗口变换指令，足以让 Magnet、BetterSnapTool 或 Rectangle 退出你的开机启动项。

### 核心分屏指令与多显示器跨屏热键表

打开 Raycast 设置进入 **Extensions -> Window Management**，你会看到完整动作列表。不需要把所有动作都绑上复杂热键，优先为日常出现频率最高的六组操作分配一套符合空间直觉的快捷键组合（推荐以 `Ctrl + Opt` 或 `Hyper Key` 作为前导修饰键，避免和编辑器原生键位打架）：

| 窗口动作指令 | 推荐全局快捷键 | 适用高频场景 |
| :--- | :--- | :--- |
| **Left Half**（左半屏） | `Ctrl + Opt + ←` | 左侧放置文档教程或浏览器 |
| **Right Half**（右半屏） | `Ctrl + Opt + →` | 右侧放置终端或代码编辑器对比阅读 |
| **Maximize**（最大化铺满） | `Ctrl + Opt + ↑` | 专注编码或全幅查看长数据表格（非苹果原生全屏桌面切换） |
| **Almost Maximize**（留白居中大窗） | `Ctrl + Opt + Return` | 四周保留适度视觉喘息边距，比贴死屏幕边缘更耐看 |
| **Center**（屏幕居中不变尺寸） | `Ctrl + Opt + C` | 把歪斜在角落的小窗口一键拎回视觉中心 |
| **Next Display**（抛向下一块外接屏） | `Ctrl + Opt + Space` | 笔记本外接带鱼屏时一键把会议软件扔去副屏 |

另外，强烈建议同时调整下方的 **Window Management Gap**（窗口间隙）选项，给屏幕贴靠保留 `8px` 到 `12px` 的细微缝隙，这样在多窗并排工作时不仅能清晰辨识各自边界，视觉美观度也大幅提升。

### 构建不依赖额外常驻进程的布局习惯

与早期分屏软件必须单独占用一个状态栏图标、消耗几十兆常驻内存不同，Raycast 的窗口引擎完全复用同一个主体进程，且在每次按下方向热键时还能连续按两次实现尺度轮转（例如连续触发左半屏时在 1/2、1/3、2/3 宽度之间优雅切换，需开启对应 Cycle 选项）。此外，使用内置的 `Make Larger` / `Make Smaller`（如绑定 `Ctrl + Opt + +/-`）可以在不碰触鼠标拖拽窗口边框像素级微调边缘的痛苦操作下，以固定步长快速调整当前焦点软件的宽高比例。

## 编写你的第一条 Raycast Script Command 脚本

虽然官方 Store 已经汇集了上千款 TypeScript 开发的精美扩展，但在日常办公或运维开发里，你常常只需要把一段三十行的本地 `bash`、`python3` 或 `osascript` 脚本封装成一条命令。Raycast 专门为此设计了零编译门槛的 **Script Commands** 机制。

### 元数据注释头规范与四种输出模式

你只需在本地新建一个存放脚本的文件夹（例如 `~/Scripts/raycast/`），并在 Raycast 设置的 **Extensions -> 添加脚本目录（Add Script Directory）** 中关联该文件夹。任何带有特定注释头部（Meta Comments）与可执行权限（`chmod +x`）的脚本都会自动出现在全局搜索列表里。

最关键的是 `@raycast.mode` 参数，它决定了脚本跑完后的交互反馈形态：

1. **`silent`**：后台静默执行完仅在屏幕底部弹出一条一闪而过的 Toast 轻提示，适合切换本地代理、重启网卡或清理临时构建目录。
2. **`compact`**：结果直接以单行摘要呈现在主面板下方状态栏，适合查询当前公网出口 IP、汇率或本地容器运行总数。
3. **`fullOutput`**：打开一个独立大窗等宽字体输出完整标准终端日志，适合查看 `git status` 概览、端口占用表或 JSON 格式化校验。
4. **`inline`**：直接嵌入面板首页指令行右侧实时刷新数值（搭配 `@raycast.refreshTime` 定时参数，可做轻量服务器负载小组件）。

### 接收动态参数的 Bash 与 Python 实战案例

下面以一个极其实用的运维排查脚本为例：输入本地任意端口数字，一键查出正在占用该端口的进程 PID 并显示进程详情。新建 `check-port.sh` 并写入如下内容：

```bash
#!/bin/bash

# Required parameters:
# @raycast.schemaVersion 1
# @raycast.title 查询端口占用进程
# @raycast.mode fullOutput

# Optional parameters:
# @raycast.icon 🔌
# @raycast.argument1 { "type": "text", "placeholder": "输入端口号例如 8080" }
# @raycast.packageName DevOps Utils

PORT="$1"
echo "正在扫描本地 TCP 端口 :$PORT 的监听进程..."
echo "----------------------------------------"
lsof -nP -iTCP:"$PORT" -sTCP:LISTEN || echo "当前端口未被任何进程监听。"
```

保存后在终端执行一次 `chmod +x ~/Scripts/raycast/check-port.sh`。随后按下 `Cmd + Space` 敲入 `查询端口占用进程` 再敲 `Tab`，即可在输入框右侧填上 `3000` 或 `53317` 回车，无需打开 iTerm2 就能瞬间看清是谁卡死了开发端口。同样地，把首行 Shebang 换成 `#!/usr/bin/env python3`，就能用 Python 标准库轻松对接企业内部 Webhook、解析 YAML 或批量重命名剪贴板路径。

## Quicklinks 参数化搜索与社区扩展商店精选

对于不需要写代码的纯网页聚合需求，Raycast 的 **Quicklinks（快速链接）** 是比浏览器书签快十倍的存在。只需在链接 URL 中嵌入 `{argument name="关键词"}` 占位符，例如把 GitHub 代码搜索设为 `https://github.com/search?q={argument}&type=code`，以后不用先打开浏览器再找搜索框，随时在桌面呼出 Raycast 输入 `ghs` 紧接着打下函数名回车，浏览器就会直接带着查询结果标签页弹出到眼前。

### 开发者高频扩展组合推荐

打开内置命令 `Store` 即可浏览社区开源审核上架的扩展插件（全量免费安装）。以下五款扩展在技术人群中复购率最高：

- **Kill Process**：直接列出按 CPU 或内存占用来排序的实时进程清单，遇到卡死的 Electron 应用或僵尸构建进程时直接敲回车 `Force Kill`，省去打开活动监视器翻找的过程。
- **Homebrew**：无需切到终端，直接在面板里检索 Formula/Cask、查看详情、一键安装或批量触发 `brew upgrade` 升级，并实时汇报过时软件包数量。
- **Color Picker**：调用 macOS 原生取色放大镜吸取屏幕任意像素色彩，自动把 HEX/RGB/HSL 值存进历史并附带一键复制。
- **Visual Studio Code**：自动索引全部最近打开过的 VS Code 工作区、远程 SSH 工程甚至 Dev Containers，选中回车直接拉起对应工程窗口。
- **Tailscale**：随时在面板内一键查看组网节点在线 IP 状态、复制内网域名或切换 Exit Node 出口，不必鼠标去顶部菜单栏细小图标里点按。

### 脚本权限报错与沙盒隔离排查

自定义脚本在实际运行中最常撞见的拦路虎是 `command not found`（例如脚本里调用了 `node`、`jq` 或 `brew` 装的命令却报找不到）。原因在于 macOS 图形桌面应用启动子进程时默认不加载你在 `~/.zshrc` 里自定义的交互式 `PATH`，它只认基础系统路径 `/usr/bin:/bin`。解决办法非常简单：在脚本前几行显式写上完整的二进制绝对路径（如 `/opt/homebrew/bin/jq`），或者在脚本开头主动追加一句 `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"`，即可一劳永逸消除环境断层。

如果尚未完成快捷键让位和核心内建功能配置，建议结合前一篇 [安装与基础效率配置](/software/raycast/install/) 一同调优，或返回 [Raycast 专题主页](/software/raycast/) 查看完整知识地图。
