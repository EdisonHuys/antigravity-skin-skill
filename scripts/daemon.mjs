import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import {
  PRISM_ENGINE_VERSION,
  buildPrismInjectScript,
  buildPrismCleanupScript
} from "./prism_engine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// 探测可用的 WebSocket 实现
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
  return null;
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

// 筛选并按宿主优先级排序目标窗口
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

// 扫描本地可用预设主题元数据（供 Prism 控制面板热补丁时透传）
function scanLocalThemes() {
  const themesDir = path.resolve(__dirname, "../themes");
  if (!fs.existsSync(themesDir)) return [];
  const result = [];
  try {
    const entries = fs.readdirSync(themesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const themeDir = path.join(themesDir, entry.name);
      if (!fs.existsSync(path.join(themeDir, "background.jpg"))) continue;
      let meta = {};
      const metaPath = path.join(themeDir, "theme.json");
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
    req.setTimeout(1500, () => {
      req.destroy();
      reject(new Error("Timeout"));
    });
  });
}

// 通过 CDP 在目标页面执行表达式并带超时保护
async function evalInPage(wsUrl, expression, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let settled = false;
    let id = 1;

    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch (e) {}
      if (err) reject(err);
      else resolve(val);
    };

    const timer = setTimeout(() => {
      finish(new Error("WS Timeout"));
    }, timeoutMs);

    const onOpen = () => {
      try {
        ws.send(JSON.stringify({
          id: id++,
          method: "Runtime.evaluate",
          params: {
            expression,
            returnByValue: true,
            awaitPromise: true
          }
        }));
      } catch (err) {
        finish(err);
      }
    };

    const onMessage = (eventOrData) => {
      const data = eventOrData?.data !== undefined ? eventOrData.data : eventOrData;
      try {
        const msg = JSON.parse(data.toString());
        if (msg.id === 1) {
          if (msg.error) {
            finish(new Error(msg.error.message || "CDP Error"));
          } else if (msg.result?.exceptionDetails) {
            finish(new Error(msg.result.exceptionDetails.text || "Page Exception"));
          } else {
            finish(null, msg.result?.result?.value);
          }
        }
      } catch (err) {
        finish(err);
      }
    };

    const onError = (err) => {
      finish(err instanceof Error ? err : new Error("WS Error"));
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

// 巡检页面内皮肤、汉化与 Prism 引擎的实时挂载状态
async function checkStateInPage(wsUrl) {
  const defaultState = {
    hasSkin: false,
    hasZh: false,
    hasPrism: false,
    hasAnyPrismResidue: false,
    prismVersion: null
  };
  try {
    const val = await evalInPage(
      wsUrl,
      `(() => {
        const styleEl = document.getElementById("antigravity-prism-style");
        const rootEl = document.getElementById("antigravity-prism-root");
        const ver = document.documentElement ? document.documentElement.getAttribute("data-antigravity-prism-version") : null;
        return {
          hasSkin: Boolean(document.getElementById("antigravity-dream-skin-style")),
          hasZh: Boolean(document.getElementById("antigravity-zh-localization-marker")),
          hasPrism: Boolean(styleEl && rootEl),
          hasAnyPrismResidue: Boolean(styleEl || rootEl || ver),
          prismVersion: ver || null
        };
      })()`,
      2000
    );
    return val || defaultState;
  } catch (e) {
    throw e;
  }
}

let cachedZhScript = null;
function getZhScript() {
  if (cachedZhScript) return cachedZhScript;
  const zhScriptPath = path.join(__dirname, "zh_translator.js");
  if (fs.existsSync(zhScriptPath)) {
    try {
      cachedZhScript = fs.readFileSync(zhScriptPath, "utf8");
    } catch (e) {}
  }
  return cachedZhScript;
}

async function injectZhInPage(wsUrl) {
  const zhCode = getZhScript();
  if (!zhCode) return;
  try {
    await evalInPage(wsUrl, zhCode, 4000);
    console.log(`[Daemon ${new Date().toLocaleTimeString()}] 🌐 自动为活动窗口热注入中文汉化引擎！`);
  } catch (e) {}
}

// 构建供 Prism 热补丁使用的配置对象（支持光学试管与像素伙伴配置透传）
function buildDaemonPrismConfig(themeConfig, perfMode) {
  const savedPrism = themeConfig && typeof themeConfig.prism === "object" ? themeConfig.prism : {};
  const savedFeatures = savedPrism && typeof savedPrism.features === "object" ? savedPrism.features : {};
  return {
    enabled: true,
    perfMode,
    codeFoldMinLines: 48,
    petAuroraMode: savedPrism.petAuroraMode === "always" ? "always" : "auto",
    habitatPropMode:
      typeof savedPrism.habitatPropMode === "string" && savedPrism.habitatPropMode.trim()
        ? savedPrism.habitatPropMode.trim()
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
      id: themeConfig.theme || "custom",
      name: themeConfig.name || themeConfig.theme || "自定义主题",
      tagline: themeConfig.tagline || "",
      accentColor: "#f59e0b",
      warmBorder: "rgba(255, 222, 190, 0.24)",
      hoverGlass: "rgba(255, 215, 175, 0.18)",
      scrimOpacity: 0,
      opacity: themeConfig.opacity ?? 0.18
    },
    themes: scanLocalThemes()
  };
}

// 唤醒 apply_skin.mjs 执行完整皮肤与 Prism 注入（兼容 Windows/macOS，隐藏子进程黑框）
function runApplySkin(themeConfig) {
  return new Promise((resolve) => {
    const args = [path.join(__dirname, "apply_skin.mjs")];
    if (themeConfig.theme) {
      args.push("--theme", themeConfig.theme);
    } else if (themeConfig.image) {
      args.push("--image", themeConfig.image);
      if (themeConfig.name) args.push("--name", themeConfig.name);
      if (themeConfig.tagline) args.push("--tagline", themeConfig.tagline);
      if (themeConfig.focusX != null) args.push("--focus-x", String(themeConfig.focusX));
      if (themeConfig.focusY != null) args.push("--focus-y", String(themeConfig.focusY));
    } else {
      args.push("--theme", "pink-hanfu");
    }
    if (themeConfig.blur != null) args.push("--blur", String(themeConfig.blur));
    if (themeConfig.opacity != null) args.push("--opacity", String(themeConfig.opacity));

    const wantPrism = themeConfig.prism?.enabled !== false;
    const perfMode = themeConfig.prism?.perfMode === "performance" ? "performance" : "balanced";
    args.push(wantPrism ? "--prism" : "--no-prism");
    args.push("--perf-mode", perfMode);

    console.log(`[Daemon ${new Date().toLocaleTimeString()}] 🚀 自动唤醒并注入主题: ${themeConfig.theme || themeConfig.name || "pink-hanfu"} (Prism: ${wantPrism ? perfMode : "关闭"})`);
    const proc = spawn(process.execPath, args, {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true
    });
    proc.stdout?.on("data", (d) => {
      try { process.stdout?.write(d); } catch (e) {}
    });
    proc.stderr?.on("data", (d) => {
      try { process.stderr?.write(d); } catch (e) {}
    });
    proc.on("close", resolve);
    proc.on("error", (err) => {
      console.error("[Daemon] 注入进程异常:", err);
      resolve();
    });
  });
}

process.on("uncaughtException", (err) => {
  try { console.error("[Daemon UncaughtException]:", err); } catch (e) {}
});
process.on("unhandledRejection", (err) => {
  try { console.error("[Daemon UnhandledRejection]:", err); } catch (e) {}
});

let isInjecting = false;

async function checkAndApply() {
  if (isInjecting) return;

  const activeThemePath = path.join(__dirname, "../active_theme.json");
  let themeConfig = { theme: "pink-hanfu", enabled: true, prism: { enabled: true, perfMode: "balanced" } };

  if (fs.existsSync(activeThemePath)) {
    try {
      themeConfig = JSON.parse(fs.readFileSync(activeThemePath, "utf8"));
    } catch (e) {}
  }

  // 尊重还原/关闭状态
  if (themeConfig.enabled === false) return;

  const wantPrism = themeConfig.prism?.enabled !== false;
  const perfMode = themeConfig.prism?.perfMode === "performance" ? "performance" : "balanced";

  const port = detectPort();
  if (!port) return;

  try {
    const targets = await getTargets(port);
    const pages = selectEligiblePages(targets);

    for (const page of pages) {
      try {
        const state = await checkStateInPage(page.webSocketDebuggerUrl);

        if (!state.hasZh) {
          await injectZhInPage(page.webSocketDebuggerUrl);
        }

        if (!state.hasSkin) {
          isInjecting = true;
          try {
            await runApplySkin(themeConfig);
            await new Promise((r) => setTimeout(r, 1000));
          } finally {
            isInjecting = false;
          }
          break;
        }

        // 皮肤已就绪时，按配置状态巡检并热补丁/清理 Prism 引擎
        if (wantPrism && (!state.hasPrism || state.prismVersion !== PRISM_ENGINE_VERSION)) {
          isInjecting = true;
          try {
            const prismConfig = buildDaemonPrismConfig(themeConfig, perfMode);
            await evalInPage(page.webSocketDebuggerUrl, buildPrismInjectScript(prismConfig), 5000);
            console.log(`[Daemon ${new Date().toLocaleTimeString()}] 💎 自动为窗口热补丁 Prism v${PRISM_ENGINE_VERSION} (${perfMode})`);
          } catch (e) {
            console.error("[Daemon] Prism 热补丁跳过:", e.message);
          } finally {
            isInjecting = false;
          }
        } else if (!wantPrism && state.hasAnyPrismResidue) {
          isInjecting = true;
          try {
            await evalInPage(page.webSocketDebuggerUrl, buildPrismCleanupScript(), 4000);
            console.log(`[Daemon ${new Date().toLocaleTimeString()}] 🧹 按配置自动清理残留的 Prism 引擎`);
          } catch (e) {
            console.error("[Daemon] Prism 清理跳过:", e.message);
          } finally {
            isInjecting = false;
          }
        }
      } catch (e) {
        // 页面加载中或尚未就绪，等待下轮巡检
      }
    }
  } catch (e) {
    // 端口忙或应用正在重启
  }
}

console.log(`[Daemon ${new Date().toLocaleTimeString()}] 🌸 Antigravity Skin + Prism 自动常驻守护进程已启动，正在监控应用启动与窗口事件...`);

checkAndApply();
setInterval(checkAndApply, 1500);
