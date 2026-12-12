---
title: "Git 全平台安装指南：Windows、macOS、Linux 部署与 Ed25519 SSH 密钥"
softwareName: "Git"
softwareId: "git"
subSlug: "install"
topicSection: "全平台安装与SSH密钥"
platforms: ["Windows","macOS","Linux"]
unsupportedPlatforms: ["iOS","Android","iPadOS"]
officialUrl: "https://git-scm.com/"
category: "开发与运维软件"
description: "详述 Git 在 Windows、macOS 与 Linux 的官方安装要点、多工作区条件配置隔离、Ed25519 SSH 密钥与 Agent 持久化托管以及提交签名配置。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Git","全平台安装","SSH密钥","Ed25519","版本控制"]
primaryKeyword: "Git安装与SSH密钥配置"
secondaryKeywords: ["Git for Windows安装选项","macOS更新Homebrew Git","Git多账号SSH密钥隔离"]
tertiaryKeywords: ["Git条件配置includeIf","Git开启SSH提交签名","Windows ssh-agent自动启动"]
lastVerified: "2026-12-12"
---

## Git 桌面发行版矩阵与移动端不支持声明

代码版本追踪是现代软件研发与技术文档协作的基石，而 **Git** 凭借去中心化的完整本地历史快照、廉价高效的分支切换能力以及防篡改的哈希校验链，成为了跨越个人脚本与万人级代码库的通用基础设施。无论是离线出差期间在本地频繁验证想法，还是团队并行开发后合并审查，本地对象库都能独立完成几乎全部核心动作。

在着手配置本地开发环境前，必须明确官方软件发行的操作系统界限：**Git 官方稳定支持 Windows、macOS 与 Linux 三大桌面及服务器平台**；**iOS、Android 与 iPadOS 均属于明确不受支持的平台**。Git 官方项目主页从未推出过原生 iPhone、iPad 或安卓端独立应用程序。移动端应用市场里偶尔出现的所谓“Git 客户端”或“手机代码同步工具”，本质上要么是依赖系统文件沙盒运行裁剪版底层库的第三方商业软件，要么是运行在安卓终端模拟环境里的社区移植包，不仅操作路径、凭据存储机制与桌面标准 CLI 迥异，还可能存在私钥沙盒隔离不严的风险。为了确保账户令牌安全与命令行行为完全一致，请统一通过 [Git 官方网站](https://git-scm.com/) 或对应桌面系统的受信任官方软件源获取正版程序。

## 三大桌面系统安装途径与底层差异解析

虽然三条核心操作命令在各个系统上表现一致，但不同操作系统的文件路径规范、默认换行符标准以及系统凭据仓库截然不同，安装环节的细微选型直接决定了后续协作是否会踩坑。

### Windows 安装向导关键选项与换行符规范

Windows 平台并未原装内置 Git 工具链，官网提供的是社区长期维护的 **Git for Windows** 套装（除主程序外，还集成了一套轻量的 `Git Bash` 模拟终端与安全凭据管理器 GCM）。除了前往官网下载 64 位或 ARM64 安装包，在 Windows 10/11 下也可以直接打开终端运行 `winget install Git.Git` 完成静默部署。

如果采用图形安装向导，走到以下四个步骤时切忌无脑连续点击 Next：

1. **选择默认文本编辑器（Choosing the default editor）**：向导初始常常默认选中命令行编辑器 `Vim`。如果你不熟悉 Vim 的模式切换与退出指令，以后在合并代码或整理提交历史时极易被困在黑框界面里不知所措，建议当场切换为 **Visual Studio Code** 或轻量易懂的 **Nano**。
2. **调整新仓库初始分支命名（Adjusting the name of the initial branch）**：选择第二个单选框并确认设置为 **`main`**，以对齐当今 GitHub、GitLab 及各大代码托管平台的新建仓库规范。
3. **环境变量 PATH 整合（Adjusting your PATH environment）**：保持推荐选项 **Git from the command line and also from 3rd-party software**，这样既不会覆盖 Windows 原生命令，又能让 PowerShell、CMD 以及各类 IDE 无缝调用 `git` 命令。
4. **换行符转换策略（Configuring the line ending conversions）**：Windows 传统文本采用回车加换行（`CRLF`），而 macOS 与 Linux 容器采用纯换行（`LF`）。如果你主要在本机写代码且部分脚本需要交由远端 Linux 容器构建，建议保持勾选默认的 `Checkout Windows-style, commit Unix-style line endings`；若团队内部已经在代码库根目录强制引入 `.editorconfig` 或 `.gitattributes` 统一锁定 LF，也可在装完后配合全局设置灵活调整，防止仅改动一个标点却引发全文件 Diff 飘红。

### macOS 剥离系统旧版并切换 Homebrew 新版

在刚拆封的 Mac 电脑终端里敲下 `git --version`，系统通常会弹出一个窗口提示安装苹果官方的 **Xcode Command Line Tools**。这套自带的 Apple Git 虽然开箱即用且集成了 `osxkeychain` 密码助手，但版本号往往滞后于上游社区数个周期，既缺少部分新命令参数与最新安全补丁，也不附带完整的 Zsh 分支名自动补全脚本。

对于日常高频依赖命令行协作的 Mac 开发者，更稳妥的策略是先装好 Homebrew 包管理器，再安装社区上游最新版本的 Git：

```bash
brew install git
```

安装结束后，务必执行 `which -a git` 检查命令解析顺序。如果 `/usr/bin/git`（苹果旧版）依然排在第一位，需要检查 `~/.zshrc` 中的 `PATH` 配置，确保 Apple Silicon 机型的 `/opt/homebrew/bin`（或 Intel 机型的 `/usr/local/bin`）优先级高于系统默认目录，重启终端后核对版本号已切换为最新上游发行版。

### Linux 主流发行版软件源升级方案

绝大多数服务器与桌面 Linux 发行版自带的基础仓库往往收录较旧的长期支持版本 Git，建议按各自发行版规范从官方可信渠道更新：Ubuntu 与 Debian 系列若不想止步于系统老旧版本，可以先挂接官方维护团队的 PPA 源（`sudo add-apt-repository ppa:git-core/ppa`）后再运行 `sudo apt update && sudo apt install git`；Fedora 及 RHEL 系执行 `sudo dnf install git`；Arch Linux 直接通过 `sudo pacman -S git` 即可保持同步最新特性。部署完成后可顺手执行一次 `git config --global core.quotepath false`，让终端日志和状态列表里的中文路径与文件名直接按原样清晰显示，不再被转义成一串晦涩的八进制数字编码。

## 基于条件包含的多身份 `.gitconfig` 隔离术

很多工程师在同一台工作电脑上既要向公司内网 GitLab 推送带有企业邮箱署名的业务代码，业余时间又要用个人 GitHub 邮箱参与开源社区贡献。如果只把姓名和邮箱死板地写死在全局 `~/.gitconfig` 里，极易发生“用公司邮箱把开源代码提交到 GitHub”，或者“用个人昵称向公司生产库提交审批”的尴尬失误。

现代 Git 提供的 **`includeIf` 条件包含指令** 可以完美根治这一痛点：将全局配置只保留通用的编辑器、分支名与别名偏好，把身份署名按磁盘工作目录自动分流加载。假设你的公司代码全放在 `~/Workspace/work/` 下，个人开源仓库放在 `~/Workspace/personal/` 下，可在主配置文件写入如下规则：

```ini
[init]
    defaultBranch = main
[core]
    quotepath = false

[includeIf "gitdir:~/Workspace/work/"]
    path = ~/.gitconfig-work

[includeIf "gitdir:~/Workspace/personal/"]
    path = ~/.gitconfig-personal
```

随后只需分别创建 `~/.gitconfig-work` 与 `~/.gitconfig-personal` 两个小文件，各自填入对应的 `[user]` 姓名、邮箱以及专属签名密钥路径。此后无论在哪个文件夹下执行 `git commit`，Git 都会像变色龙一样根据目录前缀自动切换对应身份，再也无需在每个新克隆出来的仓库里手动反复执行局部 `git config user.email` 覆盖。

## Ed25519 密钥生成、Agent 托管与多账号路由

由于 GitHub 等主流托管平台早已全面封禁通过明文账号密码认证 HTTPS 推送代码，配置非对称 **SSH 密钥对** 成为最轻量、最稳定且免去频繁输入令牌烦恼的标准认证方案。相较传统冗长的 RSA 算法，如今首选椭圆曲线算法 **Ed25519**——它的密钥长度极短，加解密运算速度飞快，并且能够免疫传统弱随机数带来的安全隐患。

打开对应系统的命令行（Windows 推荐使用 PowerShell 或 Git Bash），生成一对带有明确注释与高强度口令保护（Passphrase）的密钥：

```bash
ssh-keygen -t ed25519 -C "personal-macbook-2026" -f ~/.ssh/id_ed25519_personal
```

如果同时持有工作账号与个人账号两把不同平台私钥，则必须配合 `~/.ssh/config` 路由表告诉 SSH 客户端在连接不同托管域名或别名前缀时该递出哪把钥匙，并加上 `IdentitiesOnly yes` 参数防止客户端按默认顺序把多余密钥胡乱试探一通导致触发远端防爆破拦截：

```text
Host github-personal
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_personal
  IdentitiesOnly yes

Host gitlab.company.internal
  HostName gitlab.company.internal
  User git
  IdentityFile ~/.ssh/id_ed25519_work
  IdentitiesOnly yes
```

为了避免每次敲 `git push` 或 `git pull` 都被反复盘问私钥保护口令，需要把私钥交给后台密钥代理进程 **`ssh-agent`** 安全托管：在 macOS 上可在 `~/.ssh/config` 加入 `AddKeysToAgent yes` 与 `UseKeychain yes` 借由苹果系统钥匙串自动解锁；在 Windows 10/11 上则建议用管理员 PowerShell 将系统原生的 `OpenSSH Authentication Agent`（`ssh-agent`）服务设为开机自启，执行一次 `ssh-add` 录入私钥后即可长期免输口令，同时确保 Git 配置的 `core.sshCommand` 指向系统内置的 `C:/Windows/System32/OpenSSH/ssh.exe` 以打通共享通道。

### 开启 SSH 提交签名与常见密钥握手失败排查

过去想要在代码平台提交记录旁边点亮绿色的 **`Verified` 已验证签名徽章**，往往不得不折腾极其繁琐、极易过期的 GPG 密钥套件。如今现代 Git（2.34 及以上版本）已原生支持直接复用你手头的 **SSH 私钥** 来对每一次提交进行数字签名，既省去维护两套密钥的负担，也能防范别人伪造你的 Git 邮箱署名提交恶意代码：

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519_personal.pub
git config --global commit.gpgsign true
```

配置完毕后，只需把同一段 `.pub` 公钥内容分别粘进代码托管平台账户后台的“认证密钥（Authentication Key）”与“签名密钥（Signing Key）”两栏中，以后每一次代码提交都会自带不可抵赖的加密验证标签。

如果测试连通性运行 `ssh -T git@github.com` 时遭遇拒绝或握手异常，请按以下顺序快速定位：第一，检查远端或本地文件权限（在 Linux/macOS 下 `~/.ssh` 文件夹必须为 `700`，私钥文件必须收紧为 `600`，权限过宽会被客户端直接拒用）；第二，核查是否不小心把私钥文件当成公钥贴进了托管平台网页后台，务必确认粘贴开头为 `ssh-ed25519` 的 `.pub` 公钥文件；第三，执行 `ssh -vT git@github.com` 打印详细握手追踪日志，确认客户端实际尝试加载的密钥路径与网络端口是否如预期一致。
