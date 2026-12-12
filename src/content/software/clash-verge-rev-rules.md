---
title: "Clash Verge Rev 规则分流与故障排查：TUN 模式、覆写脚本与日志诊断"
softwareName: "Clash Verge Rev"
softwareId: "clash-verge-rev"
subSlug: "rules"
topicSection: "规则分流与故障排查"
platforms: ["Windows", "macOS", "Linux"]
unsupportedPlatforms: ["iOS", "Android", "iPadOS"]
officialUrl: "https://github.com/clash-verge-rev/clash-verge-rev"
category: "网络与代理软件"
description: "深入解析 Clash Verge Rev 的系统代理与 TUN 虚拟网卡分流差异、Merge 与 JavaScript 全局覆写脚本编写，以及连接异常和端口冲突排查方案。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Clash Verge Rev", "网络与代理软件", "Windows", "macOS", "Linux", "规则分流", "TUN模式", "故障排查"]
primaryKeyword: "Clash Verge Rev规则"
secondaryKeywords: ["Clash Verge Rev TUN模式", "Clash Verge Rev脚本覆写", "Clash Verge Rev规则不生效怎么办"]
tertiaryKeywords: ["Clash Verge Rev终端不走代理", "Clash Verge Rev局域网连不上", "Clash Verge Rev端口被占用"]
lastVerified: "2026-12-12"
---

## 规则分流架构与桌面端适用边界说明

**Clash Verge Rev** 的流量调度核心依托 Mihomo 内核的声明式规则引擎运转。每一条网络请求从本机进程发出后，都会经过流量嗅探（Sniffer）、DNS 映射、规则逐行匹配以及出站策略组选择四个环节。由于桌面系统上同时运行着浏览器、终端命令行、容器引擎、开发 IDE 与系统后台服务，软件的分流能力远不止“网页能否打开”这么简单，更涉及系统代理接管范围与无侵入配置文件改写。

本文全部技术操作、命令示例与故障排错路径均严格限定于 **Windows、macOS 与 Linux** 三大桌面平台。**以下平台明确不受支持：iOS、Android 与 iPadOS**。移动端苹果与安卓系统采用沙盒网络扩展机制（PacketTunnelProvider / VpnService），并不存在 Clash Verge Rev 官方客户端，请勿把本文的桌面级服务模式或本地混杂端口参数生搬硬套到手机客户端中。

## 系统代理与虚拟网卡模式的分流管辖差异

在左侧 **设置（Settings）** 页面里，有两个极易混淆但管辖边界截然不同的总开关：**系统代理（System Proxy）** 与 **TUN 模式（TUN Mode）**。理解两者的分层原理，是解决“网页正常但终端报错”的前提。

开启 **系统代理** 时，Clash Verge Rev 会向操作系统写入本地监听地址（默认混合端口一般为 `7897`），例如修改 Windows 注册表中的 Internet 设置代理项，或调整 macOS 网络偏好设置里的网页代理与安全网页代理。这一模式轻量无侵入，主流浏览器（Chrome、Edge、Safari、Firefox 默认配置下）以及明确读取系统代理变量的桌面应用会乖乖把请求交给内核分流。然而，Windows PowerShell/CMD、Linux Shell、Docker 守护进程、大型游戏客户端以及绝大多数底层采用直连 Socket 的 C++/Go/Rust 命令行工具，压根不会查询系统的 HTTP 代理设置，因此即便规则列表里写满了域名规则，这些程序的流量依然会绕过客户端直接裸奔出网。

想要让整台电脑的 TCP、UDP 与 ICMP 请求全部接受 Mihomo 内核的规则分流，必须启用 **TUN 模式**。TUN 会在操作系统内核态生成一块虚拟网络适配器，接管操作系统的默认路由表，并配合内置的 `dns` 模块完成域名劫持与真假 IP 映射，让命令行工具无需配置任何 `HTTP_PROXY` 环境变量即可无缝命中分流规则。

### 系统级服务安装与提权守护逻辑

在 Windows 和 macOS 上创建虚拟网卡并修改系统路由表属于高危内核权限操作，普通用户权限直接打开 TUN 往往会直接失败或导致软件被迫以管理员身份常驻。Clash Verge Rev 对此设计了 **服务模式（Service Mode）** 来分离界面权限与网卡提权动作：

1. 进入 **设置 -> Clash 设置**，找到 **服务模式** 栏右侧的盾牌图标并点击安装。
2. Windows 端会触发一次 UAC 提权弹窗，确认后会在后台注册名为 `Clash Verge Service` 的系统服务；macOS 端则弹出系统密码授权框安装特权 Helper 守护进程；Linux 端可通过授权安装对应的 `systemd` 服务单元或赋予内核二进制 `cap_net_admin` 网络能力。
3. 待盾牌图标变为绿色高亮激活状态后，再拨动 **TUN 模式** 开关，虚拟网卡 `Meta` 或 `utun` 便会瞬间上线接管全机流量。

### 局域网段与组网工具路由防抢占

开启 TUN 模式接管全局路由后，最常见的新手困扰是“连不上公司内网系统、家庭 NAS 共享盘或本地打印机”，或者与同时运行的内网穿透工具（如 Tailscale、ZeroTier）发生虚拟网卡打架。这是因为默认三层网卡把私有网段的数据包也卷入了代理内核，或者与其它虚拟网卡的路由优先级（Metric）产生了重叠。

在 Mihomo 内核配置文件的 `tun` 字段中，应当显式配置 `route-exclude-address` 参数把局域网地址及异地组网保留网段彻底排除在 TUN 路由接管之外，交还给物理网卡或专门的组网网卡直接处理：

```yaml
tun:
  enable: true
  stack: system
  auto-route: true
  auto-detect-interface: true
  route-exclude-address:
    - 192.168.0.0/16
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 100.64.0.0/10
```

其中 `100.64.0.0/10` 属于运营商级 NAT 保留段（CGNAT），也是 Tailscale 等 Mesh 组网工具默认分配的虚拟 IP 池；将其排除后，开发者就能在同一台电脑上平稳实现“海外研发文档走代理、公司内网与家庭 NAS 走直连或组网直通”的互不干扰状态。

## 无侵入覆写机制：Merge 配置与脚本编程

很多用户习惯在“订阅”页面右键点击配置文件直接选择“编辑文件”手改规则，但只要下一次远程订阅触发自动更新，所有辛辛苦苦补充的自定义规则就会被服务器下发的新文件无情抹除。Clash Verge Rev 解决这一痛点的杀手锏，在于内置的 **扩展配置（Merge）** 与 **扩展脚本（Script）** 双引擎覆写系统。

### 局部订阅扩展与全局脚本的优先级顺序

软件把覆写作用范围划分为两个层级：仅针对某一张订阅卡的“局部扩展”，以及对所有激活订阅一律生效的“全局扩展”。

在 **订阅（Profiles）** 页面展开右上角或配置卡右键菜单，你可以看到 **全局扩展配置（Global Merge）** 与 **全局扩展脚本（Global Script）**。当内核加载配置文件时，执行流水线遵循“原始订阅文本 -> 局部 Merge 合并 -> 全局 Merge 合并 -> 局部 Script 运算 -> 全局 Script 运算”的顺序依次叠加。因此，如果你希望某条内网规则在切换任何机场订阅时都雷打不动地生效，应当写入全局层；如果只是为了微调某一特定机场缺漏的流媒体分组，则把覆写挂在该订阅的局部扩展上，避免污染其余配置。

### 自定义分流前置与静态路由注入实战

对于只需增删少量键值或追加几条置顶规则的场景，使用 YAML 格式的 **Merge（合并）** 更为直观，利用 `prepend-rules` 关键字即可将指定域名强行插在原有规则队列的最顶端：

```yaml
prepend-rules:
  - DOMAIN-SUFFIX,internal.corp,DIRECT
  - PROCESS-NAME,obsidian.exe,DIRECT
  - DOMAIN-KEYWORD,anthropic,Proxy
```

而当你需要根据节点名称动态筛选策略组、批量清理垃圾信息节点、或者按条件重组整个 `dns` 映射结构时，**JavaScript 扩展脚本** 拥有完全的编程自由度。下面这段生产级脚本演示了如何统一开启嗅探器（防止纯 IP 请求丢失域名上下文）、禁用容易引起部分服务器超时的系统 IPv6 解析，并动态把特定 AI 工具域名绑定到指定策略组：

```javascript
function main(config) {
  config.sniffer = {
    enable: true,
    "parse-pure-ip": true,
    sniff: {
      TLS: { ports: [443, 8443] },
      HTTP: { ports: [80, "8080-8880"] }
    }
  };

  if (config.dns) {
    config.dns.ipv6 = false;
  }

  const customRules = [
    "DOMAIN-SUFFIX,openai.com,AI-Group",
    "DOMAIN-SUFFIX,claude.ai,AI-Group",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve"
  ];

  config.rules = Array.isArray(config.rules)
    ? [...customRules, ...config.rules]
    : customRules;

  return config;
}
```

编写完毕保存后，若订阅图标变成红色感叹号或弹出语法提示，可进入全局脚本编辑器查看内置控制台报错行号，确认括号匹配且 `main` 函数最终确实执行了 `return config`。

## 典型规则失效场景与内核日志排错矩阵

面对分流未按预期工作、特定软件断流或重启软件后全机断网等故障，盲目反复开关“系统代理”往往无济于事。遵循自底向上的排查顺序能显著缩短排错耗时。

### 流量命中诊断与连接状态核对

当某个网页或客户端打开异常时，第一时间点击左侧 **连接（Connections）** 面板，在顶部的搜索框输入目标域名或进程名称（如 `curl`、`git` 或目标网站主域）：

- **列表完全搜不到任何请求记录**：说明该应用的流量根本没进入 Clash Verge Rev 内核。若运行在系统代理模式下，请检查该应用自身是否忽略了系统环境变量（或开启 TUN 模式）；若已开启 TUN 仍无记录，则需检查浏览器是否开启了自带的“安全 DNS（DoH）”，浏览器内部强制加密解析有时会绕过系统默认路由策略。
- **记录显示命中 `DIRECT` 却本该走代理**：说明配置里前置了过于宽泛的规则（例如把整个顶级域名或大段 IP 提前放行），或者 DNS 污染导致内核拿到了虚假国内 IP 并触发了 `GEOIP,CN,DIRECT`。核对方式是在 **规则（Rules）** 页面检索该域名关键词，确认第一条命中的规则位于第几行；遇到污染误判时，可在相关 `GEOIP` 规则前插入对应域名规则或启用 `fake-ip` 模式。
- **记录显示命中代理组但右侧速率长期为 `0 B/s`**：这证明分流规则本身已经生效，问题出在下游选中的具体节点握手超时、TLS 证书过期或本地系统时钟偏差超过 1 分钟。切换至 **日志（Logs）** 面板并将级别调整为 `info` 或 `warning`，观察是否出现 `i/o timeout`、`EOF` 或 `tls: handshake failure` 字样，随后更换同组其他可用节点即可验证。

### 端口冲突、内核崩溃与代理残留恢复

日常使用中还有三类极具代表性的系统级异常，对应的根因与快速处理方式如下：

1. **启动后报错 `listen tcp 127.0.0.1:7897: bind: address already in use`**：本机存在其他代理客户端（如旧版 Clash、v2rayN、ShadowSocks）或残留内核僵尸进程占用了默认混合端口。Windows 用户在 PowerShell 运行 `netstat -ano | findstr 7897` 定位 `PID` 并从任务管理器结束进程；macOS/Linux 执行 `lsof -i :7897` 查看占用者；也可直接在 **Clash 设置 -> 混合端口** 将端口修改为 `17897` 彻底避开默认冲突。
2. **退出软件后全电脑所有浏览器均提示“无法连接代理服务器”**：这是因系统崩溃、直接点右上角强制结束进程或断电导致 Clash Verge Rev 没来得及执行退出钩子去还原系统代理开关。无需重启电脑，Windows 打开“设置 -> 网络和 Internet -> 代理 -> 手动设置代理”关闭开关，macOS 在当前 Wi-Fi“详细信息 -> 代理”中取消勾选网页及安全网页代理即可秒速恢复正常直连。平时养成右键系统托盘图标点击 **退出（Quit）** 的习惯可完全避免此现象。
3. **服务模式反复失效或提示 `operation not permitted`**：在 Windows 下常因第三方安全卫士静默隔离了安装目录下的 `clash-verge-service.exe`，将其加入信任白名单后卸载重装一次服务即可；macOS 大版本更新系统后若出现网络扩展权限重置，进入“系统设置 -> 通用 -> 登录项与扩展”重新启用后台项目，或于软件内先卸载服务再重新提权安装。本文信息最后核实日期为 `2026-12-12`。
