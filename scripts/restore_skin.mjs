import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildPrismCleanupScript } from "./prism_engine.js";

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

// 解析命令行参数（支持显式指定 --port）
function parseArgs() {
  const args = process.argv.slice(2);
  const options = { port: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--port" && args[i + 1]) {
      options.port = parseInt(args[++i], 10);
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

// 判断 CDP 目标是否为合法的 Antigravity 宿主窗口（过滤 devtools / data: 预览页 / 沙盒页）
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

async function evalInPage(wsUrl, code, timeoutMs = 8000) {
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

async function main() {
  const options = parseArgs();
  const port = options.port || detectPort();
  console.log(`📡 正在连接 Antigravity CDP 调试端口: ${port}...`);

  let targets;
  try {
    targets = await getTargets(port);
  } catch (e) {
    console.error(`❌ 无法连接到端口 ${port}。`);
    process.exit(1);
  }

  const pages = selectEligiblePages(targets);
  if (pages.length === 0) {
    console.error("❌ 未找到合法的 Antigravity 交互窗口。");
    process.exit(1);
  }

  const prismCleanupCode = buildPrismCleanupScript();
  let restoredCount = 0;

  for (const page of pages) {
    try {
      console.log(`🧹 正在还原窗口:「${page.title || page.url}」`);

      // 1. 先执行 Prism 引擎无损清理脚本（释放监听、观察器、定时器、Highlight 与 DOM）
      try {
        await evalInPage(page.webSocketDebuggerUrl, prismCleanupCode);
      } catch (prismErr) {
        console.warn(`⚠️ 窗口「${page.title}」Prism 清理脚本异常，继续执行兜底清理:`, prismErr.message);
      }

      // 2. 移除皮肤样式、背景层、兜底清理任何 Prism 残留节点/属性及内联样式
      const res = await evalInPage(page.webSocketDebuggerUrl, `(() => {
        try {
          if (typeof window.__antigravityPrismCleanup === "function") {
            window.__antigravityPrismCleanup();
          }
        } catch (e) {}

        const removeIds = [
          "antigravity-dream-skin-style",
          "antigravity-dream-skin-bg",
          "dream-skin-watermark",
          "patch-shell-canvas",
          "test-fix-style",
          "test-sticky-shield",
          "clean-sticky-style",
          "antigravity-prism-style",
          "antigravity-prism-root"
        ];
        for (const id of removeIds) {
          const el = document.getElementById(id);
          if (el) el.remove();
        }

        // 兜底移除全部 Prism 自建节点与状态属性（含光学细节与像素伙伴宿主属性）
        document.querySelectorAll('[data-antigravity-prism-owned="1"]').forEach((el) => {
          try { el.remove(); } catch (e) {}
        });
        const hostAttrs = [
          "data-ag-prism-code-folded",
          "data-ag-prism-code-sticky",
          "data-ag-prism-sonar",
          "data-ag-prism-caret-host",
          "data-ag-prism-healed-floor",
          "data-ag-prism-optical-host",
          "data-ag-prism-effort-enhanced",
          "data-ag-prism-orch-crystal",
          "data-ag-prism-pets-host"
        ];
        for (const attr of hostAttrs) {
          document.querySelectorAll("[" + attr + "]").forEach((el) => {
            try { el.removeAttribute(attr); } catch (e) {}
          });
        }
        if (document.documentElement) {
          document.documentElement.removeAttribute("data-antigravity-prism-version");
          document.documentElement.removeAttribute("data-antigravity-prism-perf");
          document.documentElement.removeAttribute("data-ag-prism-perf");
          document.documentElement.removeAttribute("data-ag-prism-motion");
          document.documentElement.removeAttribute("data-ag-prism-focus-dim");
          document.documentElement.style.removeProperty("--antigravity-skin-scrim");
          document.documentElement.style.removeProperty("--ag-prism-surface-alpha");
          document.documentElement.style.removeProperty("--ag-prism-spring-snappy");
          document.documentElement.style.removeProperty("--ag-prism-spring-gentle");
        }

        // 兜底清除流式水墨渐显 CSS Highlight
        try {
          if (typeof CSS !== "undefined" && CSS.highlights) {
            for (let i = 0; i < 5; i++) {
              CSS.highlights.delete("ag-stream-f" + i);
            }
          }
        } catch (e) {}

        // 清理聊天容器残留内联样式
        const chatContainers = document.querySelectorAll('div[class*="mx-auto"], div[class*="md-table-bleed"] > div');
        chatContainers.forEach((el) => {
          if (el.getAttribute("style")) el.removeAttribute("style");
        });

        const hasSkinResidue = Boolean(
          document.getElementById("antigravity-dream-skin-style") ||
          document.getElementById("antigravity-dream-skin-bg")
        );
        const hasPrismResidue = Boolean(
          document.getElementById("antigravity-prism-style") ||
          document.getElementById("antigravity-prism-root") ||
          document.querySelector('[data-antigravity-prism-owned="1"]') ||
          document.querySelector('[data-ag-prism-optical-host], [data-ag-prism-pets-host], [data-ag-prism-effort-enhanced], [data-ag-prism-orch-crystal]') ||
          (document.documentElement && document.documentElement.getAttribute("data-antigravity-prism-version"))
        );

        return {
          success: !hasSkinResidue && !hasPrismResidue,
          restored: !hasSkinResidue,
          prismCleaned: !hasPrismResidue
        };
      })()`);

      if (res && res.success) {
        restoredCount++;
      } else {
        console.warn(`⚠️ 窗口「${page.title}」还原存在残留:`, res);
      }
    } catch (e) {
      console.error(`⚠️ 窗口「${page.title}」还原跳过:`, e.message);
    }
  }

  if (restoredCount > 0) {
    console.log(`✅ 成功还原 ${restoredCount}/${pages.length} 个窗口！Antigravity 2.0 已恢复官方默认原生外观（皮肤与 Prism 均已无损卸载）。`);
    const activeThemePath = path.join(__dirname, "../active_theme.json");
    try {
      fs.writeFileSync(activeThemePath, JSON.stringify({
        enabled: false,
        prism: { enabled: false },
        restoredAt: new Date().toISOString()
      }, null, 2));
    } catch (e) {}
  } else {
    console.error("❌ 还原失败，未能成功清理任何宿主窗口。");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ 还原过程异常:", err);
  process.exit(1);
});
