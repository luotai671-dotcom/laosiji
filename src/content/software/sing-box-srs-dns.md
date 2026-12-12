---
title: "Sing-box SRS 规则与 DNS 优化指南：Rule-Set 范式与防泄露路由配置"
softwareName: "Sing-box"
softwareId: "sing-box"
subSlug: "srs-dns"
topicSection: "SRS规则与DNS优化"
platforms: ["Windows", "macOS", "Linux", "iOS", "Android", "iPadOS"]
unsupportedPlatforms: []
officialUrl: "https://sing-box.sagernet.org/"
category: "网络与代理软件"
description: "深度解析 Sing-box 新版二进制 .srs 规则集写法、download_detour 冷启动死锁消除、DNS 防污染与 Fake-IP 策略优化，以及跨版本升级报错排错。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Sing-box", "网络与代理软件", "SRS规则", "DNS优化", "Windows", "macOS", "Linux", "iOS", "Android", "iPadOS"]
primaryKeyword: "Sing-box SRS规则"
secondaryKeywords: ["Sing-box DNS分流不生效排查", "Sing-box rule_set配置", "Sing-box 1.11迁移"]
tertiaryKeywords: ["Sing-box download_detour超时", "Sing-box Fake-IP设置", "legacy geoip deprecated解决"]
lastVerified: "2026-12-12"
---

## 二进制规则集兴起与旧版地理库淘汰背景

在早期的代理架构里，客户端启动时往往需要把动辄数十兆的 `geoip.db` 与 `geosite.db` 完整载入内存并构建巨大的前缀匹配树，这在内存紧张的 iOS Network Extension（苹果系统为扩展进程分配的硬性内存上限通常只有几十兆）或嵌入式软路由上极易引发 OOM 崩溃。为此，**Sing-box** 从 1.8.0 版本开始引入了名为 **Rule-Set（`.srs` 二进制规则集）** 的全新机制，并在随后的 1.11/1.12 演进路线中正式废弃了传统全量 `geoip` 与 `geosite` 数据库字段。

需要明确的是，这套 SRS 规则引擎与 DNS 优化语法属于 Sing-box 内核级的统一标准，**在 Windows、macOS、Linux、iOS、Android 与 iPadOS 全六大官方支持的平台之间 100% 通用**（官方无任何不支持的主流桌面或移动系统）。你在桌面电脑上写好并验证通过的规则集及 DNS 流水线，可以直接跨系统分发给手机和平板运行，无需针对不同操作系统重写分流逻辑。

## SRS 规则集配置写法与冷启动死锁防范

`.srs` 本质上是把庞大的域名文本或 IP CIDR 列表预先编译为紧凑的二进制数据结构，客户端只按配置里明确声明的分类（例如仅需要 `geosite-cn`、`geosite-geolocation-!cn` 与 `geoip-cn`）按需加载，内存占用可骤降至数兆以内，且规则匹配耗时大幅缩减。

### 远程 .srs 编译包声明与缓存持久化

在 JSON 配置的 `route.rule_set` 数组中，每一项远程二进制规则集都应包含唯一 `tag`、类型 `remote`、格式 `binary` 以及更新间隔：

```json
{
  "experimental": {
    "cache_file": {
      "enabled": true,
      "path": "cache.db",
      "store_fakeip": true
    }
  },
  "route": {
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy",
        "update_interval": "7d"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy",
        "update_interval": "7d"
      }
    ]
  }
}
```

请务必配合开启 **`experimental.cache_file`**。开启本地缓存库后，Sing-box 不仅会把用户手动选定的 `selector` 节点记忆下来，更关键的是会把下载成功的 `.srs` 规则集二进制体持久化写进 `cache.db`。下次电脑重启或手机切网冷启动时，内核能够毫秒级从本地磁盘恢复规则，无需等待网络就绪重新拉取。

### 本地开发与自主编译规则集补充技巧

除了直接订阅 SagerNet 官方仓库每日自动构建的 `geosite` 与 `geoip` 社区规则集外，很多企业研发人员或家庭软路由玩家还有“把公司内部大量微服务测试域名或个人私有广告黑名单也打包成极速二进制包”的进阶需求。官方命令行工具直接自带了本地规则编译与反编译指令，无需安装额外第三方脚本语言：你可以先编写一份结构清晰的标准规则源 JSON 文件（例如定义好 `domain_suffix`、`domain_keyword` 或 `ip_cidr` 数组），接着在终端运行 `sing-box rule-set compile my-rules.json -o my-rules.srs`，一秒之内即可输出体积仅有几 KB 的二进制规则集供全设备加载；反之，若怀疑下载的某个第三方远程 `.srs` 包里夹带了错误规则，也能运行 `sing-box rule-set decompile target.srs` 把它还原成可读的明文文本进行安全审计。

在将规则集接入实际 `route.rules` 时，建议遵循“高频拒绝与本地私有段优先 -> 精确业务规则次之 -> 大体量公共规则集置后”的匹配排列顺序。先用内置关键字 `{ "ip_is_private": true, "outbound": "direct" }` 与广告屏蔽规则集截断无效请求，再依次匹配 `geosite-cn` 与 `geoip-cn`，最后由 `"final": "proxy"` 收尾兜底。特别提示，不要把过多的 `geoip` 规则堆砌在域名规则之前，因为一旦引擎提前执行 IP 匹配就会迫使 DNS 模块立刻发起真实域名解析（即触发原本不必要的远端查询），从而削弱甚至破坏 `fakeip` 零延迟返回虚拟地址的优势。

### download_detour 循环依赖成因与破局方法

几乎每位初学者初次手写 SRS 配置时，都会遇到启动日志刷出 `initialize rule-set ... i/o timeout` 然后全机无法联网的窘境。这背后往往隐藏着一条典型的 **下载死锁链路**：配置文件把 `download_detour` 指向了名为 `proxy` 的代理出站组，然而该代理节点自身的域名解析或规则判断又恰好需要等待远端规则集加载完毕才能正常建立连接；或者更常见的是 `url` 托管在被阻断的 GitHub Raw 上，你把 `download_detour` 写成了 `direct`（直连），结果直连根本拉不到 `.srs` 文件，导致整个 `route` 模块初始化卡死。

消除死锁的实战技巧有三招：

1. **采用本地文件型规则集（`type: local`）做冷启动兜底**：提前把常用的两三个核心 `.srs` 文件下载到配置同级目录，以本地路径引用，彻底消除首次启动对外部网络的依赖。对于长期断网环境或离线内网测试机，本地规则集也是唯一可靠的稳定启动方式。
2. **使用可直接连通的镜像或明确代理节点地址为 IP**：确保出站代理服务器本身采用纯 IP 地址或通过硬编码的静态 `hosts`/直连规则优先放行，再把规则集的 `download_detour` 指向 `proxy`，避免节点服务器域名本身去等规则集解析。同时可在 `dns.rules` 中补充 `{ "outbound": "any", "server": "dns_direct" }` 保证节点域名解析永远走直连上游。
3. **验证阶段暂时移除未就绪的非关键大型规则集**，先跑通基础 `geosite-cn` 与 `geoip-cn` 链路再逐步叠加广告过滤等扩展 `.srs`。一旦 `cache.db` 成功落盘了这批规则文件，后续即便远程镜像站短暂抖动，客户端也能依靠本地缓存平稳启动并在后台静默重试更新。

## 分流 DNS 流水线设计与防泄露策略

分流精确度有一半取决于规则，另一半完全取决于 **DNS 解析流水线**。如果海外域名在本地被运营商直连 DNS 解析并污染了结果，或者国内域名被丢给了远端海外 DNS 解析导致返回了慢速海外 CDN 节点，哪怕节点速度再快体验也会一团糟。

### 国内域名解析直连与 Fake-IP 地址池分配

新版 Sing-box 建议将 DNS 解析器拆分为明确的两大阵营：负责国内域名的直连加密解析器（如阿里云 DoH `https://223.5.5.5/dns-query`，`detour` 必须指向 `direct`），以及负责海外域名的远端解析器（如 `https://1.1.1.1/dns-query`，`detour` 指向 `proxy`）；如果追求极致的连接响应速度并消除域名泄露，还可启用内建的 `fakeip` 服务器：

```json
{
  "dns": {
    "servers": [
      {
        "tag": "dns_proxy",
        "address": "https://1.1.1.1/dns-query",
        "address_resolver": "dns_direct",
        "detour": "proxy"
      },
      {
        "tag": "dns_direct",
        "address": "223.5.5.5",
        "detour": "direct"
      },
      {
        "tag": "dns_fakeip",
        "address": "fakeip"
      }
    ],
    "rules": [
      { "outbound": "any", "server": "dns_direct" },
      { "rule_set": "geosite-cn", "server": "dns_direct" },
      { "query_type": ["A", "AAAA"], "server": "dns_fakeip" }
    ],
    "fakeip": {
      "enabled": true,
      "inet4_range": "198.18.0.0/15",
      "inet6_range": "fc00::/18"
    },
    "independent_cache": true,
    "final": "dns_proxy"
  }
}
```

### 解析器防循环与 UDP 嗅探新动作语法

留意上方示例里的两个重要保护设计：第一，当 `dns_proxy` 填写的是域名形式的 DoH 地址（例如 `dns.google` 或 `cloudflare-dns.com`）时，必须指定 `"address_resolver": "dns_direct"` 或配合 `"outbound": "any"` 规则，告诉内核“解析代理服务器或 DNS 服务器自身域名时必须走直连解析器”，否则程序会陷入无限递归死循环；第二，开启 `"independent_cache": true` 能确保不同 DNS 策略分支拥有各自独立的缓存区，防止规则微调后旧缓存串台。

此外，面向 1.11 及以上最新内核版本编写路由前段时，请全面改用新版的 **Rule Action（规则动作）** 语法替代过时的旧版 `sniff` 和 `dns-out` 写法，在 `route.rules` 最顶部放置协议嗅探与 DNS 劫持动作：

```json
"rules": [
  { "action": "sniff" },
  { "protocol": "dns", "action": "hijack-dns" },
  { "ip_is_private": true, "outbound": "direct" },
  { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
]
```

这里 `"action": "sniff"` 会在连接握手阶段自动还原出 TLS SNI 或 HTTP Host 域名，即便客户端应用先走了 `fakeip` 或底层库发起了纯 IP 连接，后续路由依然能准确按域名匹配规则；而 `"ip_is_private": true` 取代了繁琐的手写 `192.168.0.0/16`、`10.0.0.0/8` 列表，一眼保障内网互访与路由器管理界面畅通。同时需要注意，部分流媒体服务或自研网络库如果遇到嗅探后域名被强行覆盖导致连接异常（常见于某些使用自签名内网证书或非标准端口的应用），可以在 `{ "action": "sniff" }` 中附加 `"sniffer": ["http", "tls", "quic"]` 精确限定嗅探协议范围，或者对特定内网端口先放行直连再执行后续域名嗅探动作，防止无效探测拖慢本地微服务请求。

在排查 DNS 泄露时，最直观的验证办法是开启浏览器访问专业 DNS 泄露测试站点并同时开启 SFI/SFM 或终端 `journalctl` 观察实时查询记录：如果测试页面仅显示你的代理服务器所在国家或你配置的海外递归 DNS（如 Cloudflare `1.1.1.1` 节点），而没有出现国内宽带运营商的省市级 DNS 地址，同时访问国内大型门户依然命中本地直连高速节点且日志显示查询走了 `dns_direct`，就证明你的 SRS 与 DNS 双分离架构已经调校到了生产可用水准。

## 跨版本 Schema 升级报错与路由回环排错

由于 Sing-box 对配置文件 Schema 的严格校验绝不妥协，升级新版客户端后载入网上搜来的旧教程配置极易触发解析失败，常见问题集中在以下三点：

1. **提示 `legacy geoip/geosite is deprecated` 或 `inbound.sniff is deprecated`**：说明配置仍停留在 1.10 以前的老规范。将 `inbound` 块中原本的 `"sniff": true` 与 `"domain_strategy"` 删去，统一迁移至 `route.rules` 顶部的 `{ "action": "sniff" }`；同时把旧的 `"outbound": "block"` 改写为 `"action": "reject"`，并把 `"geosite:cn"` 替换为上文所示的 `.srs` `rule_set` 引用。
2. **桌面端（macOS SFM / Windows / Linux）开启 TUN 后瞬间断网或 CPU 飙升至 100%**：这是典型的 **路由回环（Routing Loop）**，即代理出站数据包又被自己的 TUN 虚拟网卡吸了进去。务必确认 `route` 段中存在 `"auto_detect_interface": true`（在桌面端不可缺失），或者当主机存在多张物理网卡时手动指定 `"default_interface"` 为真实联网网卡名称。
3. **Android SFA 或旧版设备打开 `strict_route: true` 报错无法启动隧道**：部分深度定制手机系统内核对严格路由拦截策略存在兼容缺陷，尝试把 `tun` 入站中的 `"strict_route"` 改为 `false`，并核实是否存在 IPv6 不可达环境下错误配置了 `inet6_address` 的情况（在纯 IPv4 宽带下可尝试精简 `tun` 中的 IPv6 地址段与禁用 DNS IPv6 查询）。本文配置语法及规则规范最后核实日期为 `2026-12-12`。
