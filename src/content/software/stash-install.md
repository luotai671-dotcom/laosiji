---
title: "Stash 安装与 iCloud 同步教程：Mac/iPhone/iPad 多端部署与扩展授权"
softwareName: "Stash"
softwareId: "stash"
subSlug: "install"
topicSection: "安装与iCloud同步"
platforms: ["macOS", "iOS", "iPadOS"]
unsupportedPlatforms: ["Windows", "Linux", "Android"]
officialUrl: "https://stash.ws/"
category: "网络与代理软件"
description: "详述 Stash 在 macOS、iOS 与 iPadOS 上的官方下载购买渠道、Mac 网络扩展与 TUN 模式启用、Clash YAML 导入以及跨苹果设备 iCloud 同步配置。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Stash", "macOS", "iOS", "iPadOS", "网络与代理软件", "iCloud同步", "安装教程"]
primaryKeyword: "Stash iOS配置"
secondaryKeywords: ["Stash macOS同步", "Stash如何开启iCloud配置同步", "Stash使用教程"]
tertiaryKeywords: ["Stash支持Windows吗", "Stash macOS网络扩展开启", "Stash怎么导入YAML"]
lastVerified: "2026-12-12"
---

## 苹果生态专属定位与未覆盖系统说明

**Stash** 是一款面向苹果全硬件生态研发的高性能规则代理客户端，底层由 Swift 原生编写，完美融合了 Clash 生态成熟的配置语法与 Surge 系直观的 HTTP 请求监测体系。它能够直接读取常见的 Clash Premium 与 Mihomo YAML 订阅，提供 VLESS、Trojan、Hysteria2、TUIC、WireGuard 等现代协议支持，并针对苹果设备的省电特性与多屏协同体验做了深度优化。

在着手购买和部署之前，必须清楚划分其操作系统的支援边界：**Stash 仅官方支持 macOS、iOS 与 iPadOS（同时延展适配了 Apple TV tvOS）**。**以下三大主流系统明确不受支持：Windows、Linux 与 Android**。开发团队从来没有面向微软、Linux 发行版或安卓设备推出过官方移植版本，也无任何跨平台运行计划。如果需要在 Windows 或 Linux 桌面端沿用同一份 Clash YAML 订阅，应转向 Clash Verge Rev 等桌面软件；安卓设备则应选择 Clash Meta for Android。任何网页声称提供“Stash 电脑 Windows 破解版”或“Stash 安卓汉化 APK”都属于假冒钓鱼程序，务必远离。

## 商店端与桌面独立包的正版获取策略

获取所有产品信息、官方文档与商店直达链接的唯一正统源头为 Stash 官方网站：[https://stash.ws/](https://stash.ws/)。在苹果不同设备形态下，授权获取及安装包类型存在些许差异，需提前知晓。

### 移动端与桌面端授权渠道区别

iOS 与 iPadOS 版本要求系统达到 15.0 及以上，由于政策原因未上架中国大陆区 App Store，需借助非大陆区的 Apple ID 登录商店搜索 **`Stash - Rule Based Proxy`** 完成买断下载（注意移动端与 macOS 桌面版通常是分开独立授权或按官网说明的对应渠道购买）。申请外区苹果账号并利用正规礼品卡自主购入最为稳妥；切忌在设备系统的 iCloud 主设置项登录陌生人共享账号，以防遭到远程锁机勒索。

macOS 端要求运行 macOS 12 Monterey 或更新系统（兼容 Intel 芯片与 Apple Silicon M1–M4 芯片）。除了可以直接在海外区 Mac App Store 购买安装商店版之外，官方还为特定授权用户或测试分支提供官方网站分发的独立 **`.dmg` 安装包**。对于追求稳定自动更新与极简沙盒安全的普通 Mac 用户，推荐优先选择 Mac App Store 版本；若需要在开发环境中更自由地配合外部 CLI 调试或提前体验新协议测试版本，则可考虑官方 `.dmg` 渠道。

### macOS 网络扩展放行与助手权限

将 Stash 首次安装进 Mac 并拖拽至 `/Applications` 目录启动后，它需要借助苹果系统级网络过滤框架来接管进出流量。第一次开启代理总开关或启用增强模式时，系统经常会拦截并弹出安全提示：

1. 点击弹窗提示前往苹果电脑 **系统设置 -> 隐私与安全性**，向下滑动查找“系统软件来自开发者……已被阻拦”或相关网络扩展提示，输入管理员开机密码点击 **允许**。
2. 在新版 macOS（Sonoma / Sequoia 等）中，还需顺手打开 **系统设置 -> 通用 -> 登录项与扩展 -> 网络扩展**，确保 `Stash` 关联的后台网络扩展开关处于点亮激活状态。
3. 如果这台 Mac 曾经装过 ClashX Pro、Surge 或其他安全类网络过滤软件，务必先在系统“网络 -> VPN 与过滤条件”界面确认没有遗留多个相互冲突的过滤项，并避免使用第三方系统清理工具误删 Stash 驻留的后台 Helper 文件。

## 标准 Clash YAML 导入与桌面运行模式切换

Stash 本身属于纯本地工具客户端，启动后无需注册登录任何自建账户系统。整个交互界面围绕顶栏或底栏的 **首页**、**策略**、**规则**、**请求** 与 **设置** 展开。

### 托管订阅拉取及更新容错参数

要让客户端跑起来，第一步是引入包含节点和分流逻辑的 Clash YAML 配置文件：

- 点击首页顶部的配置名称进入 **配置文件（Profiles）** 管理页，选择 **从 URL 下载**，粘贴机场或面板提供的标准 Clash/Stash YAML 订阅链接，输入便于区分的备注名称保存。
- 如果订阅托管源服务器处于被屏蔽状态，直连点击下载超时，可先通过另一台已连通网络的设备下载原始 `.yaml` 配置文件，再利用 Mac 与 iPhone 之间原生的 **隔空投送（AirDrop）** 直接发送到本机，在弹窗选择“用 Stash 打开”完成离线入库。
- 长期使用时，建议点进配置文件的编辑属性检查自动更新周期（通常设为 `86400` 秒即每天刷新一次），确保远端节点发生 IP 或端口轮换后各端能保持同步。注意核实服务商下发链接确实为标准 YAML 格式，若拿到纯 Base64 文本订阅直接导入会触发格式错误。

### Mac 系统代理与虚拟网卡接管范围

在 iPhone 与 iPad 上，Stash 统一通过系统 VPN 隧道接管全部应用流量；而在 **macOS 桌面端**，菜单栏图标下方提供了两种粒度不同的工作模式开关，分别对应不同办公场景：

- **系统代理（System Proxy）**：勾选后会自动把本地监听端口（默认混合端口一般为 `7890`）写入 macOS 的网络偏好设置中。它的优点是零底层路由干扰、极度轻量，Safari、Chrome 以及支持读取系统代理的桌面软件能立即走分流，而公司内网客户端或后台任务互不影响；缺点是终端里的 `git`、`brew`、`curl` 等命令不会主动经过它，除非你在 `~/.zshrc` 手动注入 `export https_proxy=http://127.0.0.1:7890`。
- **虚拟网卡（TUN 模式 / 增强模式）**：当你打开这项开关后，Stash 会通过系统的 `utun` 虚拟网络接口接管整台 Mac 的三层网络流量。此时终端命令行工具、Docker 镜像拉取甚至忽略代理设置的软件都会统一服从你的规则分流，同时配合 `skip-proxy` 或路由排除配置保障局域网 NAS 访问正常。

## 跨设备 iCloud 无缝同步配置实战

在苹果全家桶用户群中，Stash 备受推崇的一大核心生产力特性便是内置的 **iCloud 跨端配置同步**。设想一个常见开发日常：你在 Mac 大屏幕上用 VS Code 舒适地写好了一套精细的覆写文件（`.stoverride`）、调整了自建规则分组图标并导入了两份订阅，几秒之后拿起桌上的 iPhone 或包里的 iPad，里面已经一模一样自动更新妥当，彻底免去手机小屏搓代码、反复二维码扫描导入配置的繁琐劳作。

开启与维护稳定同步的实操清单如下：

1. **前置安全核查**：确保你的 Mac、iPhone 与 iPad 登录的是同一个归属自己的 Apple ID，并且该账户已经强制开启了苹果官方的 **双重认证（Two-Factor Authentication）**，并在系统设置的“使用 iCloud 的 App”列表中确认开启了 **iCloud 云盘（iCloud Drive）**。
2. **启用客户端同步开关**：分别打开各个设备上的 Stash，进入 **设置 -> iCloud 同步**，拨动开关将其激活。如果之前某台设备上已经存在同名的旧测试配置文件，建议开启同步前先做一次本地副本导出备份，避免冲突覆盖。
3. **验证同步覆盖范围**：一旦激活，Stash 会将你的主配置 YAML、自己挂载的 `.stoverride` 覆写规则文件、本地 JS 脚本资源以及策略组图标包一并托管至加密的个人 iCloud 容器内。需要留意的是，不同设备在某策略组里手动切换的“当前选中节点”通常支持本地独立记忆或按设置同步，方便出现“电脑固定走高速研发线路、手机外出走低功耗稳连线路”的灵活差异化搭配。
4. **避免多端并发写入冲突**：若在 Mac 端刚通过本地编辑器修改配置保存，请留出数秒钟等待菜单栏云同步指示稳定后再去手机端切换应用，防止 iCloud Drive 生成 `xxx (冲突副本)` 造成配置混乱。另外，如果在手机端突然发现最新修改的规则没有如期下发，可进入 iPhone 系统“设置 -> Apple ID -> iCloud -> 使用 iCloud 的 App”中确认 Stash 开关处于打开状态，同时在手机有网络时进入 Stash 配置文件列表下拉手动触发一次云端刷新检查。长期跨端维护还建议每隔一两个月在 Mac 端把关键主配置与自写 `.stoverride` 文件打包备份到本地加密磁盘，形成“iCloud 实时同步 + 本地冷备份”的双重保障体系。本文多端部署与同步指南最后核实日期为 `2026-12-12`。
