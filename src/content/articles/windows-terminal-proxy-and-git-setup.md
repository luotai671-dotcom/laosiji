---
title: "Windows 软件教程：PowerShell、CMD 与 Git 命令行代理一键配置"
description: "解决 Windows 下开启系统代理后 git clone、npm install、winget 依然超时的常见痛点。"
pubDate: 2026-12-10
updatedDate: 2026-12-12
category: "软件教程"
tags: ["Windows","PowerShell","Git","终端代理"]
qSeries: ["Q13","Q11"]
featured: false
popular: true
readingTime: "5 分钟"
primaryKeyword: "Windows"
secondaryKeywords: ["PowerShell","Git"]
tertiaryKeywords: ["Windows怎么选","Windows常见问题","Windows配置方法"]
lastVerified: "2026-12-12"
---

## 为什么开了系统代理，终端里的命令依然连接超时？

几乎每一个在 Windows 上搞开发或玩开源项目的用户，都遇到过这个经典迷惑场景：浏览器已经能流畅刷开 GitHub 仓库主页了，可一回到终端敲 `git clone`、`npm install` 或 `pip install`，进度条却死死卡在 `0%`，半分钟后抛出一串 `Failed to connect to github.com port 443 after 21000 ms: Timed out`。

这并非你的代理软件坏了，而是 Windows 网络栈的“两套体系”在作祟。我们在代理客户端里开启的“系统代理（System Proxy）”，修改的是 Windows 的 **WinINET** 注册表选项（主要供 Edge、Chrome 等桌面浏览器读取）。而大部分跨平台命令行工具（例如 Git、cURL、Node.js、Python、Go 工具链）默认并不去读 WinINET，它们只认标准 POSIX 风格的进程环境变量 **`HTTP_PROXY`、`HTTPS_PROXY` 和 `ALL_PROXY`**。

当然，开启虚拟网卡（TUN 模式）确实能从网卡底层强制拦截终端流量，但在跑企业内网编译、多容器构建或者偶尔只想让当前终端窗口临时走代理的场景下，配置一套随开随关的终端环境变量与 Git 专属代理规则，往往比频繁切换全局 TUN 更轻便、更可控。

## PowerShell 配置文件里的一键开关函数

不建议把 `HTTP_PROXY` 写死在 Windows 系统的永久环境变量里——否则一旦哪天忘记开代理软件，所有命令行工具都会因为连不上本地 `127.0.0.1` 端口而集体瘫痪。最优雅的做法，是在 **PowerShell** 的个人启动脚本（`$PROFILE`）里写两个小函数，需要拉取海外资源时敲一下 `proxyon`，用完敲一下 `proxyoff` 还原，影响范围仅限当前会话。

首先在 PowerShell 里确认配置文件是否存在，如果没有就新建一个并打开编辑：

```powershell
# 若提示文件不存在，先创建配置文件再用记事本或 VS Code 打开
if (!(Test-Path -Path $PROFILE)) { New-Item -ItemType File -Path $PROFILE -Force }
notepad $PROFILE
```

接着将下面这段函数贴入配置文件（注意把端口号 `7897` 替换为你自己客户端实际显示的本地混合监听端口，常见为 `7890`、`7897` 或 `10808`）：

```powershell
function proxyon {
    $proxyUrl = "http://127.0.0.1:7897"
    $env:HTTP_PROXY  = $proxyUrl
    $env:HTTPS_PROXY = $proxyUrl
    $env:ALL_PROXY   = "socks5h://127.0.0.1:7897"
    $env:NO_PROXY    = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8,.local"
    Write-Host "终端代理已开启 -> $proxyUrl" -ForegroundColor Green
}

function proxyoff {
    Remove-Item Env:HTTP_PROXY  -ErrorAction SilentlyContinue
    Remove-Item Env:HTTPS_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:ALL_PROXY   -ErrorAction SilentlyContinue
    Remove-Item Env:NO_PROXY    -ErrorAction SilentlyContinue
    Write-Host "终端代理已关闭" -ForegroundColor Yellow
}
```

保存后重新打开 PowerShell（若遇到系统阻止运行本地脚本报错，以普通身份执行一次 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` 即可放行）。以后只要在当前窗口敲 `proxyon`，再用 `curl.exe -I https://github.com` 就能立刻看到 `HTTP/1.1 200 OK` 秒回；需要注意这里用的是带 `.exe` 后缀的原生 `curl.exe`，因为旧版 PowerShell 里不加后缀的 `curl` 其实是 `Invoke-WebRequest` 的别名。

## CMD、WinHTTP 与环境变量的正确作用域

如果你手头有些老批处理脚本必须在传统的 **CMD（命令提示符）** 里运行，PowerShell 的函数是不会跨壳生效的。在 CMD 窗口中，可以使用内置 `set` 命令设定仅对当前黑框有效的临时代理：

```cmd
set http_proxy=http://127.0.0.1:7897
set https_proxy=http://127.0.0.1:7897
set no_proxy=localhost,127.0.0.1
```

如果不仅要让普通命令行通网，还需要让运行在系统权限下的背景服务、PowerShell `winget` 早期接口或系统更新组件跟着走代理，有时还会用到 **WinHTTP** 代理同步。WinHTTP 独立于用户桌面代理设置，可以用管理员权限终端一键把当前系统 IE 代理导入 WinHTTP，排查完后再随时清空：

```cmd
netsh winhttp import proxy source=ie
netsh winhttp reset proxy
```

还要记住环境变量里的 **`NO_PROXY`** 非常关键：务必把 `localhost`、`127.0.0.1` 以及内网网段列入豁免名单，否则你在本地调试数据库、请求本地后端接口或者启动大模型本地 API 时，请求会被傻傻地绕道转发到本地代理端口上，平白无故多一层转发甚至直接报 502。

## Git HTTPS 与 SSH 双通道代理完整写法

哪怕终端环境变量设好了，日常高频使用的 **Git** 依然有一半概率不听使唤，原因在于 Git 支持 `https://` 与 `git@github.com:`（SSH）两种完全不同的传输协议。`HTTP_PROXY` 只能管住 HTTPS 克隆，管不住走 22 端口的 SSH 握手。

针对 **HTTPS 协议**，最干净的策略不是直接上全局代理（否则会把公司内网 Gitea 或 Gitee 也一起送出去），而是**按域名精准分流配置**——只让 GitHub 走代理，其余仓库直连：

```bash
# 仅针对 github.com 启用本地 HTTP 代理（推荐！）
git config --global http.https://github.com.proxy http://127.0.0.1:7897

# 若此前误设过全局无差别代理，建议先取消全局配置：
git config --global --unset http.proxy
git config --global --unset https.proxy
```

而如果你平时习惯使用 **SSH 密钥** 免密推拉代码（`git@github.com:...`），就必须借助 Git for Windows 自带的 `connect.exe` 工具，修改用户目录下的 SSH 配置文件（路径为 `C:\Users\你的用户名\.ssh\config`，不存在则新建）：

```text
Host github.com
  HostName github.com
  User git
  ProxyCommand connect -S 127.0.0.1:7897 %h %p
```

注意这里的参数：`-S` 表示走 SOCKS5 代理（若客户端只开放 HTTP 端口则改用 `-H`）；当某天你的代理端口关闭、而你只想临时测试直连时，只需把这一行注释掉或改用 443 端口的 `ssh.github.com` 即可。另外要特别留意 Git Bash 环境里的变量大小写问题，建议 `http_proxy` 与 `HTTP_PROXY` 保持一致。

## 包管理器与 WSL2 子系统的流量打通

除了 Git，开发者在 Windows 上最常打交道的几个组件各有各的脾气：
- **Node.js（npm / pnpm）**：在现代版本中，直接运行 `proxyon` 设置好环境变量后，`npm` 与 `pnpm` 通常都能顺畅拉包；如果你需要国内项目加速且不想全走境外流量，更推荐使用 `pnpm config set registry https://registry.npmmirror.com` 配合局部包拉取。
- **Python（pip / uv）**：`pip` 与新一代高速包管理器 `uv` 均完美遵循 `HTTPS_PROXY` 环境变量，也支持临时加参数 `pip install package --proxy http://127.0.0.1:7897`。
- **Winget**：微软官方包管理器在较新版本中默认读取系统代理（并支持 `--proxy` 参数），但如果遇到下载 GitHub Release 资源极慢，可在开启代理客户端的“允许局域网/TUN”或确认系统代理已打开后重试。
- **WSL2（Windows Subsystem for Linux）**：在早期 NAT 网络模式下，WSL2 里的 Linux 想访问宿主机 Windows 上跑的代理端口，必须先打开代理客户端的 **“允许局域网连接（Allow LAN）”** 并在防火墙放行，再把目标地址指向宿主机虚拟网关 IP（而不是 `127.0.0.1`）。但如果你使用的是 Windows 11 22H2 及以上版本，只需在 `C:\Users\你的用户名\.wslconfig` 里启用镜像网络模式，WSL2 就能直接共享宿主机的 `127.0.0.1` 和系统 TUN 流量：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

配置好重启一次 `wsl --shutdown`，WSL2 终端里的 `apt`、`curl` 与 `git` 就能像原生宿主机一样丝滑衔接。

## Windows 命令行代理排错问答

**问：我按教程设了 `ALL_PROXY=socks5h://127.0.0.1:7897`，为什么少数老旧命令行工具报错 `unsupported proxy scheme`？**  
答：少数较老的 CLI 工具或特定编程语言运行时库只支持 `http://` 代理前缀，看不懂 `socks5h://`。如果遇到这类报错，把 `$env:ALL_PROXY` 临时也写成 `http://127.0.0.1:7897` 即可，Mihomo 和 Sing-box 的混合端口本身同时兼容 HTTP 与 SOCKS5 协议。

**问：为什么我已经在客户端点了“允许局域网连接”，WSL2 在非镜像模式下依然连不上宿主机的 7897 端口？**  
答：九成是被 Windows Defender 防火墙的“公用网络”规则拦截了。因为 Hyper-V / vEthernet (WSL) 虚拟网卡默认会被 Windows 归类为公用网络，建议要么开启上面提到的 Win11 `mirrored` 镜像模式，要么在防火墙中为你的代理核心放行公用网络入站连接。

**问：设置完 `git config` 后怎么一眼查看当前到底生效了哪些 Git 代理配置？**  
答：在任意终端执行 `git config --global --list | findstr proxy`，屏幕上会把所有全局代理配置项原原本本打印出来，排查残留规则最直观。

## 相关软件手册与技术资料

- **站内教程延伸**：还没装好底层客户端的读者可参考 [Clash Mihomo 完整入门教程](/articles/clash-mihomo-quickstart-guide/) 或 [Windows 效率软件清单：Winget 与诊断工具](/articles/windows-essential-productivity-tools/)；详细 Git 工具配置也可浏览 [Git CLI 专题手册](/software/tutorials/git-cli/) 与 [Windows 平台软件总览](/software/windows/)。
- **技术参考来源**：Git Official Documentation (`git-config` HTTP Proxy)、Microsoft Learn (PowerShell Profiles & WSL Advanced Settings Configuration) 及 OpenSSH `ssh_config` 手册。
- **最后核实时间**：`2026-12-12`
