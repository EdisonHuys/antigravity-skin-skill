# Antigravity Skin Skill (反重力换肤与 Obsidian Prism 增强技能)

> 专为 **Google Antigravity 2.0 桌面端** 定制的高性能全景壁纸、单层暖金毛玻璃换肤与 **Obsidian Prism 光学工作台增强**技能。基于 Chrome DevTools Protocol (CDP) 无损热注入，免编译、免重启、零 Sidecar，支持 Windows / macOS 常驻守护与一键秒级还原官方原生外观。

---

## ✨ 核心特性

### 🎨 轻量毛玻璃换肤与中文汉化
- 🌸 **全景沉浸壁纸**：支持国风仙侠、日系实景、真人唯美胶片等预设主题与任意自定义本地图片，内置壁纸压暗暗幕层（`--antigravity-skin-scrim`）实时微调明暗。
- 🪟 **高性能单层轻透玻璃**：彻底根治多层嵌套变黑（Compound Alpha），流式回复区、代码块与吸顶气泡全面零 `backdrop-filter`，彻底消除打字重绘掉帧。
- 💎 **独立悬浮毛玻璃胶囊吸顶（Floating Glass Capsule）**：用户提问卡片优雅独立悬浮吸顶，外层通栏 100% 透明不切割壁纸，充裕 `24px` 呼吸间距杜绝文字下压截断。
- 🔒 **弹窗与斜杠菜单深色磨砂隔离**：系统设置弹窗与 `/` 斜杠指令浮层独立深暖紫磨砂隔离，彻底避免与底层聊天正文重叠穿透。
- 🔓 **解除原生长文本遮罩截断**：移除客户端自带的 `max-h-[10vh]` 截断与 `mask-image` 渐变灰雾，维持 `896px` 居中阅读流与零闪烁滚动留白。
- 🌐 **高性能剪枝中文汉化**：集成 `zh_translator.js` 纳秒级动态流短路剪枝与 RAF 批处理，并自动跳过 Prism 自建 DOM，零主线程阻塞。

### 🔮 Obsidian Prism 工作台增强套件（v1.1.0 高性能零 Sidecar）
- 🧪 **光学上下文试管与双轨用量浮窗**：输入框底栏挂载液位胶囊，点击展开 3D 刻度光学玻璃试管（`128k / 256k / 384k` 刻度 + 电离光谱阻尼波浪 + 微气泡，静止即停 0fps）；右侧通过只读 React Fiber 直出模型 **5h 配额池实时余量与重置倒计时**，配合高精度本地估算拆解 **System / Conversation / Tools** 三切片与快捷 `/compact` 清理。
- ✨ **模型菜单星辰推理滑块 & Auto/Orchestrator 流光切工水晶条**：普通多档位模型点亮 **22 颗黄金分割星辰粒子** 滑块；`Auto` / `Orchestrator` 模式自动切换为 2D Canvas **流光切工水晶条**（多面体棱面折射 + 4 路异步星芒），不破坏原生点击。
- 🐱 **输入框像素伙伴（叠 5 层高塔 · 彩虹极光 · 11 款昼夜摆件 · 0fps 休眠）**：停靠输入框顶边框的 5 只 `PX = 3` 锐利 2D Canvas 像素伙伴（小紫猫/小螃蟹/小白龙/小蓝鲸/小巫师），支持拖拽、重力下落、叠成最多 **5 层高塔** 与双击抚摸；小紫猫支持叠塔/抚摸/共振自动觉醒或常亮 **5 色彩虹极光**；身旁内置 **11 款昼夜像素摆件**（台灯/提灯/蜡烛/篝火/棱镜水晶/星光瓶/仙人掌/沙漏/热咖啡/书堆/黑胶唱片）随昼夜轮换；无操作 7 秒、流式回复、失焦或 `performance` 模式自动休眠停止 rAF（**0fps 零占用**）。
- 📚 **代码块吸顶顶栏 + 长代码块手动折叠**：对 `>= 48` 行代码块挂出「折叠 / 展开」胶囊按钮（流式末尾自动避让，折叠时自动补偿滚动位置防跳动）。
- 🧭 **会话大纲浮层 + 一键收起历史步骤**：侧边导航轨顶部 `☰` 入口，支持轮次关键词搜索、平滑跳转暖金声呐脉冲，以及按帧收起历史思考/执行步骤。
- 🖱️ **对话右键快捷菜单 & `/btw` 侧边追问**：右键直达「复制」「侧边追问 (`/btw`)」「基于选区规划 (`/plan`)」「压缩上下文 (`/compact`)」「沉淀规则 (`/learn`)」「访谈对齐 (`/grill-me`)」（`Shift+右键` 放行原生菜单）。
- 🖋️ **丝绒流式水墨渐显（CSS Highlights）**：基于原生 `CSS.highlights` 5 档渐显，0 额外 DOM 包装节点，仅在运行态按需激活，空闲 `0fps` 休眠。
- ⚡ **物理阻尼弹簧微动效 & 流畅打字光标**：原生 CSS `linear(...)` 合成层微动效，配合读写分离 FastDOM 暖金流畅光标，零同步回流。
- 🎛️ **顶栏轻量棱镜控制面板**：一键调节壁纸压暗暗幕、切换专注暗幕、浏览本地预设主题并复制切换命令、查看本会话轮次与估算 Token 量、独立热开关「光学上下文试管与推理滑块」「输入框像素伙伴」「昼夜像素摆件（11 款）」与 11 款摆件切换、「小紫猫彩虹极光（自动/常亮）」及切换 `balanced` / `performance` 性能模式。

### 🛡️ 工程可靠性
- 🚀 **Windows 一键 CDP 启动器**：`scripts/create_launcher.ps1` 自动为桌面、开始菜单与任务栏的 Antigravity 快捷方式附加 `--remote-debugging-port=0` 并联动拉起静默守护进程。
- 🔄 **跨平台开机常驻守护**：`daemon.mjs`（Windows 经由 `install_daemon.ps1` 以 WMI 独立静默进程树拉起、零黑框）自动巡检皮肤、汉化与 Prism 引擎版本状态并自愈热补丁，自动过滤 `data:` 预加载页与 `devtools://`，严格尊重 `active_theme.json` 配置。
- ⏪ **一键 100% 无损还原**：通过统一清理注册表彻底卸载皮肤、壁纸、光学试管、像素伙伴、Prism DOM、事件监听、观察器与 Highlight，秒级恢复官方原生界面。

---

## 🎨 预设主题库

| 主题 ID | 主题名称 | 风格特色 | 标语 |
| :--- | :--- | :--- | :--- |
| `lin-yiyi-golden-fox` | **陈一一 · 暖阳灵狐 (金光手势)** | 暖阳逆光灵狐掐诀 4K 超清壁纸，黄金比例右侧排布，发丝金边轮廓光 | 金光微醺，灵狐掐诀处的动人甜笑。 |
| `lin-yiyi-rooftop` | **陈一一 · 天际暮云 (城市天台)** | 高层天台俯瞰壮丽天际线，暮色紫云与微风拂发，黄金分割电影景深 | 天台暮色微风，俯瞰天际线的回眸。 |
| `lin-yiyi-moonlit` | **陈一一 · 绯夜皎月 (九尾灵狐)** | 皎洁圆月露台夜景，若隐若现暗金九尾灵狐光雾，神秘浪漫东方美学 | 静谧皎月微光，暗金灵狐尾羽流转。 |
| `lin-yiyi-night` | **陈一一 · 微醺黑裙 (室内夜景)** | 室内私密微醺夜景 4K 超清横屏壁纸，暖灯与夜窗倒影胶片质感 | 微醺夜色，回眸间的温柔。 |
| `lin-yiyi` | **陈一一 · 阳光微热 (原版)** | 树影斑驳午后唯美真人胶片人像壁纸，香槟金微光切边体系 | 树影斑驳的午后，微热里的心动。 |
| `pink-hanfu` | **粉蝶华裳** | 16:9 全景国风超清宽屏壁纸，人像黄金右侧排布 | 浮生若梦，落樱成妆。 |
| `arina-hashimoto` | **桥本有菜** | 温婉治愈日系实景壁纸，柔粉玫瑰光影 | 把柔光与玫瑰带进今天的工作台。 |

---

## 🚀 快速上手

### 1. 作为独立脚本运行

```bash
# 应用「陈一一 · 阳光微热」主题（默认开启 Prism 平衡高质模式）
node scripts/apply_skin.mjs --theme lin-yiyi

# 开启 Prism 极致省电模式（适合低功耗或极致帧率场景）
node scripts/apply_skin.mjs --theme lin-yiyi --perf-mode performance

# 仅应用毛玻璃皮肤，关闭并清理 Prism 增强套件
node scripts/apply_skin.mjs --theme lin-yiyi --no-prism

# 应用「粉蝶华裳」国风主题 / 「桥本有菜」日系主题
node scripts/apply_skin.mjs --theme pink-hanfu
node scripts/apply_skin.mjs --theme arina-hashimoto

# 使用任意本地图片自定义换肤
node scripts/apply_skin.mjs --image "/path/to/your/wallpaper.jpg" --name "自定义主题" --tagline "心之所向，皆为风景"

# 查看所有本地可用主题
node scripts/list_themes.mjs

# 一键无损还原官方原生外观（同时彻底卸载 Prism）
node scripts/restore_skin.mjs

# Windows 一键为桌面/开始菜单/任务栏快捷方式开启 CDP 调试端口并拉起守护进程:
powershell -ExecutionPolicy Bypass -File .\scripts\create_launcher.ps1

# 安装/重启开机与重启常驻自动注入服务:
# Windows (PowerShell，WMI 静默无黑框):
powershell -ExecutionPolicy Bypass -File .\scripts\install_daemon.ps1

# macOS:
./scripts/install_daemon.sh

# 如需卸载常驻守护服务:
# Windows (PowerShell):
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall_daemon.ps1

# macOS:
./scripts/uninstall_daemon.sh
```

### 2. 作为 Antigravity 全局/工作区技能集成

```bash
# 全局安装（所有工作区通用）
git clone https://github.com/EdisonHuys/antigravity-skin-skill.git ~/.gemini/config/skills/antigravity-skin
```

安装后，在 Antigravity 聊天中即可直接通过自然语言触发：
- *“帮我切换到陈一一壁纸”*
- *“开启 Prism 极致省电模式”*
- *“关闭 Prism 只保留皮肤”*
- *“重启后自动保持皮肤”*
- *“还原默认皮肤”*

---

## ⌨️ 快捷操作（Prism 启用时）

- `Alt + ↑` / `Alt + ↓`：非编辑态下在用户提问轮次间快速上下跳转。
- `Esc`：快速关闭控制面板、会话大纲或右键快捷菜单。
- `Shift + 右键`：在对话区临时跳过 Prism 右键菜单，呼出原生菜单。

---

## 📂 项目结构

```text
antigravity-skin-skill/
├── SKILL.md                    # Antigravity 技能主定义文件（含 Prism 说明与制作标准流程）
├── README.md                   # 项目使用说明
├── active_theme.json           # 运行期激活主题与 Prism 状态配置（已忽略，不纳入提交）
├── scripts/
│   ├── apply_skin.mjs          # 核心：CDP 壁纸/毛玻璃、汉化与 Prism 套件热注入脚本
│   ├── prism_engine.js         # 核心：Obsidian Prism v1.1.0 零 Sidecar 前端增强总控引擎
│   ├── prism_optical.js        # 核心：光学细节子模块（3D 上下文试管、双轨配额浮窗、星辰推理滑块、切工水晶条）
│   ├── prism_pets.js           # 核心：输入框像素伙伴子模块（5 只伙伴叠 5 层塔、小紫猫彩虹极光、11 款昼夜摆件、0fps 休眠）
│   ├── prism_styles.js         # 核心：Obsidian Prism 暖金磨砂隔离样式聚合生成器
│   ├── zh_translator.js        # 核心：Antigravity 2.0 高性能剪枝中文汉化引擎
│   ├── restore_skin.mjs        # 核心：皮肤与 Prism 全窗口无损卸载还原脚本
│   ├── daemon.mjs              # 守护进程：自动巡检皮肤、汉化与 Prism 版本状态并热补丁
│   ├── create_launcher.ps1     # Windows 一键为快捷方式配置 CDP 调试端口并联动拉起守护进程
│   ├── install_daemon.ps1      # Windows WMI 静默常驻守护服务安装脚本
│   ├── uninstall_daemon.ps1    # Windows 常驻守护服务卸载脚本
│   ├── install_daemon.sh       # macOS LaunchAgent 守护服务安装脚本
│   ├── uninstall_daemon.sh     # macOS 守护服务卸载脚本
│   └── list_themes.mjs         # 工具：扫描并列出本地主题库
├── themes/
│   ├── lin-yiyi/               # 预设主题：陈一一 · 阳光微热（及衍生系列）
│   ├── pink-hanfu/             # 预设主题：粉蝶华裳 16:9 全景国风
│   └── arina-hashimoto/        # 预设主题：桥本有菜 实景壁纸
└── references/
    └── styling_guide.md        # 底层 CSS 架构与避坑规范全景指南
```

---

## 🛠️ 进阶 CLI 参数

`apply_skin.mjs` 支持丰富的微调参数（100% 向后兼容）：
- `--theme <name>`：指定预设主题（如 `lin-yiyi`、`pink-hanfu`、`arina-hashimoto` 等）。
- `--image <path>`：指定自定义图片绝对路径。
- `--name <text>` / `--tagline <text>`：自定义主题标题与标语。
- `--focus-x <0-1>`：壁纸横向焦点（人像靠右建议 `0.72`，居中为 `0.5`）。
- `--focus-y <0-1>`：壁纸纵向焦点（通常为 `0.45`）。
- `--blur <px>`：毛玻璃磨砂模糊半径（默认 `16`）。
- `--opacity <0-1>`：毛玻璃底色不透明度（默认 `0.18`）。
- `--prism` / `--no-prism`：启用（默认）或禁用并清理 Obsidian Prism 增强套件。
- `--perf-mode <balanced|performance>`：Prism 性能档位，默认 `balanced`（平衡高质）；`performance`（极致省电）关闭流式水墨与弹层高斯模糊。
- `--port <number>`：显式指定 CDP 端口（默认自动跨平台探测 Windows `%APPDATA%` / macOS `Application Support` / Linux `.config`）。

---

## 📄 开源许可

[MIT License](LICENSE)
