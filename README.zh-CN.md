# Sunsam Code

<p align="center"><img src="branding/sunsam/animated/sunsam-logo-animated-256.gif" alt="Sunsam Code" width="160" height="160" /></p>

<p align="center"><b>使用你自己的模型、并在你的多台机器之间进行 P2P 路由的桌面编程智能体。</b></p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://github.com/jhonsu01/SunsamCode/releases/latest"><img src="https://img.shields.io/github/v/release/jhonsu01/SunsamCode?label=download&color=f4415e" alt="Release" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/"><img src="https://img.shields.io/badge/web-jhonsu01.github.io%2FSunsamCode-15121c" alt="Website" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/documentation.html"><img src="https://img.shields.io/badge/docs-9%20languages-fdb673" alt="Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License" /></a>
</p>

Sunsam Code 是 [ZCode](https://github.com/zai-org/ZCode)（Z.ai）的开源分支，拥有自己的品牌、**自定义模型供应商**（Z.ai 官方供应商仍可选）、**一键安装的 MCP 扩展**，以及 **Sunsam Mesh**——把每个请求分配给本地小模型或局域网中其他机器上大模型的路由器。 它还可以通过 Antigravity 官方 CLI 使用你的 **Google 订阅**（Gemini 及套餐中的其他模型）。

🌐 **官网:** <https://jhonsu01.github.io/SunsamCode/> · 📖 **文档:** <https://jhonsu01.github.io/SunsamCode/documentation.html>

## 下载

安装包发布在 **[Releases](https://github.com/jhonsu01/SunsamCode/releases/latest)**。

| 系统 | 架构 | 文件 |
| ------- | ----------------------------------- | ------------------------------------------- |
| Windows | x64 | `Sunsam-Code-<version>-win-x64.exe` |
| macOS | Apple Silicon (arm64) / Intel (x64) | `.dmg` / `.zip` |
| Linux | x64 / arm64 | `.AppImage`, `.deb`, `.rpm`, `.pkg.tar.zst` |

> **Windows 安装包已签名**（Authenticode SHA-256，带时间戳），使用作者自有证书而非公共 CA；macOS 与 Linux 未签名。
> **Windows：** SmartScreen → _更多信息_ → _仍要运行_。
> **macOS：** 复制到“应用程序”后运行 `xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"`。
> **Linux（AppImage）：** `chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage`。

应用会从这些 Releases **自动更新**：在 Windows 和 Linux AppImage 上会出现更新按钮（启动时、每小时或通过 _帮助 → 检查更新_）；macOS 请下载新的 `.dmg`。

## 4.0.0-sunsam.12 新内容

- **移动端局域网本地 HTTPS 实时麦克风（修复 Android 跳转文件选择器）**：局域网手机远控现默认启用本地自签名 IP-SAN 证书的 HTTPS（同端口自动 HTTP→HTTPS 跳转），手机浏览器可直接页内调用 `getUserMedia` 实时 16 kHz 重采样并通过 `wss://` 流式传输到桌面端 TinyASR，不再跳出聊天界面。
- **欢迎页直达跳过、免登录局域网手机远控、6 位配对 PIN、防火墙指引、移动端 Google 配额与 TinyASR 语音输入**：在首次启动欢迎页直接提供「暂不登录」入口；局域网扫码远控不再要求登录 Z.ai 账号；二维码下方新增 6 位局域网配对 PIN（含防爆破限流与已配对设备断开）及分系统防火墙放行命令；手机端现可查看 Google（Antigravity）配额并使用本机 TinyASR 语音输入。
- **本地语音输入（TinyASR · WebAssembly）**：以本机离线的 [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR)（`Apache-2.0`）替代 Z.ai 云端 ASR，完整覆盖全部 8 种界面语言（`en`、`es`、`pt`、`fr`、`ru`、`zh-Hans`、`ja`、`ko`）及 20 多种扩展语言，默认自动跟随界面语言，支持 `tinylid` 口语自动检测与手动指定语言，模型本地缓存在 `~/.sunsam/tinyasr/`，可在「设置 → 通用」配置且无需登录 Z.ai。
- **修复：Google 模型现可正常接收 Sunsam MCP 服务器和内置浏览器**：修复 `AiSdkModelAdapter` 在传入 `agy acp` 前丢弃 `sunsamMcpServers` 的问题，恢复 Google（Antigravity）模型对所有 Sunsam MCP 服务器及内置浏览器（`node_repl` / IAB）的实际访问。
- **Google 模型支持内置浏览器**：Google（Antigravity）模型现已可通过 harness 的 `node_repl` 桥接控制 Sunsam 内置浏览器（以及已启用的 Computer Use），无需切出到外部 Chrome。
- **Gemini 的提问不再丢失你的回答**：即使你勾选多个选项花了些时间，选择也会送达 Gemini。
- **更简洁的 Google 提问**：权限请求只显示一行简短说明，而不是整条命令及其 JSON；Gemini 让你选择时会出现 Sunsam 的选择框（多选时为复选框），无需再用数字回答。
- **Google Orchestrator 模型**：在 Google AI Pro 或 Ultra 套餐下，Orchestrator 模型（Neon、Carbon、Argon）会出现在 Google 账号卡片中。大型规划模型负责探索并制定计划，更快的执行模型（默认 Gemini 4 Hydrogen）在同一轮中编辑、构建和测试，无需切换模型。规划模型的计划现在显示在推理区块中，而不是一张难懂的工具卡片。
- **决策模型（Laya · Unsloth）**：模型设置 → 添加供应商 → 决策模型 可连接 Unsloth Studio 的 Decision API。代理会获得 `decide` 工具（内置 MCP 服务器 `sunsam-decision`），为是/否、单选和评分问题返回校准后的概率，可配合任何对话模型（包括 Gemini）对文本进行分类、路由、过滤和评分。
- **设置中的 Sunsam Mesh 面板**：模型设置 → 添加供应商 → Sunsam Mesh 会显示网关是否在运行、各台机器以及路由校准和建议阈值，并可修改阈值、分类器（启发式或 Laya，也支持 Unsloth 的 Laya）和反馈选项。Sunsam Mesh 现在也可以把 Unsloth 的 Laya 用作路由器（`router.laya.model`）。
- **在 Google 中使用你的 MCP 服务器**：Google（Antigravity）模型现在除了 Antigravity 中安装的插件外，还可以使用你在 Sunsam 中启用的 MCP 服务器。Antigravity 已有的服务器不会重复加载；项目服务器、只有 Sunsam 能认证的连接以及 Antigravity 桥接本身不会传递。
- **Google 用量一目了然**：选择 Google（Antigravity）模型后，对话中的上下文弹窗和 模型设置 中的 Google 账号卡片会显示每个模型组的套餐剩余量（每周和 5 小时限额）、重置时间以及 AI 积分。数据通过 Antigravity CLI 在本地读取，不消耗额度。同时修复了 Google 模型的缓存命中率显示。
- **新供应商：Google（Antigravity）**：通过官方 Antigravity CLI（`agy`）在 Sunsam 中直接使用你的 Google 订阅模型（Gemini 以及你的套餐包含的其他模型）。在 模型设置 → 添加供应商 → Google（Antigravity） 中添加，使用 Google 登录后即可看到你的套餐和账号提供的模型。Gemini 使用 Antigravity 自带的工具（文件、命令、网页搜索、你的 Antigravity 插件），在编辑或执行任何操作前会在对话中请求你的许可。
- **基于 ZCode 4.0.0**：预装文档工具（Python、LibreOffice、Pandoc、Poppler、qpdf），让智能体处理 Word、PDF 和电子表格；智能体回复语言设置；子智能体始终后台运行的选项；token 预算提醒；需先信任才会加载的项目插件；窗口崩溃后重启；分享会话时更详细的错误。在 Sunsam 中文档工具不会自动下载：请从 帮助 → 预装工具 安装。

<details>
<summary>更早的版本</summary>

- **基于 ZCode 3.18.2**：内置浏览器设计模式（检查和编辑页面元素、设备预设、导出 PDF/PNG、最近访问）、语音输入、在托管 Git worktree 中运行任务、编辑最后一条或排队中的消息、引用文本批注、带权限和日志的扩展、分享会话管理、彻底删除已归档会话、设置搜索、损坏凭据存储的恢复。ZCode 现已官方支持日语、俄语和韩语；Sunsam 保留西班牙语、葡萄牙语和法语并补全其余内容。
- **基于 ZCode 3.17.2**：内置浏览器的本地 HTML 预览、附带建议步骤的 MCP 错误提示、草稿会话中的 MCP UI 应用、Windows 任务栏未读角标及更多修复。
- **基于 ZCode 3.17.1**：向远程设备同步数据（技能、MCP、插件和模型设置）、可在后台继续连接的全新 SSH / WSL / Docker 远程连接向导、项目管理、内置 Word / PDF / PowerPoint / Excel 查看器、图片编辑器、任务分组、自定义指令和工具搜索。手机远程控制已适配新的配对协议，仍然只在你的网络内运行，无需 Z.ai 账号。整个界面已翻译为 Sunsam 支持的语言。
- **手机上的复制按钮可用了**：远程控制中的复制图标（表格、代码、消息）因页面在局域网内通过 HTTP 提供而报 “clipboard-unavailable”，现在可以直接复制。
- **无需外部服务器的手机远程控制**：应用直接在局域网内提供移动页面和配对中继（Z.ai 的中继会以 “Not found” 拒绝 Sunsam 版本）。在同一 Wi-Fi 下扫码；在外面时，请在两台设备上安装 Tailscale。
- **自动更新回归**：有新版本时更新按钮会重新出现，_帮助 → 检查更新_ 会告诉你是否已是最新版本。界面已完整翻译为西班牙语、葡萄牙语、法语、俄语和韩语。
- **基于 ZCode 3.15.1**：UI Plugins（拥有自己界面的插件，如 Excalidraw 工作流）、手机 Web 远程控制、动态工作流和大量修复，且未丢失任何 Sunsam 功能。
- 启动与引导中的 **Sunsam 动画 Logo**（使用 EffectCraft 连接器制作，以 SVG + CSS 实现）；首页水印和“关于”对话框改为 Sunsam 品牌。
- **产品文档**支持 9 种语言，可从 _帮助 → 产品文档_ 打开。
- **问题上报**与**给产品提需求**会打开 GitHub issue 表单，并预填版本与系统。

</details>

## 与 ZCode 的区别

| | ZCode | Sunsam Code |
| --- | --- | --- |
| 品牌 | ZCode | 应用、安装包、菜单和托盘中的 Sunsam 动画 Logo 与名称 |
| 模型 | 内置供应商（Z.ai、Start Plan）+ 自定义 | **自定义供应商**（LM Studio、Ollama、vLLM、Sunsam Mesh…）+ 可选 Z.ai |
| Google 订阅 | — | **Google (Antigravity)**：按你的套餐使用 Gemini，可用你的 MCP 服务器并查看额度 |
| 模型路由 | 手动 | **Sunsam Mesh**：`sunsam-auto` 在本地模型和大模型之间选择 |
| 安装标识 | `dev.zcode.app` | `dev.sunsam.code`：可与 ZCode 并存 |
| MCP 扩展 | 手动添加服务器 | 按钮、拖拽或从市场**安装 `.mcpb` / `.dxt`** |
| 应用更新 | Z.ai 服务器 | 本仓库的 **GitHub Releases** |
| 手机远程控制 | Z.ai 中继，需要 Z.ai 账号 | **由应用在你的网络中提供**（Wi-Fi 或 Tailscale），无需账号 |
| 帮助菜单 | Z.ai 文档与反馈表单 | **自有文档**与 **GitHub issues** |
| 语言 | 中文, English, 日本語, Русский, 한국어 | + Español, Português, Français |
| 工具 schema | 原样发送 | 适配 Z.ai/GLM API 可接受的格式（避免 `[1210]` 错误） |

## MCP 扩展（`.mcpb` / `.dxt`）与插件市场

Sunsam Code 可安装 [MCP Bundle](https://github.com/modelcontextprotocol/mcpb) 格式的扩展，与 Claude Desktop 的“扩展”相同。

1. 打开 **设置 → MCP 服务器**。
2. 点击 **安装扩展（.mcpb / .dxt）** 或把一个或多个文件**拖到**窗口中。
3. 扩展所需的文件夹和程序路径会**自动检测**；点击 **浏览…** 可另选。
4. 点击 **立即重启** 让智能体加载扩展。

再次上传同一个包会**更新**它并保留设置；电脑上没有 Node.js 时使用 Sunsam Code 自带的 Node。在 **设置 → MCP 服务器 → 插件市场** 中，[Sunsam 市场](https://github.com/jhonsu01/marketplace-SunsamCode) 可一键安装现成的连接器（FilmCraft、PhotoCraft、WordCraft、PdfCraft、DesignCraft、Audacity…），有新版本时显示**更新**。

## Google（Antigravity）供应商

通过 Antigravity 官方 CLI（`agy`）在 Sunsam 中使用你的 Google 订阅模型。Sunsam 从不读取或保存你的 Google 令牌。

1. 安装 [Antigravity CLI](https://antigravity.google/)（`agy` 1.5 或更高版本）。
2. 进入 **设置 → 模型设置 → 添加供应商 → Google (Antigravity)**，需要时使用 Google 登录。
3. 在账号的模型上点击 **添加**，它们会出现在对话的模型选择器中。

Gemini 使用 Antigravity 的工具，并在编辑或执行任何操作前**在对话中请求你的许可**。它还会获得你在 Sunsam 中启用的 MCP 服务器（不会重复加载 Antigravity 已有的插件），对话中的上下文指示器会显示剩余额度及重置时间。详见[文档](https://jhonsu01.github.io/SunsamCode/documentation.html#google)。

## Sunsam Mesh：多机 P2P 路由

```text
Sunsam Code ──▶ Sunsam Mesh (127.0.0.1:4141)
                   │  router: Laya (calibrated probabilities) or heuristic
                   ├── p_local ≥ 0.75 ─▶ local tier : distilled SLM (LM Studio / Ollama)
                   ├── p_local < 0.75 ─▶ swarm tier : large model (vLLM, Petals, other nodes)
                   └── in the background: RLCD pairs · byte-level distillation · Laya labels
```

```bash
pnpm sunsam:mesh:init   # ~/.sunsam/mesh.json
pnpm sunsam:mesh        # http://127.0.0.1:4141
```

在应用中：**模型设置 → 添加供应商 → Base URL `http://127.0.0.1:4141`**，然后选择 `sunsam-auto`、`sunsam-local` 或 `sunsam-swarm`。详见 [packages/sunsam-mesh](packages/sunsam-mesh/README.md)。

## 报告问题与提出建议

在应用中使用 **帮助 → 问题上报** 或 **帮助 → 给产品提需求**，或直接创建 [issue](https://github.com/jhonsu01/SunsamCode/issues/new/choose)。欢迎贡献：向 `claude/nice-brown-v1jufb` 提交 pull request。

## 分支

| 分支 | 用途 |
| --- | --- |
| `claude/nice-brown-v1jufb` | Sunsam Code 开发分支（发布版本与官网由此构建） |
| `main` | 与开发分支保持同步 |
| `zcode-upstream` | [zai-org/ZCode](https://github.com/zai-org/ZCode) 的镜像，用于合并上游新版本 |

## 从源码构建

要求：Node.js 24.14.0 与 pnpm 10.33.2（[mise.toml](mise.toml)）。

```bash
pnpm install
pnpm -r --filter "./packages/*" --filter "!@zcode/desktop" build
ZCODE_ENV=production \
ELECTRON_MIRROR=https://github.com/electron/electron/releases/download/ \
ZCODE_NODE_DIST_MIRROR=https://nodejs.org/dist \
pnpm bundle:desktop -- --os linux --arch x64   # --os win | mac · --arch x64 | arm64
```

安装包输出到 `packages/desktop/dist/`。开发：`pnpm dev:desktop`（桌面端）或 `pnpm dev:web`（Web）。Sunsam 测试：`pnpm sunsam:test`。

## 文档

- [产品文档](https://jhonsu01.github.io/SunsamCode/documentation.html)（9 种语言）
- [定制层、构建与上游同步（西班牙语）](docs/sunsam/README.md)
- [改进与路线图：Laya、RLCD、P2P（西班牙语）](docs/sunsam/mejoras.md)
- [Sunsam Mesh](packages/sunsam-mesh/README.md) · [规范](packages/sunsam-mesh/SPEC.md)
- ZCode 原始文档：[上游 README](https://github.com/zai-org/ZCode/blob/main/README.md)

## 许可证

Apache-2.0。Sunsam Code 源自 Z.ai 的 [ZCode](https://github.com/zai-org/ZCode)；参见 [LICENSE](LICENSE)、[NOTICE.md](NOTICE.md) 和 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
