---
title: "Sing-box 全平台安装与配置指南：SFI/SFM/SFA 图形端与桌面命令行部署"
softwareName: "Sing-box"
softwareId: "sing-box"
subSlug: "install"
topicSection: "全平台安装与配置"
platforms: ["Windows", "macOS", "Linux", "iOS", "Android", "iPadOS"]
unsupportedPlatforms: []
officialUrl: "https://sing-box.sagernet.org/"
category: "网络与代理软件"
description: "覆盖 Sing-box 在 Windows、macOS、Linux、iOS、Android 与 iPadOS 全六大平台的官方获取渠道、图形端 SFI/SFM/SFA 与桌面 CLI 服务部署流程。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Sing-box", "网络与代理软件", "Windows", "macOS", "Linux", "iOS", "Android", "iPadOS", "全平台安装"]
primaryKeyword: "Sing-box全平台安装"
secondaryKeywords: ["Sing-box使用教程", "iOS SFI与macOS SFM配置同步", "Sing-box JSON配置"]
tertiaryKeywords: ["Windows怎么安装Sing-box", "Linux部署sing-box服务", "SFA安卓版下载"]
lastVerified: "2026-12-12"
---

## 全六大平台客户端形态矩阵与交付差异

**Sing-box** 由 SagerNet 团队发起并持续开发，是一套以结构严谨的纯 JSON 配置为核心驱动力的现代通用代理平台。在生态覆盖面上，Sing-box 官方体系毫无保留地覆盖了 **Windows、macOS、Linux、iOS、Android 与 iPadOS 全部六大主流操作系统**（`unsupportedPlatforms` 为空，无任何受限的桌面或移动平台）。

然而，新手在动手装机前最容易产生的误区，是以为六大平台都有一模一样的官方可视化面板。实际上，官方针对不同系统采取了差异化的交付策略：针对苹果全家桶与安卓移动端，官方维护了原生图形界面的独立客户端，分别命名为 **SFI（iOS/iPadOS）**、**SFM（macOS）** 与 **SFA（Android）**；而在 **Windows 与 Linux** 两大开放桌面及服务器环境下，官方仓库主要交付高性能无界面的 `sing-box` 二进制核心及各发行版系统软件包。若希望在 Windows 或 Linux 上获得开箱即用的图形托盘体验，用户通常选择基于同款内核封装的第三方壳程序，或者直接搭配官方的 CLI 守护服务与 Web 控制面板协同工作。

## 苹果与安卓官方商店获取及独立包安装

所有官方客户端及内核文档的唯一溯源入口为官方网站 [https://sing-box.sagernet.org/](https://sing-box.sagernet.org/) 以及官方 GitHub 组织 `SagerNet/sing-box`。移动端与苹果桌面端的安装过程十分直接，主要需注意商店区域与签名来源。

### iPhone、iPad 与 Mac 商店版/独立版抉择

在 iOS 与 iPadOS 端，系统版本需达到 15.0 及以上。由于中国大陆区 App Store 未提供该工具，需先在 App Store 内部切换至海外区账号，搜索全称 **sing-box VT** 即可免费获取（注意核对官方关联开发者名称 `Sekai Network`，切勿将他人的共享账户登录进系统顶部的 iCloud 设置里，以免触发远程锁机风险）。安装完成后打开应用，初次进入主面板会看到底部或侧边导航的 **Dashboard（仪表盘）**、**Profiles（配置）** 与 **Logs（日志）** 三个主入口；在尚未导入任何可用 JSON 配置文件之前，仪表盘顶部的总开关处于灰色不可启动状态。首次开启隧道时，iOS 和 iPadOS 均会弹出系统级“添加 VPN 配置”安全确认，必须验证面容 ID、触控 ID 或设备数字密码授权创建 `NetworkExtension` 通道。

在 macOS（要求 macOS 13 Ventura 或更高版本，完美支持 M 系列芯片与 Intel）上，**SFM** 提供了两条获取路线：

- **Mac App Store 商店版**：优势在于能够原汁原味打通苹果系统级的 iCloud Drive 配置云同步，且随商店后台自动推送静默升级，沙盒隔离安全性高。适合日常使用苹果全家桶、追求多设备配置一致且不想频繁手动更新客户端的用户。
- **GitHub Releases 独立签名版（`.dmg`）**：适合深度开发者使用。独立版不受商店沙盒的某些网络接口限制，在开启系统代理联动、调用外部路由脚本或配合命令行开发工具协同运行时的权限自由度更高。将应用拖入“应用程序”文件夹后首次启动，若系统提示需要激活网络扩展组件，前往“系统设置 -> 隐私与安全性”点击允许放行，并在“登录项与扩展 -> 网络扩展”中确认对应开关保持开启即可。

### 安卓 SFA 客户端获取与权限初始化

Android 设备（要求 Android 5.0 及以上，建议 Android 8.0+）的官方原生端为 **SFA**。最省心的下载渠道是 Google Play 商店，能够确保始终获得官方签名自动更新；国内无谷歌框架的手机可前往官方 GitHub Releases 页面下载 `SFA-x.x.x-universal.apk` 或根据手机 CPU 选型 `arm64-v8a` 版本，开源社区用户亦可从 F-Droid 仓库获取由源码构建的纯净包。

安装打开 SFA 后，强烈建议在开始导入配置前顺手完成两项本地权限铺垫：进入软件 **Settings -> Per-app Proxy**，按需切换为白名单或黑名单模式排除掉本地金融与支付软件，减轻隧道负担；同时前往安卓系统应用管理，把 SFA 的电池优化设为“无限制”，保留常驻通知栏权限，防止熄屏后 VPN 服务被国产 ROM 内存清理机制误杀。

## 桌面命令行内核在 Windows 与 Linux 的系统级部署

与苹果、安卓开箱即用的图形客户端不同，Windows 和 Linux 官方提供的 `sing-box` 二进制文件本质上是纯命令行引擎。将其部署为随开机自动唤醒的系统级后台服务，远比每次手动开一个黑框终端运行更为优雅可靠。

### Linux 软件源安装与 systemd 托管守护

在 Debian、Ubuntu、Fedora 或 Arch Linux 桌面及软路由主机上，无需每次手动下载压缩包替换二进制，官方提供了完整的标准软件仓库源。按照官网文档导入 GPG 密钥与源地址后，使用 `apt install sing-box` 或 `dnf install sing-box` 即可一键安装并纳入系统包管理器更新队列。

安装程序会自动创建 `/etc/sing-box/config.json` 默认路径以及对应的 `systemd` 服务单元。部署你自己的配置后，执行以下命令校验语法、激活自启并追踪运行状态：

```bash
sudo sing-box check -c /etc/sing-box/config.json
sudo systemctl enable --now sing-box
sudo journalctl -u sing-box -f
```

若配置中开启了 `tun` 虚拟网卡且非 root 用户启动，官方包配置的 systemd service 已预置 `CAP_NET_ADMIN` 与 `CAP_NET_BIND_SERVICE` 权限能力，能够直接接管主机流量而无需赋予整个进程过高的全局 root 权限。

### Windows TUN 运行库准备与后台服务化

Windows 10/11（64 位 `amd64` 或 `arm64`）用户前往 GitHub Releases 下载 `sing-box-x.x.x-windows-amd64.zip` 解压到全英文路径文件夹（例如 `C:\Tools\sing-box\`）。切忌将程序丢进带有中文用户名、空格或受严格保护的 `System32` 目录中，否则后续生成缓存数据库 `cache.db` 或输出日志时容易碰到路径解析异常或写入拒接报错。如果希望使用透明接管的 `tun` 入站模式，必须在同级目录中放置与当前系统架构匹配的 **`wintun.dll`** 动态库文件（可从 Wintun 官网下载压缩包提取对应 `amd64` 或 `arm64` 版本，若缺失该库，启动带有 `tun` 入站的配置会直接抛出网卡驱动加载失败）。

日常运行时，先以普通终端运行 `.\sing-box.exe check -c config.json` 确保配置零报错，再使用管理员权限的 PowerShell 执行 `.\sing-box.exe run -c config.json` 即可拉起虚拟网卡。为了摆脱前台窗口被误关的烦恼，工程实践中最稳妥的方式是借助开源工具 **NSSM** 或 Windows **任务计划程序（Task Scheduler）** 将该命令注册为“使用最高权限运行且登录前即后台启动”的 Windows 服务。如果同时在电脑上运行其他安全卫士或网络防火墙软件，记得把 `sing-box.exe` 加入进程信任名单，避免虚拟网卡的路由注入动作被当作异常劫持拦截。

对于不喜欢折腾系统服务封装但希望只代理浏览器的 Windows 轻度用户，也可以将 JSON 入站替换为 `mixed`（混合 HTTP/SOCKS5 本地监听端口，如 `127.0.0.1:2080`），配合标准用户权限即可静默在后台启动，随后在浏览器代理扩展或系统代理设置中手动填入对应回环端口，完全不需要触发管理员 UAC 提权弹窗。

## 配置文件导入、跨端同步与面板对接

Sing-box 不内置服务器节点，所有行为均由标准 JSON 配置文件定义。需特别注意 JSON 格式极其严格：不支持注释（官方部分扩展解析允许有限注释但仍建议写标准 JSON），且最后一个属性后面绝对不能多出一个逗号，否则全盘解析失败。

### JSON 合法性预检与远程订阅拉取

在 SFI、SFM 与 SFA 图形端内，进入 **Profiles（配置）** 页点击 **New Profile**：

- 若服务商已原生提供 sing-box 格式的订阅 URL，将类型选为 `Remote`，填入链接并设定 `Auto Update Interval`（如 `1440` 分钟），客户端便会自动定时刷新节点列表。
- 若只有普通代理分享链接或 Clash 订阅，切忌把敏感订阅地址扔到陌生网页端做在线转换，建议利用本地部署的开源转换器（例如自托管 `sub-store`）生成干净的 JSON 配置文件后再通过 `Local -> Import` 载入。每次手动修改 JSON 后，先在桌面用 `sing-box check -c config.json` 校验一次，比直接塞进手机看到闪退再抓瞎省事得多。

### 借助 iCloud 与 Clash API 统一管理多端

在苹果生态用户最青睐的协同工作流中，只要在 **SFM（Mac）** 和 **SFI（iPhone/iPad）** 创建配置时把存储类型选择为 **iCloud**，你在 Mac 上用代码编辑器修改并校验完 JSON 配置保存后，手机端几秒钟内就会自动拿到完全一致的最新版配置文件。

而在无图形界面的 Windows 或 Linux 命令行环境下，只要在 JSON 配置内开启 `experimental.clash_api`，绑定 `external_controller` 到本地回环端口 `127.0.0.1:9090` 并设好高强度 `secret` 密码，再配置本地静态面板路径 `external_ui`，打开任意现代浏览器访问 `http://127.0.0.1:9090/ui` 即可拥有实时连接监控、策略组手工测速切换和分流规则命中检索界面，获得与桌面图形软件完全媲美的可观测性。本文部署细则最后核实日期为 `2026-12-12`。
