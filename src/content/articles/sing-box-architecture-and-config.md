---
title: "Sing-box 使用教程：新一代通用代理内核的 JSON 配置结构精讲"
description: "全面介绍 Sing-box 的核心优势，拆解 log、dns、inbounds、outbounds 与 route 五大配置模块。"
pubDate: 2026-12-11
updatedDate: 2026-12-12
category: "软件教程"
tags: ["Sing-box","VLESS","JSON配置"]
qSeries: ["Q12","Q8"]
featured: true
popular: false
readingTime: "7 分钟"
primaryKeyword: "Sing-box"
secondaryKeywords: ["VLESS","JSON配置"]
tertiaryKeywords: ["Sing-box怎么选","Sing-box常见问题","Sing-box配置方法"]
lastVerified: "2026-12-12"
---

## 从单协议工具到通用内核：Sing-box 的工程定位与配置结构精讲

如果你曾经折腾过早期的开源代理栈，大概对“需要装好几个不同程序才能跑通不同协议”的年代记忆犹新：一个进程负责 Shadowsocks，另一个核心跑 V2Ray，要用到 WireGuard 或 Hysteria 时又得另起服务。**Sing-box** 的诞生正是为了终结这种碎片化局面——它被定位为一个原生的通用代理平台（Universal Proxy Platform），把入口接入、DNS 分流、路由匹配和多种现代传输协议全部收敛进同一个高性能 Go 语言核心中。本篇 Sing-box 使用教程将围绕其 JSON 配置结构精讲，帮你快速理清这套新一代通用代理内核的骨架。

相比面向传统 YAML 配置体系的 Mihomo，Sing-box 从架构之初就选择了严格的 **JSON 结构化配置**，并且原生支持客户端与服务端共用一套清晰的类型定义。这意味着同一份底层模型既可以部署在路由器、Linux 服务器上充当网关，也能被直接嵌入 macOS、iOS 与 Android 的官方图形端里运行。对于追求极致内存控制（尤其在低配软路由与手机端）或者需要灵活编排 VLESS、Reality、Hysteria2 与 WireGuard 链式出站的技术用户而言，吃透 Sing-box 的 JSON 骨架就相当于掌握了现代网络工具的通用语言。

## 五大顶层 JSON 模块与数据流向全景

打开一份标准的 Sing-box 配置文件，最顶层通常围绕六个核心字段展开，其中决定日常可用性的主干由 **`log`、`dns`、`inbounds`、`outbounds` 与 `route`** 这五大配置模块构成（进阶场景还会用到 `experimental` 开启 Clash API 控制面板）。

要想写配置时不迷路，最有效的方法是沿着“数据包进入本机 -> 离开本机”的生命周期去理解这五个模块的分工：
1. **`inbounds`（入站）**：相当于内核张开的“耳朵”。无论是本机开启虚拟网卡（`tun`），还是暴露给浏览器与终端的本地混合监听端口（`mixed`），所有待处理的流量都要先经过入站模块收进来。
2. **`route`（路由与协议嗅探）**：入站后的数据包立刻进入路由总控台。在新版 Sing-box（1.11 及以后）中，流量会先通过路由动作 `sniff` 嗅探真实的 TLS SNI 域名或 HTTP Host，随后按 `route.rules` 从上到下匹配目标归属。
3. **`dns`（域名解析引擎）**：只要路由阶段或应用请求涉及域名解析，控制权就会交由 `dns` 模块。它根据预设的 `dns.rules` 决定该域名应该交给国内加密服务器解析，还是走代理出站交给海外加密服务器，必要时返回 Fake-IP。
4. **`outbounds`（出站）**：路由裁决最终会指向某一个具体的出站标签（`tag`），比如代表直接放行的 `direct`、拦截屏蔽的 `block`，或是你填入节点信息（例如 `vless` 配合 `reality`）的远程代理出口。
5. **`log`（日志记录）**：贯穿全程的可观测性开关。调试阶段设为 `debug` 或 `info` 能看清每条连接命中了哪条规则、解析出了什么地址；稳定运行后改回 `warn` 则可避免磁盘日志膨胀。

## Inbounds 与 Outbounds：打通 VLESS Reality 最小配置

纸上谈兵不如拆解一份真正跑得通的最小可用配置。下面这段精简后的 JSON 骨架展示了如何用 `mixed` 与 `tun` 双入站，把流量引导至一台支持 **VLESS + Vision + Reality** 的海外节点（`proxy-node`），同时保留直连出口：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7890
    },
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    }
  ],
  "outbounds": [
    {
      "type": "vless",
      "tag": "proxy-node",
      "server": "example.com",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000000",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.apple.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        },
        "reality": {
          "enabled": true,
          "public_key": "YOUR_REALITY_PUBLIC_KEY",
          "short_id": "1a2b3c4d"
        }
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ]
}
```

写这段配置时有两处关键参数务必仔细核对：
- **uTLS 指纹伪装**：开启 `reality` 时必须同时启用 `utls` 并指定常见浏览器指纹（如 `chrome` 或 `firefox`），因为 Reality 服务端在握手阶段会校验客户端的 TLS ClientHello 指纹特征，漏掉 `utls` 会导致握手直接失败。
- **TUN 网段隔离**：`tun` 入站的 `address` 字段切勿与公司内网或路由器网关（如 `192.168.1.x`）撞车，采用 `172.19.0.1/30` 这类冷门私有地址能有效降低冲突概率。

## Route 路由表与 Protocol Sniff 协议嗅探

把入口与出口铺好之后，真正体现分流智慧的是 `route` 模块。早期很多用户习惯把所有域名都丢给系统 DNS，结果导致在 `tun` 模式下核心只能看到一个孤零零的目标 IP，无法触发基于域名的分流规则。为了解决这个问题，Sing-box 在路由规则最前端加入了 `action: "sniff"` 动作。

当启用嗅探动作后，哪怕应用只向内核递交了一个 IP 地址，Sing-box 也能从 TLS 握手的明文 SNI 字段或 QUIC 初始包里重新提取出真实的访问域名（例如 `api.openai.com`），再接着往下匹配精细化域名规则。此外，在 `route` 区块中务必指定 `auto_detect_interface: true`（在支持的平台上自动绑定物理出口网卡，避免在开启 TUN 后形成流量回环死循环）以及清晰的 `final` 兜底策略标签，确保未命中任何直连规则的海外连接稳稳落入代理组。

## 用命令行检查语法并启动配置调试

JSON 格式不像人类手写笔记那样宽容——多了一个尾部逗号、或者少了一对引号，内核就会直接拒绝启动。对于正在自己编排配置文件的用户，强烈建议在修改完毕后立刻调用内核自带的校验与格式化工具，而不是盲目重启后台服务干等结果：

```bash
# 检查 config.json 语法与字段版本兼容性
sing-box check -c /etc/sing-box/config.json

# 自动格式化缩进，顺便定位缺失括号的位置
sing-box format -w -c /etc/sing-box/config.json

# 前台调试运行，直接观察实时控制台日志
sing-box run -c /etc/sing-box/config.json
```

尤其在内核大版本升级（例如从 1.10 跨向 1.11、1.12）时，官方偶尔会废弃旧字段（例如将入站内嵌的 `sniff` 开关迁移为独立的 `route.rules` 动作，或调整特定 `dns-out` 写法）。养成先跑一遍 `sing-box check` 的习惯，终端会用非常直白的警告信息指出哪一行字段即将过期或写法不合规，省去大量排查日志的时间。

## 学习 Sing-box JSON 配置的常见卡点

**问：自己手动维护 JSON 文件太容易写错括号，有没有更省心的编辑办法？**  
答：推荐使用 VS Code 或支持 JSON Schema 校验的编辑器来写配置。由于 Sing-box 配置结构高度规范，配合对应的社区 JSON Schema 插件后，编辑器能直接给出字段自动补全和红线报错提示；如果只是日常使用机场服务，也可以优先选用支持在线订阅转换的工具或直接导入服务商提供的标准 Sing-box 格式订阅。

**问：为什么我的 JSON 里明明写了 `direct` 出站，国内网页却依然在走代理节点？**  
答：重点检查两点：第一，`route.rules` 是按数组顺序从上到下匹配的，确认放行局域网私有 IP（`ip_is_private: true`）和国内规则集（`rule_set`）的条目排在 `final` 兜底之前；第二，如果使用了 `fakeip`，记得为国内域名配置真实 DNS 解析，否则国内应用拿到假地址后依然会被强行拉进隧道。

**问：Sing-box 支持同时挂多个节点并自动测速切换吗？**  
答：完全支持。只需要在 `outbounds` 中添加一个 `type: "urltest"`（自动测速组）或 `type: "selector"`（手动选择组）的出站，把多个单节点标签填入它的 `outbounds` 字符串数组即可实现类似 Clash 策略组的切换与自动容灾。

## 内核资料索引与延伸指南

- **站内相关文章**：配置各平台可视化界面可继续浏览 [Sing-box 全平台图形客户端盘点](/articles/sing-box-clients-cross-platform/)；想把庞大的路由表精简为二进制 `.srs` 规则与无泄露 DNS 链路可看 [Sing-box SRS 规则集与 DNS 分流实战](/articles/sing-box-rule-set-and-dns-routing/)；需要理解底层加密握手机制可参考 [VLESS 与 Reality 协议原理解析](/articles/vless-protocol-and-reality-overview/) 与 [Sing-box 软件主页](/software/tutorials/sing-box-official/)。
- **技术参考来源**：SagerNet Sing-box 官方配置文档（Configuration Reference & Migration Guide）及 XTLS Project VLESS 规范说明。
- **最后核实时间**：`2026-12-12`
