---
title: "Stash DoH/DoQ 与排错指南：加密 DNS 优化、覆写注入与请求抓包诊断"
softwareName: "Stash"
softwareId: "stash"
subSlug: "dns-rules"
topicSection: "DoH/DoQ与排错指南"
platforms: ["macOS", "iOS", "iPadOS"]
unsupportedPlatforms: ["Windows", "Linux", "Android"]
officialUrl: "https://stash.ws/"
category: "网络与代理软件"
description: "详解 Stash 的 DoH/DoQ/DoH3 加密 DNS 引擎与 Fake-IP 过滤优化、.stoverride 无侵入规则覆写写法，以及利用请求日志排查解析慢和银行 App 冲突。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Stash", "macOS", "iOS", "iPadOS", "网络与代理软件", "DoH", "DoQ", "排错指南"]
primaryKeyword: "Stash DNS解析慢排查"
secondaryKeywords: ["Stash脚本覆写", "Stash DoH配置", "Stash使用教程"]
tertiaryKeywords: ["Stash YAML parse error", "Stash银行App闪退", "Stash请求抓包诊断"]
lastVerified: "2026-12-12"
---

## 苹果端加密解析与排错适用前提

在苹果生态下运行 **Stash** 时，很多用户明明选定了高带宽低延迟的优质节点，打开网页却依然频繁出现“白屏转圈三四秒后才突然秒开”的迟滞感，或者某些局域网设备、公司内部系统莫名其妙无法访问。这类表象九成以上并非传输节点本身带宽不足，而是 **DNS 解析路径冗余、明文解析遭运营商劫持**，或是覆写规则与系统证书配置失衡所引起的。

开展深度参数调优前，请先确认设备环境契合度：本文涉及的所有 `dns` 架构字段、`.stoverride` 覆写模板以及内置 HTTP 请求时间轴调试面板，仅适用于原生支持客户端的 **macOS、iOS 与 iPadOS** 苹果生态设备。**以下系统均明确不受支持：Windows、Linux 与 Android**。切勿试图将 Stash 专属的 `.stoverride` 覆写语法直接丢进 Windows 端桌面软件或安卓端客户端，不同内核之间在扩展语法与字段兼容性上存在实质性差异。

## Stash 内置 DoH、DoQ 与 Fake-IP 协同机制

为了彻底摆脱传统 UDP 53 端口明文 DNS 容易遭受运营商污染、抢答以及跨网解析慢的弊端，Stash 内核原生集成了现代加密 DNS 协议栈，全面支持 **DoH（DNS over HTTPS）**、**DoH3（基于 HTTP/3）** 以及握手延迟极低的 **DoQ（DNS over QUIC）**，并与高效的 `Fake-IP` 映射引擎深度联动。

### 上游加密解析器选型与分流策略路由

在 Stash 的 YAML 配置体系中，决定解析速度与准确度的核心区块是 `dns`。优良的设计思路是遵循 **“内外分离、直连加密”**：不要把所有域名一股脑丢给海外 DNS 解析（否则国内主流视频与电商平台会被分配到海外边缘节点导致龟速缓冲），也绝不能让海外受限域名经由明文运营商解析。

推荐将国内公共加密 DNS 填入 `nameserver` 承担基础直连与引导解析，并利用 `nameserver-policy` 按域名精准分流，或者搭配 `fallback` 机制防护污染：

```yaml
dns:
  enable: true
  ipv6: false
  listen: 0.0.0.0:53
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://223.5.5.5/dns-query
    - https://doh.pub/dns-query
  nameserver-policy:
    "geosite:geolocation-!cn":
      - quic://dns.adguard-dns.com
      - https://1.1.1.1/dns-query
```

留意其中 `default-nameserver` 的作用：当 `nameserver` 里写的是域名型加密服务（如 `doh.pub`）时，必须由纯 IP 地址的引导 DNS 先把它自己的域名翻译成 IP，避免出现死循环；同时在绝大多数纯 IPv4 宽带环境下显式设定 `ipv6: false`，能够省去大量等待 AAAA 记录超时的空转时间，往往能立竿见影地消除网页首屏白屏卡顿。对于不支持 QUIC 端口被校园网阻断的场景，将 `quic://` 替换为标准 `https://` DoH 地址即可恢复畅通。

### 解决本地服务与特定 App 兼容的 Fake-IP 过滤

开启 `enhanced-mode: fake-ip` 后，Stash 会在收到应用查询域名时立即伪造返回一个 `198.18.x.x` 段虚构地址，真正连接建立后再由代理内核根据域名完成远程解析。虽然极快，但部分强依赖真实 IP 校验的局域网服务、游戏主机联动工具、Apple 推送通道或时间同步服务器可能会因为拿到虚构 IP 而出现异常。

此时务必在 `dns` 配置下补充完善的 **`fake-ip-filter`** 豁免清单，强制这些特定域名返回真实物理 IP：

```yaml
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
    - "swscan.apple.com"
    - "mesu.apple.com"
```

把苹果系统 OTA 更新域名、STUN 内网穿透探测域名以及 `.local` 局域网广播域放进白名单后，既保留了日常网页浏览的极速响应，又彻底根除了微信扫码登录故障或游戏语音连接失败的怪现象。

## 使用 .stoverride 无侵入注入规则与解析配置

大多数用户日常依赖服务商托管订阅链接来同步节点列表。如果每次订阅定时刷新，你直接在主配置文件里手改的 `dns` 参数和自定义直连规则就会被无情抹掉。Stash 提供的 **覆写（Override，文件后缀通常为 `.stoverride`）** 就是专门解决托管配置二次定制的利器。

在底栏或侧边栏进入 **配置文件 -> 覆写 -> 新建或导入**，你可以编写一个专属本地覆写文件并勾选启用。当内核加载主订阅时，Stash 会自动把覆写文件中的键值安全合并进去，甚至可以使用 `+` 号或前置规则指令覆盖掉原配置中不合理的慢速 DNS：

```yaml
name: "自定义 DoH 加速与内网豁免"
desc: "前置私有局域网直连规则并统一强制切换加密 DNS"

dns:
  enable: true
  ipv6: false
  nameserver:
    - https://223.5.5.5/dns-query
    - https://119.29.29.29/dns-query

rules:
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - DOMAIN-SUFFIX,internal.company,DIRECT
```

请注意，在 `.stoverride` 的 `rules` 列表中写下的规则会自动前置注入到主配置规则队列的最顶部，因此非常适合用来抢救那些被机场默认大规则错误送去海外节点的内网域名或高频开发工具接口。在通过 iCloud 同步这套配置时，记得在覆写内绝不夹带个人明文密码或外链不明脚本源码。

## 借助 HTTP 引擎与请求时间轴精准排错

遇到具体某款 App 转圈、图片加载破图或者提示服务器响应超时，不要盲目删配置重装，直接开启 Stash 最具杀伤力的调试工具：**请求（Requests）抓包面板**。如果之前未显示详细记录，先前往 **设置 -> HTTP 引擎** 确认核心抓包引擎处于开启状态（非排查调试期可按需关闭请求体记录以节省内存）。

### 请求详情分析：识别直连误判与节点超时

复现一次打不开的网页或 App 操作，立刻切入 **请求** 选项卡，点击刚刚刷出来的对应域名条目进入详情页，重点审视它的 **时间轴（Timing）** 与 **匹配规则（Rule）**：

- **DNS 耗时栏独占数秒（例如 >1500ms）**：根源就是上游 DNS 服务器连不上或被限速。检查 `nameserver` 是否填入了在当前直连网络下无法访问的境外加密 DNS，导致内核苦苦等待超时后才降级。
- **策略显示 `DIRECT`，但目标明确属于境外服务**：说明主配置文件里没有收录该域名，且因为未命中代理规则而落入了兜底直连或误中 `GEOIP,CN`。直接在自己的 `.stoverride` 顶部补一条 `DOMAIN-SUFFIX,目标域名,Proxy` 即可瞬间修复。
- **策略显示命中 `Proxy` 且选中节点，但连接耗时报错 `TLS handshake timeout` 或 `EOF`**：代表分流规则与 DNS 解析均完全正常，故障出在下游具体服务器节点自身掉线、端口遭拦截，或者当前苹果设备系统时间与网络标准时间偏差过大导致证书校验被拒绝（检查系统日期与时间是否开启“自动设置”）。

### 证书绑定闪退、扩展冲突与解析慢修复

最后汇总三个在 Stash 日常运维中最常碰到的疑难报错及根治手段：

1. **导入订阅或编辑覆写后提示 `YAML parse error`**：YAML 对缩进极其敏感，绝对禁止混用 Tab 制表符与空格，冒号后面必须紧跟至少一个英文半角空格（如 `enable: true`）。另外检查机场订阅地址是否未附加正确的客户端转换标识，确保拉回的是合法 YAML 而非 Base64 文本。
2. **开启 HTTPS 解密（MITM）后银行、证券或支付 App 无法登录甚至闪退**：现代金融软件普遍启用了严密的 SSL Pinning（证书公钥锁定），一旦检测到流量被本地自签 CA 证书中间人解包便会立即主动断开防护。解决铁律是绝不在 `[mitm]` 的 `hostname` 中填写全局通配符 `*`；只把确切需要脚本重写的少数域名列入列表，并可在配置中把敏感金融域名加入 `skip-proxy` 或在 `hostname` 中以减号排除（例如 `-*.icbc.com.cn`）。
3. **关闭软件后 Mac 浏览器断网或 Safari 报错代理连接失败**：如果此前在 Mac 端启用了“系统代理”模式却直接从活动监视器强制杀掉了 Stash 进程，系统网络设置里的 `127.0.0.1:7890` 不会自动撤除。重新打开一次 Stash 再正常通过菜单栏点击“退出”，或进入“系统设置 -> 网络 -> 详细信息 -> 代理”手动取消网页代理勾选即可立即恢复上网。
4. **启用 DoQ 后特定网络环境解析完全失效**：虽然 DNS over QUIC 在普通家庭宽带下握手极快，但部分企业内网防火墙、大学校园网或移动数据运营商对 UDP 853/784 端口实施了静默丢包策略。此时在 **请求** 面板可以看到所有域名在 DNS 阶段卡死直至超时。排查验证时只需把 `.stoverride` 中的 `quic://` 地址临时替换为标准基于 TCP/TLS 443 端口的 `https://` DoH 地址（如 `https://dns.alidns.com/dns-query` 搭配 `https://1.1.1.1/dns-query`），即可立即确认是否因运营商阻断 QUIC 所致。本文排错规范最后核实日期为 `2026-12-12`。
