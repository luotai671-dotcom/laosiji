---
title: "Winget (Windows 包管理器)完整使用教程：官方获取、系统要求、配置流程与排错指南"
softwareName: "Winget (Windows 包管理器)"
platforms: ["Windows"]
unsupportedPlatforms: ["macOS","Linux","iOS","Android","iPadOS"]
officialUrl: "https://learn.microsoft.com/zh-cn/windows/package-manager/winget/"
category: "系统包管理与装机工具"
description: "老司机笔记关于Winget (Windows 包管理器)的全平台独立教程，涵盖官方获取渠道、系统要求、安装配置、实操案例及明确的不支持平台说明。"
pubDate: 2026-12-12
updatedDate: 2026-12-12
tags: ["Winget (Windows 包管理器)","系统包管理与装机工具","Windows"]
primaryKeyword: "Winget (Windows 包管理器)使用教程"
secondaryKeywords: ["Winget (Windows 包管理器)官方下载","Winget (Windows 包管理器)配置指南"]
tertiaryKeywords: ["Winget (Windows 包管理器)支持哪些系统","Winget (Windows 包管理器)安装步骤","Winget (Windows 包管理器)常见问题排查"]
lastVerified: "2026-12-12"
---

## Winget 的微软原生定位与纯 Windows 平台边界

在过去很长一段时间里，Windows 用户重装系统后要想配置软件环境，往往不得不在浏览器里挨个搜官网、躲避五花八门的“高速下载器”流氓捆绑，过程费时且暗藏安全风险。为此，微软推出了官方开源的命令行软件管理基础设施——**Winget（Windows Package Manager）**。它直接对接微软官方维护且经过严格安全扫描与哈希校验的社区软件清单库（`microsoft/winget-pkgs`）以及 Microsoft Store 商店源，让用户只需在 PowerShell 或 Windows Terminal 里敲一行命令，就能完成从检索、静默安装、全局一键升级到批量导出的全生命周期维护。

从架构根源上看，Winget 深度依赖 Windows 桌面安装包机制（MSIX、MSI、EXE 静默参数与注册表卸载项），因此其系统要求与平台适用边界极为明确：**Winget 官方仅原生支持 Windows 操作系统（Windows 10 版本 1809 / Build 17763 及以上，以及全系列 Windows 11，覆盖 `x64`、`x86` 与 `arm64` 架构）**。**以下平台明确不受支持：macOS、Linux、iOS、Android 与 iPadOS**。macOS 与 Linux 用户请使用对应原生包管理器（如 Homebrew、`apt`/`dnf`），移动端设备则由各自系统应用商店托管；网上不存在任何面向苹果或安卓系统的 Winget 版本。

## 官方渠道获取、系统内置激活与修复安装

访问微软官方文档门户 [https://learn.microsoft.com/zh-cn/windows/package-manager/winget/](https://learn.microsoft.com/zh-cn/windows/package-manager/winget/) 与对应的官方 GitHub 开源仓库 `microsoft/winget-cli` 是获取组件的唯一正版途径。Winget 完全免费且不需要注册微软账号即可管理公共仓库软件（仅下载部分 `msstore` 商店付费或年龄分级应用时才需要商店认证）。

### 为什么新装好的 Windows 10/11 有时候敲 `winget` 提示找不到命令？

在现代 Windows 11 上，Winget 默认随系统内置的 **应用安装程序（App Installer）** 打包分发，但刚装好系统的机器在首次连网更新商店组件前，或者在被精简掉 Microsoft Store 的企业版 LTSC / Windows Sandbox 环境中，终端可能会报错 `'winget' 不是内部或外部命令`。此时请按下面两种官方手段安全补齐，切勿去第三方下载来路不明的 exe：

1. **常规桌面 Windows 10/11**：打开系统自带的 Microsoft Store，搜索 **App Installer（应用安装程序）** 并点击“更新”或“获取”，等待几秒即刻激活最新的 `winget` CLI。
2. **无商店的 LTSC / 精简版系统（PowerShell 官方模块修复）**：直接打开管理员权限的 PowerShell，使用微软官方发布在 PowerShell Gallery 的维护模块 `Microsoft.WinGet.Client` 一键拉取并注册最新正式版（同时会自动补齐缺失的 `VCLibs` 与 `WindowsAppRuntime` 依赖）：

```powershell
Install-PackageProvider -Name NuGet -Force | Out-Null
Install-Module -Name Microsoft.WinGet.Client -Force -Repository PSGallery
Repair-WinGetPackageManager -AllUsers
```

执行完后重开一个终端窗口，运行 `winget --info` 验证当前版本号、系统架构及默认日志路径是否输出正常。

## 软件生命周期高频指令与精准安装参数

和传统点鼠标装软件相比，Winget 的命令极其贴近日常直观语义，记住以下六个高频动作即可覆盖绝大多数装机场景：

1. **精确搜索并确认 Package ID**：不同厂商可能有同名工具，切记在安装前先搜出唯一的软件 `Id` 再下手：
   ```powershell
   winget search Obsidian
   winget show Obsidian.Obsidian
   ```
   `winget show` 可以提前查看这款软件的官方主页、开源协议、下载源地址以及官方 SHA256 哈希，确认没有匹配成山寨软件后再执行安装。
2. **安装、指定作用域与静默参数**：
   ```powershell
   winget install -e --id Git.Git --scope machine --accept-package-agreements --accept-source-agreements
   ```
   这里 `-e`（`--exact`）确保精确匹配区分大小写的完整 ID；`--scope` 可控制安装给当前用户（`user`）还是整台机器所有用户（`machine`）；如果需要改掉默认安装在 C 盘的习惯，部分支持自定义目录的软件还可以追加 `--location "D:\Apps\ToolName"` 参数（注意并非所有 `.msi`/`.msix` 包都支持修改目录）。
3. **全局查漏与一键升级全部软件**：
   ```powershell
   winget upgrade
   winget upgrade --all --include-unknown
   ```
   第一条只列出存在新版本的已装软件（连你以前手动用 `.exe` 装过的 Chrome、VS Code、7-Zip，只要能匹配到清单也会一并识别出来！）；第二条则自动完成静默批处理更新。如果想保护某个特定软件（例如必须锁定当前版本的 Python 或 Node）不被批量升级波及，使用 `winget pin add --id Python.Python.3.12` 即可把它安全锁住。

## 装机自动化实战：`winget export` / `import` 与配置调优

当你要更换主力笔记本或者给公司新采购的五台 Windows 工作站部署完全一致的办公与开发环境时，`export` 与 `import` 组合能把几小时重复劳动压缩到十分钟：

```powershell
# 在配置完善的旧电脑上导出软件清单 JSON
winget export -o D:\backup\my-apps.json --include-versions

# 在新电脑上一键批量还原全部装机环境
winget import -i D:\backup\my-apps.json --ignore-unavailable
```

打开导出的 `my-apps.json` 你会发现它就是结构极其清晰的 JSON 列表，甚至可以用记事本删掉几行不再需要的软件再传给朋友使用。

除了基础软件列表还原之外，新版 Winget 还引入了更具工程化价值的 **`winget configure`** 声明式环境编排功能（底层联动 PowerShell Desired State Configuration）。你可以编写一份扩展名为 `.dsc.yaml` 的配置声明文件，把需要安装的 Winget 软件包、需要启用的 Windows 系统可选功能（比如打开 WSL、沙盒或开发者模式）以及特定 IDE 扩展依赖全部写进同一份 YAML 清单。团队新入职的工程师拿到电脑后，只需要执行一次 `winget configure -f dev-setup.dsc.yaml`，Winget 就会自动完成所有前置环境检查、安装软件并校正系统设置状态，彻底取代动辄上百页图文并茂却很容易过时的人工“新员工入职装机 Word 文档”。同时日常查看已管理清单可以使用 `winget list`，按名称或来源快速清理老旧软件则通过 `winget uninstall --id <PackageId>` 一步彻底抹除。

此外，运行 `winget settings` 可以用默认编辑器打开 Winget 自身的配置文件 `settings.json`。对于国内网络环境与偏爱简洁界面的开发者，建议进行两项实用定制：

```json
{
  "$schema": "https://aka.ms/winget-settings.schema.json",
  "visual": {
    "progressBar": "rainbow"
  },
  "network": {
    "downloader": "wininet"
  },
  "installBehavior": {
    "preferences": {
      "scope": "user"
    }
  }
}
```

其中 `"downloader": "wininet"` 非常值得注意：在部分系统环境下，Winget 默认使用的 `do`（Delivery Optimization 传递优化）下载器往往无法正常穿过本地 HTTP 代理端口导致下载卡死在 0%；切换成使用 Windows 标准互联网接口的 `wininet` 后，就能顺畅继承系统代理设置，大幅提升 GitHub Release 等海外软件包拉取速度。

## 常见故障代码（`0x80072ee7` 等）与深度排错

1. **执行 `winget search` 或 `install` 时报错 `0x80072ee7` / `Failed when searching source: winget` / 下载卡死**：九成是国内直连访问 Azure CDN 托管的软件索引源 `cdn.winget.microsoft.com` 或 GitHub 安装包超时，或者软件源本地缓存已损坏。先检查本地代理是否稳定，若开启代理后依旧报错，尝试先在 `winget settings` 切换 `"downloader": "wininet"`，再执行重置索引源命令：
   ```powershell
   winget source reset --force
   winget source update
   ```
2. **报错 `0x8a15000f : Data required by the source is missing` 或 `msstore` 源报错**：这往往是因为系统精简版禁用了商店服务或证书过期，导致 `msstore` 源数据残缺。如果平时只安装主流开源软件和桌面 `.exe`/`.msi`，可以直接把故障的 `msstore` 源移除只保留纯净的 `winget` 官方主源（管理员 PowerShell 下运行 `winget source remove --name msstore`），所有基础指令即刻恢复丝滑响应。
3. **升级软件时报错 `Installer failed with exit code` 或提示正被占用**：这是因为目标软件（例如 Chrome 浏览器、VS Code 或微信）当前正在前台或托盘后台运行且拒绝热覆盖文件。彻底退出对应软件进程后再重试一次升级即可；若提示哈希校检不匹配（`Installer hash does not match`），则说明软件开发商刚发布补丁覆盖了同一 URL 的下载文件而微软社区清单 PR 尚未合并，建议等待几小时后执行 `winget source update` 重试，**绝对不要随意使用 `--ignore-security-hash` 参数强行跳过安全校验**。
4. **命令行提示下载完安装器却弹出 UAC 弹窗打断全自动批处理**：当执行 `--all` 安装涉及修改 `Program Files` 或驱动层的系统级应用（如 Docker Desktop、Git）时，普通权限的终端必然触发 UAC 弹窗。做批量无人值守装机时，一开始就右键选择“以管理员身份运行”打开 Windows Terminal 再执行 `winget import` 即可一路顺畅跑完。

## 企业内网与供应链校验习惯

尽管 `microsoft/winget-pkgs` 仓库对每一个提交 PR 都执行了自动化的病毒查杀、微软 Defender 检测与静态 URL 检查，并且每一次安装都会强制验证 SHA256 签名，但在团队或安全要求极高的生产电脑上，仍建议养成 **安装前先跑一遍 `winget show <ID>` 核对 `Publisher` 与 `Installer Url` 域名** 的习惯。如在严格隔离的内网办公网环境下禁止外网任意下载，可以通过 `winget source remove winget` 配合搭建微软开源的私有内部 Winget REST Source 实现内网软件白名单分发。更多 Windows 效率神器与跨系统方案见 [全平台软件教程中心](/software/) 及 [首页门户](/)，最后核实时间：`2026-12-12`。
