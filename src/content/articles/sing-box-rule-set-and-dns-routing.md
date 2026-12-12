---
title: "Sing-box 进阶：SRS 二进制规则集与高效率 DNS 分流实战"
description: "讲解 Sing-box 1.8+ 版本引入的 .srs 编译规则集，显著降低内存占用并加快路由匹配速度。"
pubDate: 2026-12-07
updatedDate: 2026-12-12
category: "软件教程"
tags: ["Sing-box","SRS规则","DNS分流"]
qSeries: ["Q12","Q15"]
featured: false
popular: false
readingTime: "6 分钟"
primaryKeyword: "Sing-box"
secondaryKeywords: ["SRS规则","DNS分流"]
tertiaryKeywords: ["Sing-box怎么选","Sing-box常见问题","Sing-box配置方法"]
lastVerified: "2026-12-12"
---

## 为什么 Sing-box 要淘汰庞大的 GeoSite/GeoIP 数据库？

用过早期 V2Ray 或早期版本 Sing-box 的朋友可能都见过这两个熟悉的文件：`geosite.db` 与 `geoip.db`。早年所有客户端几乎都会把成千上万个国家的域名、IP 段统统塞进这两个大而全的数据库文件里。结果就是：哪怕你的分流策略只关心“中国大陆直连”和“广告拦截”这两件事，客户端在启动时依然不得不把整个包含全球冷门国家的数据包全部载入内存，导致老旧路由器内存爆表，iOS 的网络扩展进程也经常因为超过系统几十兆的内存红线而闪退断网。

从 1.8.0 版本开始，Sing-box 正式引入了全新的 **`rule_set`（规则集）** 架构，并在后续 1.12 版本中彻底移除了内置的旧版 `geosite`/`geoip` 加载机制。这一刀砍下去的核心成果就是 **`.srs`（Sing-box Rule-Set）二进制编译规则集**：
- **按需拆包，拒绝冗余**：你想匹配中国 IP 就只拉取 `geoip-cn.srs`，需要专门把 AI 服务分出去就只挂载 `geosite-openai.srs`，绝不加载用不上的全球垃圾数据；
- **二进制高压缩与极速索引**：未编译的 JSON 规则文件体积庞大且解析慢，而经过编译器打包成的 `.srs` 文件不仅体积缩小到原来的几分之一，内核在内存中构建匹配树时消耗的时间与 RAM 也大幅骤降；
- **支持远程自动热更新**：每个规则集都可独立设置 `update_interval`，无需重启整个代理程序就能定期拉取最新域名变更。

## 编译与引用本地或远程 SRS 二进制规则集

在实际配置中，引用 `.srs` 规则集分为两步：先在 `route.rule_set` 数组里声明规则来源并赋予一个标签（`tag`），再在 `route.rules` 或 `dns.rules` 中直接通过 `rule_set` 字段调用它。

对于绝大多数个人设备，直接订阅社区维护的高信誉开源 `.srs` 仓库（例如 SagerNet 官方维护的 `sing-geosite` / `sing-geoip` 分支）是最省事的做法：

```json
{
  "route": {
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy-node",
        "update_interval": "1d"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy-node",
        "update_interval": "1d"
      }
    ]
  }
}
```

这里有一个新手极易漏掉的救命参数——**`download_detour`**。因为 GitHub Raw 地址在本地宽带直连时经常不稳定或超时，如果你不告诉 Sing-box 拉取规则集时走哪条线路，一旦规则更新失败就会陷入卡死；显式指定 `download_detour` 走代理出站（或配合国内镜像站直连），并依托本地缓存（`cache_file`）兜底，哪怕断网重启也能先用缓存秒开服务。

如果你有企业内部域名、私有网段或者想自己定制一套专属屏蔽名单，也可以先写一个人类可读的 `source` 格式 JSON 文件，然后用内核自带的编译命令一键压成 `.srs` 本地加载：

```json
// custom-rules.json（源码格式，支持 version 1/2/3）
{
  "version": 2,
  "rules": [
    {
      "domain_suffix": [
        "internal.company.com",
        "nas.home.arpa"
      ],
      "ip_cidr": [
        "10.10.0.0/16"
      ]
    }
  ]
}
```

```bash
# 将 JSON 源码规则编译为高性能 .srs 二进制文件
sing-box rule-set compile custom-rules.json -o custom-rules.srs
```

编译完成后，只要把 `rule_set` 的 `type` 改为 `"local"` 并填入 `path: "./custom-rules.srs"`，即可零网络依赖瞬间加载。

## DNS 分流新范式：摆脱独立 dns-out 与 FakeIP 联动

除了规则集瘦身，现代 Sing-box 在 **DNS 分流** 上的设计也非常优雅。过去写分流配置时，很多人容易把 DNS 解析逻辑和普通 TCP/UDP 转发混为一谈。而在新版本规范中，Sing-box 用统一的 `action: "hijack-dns"` 路由动作取代了旧的 `dns-out` 概念：只要在 `route.rules` 最前端拦截了 `protocol: "dns"` 的数据包，内核就会直接把它交给内部的 `dns` 调度器处理，无需额外绕行虚拟出站。

配合刚声明好的 `geosite-cn` 与 `geoip-cn` 规则集，我们可以搭建一套既防污染、又绝不让国内软件绕路海外的极速 DNS 分流结构：

```json
{
  "dns": {
    "servers": [
      {
        "tag": "dns_remote",
        "address": "https://dns.google/dns-query",
        "detour": "proxy-node"
      },
      {
        "tag": "dns_local",
        "address": "223.5.5.5",
        "detour": "direct"
      },
      {
        "tag": "dns_fakeip",
        "address": "fakeip"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns_local"
      },
      {
        "rule_set": "geosite-cn",
        "server": "dns_local"
      },
      {
        "query_type": ["A", "AAAA"],
        "server": "dns_fakeip"
      }
    ],
    "final": "dns_remote",
    "fakeip": {
      "enabled": true,
      "inet4_range": "198.18.0.0/15"
    }
  }
}
```

仔细读一遍上面的 `dns.rules` 逻辑，你会发现它的精密之处：
1. **节点域名自身先行直连解析**：`outbound: "any"`（或新版规范中的明确解析通道）确保落地机场的服务器域名由可靠的 `dns_local`（如 `223.5.5.5` 或阿里 DoH）直接解出真实 IP，彻底打破“连代理前先要用代理解析代理域名”的死循环。
2. **国内域名毫秒直达**：命中 `geosite-cn` 的国内站点全部交给国内 DNS，返回离你宽带最近的国内 CDN 节点 IP，看视频打游戏零减速。
3. **海外流量 FakeIP 秒响应**：凡是不在国内名单里的 `A`/`AAAA` 域名请求，直接由内存中的 `dns_fakeip` 在微秒级返回 `198.18.x.x` 保留地址，等数据包真正进入 `route` 并连上海外节点后，再由远端落地机就地解析真实目标地址，**既消除了本地先发一次远程 DNS 查询的延迟，又从物理层杜绝了 DNS 泄露**。

## 结合 Clash Mode 实现全局、规则与直连一键切换

很多老用户迁移到 Sing-box 后最怀念的功能，是面板里点一下就能切换“Rule（规则） / Global（全局） / Direct（直连）”。其实只要打开 `experimental.clash_api` 并配合 `clash_mode` 路由条件，就能在 Yacd 或 Metacubed 网页控制面板里无缝复刻同样的体验：

```json
{
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "clash_mode": "direct", "outbound": "direct" },
      { "clash_mode": "global", "outbound": "proxy-node" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "final": "proxy-node"
  }
}
```

记住这个黄金顺序：永远把 `sniff` 和 `hijack-dns` 放在最前面，其次放行 `ip_is_private` 保护局域网打印与内网管理，紧接着响应 `clash_mode` 全局/直连快捷开关，最后再走 `rule_set` 自动分流与 `final` 兜底。

## 内存占用实测思路与规则编译校验命令

在完成 `.srs` 规则集改造和 DNS 链路梳理后，建议用可验证的方式检查成果，而不是停留在体感上。可以在终端或任务管理器中观察 `sing-box` 进程常驻内存（RSS）：切掉动辄几十 MB 的旧版数据库并仅挂载常用 2–3 个 `.srs` 集后，单进程待机内存通常会保持在非常克制的水平（尤其适合内存仅有 256MB–512MB 的家用软路由或 iOS 扩展环境）。

同时，在将远程或自编 `.srs` 投入日常使用前，善用内建命令行工具验证规则集内容无误：

```bash
# 查看已编译 .srs 二进制文件内部的规则条数与内容结构（反编译核查）
sing-box rule-set decompile custom-rules.srs -o check.json

# 验证单条域名是否如预期匹配某个规则集
sing-box rule-set match custom-rules.srs nas.home.arpa
```

如果 `match` 命令精准命中并返回对应规则集，而 `sing-box check` 也没有抛出任何版本废弃提示，说明整套高效率分流路由已经准备就绪。

## SRS 规则集实战常见问题

**问：开启 `cache_file`（缓存文件）有什么用？不开启行吗？**  
答：强烈建议开启 `experimental.cache_file`（设定 `enabled: true` 与 `store_fakeip: true`）。开启后，Sing-box 会把已经下载好的远程 `.srs` 文件、手动选择过的策略组节点以及 Fake-IP 映射表全部持久化到 `cache.db` 里。下次重启电脑或设备时，客户端不需要等网络拉取规则集就能立即照常分流，Fake-IP 映射也不会因重启突然失效导致网页报错。

**问：为什么我配好了 `geoip-cn` 和 `geosite-cn`，还是感觉部分国内 App 启动时发起了海外连接？**  
答：有些国内 App 或游戏客户端在未请求域名的情况下直接硬编码了海外统计 IP，或者先查询了国外 CDN 域名随后走直连，又或者启用了 IPv6 导致本地双栈环境行为异常。可以在 `dns` 中先根据本地宽带实际情况决定是否启用 `ipv6`，并在调试面板里查看具体连接的目标域名/IP，针对性地将个别特殊域名补充进自定义 `custom-rules.srs` 中。

**问：Sing-box 升级到最新版本后提示旧的 `dns-out` 或内嵌 `sniff` 写法已弃用怎么办？**  
答：Sing-box 1.11 起大力推行了 `Rule Action`（路由动作）语法。如果看到终端出现 `deprecated` 黄色警告，切勿忽略——把原本写在 `inbound` 里的 `sniff: true` 删掉，统一改成 `route.rules` 第一行的 `{"action": "sniff"}`，同时把指向 `dns-out` 的出站改写成 `{"protocol": "dns", "action": "hijack-dns"}` 即可消除警告并兼容未来版本。

## 延伸阅读与上游仓库文档

- **站内指南关联**：还没搭好基础 JSON 骨架可先回顾 [Sing-box JSON 配置结构精讲](/articles/sing-box-architecture-and-config/)；在 Linux 服务器部署开机守护可参考 [Linux Ubuntu/Debian 部署 Sing-box 与 Systemd](/articles/linux-systemd-singbox-deployment/)；了解加密 DNS 协议差异可阅读 [DoH 与 DoT 加密解析科普](/articles/dns-encryption-doh-dot-guide/)。
- **技术参考来源**：SagerNet Sing-box 官方 Rule-Set & DNS Route Action 文档、`sing-geosite` / `sing-geoip` 官方规则集仓库说明。
- **最后核实时间**：`2026-12-12`
