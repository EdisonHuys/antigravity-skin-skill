---
name: antigravity-skin
description: >-
  Antigravity 2.0 桌面交互端轻量毛玻璃换肤与 Obsidian Prism 光学工作台增强技能（v1.1.0）。支持为 Antigravity 2.0 切换全景壁纸（如国风「粉蝶华裳」、实景「桥本有菜」、真人「陈一一 · 阳光微热」等预设主题或任意自定义图片）、应用轻透磨砂毛玻璃视觉、维持聊天阅读流 896px 轴心居中对齐、独立悬浮毛玻璃胶囊吸顶、设置弹窗深色磨砂隔离、中文界面热汉化、集成高性能零 Sidecar 的 Obsidian Prism 增强套件（底部光学上下文试管与 3D 电离光谱用量浮窗、模型菜单 22 颗星辰推理滑块与 Auto/Orchestrator 流光切工水晶条、输入框顶部 5 只像素伙伴拖拽叠 5 层高塔、小紫猫彩虹极光与 11 款昼夜像素摆件及 0fps 自动休眠、代码块吸顶折叠、会话大纲与一键收起历史步骤、右键快捷菜单与 /btw 侧边追问、原生 CSS Highlights 丝绒流式水墨渐显、阻尼弹簧微动效与流畅打字光标、顶栏轻量棱镜控制面板），以及 Windows 一键 CDP 启动器与随时一键无损还原官方原生外观。当用户提出换肤、更换背景、制作新皮肤、自定义壁纸、开启或关闭 Prism 增强/光学试管/像素伙伴、调整性能模式、优化弹窗视觉或还原皮肤时使用此技能。
---

# Antigravity 2.0 桌面换肤与 Obsidian Prism 增强技能 (Antigravity Dream Skin)

本技能用于为 Electron 架构的 **Antigravity 2.0 桌面交互端**提供无侵入式的热注入换肤、中文界面汉化与 **Obsidian Prism 光学工作台增强**能力。基于 Chrome DevTools Protocol (CDP)，无需编译或修改应用安装包，即可在运行时实时注入全景壁纸、轻透毛玻璃质感与六大高性能纯前端工作台增强模块，并支持一键秒级无损还原与 Windows / macOS 开机常驻守护。

---

## 💎 Obsidian Prism 核心增强套件（v1.1.0 高性能零 Sidecar 版）

深度借鉴并重构自 Obsidian Prism 光学交互体系，严格采用纯 2D Canvas / 原生 CSS 零 WebGL2 与零外部 Sidecar 架构，完整集成 8 项**高实用、高性能、强兼容**的纯前端工作台增强模块，全面对齐暖金单层磨砂与电离光谱视觉语言：

1. **光学细节：上下文试管 · 推理星辰滑块 · 切工水晶条（`prism_optical.js`）**：
   * **底部上下文试管与光学用量浮窗**：挂入输入框底栏工具条的紧凑液位胶囊，点击展开深色光学毛玻璃用量卡片：
     * 左侧为纯 2D Canvas 3D 刻度光学玻璃试管（`128k / 256k / 384k` 刻度、电离光谱阻尼波浪液面、微气泡与 `ACTIVE / IDLE` 状态徽章），支持拖拽顶栏晃动液面与悬浮切片联动高亮，静止或关闭后自动停帧至 **0fps**；
     * 右侧采用双轨数据展示：通过只读 React Fiber 探针直出当前真实模型与按品牌归类的 **5h 配额池实时剩余比例与精确重置倒计时**，同时以中英混排估算实时拆解 **系统规则 System / 对话轮次 Conversation / 工具与子代理 Tools** 三切片及本地周度累计（清晰标注「宿主实时 / 本地估算」），内置「填入 `/compact`」「收起历史步骤」快捷清理入口。
   * **模型菜单推理等级星辰滑块 & Auto/Orchestrator 切工水晶条**：精准增强 Antigravity 模型选择器弹窗内的推理等级控件（绝不破坏原生点击交互）：常规多档位模型渲染 **22 颗黄金分割星辰粒子**（纯 CSS 合成层动画，随档位点亮与提速）；`Auto` / `Orchestrator` 模式切换为 2D Canvas **流光切工水晶条**（多面体棱面折射 + 4 路异步星芒锚点，空闲即停 0fps）。
2. **输入框像素伙伴与 11 款昼夜像素摆件（`prism_pets.js`）**：
   * **5 只可交互像素伙伴与 5 层叠叠乐高塔**：精准停靠在聊天输入框顶边框上方（`ResizeObserver` 自适应宽度，舞台空白区 `pointer-events: none` 绝不阻塞打字与滚动）；采用 `PX = 3`、`image-rendering: pixelated` 纯 2D Canvas 渲染小紫猫、小螃蟹、小白龙、小蓝鲸、小巫师 5 只伙伴，支持鼠标拖拽、重力下落、智能吸附叠成**最高 5 层高塔**（拖底座联动整塔）以及点击/双击抚摸冒爱心与星芒表情。
   * **小紫猫彩虹极光彩蛋**：复刻 5 色全息棱镜对角波与像素星尘；控制面板支持切换 `自动`（叠塔 `>= 3` 层含小紫猫、3 秒内连续抚摸小紫猫 `>= 4` 次、或与上下文试管/模型切换共振时自动觉醒）与 `常亮` 模式。
   * **11 款昼夜像素摆件**：完整内置台灯、提灯、蜡烛、篝火、棱镜水晶、星光瓶、仙人掌、沙漏、热咖啡、书堆、黑胶唱片共 11 款像素摆件（前 6 款带纯 CSS 柔光呼吸晕），默认随本地昼夜时段自动切换，支持点击摆件循环切换或在棱镜面板中指定/关闭。
   * **0fps 自动休眠铁律**：无操作 7 秒自动进入可爱打盹休眠并彻底取消 `requestAnimationFrame`（**0fps 零占用**）；页面隐藏、窗口失焦、智能体高频流式回复或 `--perf-mode performance` 模式下自动暂停休眠，悬停或点击瞬间唤醒。
3. **工作台阅读与导航增强（Workbench Enhancer）**：
   * **代码块吸顶顶栏 + 长代码块手动折叠（`>= 48` 行）**：流式输出末尾代码块自动跳过，输出完成后挂载「折叠 / 展开」胶囊按钮；折叠超视口卡片时自动补偿 `scrollTop` 防止页面跳动。
   * **会话大纲浮层 + 一键收起历史步骤**：挂在侧边导航轨顶部的 `☰` 触发按钮，支持关键词检索轮次、点击平滑跳转并触发暖金声呐定位脉冲；内置按帧（每 rAF 2 项）收起非当前轮次的思考与执行步骤。
   * **快捷键与平滑回底**：非编辑态 `Alt+↑` / `Alt+↓` 快速在用户提问轮次间切换，`Esc` 关闭任意 Prism 浮层，优化 `.agy-scroll-bottom` 为阻尼平滑回底。
4. **会话右键快捷菜单与 `/btw` 侧边追问（Context Menu）**：
   * 在对话阅读区非编辑区域点击右键，弹出单层深暖紫磨砂快捷菜单（按住 `Shift+右键` 放行系统原生菜单）。
   * 选区态提供「复制」「侧边追问选区 (`/btw`)」「基于选区规划 (`/plan`)」及快捷指令「压缩上下文 (`/compact`)」「沉淀规则 (`/learn`)」「访谈对齐 (`/grill-me`)」；无选区态提供「打开侧边会话 (`/btw`)」与常用斜杠指令。
5. **丝绒流式水墨渐显（5-Step Ink Streaming）**：
   * 基于 Chromium 原生 `CSS.highlights` + `Highlight` 实现 5 档水墨渐显（0 额外 DOM 包装节点、0 强制重排）。
   * 仅在检测到智能体运行态时激活，空闲保持 **0fps 休眠**；`--perf-mode performance` 或系统减少动态效果模式下自动禁用。
6. **物理阻尼弹簧微动效与流畅打字光标（Motion & Smooth Caret）**：
   * 解析阻尼弹簧生成原生 CSS `linear(...)` 缓动，仅作用于纯合成层 `transform` / `opacity`。
   * 采用读写分离（measure/mutate 双拍）与 `ResizeObserver` 尺寸缓存，为输入框提供暖金丝滑光标，零同步回流，卸载时完整恢复原生光标。
7. **顶栏轻量棱镜控制面板（Quick Control Panel）**：
   * 挂载于窗口顶栏的极简棱镜图标按钮，支持：
     * **皮肤实时微调**：壁纸压暗遮罩滑块（`0%~65%`，纯 CSS 变量 `--antigravity-skin-scrim` 实时更新、零重排）、「专注暗幕」一键切换；
     * **预设主题浏览**：展示本地 `themes/` 扫描到的全部预设主题元数据，支持一键复制切换命令；
     * **本会话状态胶囊**：按需统计当前轮次数与估算字符/Token 量，提供一键「收起历史步骤」「填入 `/compact`」；
     * **全模块热开关与专属控制**：独立热启停「光学上下文试管与推理滑块」「输入框像素伙伴」「昼夜像素摆件（11 款）」及所有核心模块，提供 11 款昼夜摆件款式下拉切换与「小紫猫彩虹极光（自动 / 常亮）」分段切换，即时切换 `balanced`（平衡高质）与 `performance`（极致省电）模式，偏好自动持久化至 `localStorage`。
8. **高性能与强兼容工程铁律**：
   * **动态流式区零模糊与零 WebGL2**：严禁给流式回复正文、代码块、吸顶提问气泡及滚动视口施加 `backdrop-filter`，零 WebGL2 上下文开销，空闲保持 0fps 休眠；
   * **零全页 `characterData` 监听与汉化短路隔离**：所有 Prism 自建 DOM 均标记 `data-antigravity-prism-owned="1"` 与 `data-antigravity-zh-skip="1"`，`zh_translator.js` 纳秒级短路跳过；
   * **CDP 窗口精准过滤**：自动过滤 `devtools://`、`data:` 预加载页、`about:`、`plugin:` 等非宿主页面，避免误注入或漏还原；
   * **100% 幂等重入与无损卸载**：统一清理注册表集中释放所有监听器、观察器、定时器、rAF 与 `CSS.highlights`，支持重复热注入零残留与一键彻底恢复原生外观。

---

## 🎨 皮肤制作与发布标准流程 (Skin Crafting Workflow)

制作一套高质感、高可读性的 Antigravity 2.0 皮肤，遵循以下六步标准闭环：

### 第一步：准备壁纸资产与黄金焦点定位
1. **壁纸规格**：推荐使用 16:9 比例、分辨率不低于 2K (2560×1440) 或 4K 的清晰壁纸（JPG / WebP 格式）。
2. **人像/主体黄金排布**：
   * Antigravity 的左侧为会话侧边栏（宽度 ~260px），中间为聊天阅读流（896px 居中）。
   * 壁纸核心视觉主体（人像面部、焦点景物）最佳放置于**右侧 65% ~ 80%** 区域，避免被中间文字或左侧边栏大面积遮盖。
   * 记录焦点的相对坐标：`focusX`（通常人像靠右设为 `0.72`，居中为 `0.50`）与 `focusY`（视线高度通常设为 `0.45`）。

### 第二步：创建主题目录与元数据
在 `themes/` 目录下以英文小写中划线命名新建主题文件夹（如 `themes/my-theme/`），并准备两个文件：
1. `background.jpg`：放置处理好的超清壁纸文件。
2. `theme.json`：定义主题元数据与焦点：
   ```json
   {
     "name": "主题中文名称",
     "tagline": "一句话诗意中文标语",
     "art": {
       "focusX": 0.72,
       "focusY": 0.45
     }
   }
   ```

### 第三步：调校专属配色与毛玻璃系统
根据壁纸色调（暖阳金、冷萃蓝、浅粉樱、暗夜紫等），在 `scripts/apply_skin.mjs` 中微调配色变量：
* `warmBorder` / 主题细边框：`rgba(255, 222, 190, 0.24)`
* `hoverGlass` / 悬停微光：`rgba(255, 215, 175, 0.18)`
* `activeGlass` / 激活高光：`rgba(255, 205, 155, 0.26)`
* `amberAccent` / 强调高光：`#f59e0b`

### 第四步：执行核心工程避坑原则
所有主题开发必须遵守以下 5 大硬核工程铁律，杜绝视觉残缺与流式掉帧：
1. **独立悬浮毛玻璃胶囊吸顶（Floating Glass Capsule Sticky Header）**：
   * 用户发出的提问卡片采用 `position: sticky; top: 4px` 独立悬浮吸顶，外层全宽通栏（`md-sticky-message-bleed`）保持 100% 透明，彻底消除全宽深色切线对壁纸的切割。
   * 提问卡片与下方智能体回复保持充裕的 `24px` 呼吸间距，杜绝文字下压截断与上穿漏字。
2. **根治多层嵌套变黑（Single-Layer Glass vs Compound Alpha）**：
   * 输入框、提问气泡等组件在 Tailwind 下常常是外层 `bg-card-border` 套内层 `bg-card`。
   * 必须只保留一层有效背景，内层所有多余背景强制清零（`transparent`），防止双重透明度叠加变黑。
3. **解除原生长文本 10vh 截断与渐变灰雾（Unmask & Uncap）**：
   * 强制解除客户端自带的 `max-h-[10vh]` 截断与 `mask-image: linear-gradient`，防止用户长提问或带图消息下半截被吞。
4. **主滚动容器安全留白与抗闪烁（Anti-Jitter Safe Zone）**：
   * 视口自身保持 `padding-bottom: 0px !important`，在内容容器保持舒缓内边距，杜绝自动贴底滚动与双重 padding 产生的振荡闪烁。
5. **快捷指令与设置弹窗高斯聚焦（Popup & Settings Modal Blur Isolation）**：
   * 输入框 `/` 斜杠菜单（`bottom-full`）与系统设置弹窗（`[role="dialog"]`）配置高不透明度深色磨砂隔离，避免底层聊天文字穿透重叠；同时动态流式内容区严禁启用 `backdrop-filter`。

### 第五步：CDP 热注入与多窗口实机验证
1. 运行 `node scripts/apply_skin.mjs --theme <theme-id>`，脚本会自动探测活动 CDP 端口并完成皮肤、中文汉化与 Prism 套件热注入。
2. 验证清单：
   * 中间工作区背景透明直现高清壁纸，顶栏出现棱镜控制面板入口。
   * 吸顶提问气泡滚动稳定遮挡、不压字，代码块折叠与大纲导航可正常交互。
   * `--no-prism` 模式可干净卸载 Prism 并保留皮肤；`restore_skin.mjs` 可一键无损还原官方原生外观。

### 第六步：更新元数据与提交推送
1. 同步修改 `SKILL.md`、`README.md` 与 `references/styling_guide.md`。
2. 确保不提交 `active_theme.json` 等运行期临时状态文件，使用简体中文 Conventional Commits 提交并推送。

---

## 🎨 预设主题库一览

| 主题 ID | 主题名称 | 风格特色 | 标语 |
| :--- | :--- | :--- | :--- |
| `lin-yiyi-golden-fox` | **陈一一 · 暖阳灵狐 (金光手势)** | 暖阳逆光灵狐掐诀 4K 超清壁纸，黄金比例右侧排布，发丝金边轮廓光 | 金光微醺，灵狐掐诀处的动人甜笑。 |
| `lin-yiyi-rooftop` | **陈一一 · 天际暮云 (城市天台)** | 高层天台俯瞰壮丽天际线，暮色紫云与微风拂发，黄金分割电影景深 | 天台暮色微风，俯瞰天际线的回眸。 |
| `lin-yiyi-moonlit` | **陈一一 · 绯夜皎月 (九尾灵狐)** | 皎洁圆月露台夜景，若隐若现暗金九尾灵狐光雾，神秘浪漫东方美学 | 静谧皎月微光，暗金灵狐尾羽流转。 |
| `lin-yiyi-night` | **陈一一 · 微醺黑裙 (室内夜景)** | 室内私密微醺夜景 4K 超清横屏壁纸，暖灯与夜窗倒影胶片质感 | 微醺夜色，回眸间的温柔。 |
| `lin-yiyi` | **陈一一 · 阳光微热 (原版)** | 树影斑驳午后唯美真人胶片人像壁纸，香槟金微光切边体系 | 树影斑驳的午后，微热里的心动。 |
| `pink-hanfu` | **粉蝶华裳** | 16:9 全景国风超清宽屏壁纸，人像黄金右侧排布，仙侠唯美 | 浮生若梦，落樱成妆。 |
| `arina-hashimoto` | **桥本有菜** | 温婉治愈日系实景壁纸，柔粉玫瑰光影 | 把柔光与玫瑰带进今天的工作台。 |

---

## 🚀 常用操作指引

### 1. 应用精选预设主题（默认开启 Prism 平衡高质模式）
```bash
# 应用「陈一一 · 阳光微热」并启用 Prism 增强（默认 balanced 模式）
node scripts/apply_skin.mjs --theme lin-yiyi

# 开启 Prism 极致省电模式（禁用流式水墨与弹层高斯模糊，零动效开销）
node scripts/apply_skin.mjs --theme lin-yiyi --perf-mode performance

# 仅应用毛玻璃壁纸皮肤，关闭并清理 Prism 增强套件
node scripts/apply_skin.mjs --theme lin-yiyi --no-prism

# 应用「粉蝶华裳」国风主题 / 「桥本有菜」日系主题
node scripts/apply_skin.mjs --theme pink-hanfu
node scripts/apply_skin.mjs --theme arina-hashimoto
```

### 2. 使用任意自定义本地图片换肤
支持传入本地任何 JPG / PNG / WebP 格式的壁纸图片：
```bash
node scripts/apply_skin.mjs --image "/path/to/your/wallpaper.jpg" --name "自定义主题" --tagline "心之所向，皆为风景"
```

完整 CLI 参数列表：
* `--theme <name>`：预设主题目录名称。
* `--image <path>`：本地图片绝对路径。
* `--name <text>` / `--tagline <text>`：自定义主题名称与标语。
* `--focus-x <0-1>`：壁纸横向焦点位置（0.0 ~ 1.0，人像靠右建议 `0.72`，居中为 `0.5`）。
* `--focus-y <0-1>`：壁纸纵向焦点位置（0.0 ~ 1.0，通常设为 `0.45`）。
* `--blur <px>`：毛玻璃模糊度参数（默认 `16`）。
* `--opacity <0-1>`：毛玻璃底色不透明度（默认 `0.18`）。
* `--prism` / `--no-prism`：显式启用（默认）或禁用并卸载 Obsidian Prism 核心增强套件。
* `--perf-mode <balanced|performance>`：Prism 性能档位，默认 `balanced`（平衡高质）；`performance`（极致省电）关闭流式水墨与弹层模糊以获得最低资源占用。
* `--port <number>`：显式指定 Antigravity CDP 调试端口（省略则自动跨平台探测）。

### 3. 快捷键一览（Prism 启用时）
* `Alt + ↑` / `Alt + ↓`：非编辑状态下在用户提问轮次间快速跳转。
* `Esc`：关闭控制面板、会话大纲或右键快捷菜单。
* `Shift + 右键`：在对话区临时绕过 Prism 右键菜单，呼出浏览器/系统原生菜单。

### 4. Windows 一键配置 CDP 启动器与开机常驻守护进程
守护进程自动巡检皮肤、中文汉化与 Prism 引擎版本状态（版本更新时自动热补丁自愈），严格尊重 `active_theme.json` 中的开关与性能档位：
```bash
# Windows：一键为桌面/开始菜单/任务栏 Antigravity 快捷方式附加 --remote-debugging-port=0 并拉起守护进程
powershell -ExecutionPolicy Bypass -File .\scripts\create_launcher.ps1

# Windows：单独安装/重启 WMI 独立静默常驻守护服务（零黑框，脱离终端生命周期）
powershell -ExecutionPolicy Bypass -File .\scripts\install_daemon.ps1

# Windows 如需注销守护服务:
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall_daemon.ps1

# macOS:
./scripts/install_daemon.sh

# macOS 如需注销守护服务:
./scripts/uninstall_daemon.sh
```

### 5. 一键无损还原官方原生外观
彻底卸载皮肤、壁纸、内联样式与 Prism 引擎（含全部 DOM、事件监听、观察器与 Highlight）：
```bash
node scripts/restore_skin.mjs
```

### 6. 查看所有本地可用主题
```bash
node scripts/list_themes.mjs
```

---

## 📂 项目结构

```text
antigravity-skin/
├── SKILL.md                    # 技能主说明文件（含 Prism 增强与主题制作完整流程）
├── README.md                   # 项目使用说明
├── active_theme.json           # 运行期当前激活主题与 Prism 状态持久化配置（已加入 .gitignore）
├── scripts/
│   ├── apply_skin.mjs          # 核心：CDP 壁纸/毛玻璃、中文汉化与 Prism 套件热注入脚本
│   ├── prism_engine.js         # 核心：Obsidian Prism v1.1.0 零 Sidecar 前端增强总控引擎（含清理注册表与控制面板）
│   ├── prism_optical.js        # 核心：光学细节子模块（3D 上下文试管、双轨配额浮窗、22 星辰推理滑块、切工水晶条）
│   ├── prism_pets.js           # 核心：输入框像素伙伴子模块（5 只伙伴叠 5 层塔、小紫猫彩虹极光、11 款昼夜摆件、0fps 休眠）
│   ├── prism_styles.js         # 核心：Obsidian Prism 暖金磨砂隔离样式聚合生成器
│   ├── zh_translator.js        # 核心：Antigravity 2.0 高性能剪枝中文汉化引擎
│   ├── restore_skin.mjs        # 核心：皮肤与 Prism 全窗口无损卸载还原脚本
│   ├── daemon.mjs              # 守护进程：自动巡检并热补丁皮肤、汉化与 Prism 版本状态
│   ├── create_launcher.ps1     # Windows 一键为快捷方式开启 CDP 调试端口并联动拉起守护进程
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

## 📄 开源许可

[MIT License](LICENSE)
