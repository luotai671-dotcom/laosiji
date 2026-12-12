---
title: "LocalSend 局域网文件互传完整使用教程：官方获取、系统要求、配置流程与排错指南"
softwareName: "LocalSend 局域网文件互传"
platforms: ["Windows","macOS","Linux","iOS","Android","iPadOS"]
unsupportedPlatforms: []
officialUrl: "https://localsend.org/"
category: "跨平台文件传输工具"
description: "老司机笔记关于LocalSend 局域网文件互传的全平台独立教程，涵盖官方获取渠道、系统要求、安装配置、实操案例及明确的不支持平台说明。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["LocalSend 局域网文件互传","跨平台文件传输工具","Windows","macOS","Linux","iOS","Android","iPadOS"]
primaryKeyword: "LocalSend 局域网文件互传使用教程"
secondaryKeywords: ["LocalSend 局域网文件互传官方下载","LocalSend 局域网文件互传配置指南"]
tertiaryKeywords: ["LocalSend 局域网文件互传支持哪些系统","LocalSend 局域网文件互传安装步骤","LocalSend 局域网文件互传常见问题排查"]
lastVerified: "2026-12-12"
---

## LocalSend 局域网传输协议与全平台零障碍设计

苹果用户习以为常的“隔空投送（AirDrop）”一旦碰上 Windows 台式机、Android 手机或 Linux 开发机就会彻底失灵；而如果借助微信“文件传输助手”或网盘中转几百兆的视频和工程包，不仅被强行限速、压缩画质或卡在文件体积上限，还要把私人文件绕道传到外网云服务器走一圈。**LocalSend** 正是为了填补跨生态高速局域网直传痛点而诞生的开源免费神器。

它的技术设计极为干净克制：软件全程 **不依赖互联网连接，也不经过任何第三方中转服务器**，而是直接在同一个本地 Wi-Fi 或有线局域网内部，通过 **UDP 多播发现（默认广播地址 `224.0.0.167`） + 自签名 TLS 加密 HTTPS REST 接口（默认固定端口 `53317`）** 实现点对点加密通信。只要设备连在同一个路由器下，千兆局域网环境下传输视频、RAW 原图或安装包轻松跑满物理网卡极限（常见 50–110 MB/s）。

在平台支持范围上，**LocalSend 局域网文件互传官方完整支持 Windows、macOS、Linux、iOS、Android 与 iPadOS 六大主流操作系统，不存在任何被排除的主流终端平台**，并且完全开源无广告、无需注册登录账号、没有任何单次传输大小或格式限制。

## 六大平台官方安装渠道与架构区分

所有正版安装包的官方获取入口均汇总于官网 [https://localsend.org/](https://localsend.org/)（对应开源代码仓库 `localsend/localsend`），系统要求极低，覆盖常规 Windows 10/11、macOS 11+、主流桌面 Linux、iOS/iPadOS 13+ 与 Android 5.0+，各平台推荐如下获取方式：

- **Windows（10/11）**：官网提供标准 `.exe` 安装器与解压即用的 `.zip` 便携版，也可直接在 PowerShell 一行安装 `winget install LocalSend.LocalSend`（微软商店亦有官方分发版本）。如果家里有多个 Windows 用户账户，安装时按提示自动放行 Windows Defender 防火墙入站请求即可。
- **macOS（Intel & Apple Silicon）**：可通过官网下载通用 `.dmg` 安装包、Mac App Store 免费获取，或运行 `brew install --cask localsend`。注意在 Mac 上若需长时间等待接收文件，可以在系统设置的通知中心允许其横幅提醒。
- **Linux（Ubuntu/Debian/Arch/Fedora）**：官方同时提供 `.deb` 安装包、通用 `.AppImage`、**Flatpak**（`flatpak install flathub org.localsend.localsend_app`）以及 Snap 包。建议注重防火墙可控性的 Linux 用户优先安装原生 `.deb` 或 Flatpak 版，安装后切记在系统防火墙放通 `53317` 端口。
- **iOS 与 iPadOS**：直接在国区或海外区 App Store 搜索 `LocalSend` 免费安装（开发者标注为 `Tien Do Nam`），无需外区账号即可轻松下载，与 iPad 系统“文件”应用和系统“共享表单（Share Sheet）”原生整合，从相册点“分享”直接就能选 LocalSend 发送。
- **Android**：支持 Google Play、F-Droid 开源仓库以及 GitHub Releases 直接下载官方签名的 `.apk`（主流新手机选择 `arm64-v8a` 版），安装后同样直接注册进系统的全局分享菜单。

## 日常互传操作、Web 网页免安装分享与安全配置

打开 LocalSend 后，你会看到极其简洁的三个底部/侧边核心标签：**接收（Receive）**、**发送（Send）** 与 **设置（Settings）**。软件会随机为当前设备起一个可爱的好记别名（如“敏捷的橘子”或自定义成“书房台式机”、“主力 iPhone”），并自动在页面展示当前设备的本机局域网内网 IP 与 `#短识别码`（例如 `#184`）。

### 1. 标准互传与“快速保存”权限控制

在发送端选中文件、文件夹（**LocalSend 支持直接选中整个多级文件夹原封不动保持目录结构传过去**）、多张原图或是一段临时剪贴板文本后，下方就会自动列出同一局域网内打开着 LocalSend 处于“接收”状态的设备头像，点击即可发送。默认情况下，接收方屏幕会弹出“是否接收来自某某设备的 X 个文件”确认框——如果你是在自己家里完全受信任的个人台式机和手机之间频繁传截图，可以去接收端的 **设置 -> 接收 -> 快速保存（Quick Save）** 打开快捷开关，但**在公司公共内网、图书馆或咖啡馆 Wi-Fi 环境下务必将其保持关闭（甚至勾选“仅限收藏设备自动接收”或开启“需要 PIN 码”验证）**，防止陌生人恶作剧往你电脑批量狂塞不明文件！

### 2. Web Share（通过链接发送）：对方没装软件也能传！

遇到临时需要把几张高清大照片或安装包发给办公室同事、或者发给刚买回来还没来得及装任何软件的新电脑时，LocalSend 内置了一个极其好用的救场功能——**通过链接分享（Share via link / Web Share）**：
1. 在发送端的 **发送** 页面先选好要传的文件或压缩包。
2. 点击页面下方的 **多选设备 / 发送模式 -> 通过链接分享**。
3. 发送端手机或电脑界面会立刻生成一个本地局域网地址（例如 `https://192.168.1.50:53317/receive?pin=...`）和对应的二维码。
4. 接收方设备**不需要安装 LocalSend**，只要连在同一个 Wi-Fi 下，直接用手机相机扫码或电脑浏览器打开这个局域网网址，跳过局域网自签证书安全提示后就能把全部文件满速下载到本地（传完后在发送端点击“停止”立即销毁临时服务）。

## 深度排错：为什么同一 Wi-Fi 下却完全搜不到对方设备？

“明明两台设备连着同一个路由器，可 LocalSend 列表里就是一片空白找不到人”是使用这款软件时 90% 用户都会撞到的头号问题。请按以下四层网络原理逐项排查，十有八九立刻解决：

1. **网络位置被路由器“AP 隔离”或公司访客网络切开**：在校园网、酒店 Wi-Fi、咖啡馆或某些路由器的“访客 Wi-Fi”模式下，路由器后台强制开启了 **AP 隔离（Client Isolation / 无线隔离）** 与禁用 UDP 组播广播，所有连上来的无线设备互相禁止三层和二层局域网直连通信。检查方法：看两台设备是不是都在各自正常网段（例如一台 `192.168.1.x` 而另一台错连了二级路由 `192.168.31.x`），如果是家庭路由器检查后台是否误勾选了“无线隔离/访客模式”。
2. **后台运行着 Clash / Sing-box / Hiddify 等代理客户端的 TUN 模式**：这是技术群体最高频踩坑的原因！当电脑或手机开着代理软件的 **TUN 虚拟网卡模式** 时，LocalSend 发出的 UDP `224.0.0.167:53317` 多播发现包可能会被虚拟网卡拦截甚至直接扔进海外代理节点里去，导致根本无法发现同屋的另一台设备！解决方法：
   - 方法 A：临时先把代理开关关闭 10 秒传完再开，或者在代理客户端的规则和 `tun.route-exclude-address` 中确保完整放行 `192.168.0.0/16`、`10.0.0.0/8` 与组播地址 `224.0.0.0/4`。
   - 方法 B（最干脆稳妥）：根本不需要关闭代理，直接在 LocalSend 发送界面右上角点击 **# 图标（按 IP / 代码手动添加）** 或 **收藏设备（Favorites）**，直接输入接收端界面顶部显示的内网 IP 地址末段数字或完整 IP（如 `192.168.1.108`），绕过 UDP 多播扫描直接建立 TCP HTTPS 通信（前提是代理客户端按规则直连了私有网段）。
3. **Windows / Linux 本地防火墙把 `53317` 端口挡在门外**：Windows 初次连上家里新路由器时，如果在系统右下角弹窗里错把当前网络类型设成了 **公用网络（Public Network）**，Windows Defender 防火墙就会默认屏蔽 LocalSend 的入站监听，此时会出现“电脑能发给手机，但手机永远搜不到也发不过来电脑”的单向怪象！处理方法是去 Windows **设置 -> 网络和 Internet -> 当前连接的网络属性**，把网络配置文件改为 **专用网络（Private）**，或直接打开管理员 PowerShell 放行 TCP/UDP `53317` 端口：
   ```powershell
   New-NetFirewallRule -DisplayName "LocalSend Allow" -Direction Inbound -Protocol TCP -LocalPort 53317 -Action Allow
   New-NetFirewallRule -DisplayName "LocalSend Allow UDP" -Direction Inbound -Protocol UDP -LocalPort 53317 -Action Allow
   ```
   Linux Ubuntu/Debian 使用 `ufw` 防火墙时同样只需运行 `sudo ufw allow 53317/tcp && sudo ufw allow 53317/udp`。
4. **iOS 端传大文件时中途锁屏导致连接突然中断**：由于苹果 iOS 严格的后台沙盒政策，一旦息屏几秒钟网络进程就可能被冻结。传输几 GB 级别大型视频或相册原图时，请将发送或接收的 iPhone 保持点亮并停留在 LocalSend 前台界面，或者前往 LocalSend 的设置里查看保持唤醒选项避免传输功亏一篑。

## 传输安全规范与多网口环境配置技巧

尽管 LocalSend 默认全程启用 HTTPS TLS 加密传输（防止同屋不怀好意的人嗅探文件内容），但仍建议在 **设置 -> 安全** 中确认保持开启 **加密（Encryption）**，不要因为排查速度而去关掉加密开关，因为在现代处理器硬件 AES 加速下开启 TLS 几乎不损失任何传输带宽。同时，如果你的台式机上既插着网线、又装着 VMware / VirtualBox / Docker / Tailscale 等一大堆虚拟网卡，LocalSend 有时可能会把发现广播错发到虚拟网卡网段去——此时只需要进入 **设置 -> 网络 -> 网络接口（Network Interfaces）** 或多播配置中手动指定只绑定你真实连接家用路由器的那个物理网卡 IP 段，搜索设备立刻就能从“看运气”变成“毫秒必达”。更多跨系统协作工具指引请前往 [全平台软件教程中心](/software/) 或 [首页门户](/)，最后核实时间：`2026-12-12`。
