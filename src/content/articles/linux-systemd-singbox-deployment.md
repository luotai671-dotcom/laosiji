---
title: "Linux 软件教程：Ubuntu/Debian 下部署 Sing-box 与 Systemd 守护进程"
description: "面向 Linux 桌面与服务器用户，演示如何通过包管理器安装 Sing-box 并使用 systemd 实现开机自启。"
pubDate: 2026-12-08
updatedDate: 2026-12-12
category: "软件教程"
tags: ["Linux","Ubuntu","Systemd","Sing-box"]
qSeries: ["Q15","Q12"]
featured: false
popular: false
readingTime: "6 分钟"
primaryKeyword: "Linux"
secondaryKeywords: ["Ubuntu","Systemd"]
tertiaryKeywords: ["Linux怎么选","Linux常见问题","Linux配置方法"]
lastVerified: "2026-12-12"
---

## 在 Ubuntu 与 Debian 上通过官方源安装 Sing-box

与 Windows 或 macOS 需要手动下载图形客户端不同，在 **Ubuntu** 和 **Debian** 等 Linux 发行版上运行 **Sing-box**，最可靠且便于长期维护的方式是直接接入官方维护的 APT 软件源（或下载官方 `.deb` 离线包）。借助包管理器安装的好处非常明显：它不仅会自动把二进制主程序放到 `/usr/bin/sing-box`，还会顺手帮你建好独立的低权限系统用户、标准配置文件目录 `/etc/sing-box/` 以及开箱即用的 **Systemd** 服务文件。

添加 SagerNet 官方 APT 软件源并完成安装只需按以下标准步骤执行（需要系统已具备基础 `curl` 与 GPG 密钥处理工具）：

```bash
sudo mkdir -p /etc/apt/keyrings
sudo curl -fsSL https://sing-box.app/gpg.key -o /etc/apt/keyrings/sagernet.asc
sudo chmod a+r /etc/apt/keyrings/sagernet.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/sagernet.asc] https://deb.sagernet.org/ * *" | \
  sudo tee /etc/apt/sources.list.d/sagernet.list > /dev/null
sudo apt-get update
sudo apt-get install sing-box -y
```

如果你的工作机在尚未配置好初始代理前无法直连官方 APT 仓库，也可以从另一台有网络的机器前往 GitHub Releases 页面下载对应处理器架构（常见 `amd64` 或 `arm64`）的 `.deb` 安装包，上传到目标机器后通过 `sudo dpkg -i sing-box_*.deb` 完成同等规范的部署。安装成功后运行 `sing-box version`，能清晰打印当前内核版本号、Go 编译环境与内置 Tag 列表，即表示核心已准备就绪。

## 编写配置文件并赋予非 Root 最小网络权限

安全运维有一条铁律：**不要让面向网络的服务直接以超级用户 `root` 身份长期裸奔**。通过官方包安装的 Sing-box 默认会在系统里注册一个名为 `sing-box` 的无登录 shell 系统账号。

将你事先准备好的标准客户端或服务端配置写入 `/etc/sing-box/config.json` 后，先检查文件所有权与语法合法性：

```bash
# 确保 sing-box 专用系统用户能够读取配置文件与缓存目录
sudo chown -R sing-box:sing-box /etc/sing-box /var/lib/sing-box

# 每次修改配置后，必须用 check 子命令先行校验合法性
sudo sing-box check -c /etc/sing-box/config.json
```

如果在配置文件中启用了 `tun` 虚拟网卡模式（或者监听了 `443`、`80` 等小于 1024 的特权端口），普通的 `sing-box` 非 root 用户默认没有权限去操作内核网络接口或绑定低位端口。在 Linux 生态中，我们不需要退回到危险的 `User=root`，而是通过 **Linux Capabilities（权能机制）** 只授予它精确必需的两项网络特权——`CAP_NET_ADMIN`（管理虚拟网卡与路由表）和 `CAP_NET_BIND_SERVICE`（绑定特权端口）。官方生成的 Systemd 单元文件通常已经预设好了 `AmbientCapabilities`，这也是建议优先用官方 `.deb` 包而不是自己手写简陋脚本启动的原因。

## Systemd 服务单元解析、开机自启与日志实时追踪

理解 Systemd 服务单元（Service Unit）的结构，能让你在遇到报错时不再像无头苍蝇一样乱撞。查看官方安装在 `/lib/systemd/system/sing-box.service` 的默认定义，你会看到类似下面的核心结构（若需微调，切勿直接改动 `/lib/systemd/` 下的原文件，而应使用 `sudo systemctl edit sing-box` 生成覆盖片段）：

```ini
[Unit]
Description=sing-box service
Documentation=https://sing-box.sagernet.org
After=network.target nss-lookup.target network-online.target

[Service]
User=sing-box
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
ExecStart=/usr/bin/sing-box -D /var/lib/sing-box -C /etc/sing-box run
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=10s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target
```

这里有几个极具工程价值的字段值得留意：
- **`-D /var/lib/sing-box -C /etc/sing-box`**：`-D` 指定了工作与持久化缓存目录（远程 `.srs` 规则集和 `cache.db` 会乖乖存放在 `/var/lib/sing-box` 下，不会把 `/etc` 搞乱）；`-C` 则支持读取整个配置目录下的多份拆分子配置，方便把 `inbounds.json`、`outbounds.json` 和 `route.json` 模块化拆分管理。
- **`After=network-online.target`**：确保系统网卡完成初始化和地址获取后再启动代理服务，防止开机时因物理网卡还没准备好而导致启动失败。
- **`LimitNOFILE=infinity`**：解除 Linux 默认的 1024 文件描述符上限，避免并发打开多网页或跑高并发连接时触发 `too many open files` 崩溃。

完成配置校验后，只需两条标准指令即可拉起守护进程并查看实时日志：

```bash
# 设置开机自启并立刻启动服务
sudo systemctl enable --now sing-box

# 实时滚动追踪运行日志与报错信息（按 Ctrl+C 退出查看）
sudo journalctl -u sing-box -o cat -f
```

## Linux 桌面端与无界面服务器的不同接管方式

把守护进程跑起来只是第一步，在 **Ubuntu Desktop（GNOME）** 与 **无界面服务器（Headless Server）** 两种截然不同的环境里，流量接管方式也要有所区分：

1. **Linux 桌面开发机（Ubuntu / Debian 图形桌面）**：如果配置里开启了 `tun` 入站并配合 `auto_route: true` 与 `auto_redirect: true`（在支持 nftables 的现代发行版内核上能大幅减少转发开销），系统内无论是 Chrome、VS Code 还是终端里的 `docker`、`apt`、`git` 都会直接受控。若是出于安全审计考虑只想开一个本地 `mixed` 混合端口，则可在 GNOME“设置 -> 网络 -> 网络代理”里填入 `127.0.0.1:7890`，并单独为终端 shell 写入 `export http_proxy=...`。
2. **无界面服务器或家庭局域网旁路由网关**：在纯 CLI 环境下切记注意 **防火墙与 IP 转发**。如果只是本机跑代理出站给终端软件用，配置 `mixed` 入站监听 `127.0.0.1` 即可，千万不要无意中把 `0.0.0.0` 监听暴露在公网防火墙之外；而若是要把这台 Debian 小主机做成整个局域网其他设备的透明网关，则必须在 `/etc/sysctl.conf` 中放开 `net.ipv4.ip_forward=1`，并配合 `ufw` 或 `nftables` 严格限定仅放行来自内网网段的转发请求。

## 升级内核版本与配置热重载的安全操作流

跑在 Systemd 下的服务一旦形成生产习惯，最忌讳的就是“一边改线上 JSON 一边直接强杀重启，结果新配置语法写错导致远程 SSH 断开或者全网失联”。养成下面这套四步标准化变更流程，能让维护稳如磐石：

```bash
# 1. 备份当前正在稳定运行的配置快照
sudo cp /etc/sing-box/config.json /etc/sing-box/config.json.bak

# 2. 编辑完新配置后，先做无损语法校验
sudo sing-box check -c /etc/sing-box/config.json

# 3. 校验通过后再平滑重启或重载（若服务定义了 ExecReload）
sudo systemctl restart sing-box

# 4. 立刻核对运行状态是否处于 active (running)
sudo systemctl status sing-box --no-pager
```

当需要升级内核版本时，同样只需要运行 `sudo apt-get update && sudo apt-get install --only-upgrade sing-box`。APT 升级后会自动重启服务，但务必紧跟着跑一次 `sing-box check`，排查新版内核是否对旧配置字段发出了废弃警告。

## Linux 部署守护进程常见疑问

**问：开启 TUN 后运行 `journalctl` 看到权限报错 `operation not permitted` 怎么办？**  
答：检查两点：第一，使用 `systemctl cat sing-box` 确认服务单元中确实包含 `CAP_NET_ADMIN` 权限且没有开启过于严格的 `ProtectSystem` 限制了必要设备节点；第二，确保内核已加载 `tun` 模块（运行 `ls /dev/net/tun` 确认设备文件存在；在部分极简 LXC 容器 VPS 上，需要宿主机面板开启 TUN/TAP 开关）。

**问：开启系统 TUN 后，`apt update` 却经常报错解析不了域名，是什么原因？**  
答：Ubuntu 从 18.04 起普遍由 `systemd-resolved` 接管 `/etc/resolv.conf`（指向 `127.0.0.53`）。当 Sing-box 创建 `tun` 网卡并与 `systemd-resolved` 争夺 53 端口或 DNS 接管权时，需要检查 `sing-box` 配置中的 `route.rules` 是否正确设置了 `{"protocol": "dns", "action": "hijack-dns"}`，且在 `dns.servers` 中不要把上游本地 DNS 指回 `127.0.0.53`，而应直接填写具体的上游 IP（如 `223.5.5.5`）配合 `detour: "direct"`，从而彻底避免解析死循环。

**问：桌面版 Ubuntu 既不想用命令改配置，又想用 Sing-box 内核，有图形面板可用吗？**  
答：有的。除了使用基于 Systemd 后台常驻并搭配本地浏览器打开 Yacd/MetaCubeXD 网页控制台切换节点外，Linux 桌面用户还可以选择安装 Hiddify 或 NekoBox AppImage/deb 图形界面，具体可对比跨平台选型指南。

## 站内关联文章与上游文档

- **站内教程衔接**：还没理顺配置文件五大模块结构建议阅读 [Sing-box JSON 配置结构精讲](/articles/sing-box-architecture-and-config/)；学习 `.srs` 规则集瘦身可看 [Sing-box SRS 规则集与 DNS 分流实战](/articles/sing-box-rule-set-and-dns-routing/)；学会部署后可继续掌握 [Linux MTR 与 Curl 网络排障实战](/articles/linux-network-diagnostics-mtr-curl/) 及 [Linux 平台软件指南](/software/linux/)。
- **技术参考来源**：SagerNet Sing-box Official Installation & Linux Systemd Manual、Debian Administrator's Handbook (systemd units) 及 Linux Kernel Capabilities (`capabilities(7)`) 文档。
- **最后核实时间**：`2026-12-12`
