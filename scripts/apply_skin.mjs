import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  PRISM_ENGINE_VERSION,
  buildPrismInjectScript,
  buildPrismCleanupScript
} from "./prism_engine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// 探测可用的 WebSocket 实现（兼容 Node 18/20/22/24 原生与 ws 包）
let WebSocket;
try {
  WebSocket = globalThis.WebSocket;
} catch (e) {}

if (!WebSocket) {
  const wsPaths = [
    "ws",
    "/Users/mac/.nvm/versions/node/v18.0.0/lib/node_modules/@vue/cli-service/node_modules/webpack-dev-server/node_modules/ws",
    "/usr/local/lib/node_modules/ws"
  ];
  for (const p of wsPaths) {
    try {
      WebSocket = require(p);
      if (WebSocket) break;
    } catch (e) {}
  }
}

// 解析命令行参数（100% 向后兼容旧参数，新增 Prism 开关与性能模式）
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    theme: null,
    image: null,
    name: "Custom Theme",
    tagline: "个性化毛玻璃主题",
    focusX: 0.5,
    focusY: 0.5,
    blur: 16,
    opacity: 0.18,
    port: null,
    prism: true,
    prismExplicit: false,
    perfMode: "balanced",
    perfModeExplicit: false,
    blurExplicit: false,
    opacityExplicit: false,
    focusXExplicit: false,
    focusYExplicit: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--theme" && args[i + 1]) {
      options.theme = args[++i];
    } else if (arg === "--image" && args[i + 1]) {
      options.image = args[++i];
    } else if (arg === "--name" && args[i + 1]) {
      options.name = args[++i];
    } else if (arg === "--tagline" && args[i + 1]) {
      options.tagline = args[++i];
    } else if (arg === "--focus-x" && args[i + 1]) {
      options.focusX = parseFloat(args[++i]);
      options.focusXExplicit = true;
    } else if (arg === "--focus-y" && args[i + 1]) {
      options.focusY = parseFloat(args[++i]);
      options.focusYExplicit = true;
    } else if (arg === "--blur" && args[i + 1]) {
      options.blur = parseInt(args[++i], 10);
      options.blurExplicit = true;
    } else if (arg === "--opacity" && args[i + 1]) {
      options.opacity = parseFloat(args[++i]);
      options.opacityExplicit = true;
    } else if (arg === "--port" && args[i + 1]) {
      options.port = parseInt(args[++i], 10);
    } else if (arg === "--prism") {
      options.prism = true;
      options.prismExplicit = true;
    } else if (arg === "--no-prism") {
      options.prism = false;
      options.prismExplicit = true;
    } else if (arg === "--perf-mode" && args[i + 1]) {
      const mode = String(args[++i]).trim().toLowerCase();
      if (mode === "balanced" || mode === "performance") {
        options.perfMode = mode;
        options.perfModeExplicit = true;
      } else {
        console.warn(`⚠️ 未知的 --perf-mode 参数 "${mode}"，已自动回退为 "balanced"`);
      }
    } else if (arg.startsWith("--perf-mode=")) {
      const mode = arg.slice("--perf-mode=".length).trim().toLowerCase();
      if (mode === "balanced" || mode === "performance") {
        options.perfMode = mode;
        options.perfModeExplicit = true;
      } else {
        console.warn(`⚠️ 未知的 --perf-mode 参数 "${mode}"，已自动回退为 "balanced"`);
      }
    }
  }
  return options;
}

// 自动探测运行中的 Antigravity CDP 调试端口（兼容 Windows / macOS / Linux）
function detectPort() {
  const homeDir = process.env.HOME || process.env.USERPROFILE || os.homedir();
  const candidates = [
    process.env.APPDATA ? path.join(process.env.APPDATA, "Antigravity", "DevToolsActivePort") : null,
    homeDir ? path.join(homeDir, "Library", "Application Support", "Antigravity", "DevToolsActivePort") : null,
    homeDir ? path.join(homeDir, ".config", "Antigravity", "DevToolsActivePort") : null
  ].filter(Boolean);

  for (const portFile of candidates) {
    if (fs.existsSync(portFile)) {
      try {
        const content = fs.readFileSync(portFile, "utf8").trim();
        const lines = content.split(/\r?\n/);
        const port = parseInt(lines[0], 10);
        if (port > 0) return port;
      } catch (e) {}
    }
  }
  return 53735;
}

// 判断 CDP 目标是否为合法的 Antigravity 宿主窗口（排除 devtools / data: 预加载页 / 沙盒页）
function isEligibleTarget(target) {
  if (!target || target.type !== "page" || !target.webSocketDebuggerUrl) {
    return false;
  }
  const url = String(target.url || "").trim().toLowerCase();
  if (!url) return false;
  const blockedPrefixes = [
    "devtools://",
    "data:",
    "about:",
    "chrome://",
    "chrome-extension://",
    "chrome-devtools://",
    "blob:",
    "plugin:",
    "edge://"
  ];
  return !blockedPrefixes.some((prefix) => url.startsWith(prefix));
}

// 筛选并按宿主优先级排序目标窗口（优先命中 127.0.0.1 / localhost / vscode-file: / app: 与 Antigravity 标题）
function selectEligiblePages(targets) {
  if (!Array.isArray(targets)) return [];
  const score = (target) => {
    const url = String(target.url || "").toLowerCase();
    const title = String(target.title || "").toLowerCase();
    let s = 0;
    if (
      url.startsWith("http://127.0.0.1") ||
      url.startsWith("https://127.0.0.1") ||
      url.startsWith("http://localhost") ||
      url.startsWith("https://localhost") ||
      url.startsWith("vscode-file:") ||
      url.startsWith("app:") ||
      url.startsWith("file:")
    ) {
      s += 2;
    }
    if (title.includes("antigravity")) {
      s += 1;
    }
    return s;
  };
  return targets.filter(isEligibleTarget).sort((a, b) => score(b) - score(a));
}

// 扫描本地 themes/ 目录，提取可用预设主题清单元数据供 Prism 控制面板展示
function scanLocalThemes() {
  const themesDir = path.resolve(__dirname, "../themes");
  if (!fs.existsSync(themesDir)) return [];

  const result = [];
  try {
    const entries = fs.readdirSync(themesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const themeDir = path.join(themesDir, entry.name);
      const bgPath = path.join(themeDir, "background.jpg");
      if (!fs.existsSync(bgPath)) continue;

      const metaPath = path.join(themeDir, "theme.json");
      let meta = {};
      if (fs.existsSync(metaPath)) {
        try {
          meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
        } catch (e) {}
      }
      result.push({
        id: entry.name,
        name: meta.name || entry.name,
        tagline: meta.tagline || "",
        focusX: meta.art?.focusX ?? 0.5,
        focusY: meta.art?.focusY ?? 0.5
      });
    }
  } catch (e) {}
  return result;
}

// 读取新版高性能中文汉化引擎脚本（含短路剪枝与 RAF 批处理）
function readZhTranslatorScript() {
  const zhScriptPath = path.join(__dirname, "zh_translator.js");
  if (!fs.existsSync(zhScriptPath)) return null;
  try {
    return fs.readFileSync(zhScriptPath, "utf8");
  } catch (e) {
    return null;
  }
}

// 获取当前打开的 CDP 目标列表
async function getTargets(port) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://127.0.0.1:${port}/json/list`, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on("error", reject);
    req.setTimeout(3000, () => {
      req.destroy();
      reject(new Error("获取 CDP 目标超时"));
    });
  });
}

// 通过 CDP 在目标页面内执行 JavaScript 并返回序列化结果
async function evalInPage(wsUrl, code, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let settled = false;
    let id = 1;

    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch (e) {}
      if (err) reject(err);
      else resolve(value);
    };

    const timer = setTimeout(() => {
      finish(new Error(`CDP 执行超时 (${timeoutMs}ms)`));
    }, timeoutMs);

    const onOpen = () => {
      try {
        ws.send(JSON.stringify({
          id: id++,
          method: "Runtime.evaluate",
          params: {
            expression: code,
            returnByValue: true,
            awaitPromise: true
          }
        }));
      } catch (err) {
        finish(err);
      }
    };

    const onMessage = (eventOrData) => {
      try {
        const data = eventOrData?.data !== undefined ? eventOrData.data : eventOrData;
        const msg = JSON.parse(data.toString());
        if (msg.id === 1) {
          if (msg.error) {
            finish(new Error(msg.error.message || JSON.stringify(msg.error)));
          } else if (msg.result?.exceptionDetails) {
            const desc = msg.result.exceptionDetails.exception?.description || msg.result.exceptionDetails.text || "页面脚本执行异常";
            finish(new Error(desc));
          } else {
            finish(null, msg.result?.result?.value);
          }
        }
      } catch (err) {
        finish(err);
      }
    };

    const onError = (err) => {
      finish(err instanceof Error ? err : new Error("WebSocket 连接失败"));
    };

    if (typeof ws.on === "function") {
      ws.on("open", onOpen);
      ws.on("message", onMessage);
      ws.on("error", onError);
    } else if (typeof ws.addEventListener === "function") {
      ws.addEventListener("open", onOpen);
      ws.addEventListener("message", onMessage);
      ws.addEventListener("error", onError);
    } else {
      ws.onopen = onOpen;
      ws.onmessage = onMessage;
      ws.onerror = onError;
    }
  });
}

// Generate CSS for pure light frosted glass theme with warm golden tones and aux pane glass
function generateCss({ bgDataUri, focusX, focusY, blur, opacity }) {
  const fx = focusX * 100;
  const fy = focusY * 100;
  const bgGlass = `rgba(18, 14, 26, ${opacity})`;
  // 柔暖香槟金与琥珀微光配色体系（呼应陈一一暖阳微热胶片壁纸）
  const warmBorder = `rgba(255, 222, 190, 0.22)`;
  const hoverGlass = `rgba(255, 215, 175, 0.18)`;
  const activeGlass = `rgba(255, 205, 155, 0.26)`;
  const amberAccent = `#f59e0b`;

  return `
  /* --- Antigravity Warm Golden Dream Skin: Light Frosted Glass & Aux Pane Glass --- */
  :root, .dark, body {
    --shell-canvas: transparent !important;
    --color-background: transparent !important;
    --background: transparent !important;
    --sidebar: rgba(255, 255, 255, 0.05) !important;
    --color-sidebar: rgba(255, 255, 255, 0.05) !important;
    --color-sidebar-secondary: ${hoverGlass} !important;
    --color-card: transparent !important;
    --card: transparent !important;
    --color-card-border: ${warmBorder} !important;
    --card-border: ${warmBorder} !important;
    --color-muted: transparent !important;
    --muted: transparent !important;
    --color-secondary: ${hoverGlass} !important;
    --secondary: ${hoverGlass} !important;
    --color-secondary-foreground: #ffffff !important;
    --secondary-foreground: #ffffff !important;
  }

  /* 1. 全景壁纸 (硬件隔离独立合成层) */
  #antigravity-dream-skin-bg {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    z-index: -99999 !important;
    pointer-events: none !important;
    background-image: url("${bgDataUri}") !important;
    background-size: cover !important;
    background-position: ${fx}% ${fy}% !important;
    background-repeat: no-repeat !important;
    transform: translate3d(0, 0, 0) !important;
    backface-visibility: hidden !important;
    perspective: 1000px !important;
    will-change: transform !important;
    contain: strict !important;
  }

  /* 1.1 壁纸压暗暗幕层：供 Prism 控制面板滑块零重排实时调节背景明暗 */
  #antigravity-dream-skin-bg::after {
    content: "" !important;
    position: absolute !important;
    inset: 0 !important;
    pointer-events: none !important;
    background: rgba(10, 8, 16, var(--antigravity-skin-scrim, 0)) !important;
    transition: background-color 160ms ease !important;
  }

  /* 2. 全局底色透明化：中间主工作区 100% 纯净透亮，无弹出时直现高清壁纸 */
  html, body {
    overflow: hidden !important;
    width: 100vw !important;
    height: 100vh !important;
    margin: 0 !important;
    padding: 0 !important;
    background: transparent !important;
    background-color: transparent !important;
  }
  #root, #root > div,
  .agy-shell, .agy-shell > div,
  .agy-inset-shell, [class*="agy-inset-shell"], [class*="--shell-canvas"],
  .bg-background:not([role="dialog"]):not([aria-modal="true"]):not([class*="modal"]):not([class*="dialog"]):not([data-state]),
  [class*="bg-background"]:not([role="dialog"]):not([aria-modal="true"]):not([class*="modal"]):not([class*="dialog"]):not([data-state]),
  div[class*="overflow-hidden"]:not([class*="bg-card"]):not([class*="bottom-full"]):not([role="dialog"]):not([aria-modal="true"]):not([class*="modal"]):not([class*="dialog"]):not([class*="fixed"]),
  div[class*="h-screen w-screen"],
  div[class*="flex-1 flex min-h-0"], div[class*="h-full w-full"],
  .relative.z-0.flex-1.flex.min-h-0.h-full,
  .relative.z-0.flex-1.flex.min-h-0.h-full > div,
  [data-testid="conversation-view"],
  [data-pane-id="pane-1"],
  div[class*="group/pane"],
  main, [role="main"] {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* 3. 左侧边栏：轻透磨砂毛玻璃与暖金色微光 (独立合成层) */
  div.bg-sidebar.h-full, aside, nav[aria-label="Sidebar"] {
    background: rgba(18, 14, 24, 0.60) !important;
    background-color: rgba(18, 14, 24, 0.60) !important;
    border-right: 1px solid rgba(255, 222, 190, 0.18) !important;
    box-shadow: 2px 0 16px rgba(0, 0, 0, 0.20) !important;
    transform: translate3d(0, 0, 0) !important;
    contain: paint !important;
  }

  .bg-sidebar div, .bg-sidebar section, .bg-sidebar ul, .bg-sidebar li,
  .bg-sidebar button, .bg-sidebar a, .bg-sidebar span, .bg-sidebar header,
  div[class*="bg-sidebar"] button, div[class*="bg-sidebar"] a {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  div[class*="bg-sidebar"] button:hover, div[class*="bg-sidebar"] a:hover {
    background: ${hoverGlass} !important;
    background-color: ${hoverGlass} !important;
    border-radius: 8px !important;
    border: none !important;
    color: #ffffff !important;
  }

  div[class*="bg-sidebar"] [data-active="true"],
  div[class*="bg-sidebar"] [aria-selected="true"],
  div[class*="bg-sidebar"] [class*="bg-sidebar-secondary"] {
    background: ${activeGlass} !important;
    background-color: ${activeGlass} !important;
    border-radius: 8px !important;
  }

  /* 4. 用户提问气泡长文本：限制最高高度并支持专属微光细滚动条 */
  div[class*="group/user-input-step"] div[class*="max-h-"],
  div[data-testid="user-input-step"] div[class*="max-h-"] {
    max-height: 260px !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    padding-right: 6px !important;
    overscroll-behavior: contain !important;
    scrollbar-gutter: stable !important;
  }

  /* 提问卡片内专属微光细滚动条 */
  div[class*="group/user-input-step"] div[class*="max-h-"]::-webkit-scrollbar,
  div[data-testid="user-input-step"] div[class*="max-h-"]::-webkit-scrollbar {
    width: 6px !important;
    display: block !important;
  }
  div[class*="group/user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-track,
  div[data-testid="user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.06) !important;
    border-radius: 3px !important;
  }
  div[class*="group/user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-thumb,
  div[data-testid="user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-thumb {
    background: rgba(255, 205, 155, 0.50) !important;
    border-radius: 3px !important;
  }
  div[class*="group/user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-thumb:hover,
  div[data-testid="user-input-step"] div[class*="max-h-"]::-webkit-scrollbar-thumb:hover {
    background: rgba(245, 158, 11, 0.85) !important;
  }

  /* 消除渐变遮罩灰雾（仅清除 mask-image，绝不强加 overflow: visible 破坏内部滚动） */
  div[class*="group/user-input-step"] [style*="mask-image"],
  div[style*="mask-image: linear-gradient(transparent, black"] {
    mask-image: none !important;
    -webkit-mask-image: none !important;
  }

  /* 聊天区居中排版 (896px) 对齐底部输入框 */
  div[class*="mx-auto w-full"],
  div[class*="md-table-bleed"] > div[class*="mx-auto"] {
    max-width: 896px !important;
    margin-left: auto !important;
    margin-right: auto !important;
  }

  /* 轮次与用户消息自然流布局：解除强制最小高度，确保内容按序紧凑自然流动 */
  div.flex.items-start {
    align-items: flex-start !important;
  }
  div.flex.items-start > div[class*="group"][class*="scroll-mt-"],
  div[class*="group"][class*="scroll-mt-"] {
    min-height: 0 !important;
    flex: none !important;
    width: 100% !important;
  }

  /* 滚动视口安全设置：隔离重绘边界，保持自如滚动 */
  div[class*="overflow-y-auto"][class*="md-table-bleed"],
  div.isolate.overflow-y-auto {
    scroll-padding-top: 52px !important;
    padding-bottom: 0px !important;
    contain: layout style !important;
  }
  div[class*="md-table-bleed"] > div[class*="mx-auto"] {
    padding-top: 8px !important;
    padding-bottom: 40px !important;
  }

  [class*="after:bg-gradient-to-b"]::after,
  [class*="before:bg-gradient-to-t"]::before,
  div[class*="after:h-7"]::after {
    display: none !important;
    opacity: 0 !important;
  }

  /* 4.1 用户提问气泡原生独立悬浮吸顶 (Floating Glass Shield)：
     - 恢复原生 position: sticky 吸顶效果，长内容向下滚动时提问卡片优雅悬浮吸附于视口顶端；
     - 彻底消除横跨全屏的死硬通栏横条（md-sticky-message-bleed 100% 透明），全景壁纸通透无遮切；
     - 提问气泡与紧随其后的回复内容保持充裕的 24px 呼吸间距，杜绝任何压字截断现象；
     - 采用高性能微光双层暗金渐变玻璃，彻底移除高耗能 backdrop-filter: blur，零 GPU 损耗，彻底告别打字卡顿！ */
  div.sticky.top-0,
  div[role="article"][aria-label="用户消息"],
  div[role="article"][aria-label="User message"],
  div[class*="sticky"][class*="top-"] {
    position: sticky !important;
    top: 4px !important;
    z-index: 25 !important;
    background: transparent !important;
    background-color: transparent !important;
    margin-bottom: 24px !important;
  }

  /* 彻底消除通栏切条：恢复 100% 纯净通透，杜绝全宽色块切线与底部下压投影 */
  div[class*="md-sticky-message-bleed"] {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    margin: 0 !important;
    width: 100% !important;
  }

  /* 提问外层消除冗余顶部内边距，确保卡片紧凑贴顶 */
  div[class*="group/user-input-step"] {
    max-width: 896px !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding-top: 0px !important;
    margin-top: 0px !important;
    scroll-margin-top: 64px !important;
    margin-bottom: 4px !important;
  }

  /* 智能体回复容器保持充裕间距，杜绝任何字迹遮挡 */
  div[role="article"][aria-label="智能体 response"],
  div[role="article"][aria-label*="response"] {
    position: relative !important;
    z-index: 1 !important;
    margin-top: 6px !important;
  }
  div[class*="group/user-input-step"] [data-testid="lifted-context-menu-trigger"],
  div[class*="group/user-input-step"] [class*="bg-card-border"] {
    background: transparent !important;
    background-color: transparent !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  div[class*="group/user-input-step"] div[class*="bg-card"],
  div[data-testid="user-input-step"] div[class*="bg-card"] {
    background: linear-gradient(135deg, rgba(28, 22, 34, 0.88) 0%, rgba(18, 14, 24, 0.94) 100%) !important;
    background-color: rgba(22, 18, 28, 0.90) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.32) !important;
    border-radius: 14px !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.20) !important;
    transform: translate3d(0, 0, 0) !important;
  }
  div[class*="group/user-input-step"] div[class*="bg-card"] div {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    box-shadow: none !important;
  }
  div[class*="group/user-input-step"] * {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.80) !important;
  }
  div[class*="group/user-input-step"] img {
    border-radius: 8px !important;
    border: 1px solid rgba(255, 222, 190, 0.25) !important;
  }

  /* 6. Artifact 工件卡片：高性能轻透双层微光 (零模糊GPU开销) */
  .artifact-card, div[class*="artifact-card"] {
    background: rgba(18, 14, 24, 0.72) !important;
    background-color: rgba(18, 14, 24, 0.72) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.24) !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15) !important;
    transform: translate3d(0, 0, 0) !important;
  }
  .artifact-card *, div[class*="artifact-card"] * {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75) !important;
  }

  /* 7. 底部输入框：左右两边同款单层极轻透磨砂微光切边 (零模糊GPU开销) */
  #antigravity\\.agentSidePanelInputBox,
  div[id="antigravity.agentSidePanelInputBox"] {
    background: rgba(18, 14, 24, 0.75) !important;
    background-color: rgba(18, 14, 24, 0.75) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.28) !important;
    border-radius: 16px !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;
    transform: translate3d(0, 0, 0) !important;
  }
  #antigravity\\.agentSidePanelInputBox form,
  div[id="antigravity.agentSidePanelInputBox"] form,
  #antigravity\\.agentSidePanelInputBox > div:not([data-antigravity-prism-owned="1"]),
  div[id="antigravity.agentSidePanelInputBox"] > div:not([data-antigravity-prism-owned="1"]),
  #antigravity\\.agentSidePanelInputBox div[class*="rounded-[calc"]:not([class*="bottom-full"]):not([data-antigravity-prism-owned="1"]),
  div[id="antigravity.agentSidePanelInputBox"] div[class*="rounded-[calc"]:not([class*="bottom-full"]):not([data-antigravity-prism-owned="1"]) {
    background: transparent !important;
    background-color: transparent !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* 7.0 斜杠指令 / 技能与提及浮层菜单：高级深暖紫磨砂毛玻璃，彻底杜绝透明导致文字重叠遮挡 */
  #antigravity\\.agentSidePanelInputBox div[class*="bottom-full"],
  div[id="antigravity.agentSidePanelInputBox"] div[class*="bottom-full"],
  div[class*="bottom-full"][class*="bg-card"],
  div[class*="bottom-full"][class*="rounded-2xl"] {
    background: rgba(22, 16, 28, 0.88) !important;
    background-color: rgba(22, 16, 28, 0.88) !important;
    backdrop-filter: blur(28px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(28px) saturate(140%) !important;
    border: 1px solid rgba(255, 222, 190, 0.32) !important;
    border-radius: 16px !important;
    box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 222, 190, 0.15) !important;
  }
  #antigravity\\.agentSidePanelInputBox div[class*="bottom-full"] div[class*="cursor-pointer"]:hover,
  div[id="antigravity.agentSidePanelInputBox"] div[class*="bottom-full"] div[class*="cursor-pointer"]:hover,
  #antigravity\\.agentSidePanelInputBox div[class*="bottom-full"] [data-active="true"] {
    background: rgba(255, 215, 175, 0.18) !important;
    background-color: rgba(255, 215, 175, 0.18) !important;
    border-radius: 8px !important;
  }
  #antigravity\\.agentSidePanelInputBox div[class*="bottom-full"] * {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  #antigravity\\.agentSidePanelInputBox textarea,
  div[id="antigravity.agentSidePanelInputBox"] textarea,
  #antigravity\\.agentSidePanelInputBox [contenteditable="true"],
  div[id="antigravity.agentSidePanelInputBox"] [contenteditable="true"] {
    background: transparent !important;
    background-color: transparent !important;
    color: #ffffff !important;
  }
  #antigravity\\.agentSidePanelInputBox textarea::placeholder,
  div[id="antigravity.agentSidePanelInputBox"] textarea::placeholder,
  #antigravity\\.agentSidePanelInputBox [contenteditable="true"]::placeholder {
    color: rgba(255, 240, 225, 0.75) !important;
  }
  #antigravity\\.agentSidePanelInputBox button:not([data-antigravity-prism-owned="1"]):hover {
    background: ${hoverGlass} !important;
    border-radius: 8px !important;
  }

  /* 7.1 暂停/停止/取消按钮与红色停止方块 */
  #antigravity\\.agentSidePanelInputBox button[aria-label*="Cancel"],
  div[id="antigravity.agentSidePanelInputBox"] button[aria-label*="Cancel"],
  #antigravity\\.agentSidePanelInputBox button[data-tooltip-id*="cancel"],
  div[id="antigravity.agentSidePanelInputBox"] button[data-tooltip-id*="cancel"] {
    background: rgba(255, 255, 255, 0.18) !important;
    background-color: rgba(255, 255, 255, 0.18) !important;
    border-radius: 9999px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  #antigravity\\.agentSidePanelInputBox button[aria-label*="Cancel"]:hover,
  div[id="antigravity.agentSidePanelInputBox"] button[aria-label*="Cancel"]:hover,
  #antigravity\\.agentSidePanelInputBox button[data-tooltip-id*="cancel"]:hover,
  div[id="antigravity.agentSidePanelInputBox"] button[data-tooltip-id*="cancel"]:hover {
    background: rgba(239, 68, 68, 0.35) !important;
    background-color: rgba(239, 68, 68, 0.35) !important;
  }
  #antigravity\\.agentSidePanelInputBox button [class*="bg-red"],
  div[id="antigravity.agentSidePanelInputBox"] button [class*="bg-red"],
  #antigravity\\.agentSidePanelInputBox div.bg-red-500,
  div[id="antigravity.agentSidePanelInputBox"] div.bg-red-500 {
    background: #ef4444 !important;
    background-color: #ef4444 !important;
    border-radius: 2px !important;
    display: block !important;
    min-width: 10px !important;
    min-height: 10px !important;
    box-shadow: 0 0 6px rgba(239, 68, 68, 0.6) !important;
  }

  /* 7.2 发送按钮常态与高亮 */
  #antigravity\\.agentSidePanelInputBox button[aria-label*="Send"],
  div[id="antigravity.agentSidePanelInputBox"] button[aria-label*="Send"],
  #antigravity\\.agentSidePanelInputBox button[data-tooltip-id*="send"],
  div[id="antigravity.agentSidePanelInputBox"] button[data-tooltip-id*="send"] {
    background: rgba(255, 225, 195, 0.24) !important;
    background-color: rgba(255, 225, 195, 0.24) !important;
    border-radius: 9999px !important;
  }

  /* 8. 行内代码与大代码块彻底分流：告别黑色色块与灰雾遮罩，呈现清透高质感 */
  code:not(pre code),
  [class*="[&_code:not(pre_code)]"] code,
  .leading-relaxed code,
  p code, li code {
    background: rgba(255, 220, 190, 0.12) !important;
    background-color: rgba(255, 220, 190, 0.12) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.22) !important;
    color: #ffffff !important;
    border-radius: 6px !important;
    padding: 1px 6px !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }

  /* pre 容器单层优雅微光半透明，内部 pre code 100% 透明，彻底杜绝流式打字与命令输出重绘卡顿 */
  pre, [class*="group/run-command"] {
    background: rgba(18, 14, 24, 0.75) !important;
    background-color: rgba(18, 14, 24, 0.75) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.22) !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
    transform: translate3d(0, 0, 0) !important;
  }
  pre code,
  pre div:not([data-ag-prism-code-sticky="1"]):not([data-antigravity-prism-owned="1"]),
  pre span:not([data-antigravity-prism-owned="1"]) {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* 9. 聊天区 Hover 纯净化：无背景杂色，无边框厚度挤压（排除 Prism 自建控件与代码块吸顶顶栏） */
  div[class*="mx-auto w-full"] *:not([data-antigravity-prism-owned="1"]):not([data-ag-prism-code-sticky="1"]):hover,
  div[class*="md-table-bleed"] *:not([data-antigravity-prism-owned="1"]):not([data-ag-prism-code-sticky="1"]):hover,
  div[class*="group/user-input-step"] *:not([data-antigravity-prism-owned="1"]):hover,
  button.group.flex.items-center.gap-1:hover,
  button[data-testid="thinking-collapsible-trigger"]:hover,
  button[data-testid="worked-for-collapsible"]:hover,
  .artifact-card:hover, div[class*="artifact-card"]:hover {
    background: transparent !important;
    background-color: transparent !important;
    border-color: transparent !important;
    outline: none !important;
    box-shadow: none !important;
  }

  button.group.flex.items-center.gap-1,
  button[data-testid="thinking-collapsible-trigger"],
  button[data-testid="worked-for-collapsible"] {
    background: transparent !important;
    background-color: transparent !important;
    border: none !important;
    color: #ffffff !important;
  }
  button.group.flex.items-center.gap-1 *,
  button[data-testid="thinking-collapsible-trigger"] *,
  button[data-testid="worked-for-collapsible"] * {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }

  /* 10. 交互问答（Ask Question / Permission 弹窗）选项卡片：零模糊高性能微光 */
  div[class*="rounded-2xl"][class*="bg-card-border"],
  div[class*="bg-card"][class*="rounded-"] {
    background: rgba(18, 14, 24, 0.75) !important;
    background-color: rgba(18, 14, 24, 0.75) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.22) !important;
    border-radius: 16px !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25) !important;
  }
  div[class*="bg-card-border"] span,
  div[class*="bg-card-border"] p,
  div[class*="bg-card-border"] h3,
  div[class*="bg-card-border"] [class*="text-foreground"] {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }

  div[class*="bg-card-border"] textarea[class*="font-mono"],
  textarea[aria-label="Edit permission target"] {
    background: rgba(18, 14, 24, 0.55) !important;
    background-color: rgba(18, 14, 24, 0.55) !important;
    border: 1px solid rgba(255, 222, 190, 0.22) !important;
    color: #ffffff !important;
    border-radius: 8px !important;
  }

  /* 选项盒模型常态锁定 1px 柔和边框，轻透毛玻璃 */
  label[for*="ask-opt-"],
  label:has(input[name*="ask-question"]),
  [role="radiogroup"] label,
  div[class*="bg-card-border"] [role="radiogroup"] label,
  div[class*="bg-card-border"] label {
    background: rgba(20, 15, 26, 0.40) !important;
    background-color: rgba(20, 15, 26, 0.40) !important;
    background-image: none !important;
    border: 1px solid rgba(255, 230, 205, 0.18) !important;
    border-radius: 10px !important;
    box-shadow: inset 0 0 0 1px rgba(255, 230, 205, 0.18) !important;
    box-sizing: border-box !important;
    transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1) !important;
    cursor: pointer !important;
  }

  /* 未选中状态徽标与文字 */
  label[for*="ask-opt-"] div[class*="bg-border"],
  label:has(input[name*="ask-question"]) div[class*="bg-border"],
  [role="radiogroup"] label div[class*="bg-border"],
  div[class*="bg-card-border"] label div[class*="bg-border"] {
    background: rgba(255, 255, 255, 0.12) !important;
    background-color: rgba(255, 255, 255, 0.12) !important;
    background-image: none !important;
    border: 1px solid rgba(255, 225, 195, 0.22) !important;
    box-shadow: none !important;
    border-radius: 6px !important;
    transition: all 0.18s ease !important;
  }
  label[for*="ask-opt-"] div[class*="bg-border"] span,
  label:has(input[name*="ask-question"]) div[class*="bg-border"] span,
  [role="radiogroup"] label div[class*="bg-border"] span,
  div[class*="bg-card-border"] label div[class*="bg-border"] span {
    color: rgba(255, 245, 235, 0.75) !important;
    font-weight: 600 !important;
    text-shadow: none !important;
  }
  label[for*="ask-opt-"] span,
  label:has(input[name*="ask-question"]) span,
  [role="radiogroup"] label span,
  div[class*="bg-card-border"] label span {
    color: rgba(255, 255, 255, 0.90) !important;
    font-weight: 400 !important;
    text-shadow: none !important;
  }

  /* 选项 Hover：柔暖香槟金微光高亮 */
  label[for*="ask-opt-"]:not(:has(input:checked)):not(.bg-secondary):hover,
  label:has(input[name*="ask-question"]):not(:has(input:checked)):not(.bg-secondary):hover,
  [role="radiogroup"] label:not(:has(input:checked)):not(.bg-secondary):hover,
  div[class*="bg-card-border"] [role="radiogroup"] label:not(:has(input:checked)):not(.bg-secondary):hover,
  div[class*="bg-card-border"] label:not(:has(input:checked)):not(.bg-secondary):hover {
    background: ${hoverGlass} !important;
    background-color: ${hoverGlass} !important;
    border: 1px solid rgba(255, 222, 190, 0.50) !important;
    box-shadow: inset 0 0 0 1px rgba(255, 222, 190, 0.50), 0 0 14px rgba(255, 200, 140, 0.20) !important;
  }
  label[for*="ask-opt-"]:not(:has(input:checked)):not(.bg-secondary):hover div[class*="bg-border"] span,
  label:has(input[name*="ask-question"]):not(:has(input:checked)):not(.bg-secondary):hover div[class*="bg-border"] span,
  [role="radiogroup"] label:not(:has(input:checked)):not(.bg-secondary):hover div[class*="bg-border"] span,
  div[class*="bg-card-border"] label:not(:has(input:checked)):not(.bg-secondary):hover div[class*="bg-border"] span {
    color: #ffffff !important;
  }

  /* 选项 选中态 (Selected)：琥珀暖金微光与清晰发光光晕 */
  label[for*="ask-opt-"]:has(input:checked),
  label[for*="ask-opt-"].bg-secondary,
  label[for*="ask-opt-"][data-state="checked"],
  label[for*="ask-opt-"][aria-checked="true"],
  label:has(input[name*="ask-question"]:checked),
  label:has(input[type="radio"]:checked),
  label:has(input[type="checkbox"]:checked),
  [role="radiogroup"] label:has(input:checked),
  [role="radiogroup"] label.bg-secondary,
  [role="radiogroup"] label[data-state="checked"],
  [role="radiogroup"] label[aria-checked="true"],
  [role="radiogroup"] label[data-active="true"],
  div[class*="bg-card-border"] label:has(input:checked),
  div[class*="bg-card-border"] label.bg-secondary,
  div[class*="bg-card-border"] label[data-state="checked"],
  div[class*="bg-card-border"] label[aria-checked="true"] {
    background: linear-gradient(90deg, rgba(245, 158, 11, 0.48), rgba(217, 119, 6, 0.32)) !important;
    background-color: rgba(230, 140, 30, 0.38) !important;
    border: 1.5px solid rgba(255, 235, 205, 0.95) !important;
    border-radius: 10px !important;
    box-shadow: 0 0 24px rgba(245, 158, 11, 0.65), inset 4px 0 0 0 ${amberAccent}, inset 0 0 0 1.5px rgba(255, 235, 205, 0.95), inset 0 0 14px rgba(255, 215, 160, 0.40) !important;
  }

  /* 选中态内部序号徽标：璀璨琥珀暖金 */
  label[for*="ask-opt-"]:has(input:checked) div[class*="bg-border"],
  label[for*="ask-opt-"].bg-secondary div[class*="bg-border"],
  label:has(input[name*="ask-question"]:checked) div[class*="bg-border"],
  label:has(input[type="radio"]:checked) div[class*="bg-border"],
  label:has(input[type="checkbox"]:checked) div[class*="bg-border"],
  [role="radiogroup"] label:has(input:checked) div[class*="bg-border"],
  [role="radiogroup"] label.bg-secondary div[class*="bg-border"],
  [role="radiogroup"] label[data-state="checked"] div[class*="bg-border"],
  [role="radiogroup"] label[aria-checked="true"] div[class*="bg-border"],
  div[class*="bg-card-border"] label:has(input:checked) div[class*="bg-border"],
  div[class*="bg-card-border"] label.bg-secondary div[class*="bg-border"],
  div[class*="bg-card-border"] label[data-state="checked"] div[class*="bg-border"] {
    background: linear-gradient(135deg, #fbbf24, #d97706) !important;
    background-color: #d97706 !important;
    border: 1.5px solid #ffffff !important;
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.8), 0 2px 6px rgba(0, 0, 0, 0.5) !important;
  }
  label[for*="ask-opt-"]:has(input:checked) div[class*="bg-border"] span,
  label[for*="ask-opt-"].bg-secondary div[class*="bg-border"] span,
  label:has(input[name*="ask-question"]:checked) div[class*="bg-border"] span,
  label:has(input[type="radio"]:checked) div[class*="bg-border"] span,
  label:has(input[type="checkbox"]:checked) div[class*="bg-border"] span,
  [role="radiogroup"] label:has(input:checked) div[class*="bg-border"] span,
  [role="radiogroup"] label.bg-secondary div[class*="bg-border"] span,
  [role="radiogroup"] label[data-state="checked"] div[class*="bg-border"] span,
  [role="radiogroup"] label[aria-checked="true"] div[class*="bg-border"] span,
  div[class*="bg-card-border"] label:has(input:checked) div[class*="bg-border"] span,
  div[class*="bg-card-border"] label.bg-secondary div[class*="bg-border"] span {
    color: #ffffff !important;
    font-weight: 800 !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7) !important;
  }

  /* 选中态文字纯白加粗，带立体阴影 */
  label[for*="ask-opt-"]:has(input:checked) span,
  label[for*="ask-opt-"].bg-secondary span,
  label:has(input[name*="ask-question"]:checked) span,
  label:has(input[type="radio"]:checked) span,
  label:has(input[type="checkbox"]:checked) span,
  [role="radiogroup"] label:has(input:checked) span,
  [role="radiogroup"] label.bg-secondary span,
  [role="radiogroup"] label[data-state="checked"] span,
  [role="radiogroup"] label[aria-checked="true"] span,
  div[class*="bg-card-border"] label:has(input:checked) span,
  div[class*="bg-card-border"] label.bg-secondary span {
    color: #ffffff !important;
    font-weight: 700 !important;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9) !important;
  }

  label[for*="ask-opt-"] textarea,
  [role="radiogroup"] label textarea {
    background: transparent !important;
    color: #ffffff !important;
    border: none !important;
  }
  label[for*="ask-opt-"] textarea::placeholder,
  [role="radiogroup"] label textarea::placeholder {
    color: rgba(255, 240, 225, 0.65) !important;
  }

  /* 11. 正文文字与次级文字排版加固（杜绝日光背景下发虚发飘） */
  .text-foreground, [class*="text-foreground"],
  [class*="leading-relaxed"] p, [class*="leading-relaxed"] li,
  [class*="leading-relaxed"] h1, [class*="leading-relaxed"] h2,
  [class*="leading-relaxed"] h3, [class*="leading-relaxed"] h4 {
    color: #ffffff !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.90), 0 0 1px rgba(0, 0, 0, 0.75) !important;
  }

  /* 次级说明文字从暗灰强制提亮为暖白/浅米白 */
  .text-muted-foreground, [class*="text-muted-foreground"],
  .text-secondary-foreground, [class*="text-secondary-foreground"],
  span.text-xs, p.text-xs {
    color: rgba(255, 242, 232, 0.88) !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.80) !important;
  }

  /* =========================================================================
     12. 右侧辅助窗口（Auxiliary Pane / 文件查看 / 评审 / 终端 / 工件）
     与左侧边栏完全一致的轻透磨砂毛玻璃视觉；未弹出时完全透明，绝不污染中间工作区
     ========================================================================= */
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]),
  div[data-pane-id]:not([data-pane-id="pane-1"]) {
    background: rgba(18, 14, 24, 0.65) !important;
    background-color: rgba(18, 14, 24, 0.65) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border-left: 1px solid rgba(255, 222, 190, 0.18) !important;
    box-shadow: -2px 0 16px rgba(0, 0, 0, 0.20) !important;
    transform: translate3d(0, 0, 0) !important;
    contain: paint !important;
  }

  /* 辅助窗格内部多层容器全部保持透明，杜绝多层叠加导致的黑色死块 */
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) div:not([class*="bg-border"]):not(button):not(pre):not(code) {
    background: transparent !important;
    background-color: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* 辅助窗格内部顶部 Tab 栏 */
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) div.shrink-0 {
    background: transparent !important;
    border-bottom: 1px solid rgba(255, 222, 190, 0.15) !important;
  }

  /* 辅助窗格内部标签按钮 */
  [data-tooltip-id*="aux-tab"] {
    color: rgba(255, 245, 235, 0.88) !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  [data-tooltip-id*="aux-tab"]:hover,
  [data-tooltip-id*="aux-tab"][data-active="true"],
  [data-tooltip-id*="aux-tab"][aria-selected="true"],
  [data-tooltip-id*="aux-tab"].bg-muted {
    background: ${hoverGlass} !important;
    color: #ffffff !important;
  }

  /* 辅助窗格内部所有文字与正文 */
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) p,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) span,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) h1,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) h2,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) h3,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) li {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8) !important;
  }

  /* 辅助窗格内部代码、文件卡片、变更列表：轻透微光，杜绝深黑死块 */
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) pre,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) code,
  .relative.z-0.flex-1.flex.min-h-0.h-full > .relative.flex.w-full.h-full.outline-none > div:has([data-tooltip-id*="aux-tab"]) [class*="rounded"] {
    background: rgba(255, 220, 190, 0.08) !important;
    background-color: rgba(255, 220, 190, 0.08) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(255, 222, 190, 0.16) !important;
  }

  /* 左右窗格拖拽分割线 Handle */
  div.bg-border.flex-shrink-0.relative.z-30 {
    background: rgba(255, 222, 190, 0.22) !important;
    transition: background 0.2s ease, box-shadow 0.2s ease !important;
  }
  div.bg-border.flex-shrink-0.relative.z-30:hover {
    background: rgba(245, 158, 11, 0.80) !important;
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.6) !important;
  }

  /* =========================================================================
     13. 弹窗、设置模态框、悬浮卡片 (Hover Card / Tooltip) 与下拉菜单
     高不透明度深邃磨砂底色 + 全屏背景柔焦压暗，彻底隔绝底层聊天文字穿透，保证极佳阅读性
     ========================================================================= */
  html body .settings-modal-backdrop,
  html body [data-radix-portal] > div[class*="backdrop"],
  html body [data-radix-portal] > div[class*="fixed"][class*="inset-0"]:not([role="dialog"]),
  html body div[class*="fixed"][class*="inset-0"][class*="bg-black"],
  html body div[class*="fixed"][class*="inset-0"][class*="z-50"]:has([role="dialog"]),
  html body div[class*="fixed"][class*="inset-0"]:has(div[class*="overflow-hidden"][class*="rounded-"]) {
    background: rgba(8, 6, 14, 0.62) !important;
    background-color: rgba(8, 6, 14, 0.62) !important;
    backdrop-filter: blur(8px) !important;
    -webkit-backdrop-filter: blur(8px) !important;
  }

  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body div[role="dialog"][class*="overflow-hidden"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body div[aria-modal="true"][class*="overflow-hidden"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body div[role="dialog"].bg-background:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body div[aria-modal="true"].bg-background:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  html body .settings-modal-container,
  html body div[class*="settings-modal-container"],
  html body div[class*="modal-container"],
  html body div[class*="fixed"][class*="inset-0"] > div[class*="overflow-hidden"][class*="rounded-"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) {
    background: rgba(18, 15, 24, 0.92) !important;
    background-color: rgba(18, 15, 24, 0.92) !important;
    backdrop-filter: blur(32px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(32px) saturate(140%) !important;
    border: 1px solid rgba(255, 222, 190, 0.30) !important;
    border-radius: 16px !important;
    box-shadow: 0 24px 72px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
  }

  /* 设置弹窗内部左侧导航与分割线：清晰分区层次 */
  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) div[class*="bg-sidebar"],
  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) div[class*="border-r"],
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) div[class*="border-r"],
  html body div[class*="fixed"][class*="inset-0"] > div[class*="overflow-hidden"][class*="rounded-"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) div[class*="border-r"] {
    background: rgba(12, 10, 18, 0.55) !important;
    background-color: rgba(12, 10, 18, 0.55) !important;
    border-color: rgba(255, 222, 190, 0.18) !important;
  }

  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) *,
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) * {
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.60) !important;
  }

  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) button,
  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) [role="button"],
  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) select,
  html body [role="dialog"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) input,
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) button,
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) select,
  html body [aria-modal="true"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) input {
    color: #ffffff !important;
  }

  /* 下拉菜单、浮层、Popover、以及 HoverCard / Tooltip（严格排除 Prism 浮层） */
  [role="tooltip"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  [data-radix-tooltip-content],
  [data-radix-hover-card-content],
  [data-radix-popper-content-wrapper] > div,
  [role="menu"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  [role="listbox"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  [data-radix-menu-content],
  [data-radix-select-content],
  div[class*="popover"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *),
  div[class*="dropdown"]:not([data-antigravity-prism-owned="1"]):not(#antigravity-prism-root *) {
    background: rgba(24, 18, 30, 0.88) !important;
    background-color: rgba(24, 18, 30, 0.88) !important;
    backdrop-filter: blur(28px) saturate(140%) !important;
    -webkit-backdrop-filter: blur(28px) saturate(140%) !important;
    border: 1px solid rgba(255, 222, 190, 0.28) !important;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45) !important;
    border-radius: 10px !important;
  }

  [role="tooltip"] *,
  [data-radix-tooltip-content] *,
  [data-radix-hover-card-content] * {
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85) !important;
  }

  /* 14. 细滚动条：柔暖琥珀金滑块 */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: rgba(255, 200, 140, 0.45);
    border-radius: 3px;
  }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255, 215, 165, 0.75); }
  `;
}

async function main() {
  const options = parseArgs();

  // 1. 解析主题或自定义壁纸参数
  let bgBase64 = "";
  let themeName = options.name;
  let tagline = options.tagline;
  let focusX = options.focusX;
  let focusY = options.focusY;
  let prismEnabled = options.prism;
  let perfMode = options.perfMode;
  let savedPrismMeta = {};

  // 若未指定主题或图片，优先尝试读取已激活的主题配置（含 Prism 开关与性能模式）
  const activeThemePath = path.join(__dirname, "../active_theme.json");
  if (fs.existsSync(activeThemePath)) {
    try {
      const activeMeta = JSON.parse(fs.readFileSync(activeThemePath, "utf8"));
      if (activeMeta && activeMeta.prism && typeof activeMeta.prism === "object") {
        savedPrismMeta = activeMeta.prism;
      }
      if (!options.theme && !options.image && activeMeta && (activeMeta.theme || activeMeta.image)) {
        if (activeMeta.theme) options.theme = activeMeta.theme;
        if (activeMeta.image) options.image = activeMeta.image;
        if (activeMeta.name) themeName = activeMeta.name;
        if (activeMeta.tagline) tagline = activeMeta.tagline;
        if (activeMeta.focusX != null && !options.focusXExplicit) focusX = activeMeta.focusX;
        if (activeMeta.focusY != null && !options.focusYExplicit) focusY = activeMeta.focusY;
        if (activeMeta.blur != null && !options.blurExplicit) options.blur = activeMeta.blur;
        if (activeMeta.opacity != null && !options.opacityExplicit) options.opacity = activeMeta.opacity;
        if (!options.prismExplicit && typeof activeMeta.prism?.enabled === "boolean") {
          prismEnabled = activeMeta.prism.enabled;
        }
        if (!options.perfModeExplicit && (activeMeta.prism?.perfMode === "balanced" || activeMeta.prism?.perfMode === "performance")) {
          perfMode = activeMeta.prism.perfMode;
        }
      }
    } catch (e) {}
  }

  if (options.theme) {
    const themeDir = path.resolve(__dirname, "../themes", options.theme);
    if (!fs.existsSync(themeDir)) {
      console.error(`❌ 未找到主题目录: ${themeDir}`);
      process.exit(1);
    }
    const themeJsonPath = path.join(themeDir, "theme.json");
    const bgPath = path.join(themeDir, "background.jpg");
    if (!fs.existsSync(bgPath)) {
      console.error(`❌ 主题目录下未找到 background.jpg: ${bgPath}`);
      process.exit(1);
    }
    const meta = fs.existsSync(themeJsonPath) ? JSON.parse(fs.readFileSync(themeJsonPath, "utf8")) : {};
    themeName = meta.name || options.theme;
    tagline = meta.tagline || tagline;
    if (!options.focusXExplicit) focusX = meta.art?.focusX ?? focusX;
    if (!options.focusYExplicit) focusY = meta.art?.focusY ?? focusY;
    bgBase64 = fs.readFileSync(bgPath).toString("base64");
  } else if (options.image) {
    const imgPath = path.resolve(options.image);
    if (!fs.existsSync(imgPath)) {
      console.error(`❌ 未找到指定壁纸文件: ${imgPath}`);
      process.exit(1);
    }
    bgBase64 = fs.readFileSync(imgPath).toString("base64");
  } else {
    // 默认回退到 arina-hashimoto 预设主题
    const defaultDir = path.resolve(__dirname, "../themes/arina-hashimoto");
    if (fs.existsSync(defaultDir)) {
      const meta = JSON.parse(fs.readFileSync(path.join(defaultDir, "theme.json"), "utf8"));
      options.theme = "arina-hashimoto";
      themeName = meta.name;
      tagline = meta.tagline;
      if (!options.focusXExplicit) focusX = meta.art?.focusX ?? 0.72;
      if (!options.focusYExplicit) focusY = meta.art?.focusY ?? 0.45;
      bgBase64 = fs.readFileSync(path.join(defaultDir, "background.jpg")).toString("base64");
    } else {
      console.error("❌ 请通过 --theme 或 --image 参数指定换肤壁纸");
      process.exit(1);
    }
  }

  const bgDataUri = `data:image/jpeg;base64,${bgBase64}`;
  const css = generateCss({
    bgDataUri,
    focusX,
    focusY,
    blur: options.blur,
    opacity: options.opacity
  });

  // 扫描本地预设主题清单，组装 Prism 光学套件配置（透传光学试管与像素伙伴特性）
  const localThemes = scanLocalThemes();
  const savedFeatures = savedPrismMeta && typeof savedPrismMeta.features === "object" ? savedPrismMeta.features : {};
  const prismConfig = {
    enabled: prismEnabled,
    perfMode,
    perfModeExplicit: Boolean(options.perfModeExplicit),
    codeFoldMinLines: 48,
    petAuroraMode: savedPrismMeta.petAuroraMode === "always" ? "always" : "auto",
    habitatPropMode:
      typeof savedPrismMeta.habitatPropMode === "string" && savedPrismMeta.habitatPropMode.trim()
        ? savedPrismMeta.habitatPropMode.trim()
        : "auto",
    features: {
      codeFold: savedFeatures.codeFold !== false,
      outlineNav: savedFeatures.outlineNav !== false,
      contextMenu: savedFeatures.contextMenu !== false,
      streamInk: savedFeatures.streamInk !== false,
      smoothCaret: savedFeatures.smoothCaret !== false,
      controlPanel: true,
      motion: savedFeatures.motion !== false,
      opticalVial: savedFeatures.opticalVial !== false,
      pixelPets: savedFeatures.pixelPets !== false,
      habitatProps: savedFeatures.habitatProps !== false
    },
    theme: {
      id: options.theme || "custom",
      name: themeName,
      tagline,
      accentColor: "#f59e0b",
      warmBorder: "rgba(255, 222, 190, 0.24)",
      hoverGlass: "rgba(255, 215, 175, 0.18)",
      scrimOpacity: 0,
      opacity: options.opacity
    },
    themes: localThemes
  };

  const zhTranslatorCode = readZhTranslatorScript();
  const prismScriptCode = prismEnabled
    ? buildPrismInjectScript(prismConfig)
    : buildPrismCleanupScript();

  // 2. 连接 CDP 并筛选合法宿主交互窗口
  const port = options.port || detectPort();
  console.log(`📡 正在探测 Antigravity CDP 调试端口: ${port}...`);

  let targets;
  try {
    targets = await getTargets(port);
  } catch (e) {
    console.error(`❌ 无法连接到端口 ${port}。请确认 Antigravity 2.0 桌面端正在运行。`);
    process.exit(1);
  }

  const pages = selectEligiblePages(targets);
  if (pages.length === 0) {
    console.error(`❌ 端口 ${port} 上未找到合法的 Antigravity 交互窗口。`);
    process.exit(1);
  }

  // 3. 向全部合法窗口注入毛玻璃皮肤、新版剪枝汉化与 Prism 核心引擎
  const payload = JSON.stringify({ css, themeName, tagline });
  let injectedCount = 0;
  let prismMountedCount = 0;

  for (const page of pages) {
    try {
      console.log(`🎯 命中交互窗口:「${page.title || page.url}」`);
      const res = await evalInPage(page.webSocketDebuggerUrl, `(() => {
        const data = ${payload};

        if (!document.body || !document.head) {
          return { success: false, notReady: true };
        }

        // 清理聊天容器上的历史内联样式
        const chatContainers = document.querySelectorAll('div[class*="mx-auto"], div[class*="md-table-bleed"] > div');
        chatContainers.forEach(el => {
          if (el.getAttribute("style")) el.removeAttribute("style");
        });

        // 1. 移除旧版皮肤与历史测试样式节点
        const staleIds = [
          "antigravity-dream-skin-style",
          "patch-shell-canvas",
          "test-fix-style",
          "test-sticky-shield",
          "clean-sticky-style",
          "antigravity-dream-skin-bg",
          "dream-skin-watermark"
        ];
        for (const id of staleIds) {
          const node = document.getElementById(id);
          if (node) node.remove();
        }

        // 2. 注入独立合成层全景壁纸
        const bgDiv = document.createElement("div");
        bgDiv.id = "antigravity-dream-skin-bg";
        document.body.prepend(bgDiv);

        // 3. 注入暖金单层毛玻璃样式表
        const styleEl = document.createElement("style");
        styleEl.id = "antigravity-dream-skin-style";
        styleEl.textContent = data.css;
        document.head.appendChild(styleEl);

        return {
          success: true,
          bg: Boolean(document.getElementById("antigravity-dream-skin-bg")),
          style: Boolean(document.getElementById("antigravity-dream-skin-style")),
          hasZh: Boolean(document.getElementById("antigravity-zh-localization-marker"))
        };
      })()`);

      if (res && res.success) {
        injectedCount++;

        // 4. 挂载新版带短路剪枝与 RAF 批处理的中文汉化引擎（替代旧版全页未剪枝 observer）
        if (!res.hasZh && zhTranslatorCode) {
          try {
            await evalInPage(page.webSocketDebuggerUrl, zhTranslatorCode);
          } catch (zhErr) {
            console.warn(`⚠️ 窗口「${page.title}」汉化引擎挂载跳过:`, zhErr.message);
          }
        }

        // 5. 按开关热注入或无损卸载 Obsidian Prism 核心套件
        try {
          const prismRes = await evalInPage(page.webSocketDebuggerUrl, prismScriptCode);
          if (prismEnabled && prismRes && prismRes.success) {
            prismMountedCount++;
          }
        } catch (prismErr) {
          console.warn(`⚠️ 窗口「${page.title}」Prism 套件处理异常:`, prismErr.message);
        }
      }
    } catch (e) {
      console.error(`⚠️ 窗口「${page.title}」注入跳过:`, e.message);
    }
  }

  if (injectedCount > 0) {
    const prismSummary = prismEnabled
      ? `Prism v${PRISM_ENGINE_VERSION} 已启用（模式: ${perfMode}，命中 ${prismMountedCount}/${injectedCount} 窗口）`
      : "Prism 已禁用并清理";
    console.log(`✨ 换肤成功！已注入主题:【${themeName}】（标语: ${tagline}）| ${prismSummary}`);

    // 持久化当前激活的主题与 Prism 配置，供后台守护进程开机/重启自动保真
    const activeThemePath = path.join(__dirname, "../active_theme.json");
    try {
      fs.writeFileSync(activeThemePath, JSON.stringify({
        theme: options.theme,
        image: options.image,
        name: themeName,
        tagline: tagline,
        focusX,
        focusY,
        blur: options.blur,
        opacity: options.opacity,
        prism: {
          enabled: prismEnabled,
          perfMode,
          version: PRISM_ENGINE_VERSION,
          petAuroraMode: prismConfig.petAuroraMode,
          habitatPropMode: prismConfig.habitatPropMode,
          features: prismConfig.features
        },
        enabled: true,
        updatedAt: new Date().toISOString()
      }, null, 2));
    } catch (e) {}
  } else {
    console.error("❌ 注入失败，页面可能正在加载中。");
    process.exitCode = 1;
  }
}

main().catch(err => {
  console.error("❌ 执行失败:", err);
  process.exit(1);
});
