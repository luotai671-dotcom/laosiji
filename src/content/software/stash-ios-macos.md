---
title: "Stash完整使用教程：官方获取、系统要求、配置流程与排错指南"
softwareName: "Stash"
platforms: ["macOS","iOS","iPadOS"]
unsupportedPlatforms: ["Windows","Linux","Android"]
officialUrl: "https://stash.ws/"
category: "网络代理客户端"
description: "老司机笔记关于Stash的全平台独立教程，涵盖官方获取渠道、系统要求、安装配置、实操案例及明确的不支持平台说明。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Stash","网络代理客户端","macOS","iOS","iPadOS"]
primaryKeyword: "Stash使用教程"
secondaryKeywords: ["Stash官方下载","Stash配置指南"]
tertiaryKeywords: ["Stash支持哪些系统","Stash安装步骤","Stash常见问题排查"]
lastVerified: "2026-12-12"
---

## Stash 与苹果全生态 Clash 兼容架构

**Stash** 是一款专门为苹果生态打造的高性能网络工具，你可以将它理解为“把 Clash 规则引擎与苹果原生网络扩展体验深度融合的现代客户端”。它使用 Swift 原生编写，完整兼容 Clash Premium 及 Mihomo（Clash.Meta）常用的 YAML 配置语法、策略组（`proxy-groups`）、`rule-providers` 以及各类现代传输协议（包括 VLESS、Trojan、Hysteria2、TUIC、WireGuard 等），同时吸收了类似 Surge 的 HTTP 引擎、请求抓包、脚本重写（Script）、磁贴扩展（Tile）与 iCloud 跨端配置同步体系。

在入手之前必须先明确 Stash 的平台边界：**官方原生仅支持 macOS、iOS 与 iPadOS（另包含 tvOS 扩展支持）**。**以下平台明确不受支持：Windows、Linux 与 Android**。开发团队并没有向微软、Linux 或安卓平台移植过任何客户端，也没有授权任何第三方发布跨平台衍生包。如果你需要在 Windows 或 Linux 桌面端使用同类型 Clash YAML 配置，应当选择 Clash Verge Rev 等桌面项目；在 Android 手机端则应选择 Clash Meta for Android，切勿在非官方论坛下载所谓的“Stash 安卓汉化版”或“Stash Windows 绿色版”。

## 官方购买渠道、版本形态与系统门槛

访问 Stash 官方网站 [https://stash.ws/](https://stash.ws/) 可完成官方获取并直达其正式文档与商店页面。Stash 在 iOS/iPadOS 与 macOS 上采用分开买断或特定商店分发的策略，系统要求与下载方式需使用非中国大陆区 Apple ID：

- **iOS 与 iPadOS 端**：要求 iOS 15.0 / iPadOS 15.0 或更高系统版本。通过外区 App Store 搜索 `Stash - Rule Based Proxy` 购买并安装（正版开发商标识与官网外链一致）。
- **macOS 端**：要求 macOS 12（Monterey）或更高版本，原生支持 Apple Silicon（M1–M4）与 Intel 芯片。macOS 端既提供 Mac App Store 渠道版本，官网也经常为已购买授权或 TestFlight 测试用户提供独立分发的 `.dmg` 版本。与 iOS 端相同，Mac 版依靠系统的 `NetworkExtension`（网络扩展）与可选的辅助工具实现全局接管，安装后切勿通过清理软件误删其后台 Helper 组件。

购买过程请坚持使用个人独立注册的海外区 Apple ID 充值或礼品卡买断，绝对避免在系统“设置 -> Apple ID”处登录他人共享账户以防设备被恶意锁定。

## 配置文件导入、覆写（Override）与 HTTP 引擎联动

打开 Stash 后，底部或侧边导航由 **首页**、**策略**、**规则**、**请求** 与 **设置** 构成。由于 Stash 高度依赖标准 Clash YAML 配置文件工作，且完全无需注册 Stash 官方账号，用户的所有节点与策略都来源于外部导入的配置：

1. **导入托管订阅**：点击首页顶部当前配置名称进入 **配置文件** 列表，点击右上角 **从 URL 下载**，粘贴支持 Clash YAML 格式的订阅链接并命名保存。为了保证节点失效时不会覆盖原有本地配置，建议在订阅属性中保留自动更新周期（如 `interval: 86400`），并注意部分老旧机场若默认返回 Base64 纯文本链接，需先确认机场后台是否提供专门的 Clash/Stash 订阅转换参数。
2. **无痛覆写（Override）**：Stash 非常强大的一项设计是 **覆写（`.stoverride`）**。当你使用机场托管配置时，一旦订阅更新，手改的 YAML 内容会被覆盖；而通过 **配置文件 -> 覆写** 挂载远程或本地 `.stoverride` 文件，就能在不改动原订阅文本的前提下，向配置注入自定义规则、DNS 策略、脚本（Script）、MITM 主机名或磁贴（Tile）。例如，下面是一个典型用于开启局域网直连和调整 DNS 的 `.stoverride` 写法：

```yaml
name: "基础分流与DNS加固"
desc: "在托管订阅基础上前置局域网直连并启用加密DNS"
dns:
  enable: true
  ipv6: false
  nameserver:
    - https://223.5.5.5/dns-query
    - https://doh.pub/dns-query
rules:
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - DOMAIN-SUFFIX,local,DIRECT
```

3. **开启 HTTP 引擎与抓包调试**：在 **设置 -> HTTP 引擎** 中可以开启本地请求监控，配合 **请求（Requests）** 选项卡实时观测每一条 TCP/UDP/HTTPS 连接命中的规则、目标 IP、耗时以及出站策略组名称。当你想验证某条规则是否生效、或者排查某个 App 为什么卡顿，打开“请求”面板抓两条包比盲猜节点快得多。

## macOS 桌面高级特性：增强模式、系统代理与终端接管

相比移动端仅仅依靠 VPN 隧道，Stash for macOS 提供了更细粒度的桌面端流量接管开关，位于菜单栏图标下拉菜单或主窗口 **首页 -> 出站模式 / 运行模式** 中：

- **系统代理（System Proxy）**：勾选后自动接管 macOS 系统网络偏好设置中的 HTTP/HTTPS 与 SOCKS 代理端口（默认通常为 `7890`）。适合只让浏览器（Safari/Chrome）及遵守系统代理的应用走流量，而不影响后台命令行或内网直连工具。
- **虚拟网卡（TUN / 增强模式）**：在 macOS 上开启 **虚拟网卡（TUN）** 后，Stash 会利用系统网络扩展接口接管底层 IP 包，让终端 `git`、`brew`、`curl`、Docker 拉取镜像以及不遵守系统代理的桌面软件直接命中分流规则。如果同时在 Mac 上使用开发工具连接公司内网 VPN，可在配置 YAML 的 `tun` 或 `skip-proxy` 中提前排除内网网段，或仅使用系统代理模式搭配 `export https_proxy=http://127.0.0.1:7890` 按需放行终端。

此外，macOS 与 iOS 端共用同一套 **iCloud 同步** 机制（在 **设置 -> iCloud 同步** 中开启）。开启后，你在 Mac 上用编辑器写好的覆写规则、自定义策略图标、脚本文件以及本地配置文件，几秒钟后就会自动同步到你的 iPhone 与 iPad 上，大幅减少多设备重复折腾配置的维护成本。

## iOS / iPadOS 实操技巧：磁贴（Tile）、捷径与按需连接

在 iPhone 与 iPad 上使用 Stash 时，善用下面三个原生特性可以让日常切换极其顺手：

1. **首页磁贴（Tile）面板**：Stash 支持在首页顶部显示自定义监控卡片，比如实时显示当前机场剩余流量与过期时间、节点落地 IP 归属地探测、或流媒体解锁状态检查。只需在覆写配置或模块中导入对应的 `.stoverride` 磁贴脚本即可直接在首页下拉刷新查看。
2. **快捷指令（Shortcuts）自动化**：Stash 为苹果“快捷指令”暴露了完整的开关控制与“切换出站模式”“更改策略组节点”动作。你可以设定“当打开特定海外 App 时自动将 Stash 切至规则模式”、“当连上家里 Wi-Fi 时自动开启某个本地媒体服务器分流”，全过程后台静默执行。
3. **按需连接（On Demand）**：在 **设置 -> 按需连接** 中启用规则后，可以在脱离受信任家庭 Wi-Fi 切换到 5G 蜂窝网络时自动拉起隧道，避免锁屏重连后意外直连导致后台推送或跨区应用风控。

## 常见报错诊断与苹果系统专属排错

1. **更新订阅时提示 `YAML parse error` 或 `unsupported proxy type`**：说明机场下发的 YAML 文件中包含了非标准的缩进格式或非常冷门的私有协议字段。可先在电脑端用在线或本地 YAML 校验器检查缩进，或将订阅连接方式切换为标准 Clash Meta 兼容输出格式。若使用旧版 Stash 且节点为较新的 Hysteria2 / VLESS-REALITY，请先前往 App Store 更新至最新版 Stash。
2. **iOS 开启后状态栏出现 VPN 图标，但所有海外网页依然超时**：进入 **请求（Requests）** 页面查看最近一条访问记录。如果显示为 `Proxy` 且报错 `TLS handshake timeout` 或 `connection refused`，说明当前选中的机场节点自身离线或时间不同步（核对手机“自动设置时间”）；如果显示 `DIRECT`，则是你的规则文件没有匹配该域名或被前置规则误拦截。
3. **macOS 下提示无法安装或启动网络扩展（Network Extension blocked）**：打开苹果电脑 **系统设置 -> 隐私与安全性**，向下滚动检查是否有“系统软件来自开发者……已被阻拦”的授权提示；此外，在 **系统设置 -> 通用 -> 登录项与扩展 -> 网络扩展** 中确认 Stash 的扩展开关处于启用状态。若曾同时安装过 Surge、Quantumult X 或 ClashX Pro，请先彻底关闭或移除其他冲突的网络过滤器条目。
4. **开启 HTTPS 解密（MITM）后特定金融或银行 App 报错证书异常**：银行、支付与高安全等级应用普遍开启了 SSL Pinning（证书绑定），一旦流量经过 MITM 中间人解密就会主动拒绝连接。绝对不要将 `*` 通配符写入 `[mitm] hostname`，只把确切需要脚本增强的少数域名列入 `hostname`，或把银行类域名加入 `skip-proxy` 与 MITM 排除列表（`-api.bank.com` 前加减号）。

## 凭据防护与长期维护建议

使用 Stash 管理个人代理环境时，核心隐私边界在于 **订阅链接、脚本源码与本地生成的 MITM CA 根证书**。启用 iCloud 同步前，务必确保自己的 Apple ID 已开启双重认证；对于社区流传的各类 `.stoverride` 重写脚本，导入前应点开源码浏览一遍，确认其仅对目标域名生效且没有把网络请求转发至不明第三方收集服务器。当不需要调试请求时，在 **设置 -> HTTP 引擎** 中按需关闭不必要的请求体记录，既能降低设备内存压力，也能避免本地存储敏感认证报文。更多教程与跨平台方案可浏览 [全平台软件教程中心](/software/) 或 [首页门户](/)，最后核实时间：`2026-12-12`。
