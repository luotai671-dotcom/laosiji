---
title: "Sing-box 官方客户端 (SFI/SFM/SFA)完整使用教程：官方获取、系统要求、配置流程与排错指南"
softwareName: "Sing-box 官方客户端 (SFI/SFM/SFA)"
platforms: ["Windows","macOS","Linux","iOS","Android","iPadOS"]
unsupportedPlatforms: []
officialUrl: "https://sing-box.sagernet.org/"
category: "网络代理内核与客户端"
description: "老司机笔记关于Sing-box 官方客户端 (SFI/SFM/SFA)的全平台独立教程，涵盖官方获取渠道、系统要求、安装配置、实操案例及明确的不支持平台说明。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Sing-box 官方客户端 (SFI/SFM/SFA)","网络代理内核与客户端","Windows","macOS","Linux","iOS","Android","iPadOS"]
primaryKeyword: "Sing-box 官方客户端 (SFI/SFM/SFA)使用教程"
secondaryKeywords: ["Sing-box 官方客户端 (SFI/SFM/SFA)官方下载","Sing-box 官方客户端 (SFI/SFM/SFA)配置指南"]
tertiaryKeywords: ["Sing-box 官方客户端 (SFI/SFM/SFA)支持哪些系统","Sing-box 官方客户端 (SFI/SFM/SFA)安装步骤","Sing-box 官方客户端 (SFI/SFM/SFA)常见问题排查"]
lastVerified: "2026-12-12"
---

## Sing-box 官方客户端家族与全平台覆盖版图

由 SagerNet 团队主导开发的 **sing-box** 并不仅仅是一个传统意义上的单一代理工具，而是一套重新设计配置的通用网络代理内核与原生客户端矩阵。它把原本碎片化的入站（Inbound）、出站（Outbound）、路由（Route）与 DNS 逻辑统一为结构严谨的纯 JSON 架构，并支持 VLESS、Trojan、Shadowsocks、Hysteria2、TUIC、WireGuard 等主流协议以及高效的 `.srs` 二进制规则集。

在平台支持维度上，**Sing-box 官方体系已完整覆盖 Windows、macOS、Linux、iOS、Android 与 iPadOS 六大主流平台**，不存在任何受限或未支持的桌面/移动主流系统。不过官方在不同平台上的交付形态有明显差异：苹果生态提供了原生 SwiftUI 编写的图形客户端，分别对应 iOS/iPadOS 端的 **SFI（sing-box for iOS）**、macOS 端的 **SFM（sing-box for macOS）**（甚至还延伸支持 tvOS）；Android 端则提供独立的原生客户端 **SFA（sing-box for Android）**；而在 **Windows 与 Linux** 平台上，官方主要发布命令行核心程序 `sing-box` 二进制文件（以及 Linux `deb`/`rpm` 官方仓库包），供用户搭配系统服务或第三方 GUI 使用。理解这一差异，能避免你在 Windows 官网苦苦寻找与 SFM 一模一样的原生图形安装包。

## 官方获取、系统要求与版本辨伪

所有组件均应从 sing-box 官方网站 [https://sing-box.sagernet.org/](https://sing-box.sagernet.org/) 及关联的官方 GitHub 组织 `SagerNet/sing-box` 完成官方获取。在系统要求方面，SFI 要求 iOS/iPadOS 15.0 及以上，SFM 要求 macOS 13.0 及以上（兼容 Intel 与 Apple Silicon），SFA 要求 Android 5.0 及以上（建议 Android 8.0+），Windows 与 Linux CLI 核心支持主流 64 位架构（`amd64`/`arm64`）：

- **iOS 与 iPadOS（SFI）**：直接通过海外区 App Store 搜索 `sing-box VT`（开发者为 `Sekai Network` / SagerNet 官方关联账号）免费下载，无需越狱或自签。国区商店通常不可见，切勿使用共享陌生 Apple ID 登录主手机 iCloud，仅在 App Store 内切换账户即可。
- **macOS（SFM）**：既可在 Mac App Store 获取与 iCloud 同步的商店版，也可以从 GitHub Releases 下载独立签名的 `.dmg` 独立版本（独立版在网络扩展权限与系统代理联动上更加灵活，Apple Silicon 与 Intel 通用）。
- **Android（SFA）**：优先从 Google Play 商店或 GitHub Releases 下载 `SFA-x.x.x-universal.apk`（或对应 `arm64-v8a` 架构 APK），同时可在 F-Droid 社区仓库获取开源构建版。
- **Windows 与 Linux（官方 CLI 内核）**：在 GitHub Releases 页面下载 `sing-box-x.x.x-windows-amd64.zip` 或 `linux-amd64.tar.gz`，Linux 服务器与桌面端也可按照官网文档导入 SagerNet 官方 APT/DNF/Pacman 软件源实现自动更新。

## JSON 核心配置结构与新版 Rule-Set 范式

与 Clash 使用 YAML 缩进语法不同，Sing-box 官方客户端 (SFI/SFM/SFA) 要求配置文件为标准 **JSON** 格式（需注意标准 JSON 不允许尾部逗号，否则客户端解析会直接报错）。对于新版 sing-box（1.8.0 及之后演进至 1.12+），官方已逐步废弃早期体积庞大、内存占用较高的 `geoip.db` 和 `geosite.db`，全面转向按需加载、编译速度极快的 **Rule-Set（`.srs` 二进制规则集）** 与结构化 `dns` / `route` 分流。

下面是一份精简但可直接体现官方核心逻辑的配置骨架，包含本地 TUN 入站、Clash API 控制面板、DNS 策略以及基于 `.srs` 的远程规则集引用：

```json
{
  "log": { "level": "info", "timestamp": true },
  "dns": {
    "servers": [
      { "tag": "dns_proxy", "address": "https://1.1.1.1/dns-query", "detour": "proxy" },
      { "tag": "dns_direct", "address": "https://223.5.5.5/dns-query", "detour": "direct" }
    ],
    "rules": [
      { "rule_set": "geosite-cn", "server": "dns_direct" }
    ],
    "final": "dns_proxy"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.18.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "system"
    }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy", "outbounds": ["auto", "direct"] },
    { "type": "urltest", "tag": "auto", "outbounds": [] },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      }
    ],
    "rules": [
      { "protocol": "dns", "action": "hijack-dns" },
      { "rule_set": "geosite-cn", "outbound": "direct" }
    ],
    "final": "proxy",
    "auto_detect_interface": true
  }
}
```

此外，对于长期把配置文件跨设备复用的高级用户，sing-box 的 **`experimental.cache_file` 与 `experimental.clash_api`** 两个实验性字段非常实用：开启 `cache_file`（设置 `"enabled": true`）后，客户端不仅能把你在 Dashboard 手动切换过的 `selector` 节点选择持久化记在本地、重启后不必重新手选，还能把远程拉取的 `.srs` 二进制规则集缓存进本地数据库，即使断网冷启动也能瞬间加载规则；而配置 `clash_api` 并配合内网地址 `127.0.0.1:9090` 与 `external_ui`（例如对接开源 Web 面板 MetaCubeXD 或 Yacd），就能在 Windows 和 Linux 纯命令行无界面的环境下，直接打开浏览器可视化监控实时连接速度、流量统计、规则命中详情与一键测速切换节点，体验丝毫不逊色于重型桌面图形客户端。

配置编写或从订阅转换工具导出后，在电脑端极其推荐先用官方 CLI 工具执行一次语法和字段校验，避免直接导入手机后闪退或提示未知字段：

```bash
sing-box check -c config.json
```

## 六大平台部署与协同操作细节

### iOS / iPadOS（SFI）与 macOS（SFM）的交互特点

打开 SFI 或 SFM 后，底部或侧边栏分为 **Dashboard（仪表盘）**、**Profiles（配置）** 与 **Logs（日志）** 三个核心标签页。点击 **Profiles -> New Profile**：若机场已直接提供原生 sing-box 订阅链接，将 `Type` 设为 `Remote` 并填入 URL 即可支持周期性自动更新；若仅有本地编写好的 JSON，可选择 `Local -> Import` 或通过 iCloud Drive 同步同一份配置文件。首次在 Dashboard 打开主开关时，系统会弹出添加 VPN 配置（Network Extension）的授权提示，输入设备锁屏密码或面容 ID 确认后即可接管流量。

在 Dashboard 内开启服务后，若配置文件中启用了 `selector` 或 `urltest` 策略组，页面下方会动态出现 **Groups** 面板，支持一键延迟测速与手动切换出站节点；此外，SFI 还在 Settings 中提供了 **Include All Networks**、**Enforce Routes** 与 **Hide VPN Icon** 等苹果 NetworkExtension 专属控制项，按需开启即可平衡分流精准度与系统后台耗电。

### Android（SFA）权限设置与分应用代理

在 Android 手机安装 SFA 后，同样进入 **Profiles -> New Profile** 导入远程订阅或本地 JSON。Android 端的一个实用特性是内置于配置文件管理之外的 **Settings -> Per-app Proxy（分应用代理）**，支持切换黑名单（跳过选中应用）或白名单（仅代理选中应用）模式，非常适合将国内银行、网约车与本地流媒体 App 彻底排除在 VPN 隧道之外。为了防止长时间熄屏后被国产定制系统杀掉，务必在系统电池管理中将 SFA 设为“无限制 / 允许后台高耗电”，并在系统 VPN 设置里关闭不必要的“始终开启的 VPN（除非你有强断网保护需求）”。

### Windows 与 Linux 命令行守护运行

在 Windows 与 Linux 上使用官方 `sing-box` 二进制文件时，最规范的做法是将其作为系统服务运行，而非长期挂着一个终端黑框。Linux 用户安装官方 `.deb`/`.rpm` 包后，将验证通过的配置写入 `/etc/sing-box/config.json`，随后直接通过 systemd 托管：

```bash
sudo systemctl enable --now sing-box
sudo journalctl -u sing-box -f
```

Windows 用户若想以非 GUI 的纯内核模式运行带有 `tun` 入站的 JSON，需以管理员身份启动 PowerShell 执行 `.\sing-box.exe run -c config.json`，或者使用 NSSM / Task Scheduler 将其注册为开机自动启动的后台服务，同时把官方压缩包自带或下载的 `wintun.dll` 放在同级目录下以确保 TUN 虚拟网卡能够顺利拉起。

## 跨版本升级报错与常见疑难排查

由于 sing-box 内核演进节奏非常快，且一直以严谨的 Schema 淘汰历史冗余字段，用户从网上复制旧教程 JSON 时最容易踩中兼容性坑：

1. **导入后报错 `legacy geoip/geosite is deprecated` 或字段无法识别**：sing-box 1.11/1.12 系列已陆续弃用旧版 `inbound` 上的 `sniff` 布尔开关、旧版 `dns` 协议入站 `block` 出站写法，以及直接写死在规则里的 `geosite:` / `geoip:` 字符串。遇到提示时应检查官方文档的 Migration Guide，将 `block` 改为路由规则中的 `"action": "reject"`，将 DNS 劫持改为 `"action": "hijack-dns"`，并全部替换为 `rule_set` 远程 `.srs` 规则集。
2. **SFI / SFM 启动后无任何流量或频繁提示 `i/o timeout`**：首先检查 Dashboard 日志里的 `download_detour` 设置。很多用户的配置文件在首次启动时就需要去 GitHub 拉取 `.srs` 规则集，如果 `download_detour` 错误地指回了尚不可用的直连或依赖规则尚未下载完成的节点，就会形成“死锁”。排查方法是暂时将规则集下载走默认直连或本地预置一份 `.srs` 文件，确保首次启动拉通。
3. **macOS 下 SFM 开启后国内网站打开极慢或与 Clash 类工具冲突**：确认在“系统设置 -> 网络 -> VPN 与过滤条件”中没有残留其他 VPN 扩展同时接管流量；另外在 JSON 配置的 `tun` 段中，若本地路由环境复杂，检查 `auto_detect_interface` 是否为 `true`（桌面端必需，否则容易陷入出站流量回环进 TUN 网卡的死循环）。
4. **Android SFA 提示 `tun` 启动失败或提示端口绑定异常**：部分老旧 Android 系统或厂商定制 ROM 对 `strict_route: true` 支持不佳，可尝试将该参数改为 `false`，或者检查配置文件 `inbounds` 是否同时残留了仅适用于桌面端的特权端口绑定（如低于 1024 的端口）。

## 配置安全与跨端维护建议

由于 Sing-box 官方客户端完全依赖配置文件驱动，**保护好你的 JSON 配置文件就等于保护好你的所有服务器节点与密码密钥**。不要在互联网上直接点击不明来源的一键订阅转换网站来生成 JSON，因为订阅转换服务会在服务器端看到你的完整原始节点 URL 与 UUID；若确需把机场的 Clash/SIP002 订阅转成 sing-box JSON，推荐自己用本地开源工具（如 `sub-store` 自托管实例）完成转换。此外，开启 Clash API 控制面板（`experimental.clash_api`）时，请务必将 `external_controller` 绑定到 `127.0.0.1:9090` 并设置高强度 `secret`，切勿暴露到公网或未受信任的局域网接口。更多客户端横向参考可访问 [全平台软件教程中心](/software/) 与 [首页门户](/)，最后核实时间：`2026-12-12`。
