---
title: "Clash 进阶技巧：自定义 Rule-Providers 分流规则与防 DNS 泄露配置"
description: "学习使用覆写脚本（Merge/Script）在不修改机场原订阅的前提下追加自定义规则组与 AI 服务分流。"
pubDate: 2026-12-10
updatedDate: 2026-12-12
category: "软件教程"
tags: ["Clash","分流规则","DNS配置"]
qSeries: ["Q11","Q20"]
featured: false
popular: false
readingTime: "6 分钟"
primaryKeyword: "Clash"
secondaryKeywords: ["分流规则","DNS配置"]
tertiaryKeywords: ["Clash怎么选","Clash常见问题","Clash配置方法"]
lastVerified: "2026-12-12"
---

## 别再手动改原订阅：用 Merge 与 Script 做无损覆写

许多用户刚学会调整 Clash 分流规则时，习惯直接右键点击订阅文件选择“编辑文件”，然后把自己的域名规则塞进 YAML 文本里。这种做法有个非常让人头疼的后果：只要下一次机场更新订阅、增删了节点，系统就会用服务器拉下来的新配置把你辛辛苦苦写的规则全部覆盖掉。

Mihomo 客户端（如 Clash Verge Rev）早就内置了**全局扩展覆写（Global Extension）**与**单订阅扩展脚本（Profile Merge / Script）**机制。它的核心思想是“订阅原文件只负责提供节点与基础骨架，你的个性化规则保存在独立脚本里，每次订阅更新后由客户端自动动态合并”。这样无论机场节点怎么刷新，你追加的规则组和 DNS 策略都会原封不动地生效。

对于需要精确控制结构顺序的场景，JavaScript 扩展脚本比纯文本 Merge 更为灵活，因为你可以直接用 `unshift()` 把自定义规则插到整个 `rules` 数组的最顶端，确保最高匹配优先级：

```javascript
// Clash Verge Rev 全局扩展脚本示例（无损插入规则与 Rule-Providers）
function main(config) {
  config["rule-providers"] = {
    ...config["rule-providers"],
    ai_domains: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/category-ai-!cn.mrs",
      path: "./ruleset/ai_domains.mrs",
      interval: 86400
    }
  };

  config["rules"] = [
    "RULE-SET,ai_domains,AI专用组",
    "DOMAIN-SUFFIX,github.com,开发工具组",
    ...(config["rules"] || [])
  ];

  return config;
}
```

## 配置远程 Rule-Providers 与 MRS 二进制规则集

当你要屏蔽海量广告域名，或者把成千上万个流媒体、学术数据库、海外开发站精确分流到不同出口时，把几万条规则直接写进主配置文件会让客户端每次启动解析变得极慢，内存占用也会飙升。

这正是 **Rule-Providers（外部规则集）** 存在的意义。你可以把庞大且经常变动的规则列表托管在远程链接中，由 Mihomo 定期在后台拉取并缓存到本机 `./ruleset/` 目录下。早期的规则集主要以纯文本 `.yaml` 或 `.list` 格式分发，而现代 Mihomo 内核强烈推荐启用 **`format: mrs`**（Mihomo Rule Set）二进制格式。

`.mrs` 文件相当于预先编译好的高效字典树结构：
- **体积压缩显著**：动辄数兆的纯文本域名集编译为 `.mrs` 后往往只有几十到几百 KB，拉取速度更快；
- **查询接近零耗时**：内核启动时直接按二进制内存映射加载，匹配百万次域名查询几乎不产生额外的 CPU 波动；
- **语义边界清晰**：在定义 `rule-providers` 时务必分清 `behavior` 类型——`domain` 专门匹配域名与子域名，`ipcidr` 专门匹配 IP 网段，而混合了关键词、进程名与端口条件的复杂条目则仍使用 `classical`（配合 `yaml` 或 `text` 格式）。

## 构建防 DNS 泄露的分流解析链路

把分流规则写漂亮之后，如果忽略了 **DNS 配置**，依然会出现两个典型问题：一是打开海外网站前，本地运营商 DNS 抢先解析出一个被污染的假 IP，导致节点拿到错误目标地址无法连接；二是访问海外敏感服务时，虽然网页流量走了代理，但域名解析请求却偷偷从本地宽带发了出去，这就是常说的 **DNS 泄露（DNS Leak）**。

在 Mihomo 中构建干净且不拖慢国内网速的 DNS 链路，核心在于区分“直连解析器（`direct-nameserver` / `nameserver-policy`）”与“代理出口解析器（`nameserver` / `fallback`）”，并合理配合 **Fake-IP** 与 **`respect-rules: true`**：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "+.lan"
    - "+.local"
    - "time.*.com"
    - "ntp.*.com"
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    "geosite:geolocation-!cn":
      - "https://dns.google/dns-query#节点选择"
```

这段配置中有三个极容易被忽略但至关重要的细节：
1. **`proxy-server-nameserver`**：专门用来解析机场落地节点域名本身的地址。如果不单独指定为国内可靠的加密 DNS，当节点本身需要通过域名连接时，可能会陷入“先有鸡还是先有蛋”的解析死锁。
2. **`respect-rules: true`**：开启后，DNS 查询在发出前会先参考 `rules` 里的分流方向。写着 `#节点选择` 的海外 DoH 请求会真正经由代理隧道发往上游公共 DNS，彻底杜绝本地宽带直接向海外服务器查询敏感域名的泄露风险。
3. **`fake-ip-filter`**：务必把局域网域名、系统校时域名（NTP）以及部分国内网游防作弊或在线认证域名放进过滤清单，让它们返回真实 IP，以免游戏联机或路由器管理后台打不开。

## 为 AI 服务与开发工具单独划分策略组

日常使用中，最需要把特定域名从普通“节点选择”里拆出来的典型场景有两个：**大模型 AI 服务**与**开发者包管理器**。

AI 平台对出口 IP 的地区一致性与干净度极为敏感，而普通“自动测速切换（url-test）”策略组一旦发现某个节点延迟略高，就会把你的请求从新加坡瞬间切到日本或美国，这种几分钟内跨国跳跃的访问轨迹很容易触发人机验证甚至封号风控。因此，在覆写脚本中为 `ai_domains` 单独挂载一个 **手动固定选择（select）** 的 `AI专用组`，并锁定在支持该服务的单一地区节点上，能极大提升对话连贯性与账号安全。

同理，如果你经常用 `pip`、`npm` 或 `cargo` 拉取大型依赖包，既希望包管理元数据走海外快速连接，又想让配置了国内镜像源的地址直连省流量，可以在规则顶部显式指定国内镜像站（如 `mirrors.tuna.tsinghua.edu.cn`、`registry.npmmirror.com`）走 `DIRECT`，把 `github.com`、`raw.githubusercontent.com`、`huggingface.co` 精准送入独立分组。

## 规则生效顺序与 DNS 查询路径验证方法

配置写完并重新激活配置文件后，切忌凭感觉猜测“好像生效了”，而应该用客户端日志与命令行做一次完整闭环校验：

1. **查看实时连接面板**：在 Clash Verge Rev 的“连接（Connections）”页面搜索刚访问的域名（如 `openai.com` 或 `taobao.com`），重点观察每一条记录右侧的 **规则（Rule）** 与 **节点链路（Chain）** 两列。如果国内站点显示 `GeoIP(CN)` 且链路为 `DIRECT`，AI 域名显示命中 `RuleSet(ai_domains)` 并走向指定节点，说明规则顺序完全正确。
2. **命令行验证 Fake-IP 响应**：在开启 TUN 且启用 Fake-IP 时，打开终端运行 `nslookup github.com` 或 `dig github.com +short`。如果返回的 IP 落在 `198.18.x.x` 这个保留网段内，说明流量在 DNS 阶段已经被客户端安全接管；反之，如果返回了明显异常的海外失效 IP 或本地局域网之外的污染地址，则需回头检查操作系统的首选 DNS 是否被其他安全软件篡改。
3. **浏览器侧防泄露复核**：关闭本地代理客户端的直连测试后，访问常见的 DNS 泄露自检页面，确认列表里只出现你所选代理节点所在国家/地区的解析服务器，而不出现本地家庭宽带运营商的省市名称。

## 进阶分流排疑问答

**问：为什么我写了 `RULE-SET`，日志却报错提示找不到规则文件或下载失败？**  
答：远程 `rule-providers` 首次加载时需要通过网络拉取远端文件。如果所用的 raw GitHub 域名本身在本地直连环境下无法访问，就会导致拉取卡死。解决办法是在 `url` 中改用可靠的镜像 CDN 地址，或者在 Clash 覆写配置里手动下载 `.mrs` 文件放到配置目录的 `ruleset` 文件夹中，把 `type` 改为 `file` 本地读取。

**问：开启 `fake-ip` 模式后，我的电脑连不上公司内网系统了怎么办？**  
答：企业内网常使用私有域名（例如 `oa.company.internal`）或局域网短域名。请将这些内网域名后缀添加到 `fake-ip-filter` 列表中，并在 `nameserver-policy` 里把它们指向公司内网 DNS 服务器 IP，同时在 `rules` 最顶部补一条对应的 `DIRECT` 规则，即可恢复无缝内网访问。

**问：是否必须把本地所有 DNS 全部换成海外 DoH 才算安全？**  
答：完全没必要，甚至会适得其反。把国内常见网站也丢给海外 DoH 解析，会导致 CDN 调度把你分配到距离极远的海外边缘节点，打开国内视频站和网盘反而变慢。正确的做法永远是“国内外分流解析”：国内域名走国内加密 DoH 快速就近解析，海外域名走隧道内的远端 DoH，兼顾速度与隐私。

## 相关文档与参考标准

- **站内相关配置**：如果你刚接触客户端，建议先读 [Clash Mihomo 入门教程](/articles/clash-mihomo-quickstart-guide/)；想进一步对比加密解析协议原理可阅读 [DNS 加密解析 DoH/DoT 指南](/articles/dns-encryption-doh-dot-guide/)；想为大模型服务挑选高纯净度通道可参考 [AI 网络环境与 IP 纯净度指南](/articles/ai-network-environment-and-ip-hygiene/)。
- **技术参考来源**：MetaCubeX Mihomo 官方 DNS 与 Rule-Providers 配置文档、IETF RFC 8484 (DNS over HTTPS) 标准规范及 Clash Verge Rev 脚本扩展手册。
- **最后核实时间**：`2026-12-12`
