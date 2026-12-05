/**
 * Antigravity Prism 核心光学与工作台增强引擎
 *
 * 架构约定：
 * 1. 采用 CommonJS 导出（module.exports），零外部依赖，兼容 Node 18/20/22/24 被 .mjs 模块直接导入。
 * 2. 所有浏览器运行时代码通过函数序列化注入，静态可被 `node --check` 完整校验语法。
 * 3. 安全红线：全模块零 innerHTML / outerHTML / insertAdjacentHTML / eval，统一采用 createElement / textContent。
 * 4. 性能红线：流式区零 backdrop-filter、零全页 characterData 监听、零常驻 setInterval、空闲 0fps 休眠。
 * 5. 兼容红线：所有 DOM 查询防御性判空 + try/catch 局部降级；所有自建节点打标
 *    data-antigravity-prism-owned="1" / data-antigravity-zh-skip="1" / translate="no"；
 *    提供幂等 window.__antigravityPrismCleanup() 支持重复热注入与一键无损卸载。
 */

"use strict";

const { generatePrismCss } = require("./prism_styles.js");
const { getPrismOpticalCode } = require("./prism_optical.js");
const { getPrismPetsCode } = require("./prism_pets.js");

const PRISM_ENGINE_VERSION = "1.1.0";

const HABITAT_PROP_KEYS = Object.freeze([
  "lamp",
  "lantern",
  "candle",
  "campfire",
  "crystal",
  "starjar",
  "cactus",
  "hourglass",
  "coffee",
  "books",
  "vinyl",
]);

/**
 * Prism 默认配置（缺失字段自动深度合并）
 */
const PRISM_DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  perfMode: "balanced", // "balanced" 平衡高质 | "performance" 极致省电
  codeFoldMinLines: 48,
  petAuroraMode: "auto", // "auto" 自动觉醒 | "always" 常亮
  habitatPropMode: "auto", // "auto" 随昼夜自动 | 11 款摆件 key
  features: Object.freeze({
    codeFold: true,
    outlineNav: true,
    contextMenu: true,
    streamInk: true,
    smoothCaret: true,
    controlPanel: true,
    motion: true,
    opticalVial: true,
    pixelPets: true,
    habitatProps: true,
  }),
  theme: Object.freeze({
    id: "lin-yiyi",
    name: "陈一一 · 阳光微热",
    tagline: "",
    accentColor: "#f59e0b",
    warmBorder: "rgba(255, 222, 190, 0.24)",
    hoverGlass: "rgba(255, 215, 175, 0.18)",
    scrimOpacity: 0,
    opacity: 0.18,
  }),
  themes: Object.freeze([]),
});

/**
 * 安全序列化对象为可嵌入 JS 表达式的 JSON 字符串
 * @param {unknown} value 待序列化数据
 * @returns {string}
 */
function safeJsonSerialize(value) {
  return JSON.stringify(value)
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * 将入参配置与默认配置进行安全深度合并
 * @param {object} [rawConfig] 外部传入的 prismConfig
 * @returns {object}
 */
function mergePrismConfig(rawConfig) {
  const input = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const inputFeatures = input.features && typeof input.features === "object" ? input.features : {};
  const inputTheme = input.theme && typeof input.theme === "object" ? input.theme : {};

  const perfMode = input.perfMode === "performance" ? "performance" : "balanced";
  const rawMinLines = Number(input.codeFoldMinLines);
  const codeFoldMinLines =
    Number.isFinite(rawMinLines) && rawMinLines >= 12 && rawMinLines <= 500
      ? Math.round(rawMinLines)
      : PRISM_DEFAULT_CONFIG.codeFoldMinLines;

  const rawScrim = Number(inputTheme.scrimOpacity);
  const scrimOpacity = Number.isFinite(rawScrim)
    ? Math.min(0.65, Math.max(0, rawScrim))
    : PRISM_DEFAULT_CONFIG.theme.scrimOpacity;

  const rawOpacity = Number(inputTheme.opacity);
  const opacity = Number.isFinite(rawOpacity)
    ? Math.min(1, Math.max(0, rawOpacity))
    : PRISM_DEFAULT_CONFIG.theme.opacity;

  const themes = Array.isArray(input.themes)
    ? input.themes
        .filter((item) => item && typeof item === "object" && typeof item.id === "string" && item.id.trim())
        .map((item) => ({
          id: String(item.id).trim(),
          name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : String(item.id).trim(),
          tagline: typeof item.tagline === "string" ? item.tagline.trim() : "",
          focusX: Number.isFinite(Number(item.focusX)) ? Number(item.focusX) : 0.5,
          focusY: Number.isFinite(Number(item.focusY)) ? Number(item.focusY) : 0.5,
        }))
    : [];

  const petAuroraMode = input.petAuroraMode === "always" ? "always" : "auto";
  const rawHabitatMode = typeof input.habitatPropMode === "string" ? input.habitatPropMode.trim() : "auto";
  const habitatPropMode =
    rawHabitatMode === "auto" || HABITAT_PROP_KEYS.includes(rawHabitatMode) ? rawHabitatMode : "auto";

  return {
    enabled: input.enabled !== false,
    perfMode,
    perfModeExplicit: Boolean(input.perfModeExplicit),
    codeFoldMinLines,
    petAuroraMode,
    habitatPropMode,
    features: {
      codeFold: inputFeatures.codeFold !== false,
      outlineNav: inputFeatures.outlineNav !== false,
      contextMenu: inputFeatures.contextMenu !== false,
      streamInk: inputFeatures.streamInk !== false,
      smoothCaret: inputFeatures.smoothCaret !== false,
      controlPanel: inputFeatures.controlPanel !== false,
      motion: inputFeatures.motion !== false,
      opticalVial: inputFeatures.opticalVial !== false,
      pixelPets: inputFeatures.pixelPets !== false,
      habitatProps: inputFeatures.habitatProps !== false,
    },
    theme: {
      id: typeof inputTheme.id === "string" && inputTheme.id.trim() ? inputTheme.id.trim() : PRISM_DEFAULT_CONFIG.theme.id,
      name:
        typeof inputTheme.name === "string" && inputTheme.name.trim()
          ? inputTheme.name.trim()
          : PRISM_DEFAULT_CONFIG.theme.name,
      tagline: typeof inputTheme.tagline === "string" ? inputTheme.tagline.trim() : PRISM_DEFAULT_CONFIG.theme.tagline,
      accentColor:
        typeof inputTheme.accentColor === "string" && inputTheme.accentColor.trim()
          ? inputTheme.accentColor.trim()
          : PRISM_DEFAULT_CONFIG.theme.accentColor,
      warmBorder:
        typeof inputTheme.warmBorder === "string" && inputTheme.warmBorder.trim()
          ? inputTheme.warmBorder.trim()
          : PRISM_DEFAULT_CONFIG.theme.warmBorder,
      hoverGlass:
        typeof inputTheme.hoverGlass === "string" && inputTheme.hoverGlass.trim()
          ? inputTheme.hoverGlass.trim()
          : PRISM_DEFAULT_CONFIG.theme.hoverGlass,
      scrimOpacity,
      opacity,
    },
    themes,
  };
}

/**
 * 浏览器端彻底卸载兜底函数（序列化后通过 CDP 执行）
 * 严禁引用任何外部 Node 作用域变量。
 */
function prismCleanupBootstrap() {
  "use strict";
  try {
    if (typeof window.__antigravityPrismCleanup === "function") {
      window.__antigravityPrismCleanup();
    }
  } catch (_) {}

  try {
    const doc = typeof document !== "undefined" ? document : null;
    if (doc) {
      const styleEl = doc.getElementById("antigravity-prism-style");
      if (styleEl) styleEl.remove();

      const rootEl = doc.getElementById("antigravity-prism-root");
      if (rootEl) rootEl.remove();

      const ownedNodes = doc.querySelectorAll('[data-antigravity-prism-owned="1"]');
      for (let i = 0; i < ownedNodes.length; i++) {
        try {
          ownedNodes[i].remove();
        } catch (_) {}
      }

      const hostAttrs = [
        "data-ag-prism-code-folded",
        "data-ag-prism-code-sticky",
        "data-ag-prism-sonar",
        "data-ag-prism-caret-host",
        "data-ag-prism-healed-floor",
        "data-ag-prism-optical-host",
        "data-ag-prism-effort-enhanced",
        "data-ag-prism-orch-crystal",
        "data-ag-prism-pets-host",
      ];
      for (let a = 0; a < hostAttrs.length; a++) {
        const attr = hostAttrs[a];
        const tagged = doc.querySelectorAll("[" + attr + "]");
        for (let j = 0; j < tagged.length; j++) {
          try {
            tagged[j].removeAttribute(attr);
          } catch (_) {}
        }
      }

      const de = doc.documentElement;
      if (de) {
        de.removeAttribute("data-antigravity-prism-version");
        de.removeAttribute("data-ag-prism-perf");
        de.removeAttribute("data-ag-prism-motion");
        de.removeAttribute("data-ag-prism-focus-dim");
        if (de.style) {
          de.style.removeProperty("--antigravity-skin-scrim");
          de.style.removeProperty("--ag-prism-surface-alpha");
          de.style.removeProperty("--ag-prism-spring-snappy");
          de.style.removeProperty("--ag-prism-spring-gentle");
        }
      }
    }

    if (typeof CSS !== "undefined" && CSS.highlights && typeof CSS.highlights.delete === "function") {
      for (let k = 0; k < 5; k++) {
        try {
          CSS.highlights.delete("ag-stream-f" + k);
        } catch (_) {}
      }
    }

    try {
      delete window.__antigravityPrism;
    } catch (_) {
      window.__antigravityPrism = undefined;
    }
    try {
      delete window.__antigravityPrismCleanup;
    } catch (_) {
      window.__antigravityPrismCleanup = undefined;
    }
  } catch (_) {}

  return { success: true, cleaned: true };
}

/**
 * 浏览器端 Prism 引擎主引导函数（序列化后通过 CDP 注入）
 * 严禁引用任何外部 Node 作用域变量，仅依赖入参 CONFIG / PRISM_CSS / ENGINE_VERSION / MOUNT_OPTICAL_FN / MOUNT_PETS_FN。
 * @param {object} CONFIG 合并后的 Prism 配置
 * @param {string} PRISM_CSS Prism 样式表字符串
 * @param {string} ENGINE_VERSION Prism 引擎版本号
 * @param {Function} [MOUNT_OPTICAL_FN] 光学细节子模块挂载工厂
 * @param {Function} [MOUNT_PETS_FN] 像素伙伴子模块挂载工厂
 */
function prismRuntimeBootstrap(CONFIG, PRISM_CSS, ENGINE_VERSION, MOUNT_OPTICAL_FN, MOUNT_PETS_FN) {
  "use strict";

  const doc = typeof document !== "undefined" ? document : null;
  const win = typeof window !== "undefined" ? window : null;
  if (!doc || !win || !doc.body || !doc.head) {
    return { success: false, notReady: true };
  }

  // 1. 幂等重入保护：先彻底清理旧实例，确保多次热注入零残留、零重复监听
  try {
    if (typeof win.__antigravityPrismCleanup === "function") {
      win.__antigravityPrismCleanup();
    }
  } catch (_) {}

  if (!CONFIG || CONFIG.enabled === false) {
    return { success: true, version: ENGINE_VERSION, disabled: true, modules: [] };
  }

  // =========================================================================
  // 基础常量、选择器契约与安全工具集
  // =========================================================================
  const PREFS_STORAGE_KEY = "antigravity_prism_prefs_v1";
  const STYLE_ID = "antigravity-prism-style";
  const ROOT_ID = "antigravity-prism-root";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const HIGHLIGHT_NAMES = ["ag-stream-f0", "ag-stream-f1", "ag-stream-f2", "ag-stream-f3", "ag-stream-f4"];
  const MAX_FADE_RANGES = 48;
  const STREAM_STEP_MS = 60;
  const SONAR_DURATION_MS = 720;

  const SEL_CONV_PRIMARY = '[data-testid="conversation-view"]';
  const SEL_CONV_FALLBACK = '[data-cascade-id], main';
  const SEL_VP_PRIMARY = '[data-testid="autoscroll-viewport"]';
  const SEL_VP_FALLBACK = 'div[class*="md-table-bleed"], .overflow-y-auto';
  const SEL_TURN_PRIMARY = '[data-testid="user-input-step"]';
  const SEL_TURN_FALLBACK = '[data-testid="user-message-bubble"], div[class*="group/user-input-step"]';
  const SEL_NAV_RAIL = '[data-testid="conversation-navigator"]';
  const SEL_COLLAPSE_STEPS =
    '[data-testid="worked-for-collapsible"][aria-expanded="true"], [data-testid="thinking-collapsible-trigger"][aria-expanded="true"]';
  const SEL_RUN_PRIMARY = '[data-testid="input-cancel-button"], [data-testid="stop-button"]';
  const SEL_RUN_FALLBACK = 'button[aria-label*="Cancel"], button[aria-label*="Stop"]';
  const SEL_TITLEBAR_PRIMARY = '[data-testid="pane-titlebar-toolbar"]';
  const SEL_TITLEBAR_FALLBACK = '[data-testid="title-menu-bar"]';
  const SEL_INPUT_BOX = '[data-testid="agent-input-box"], #antigravity\\.agentSidePanelInputBox';
  const SEL_SIDE_PANEL = '[data-side-panel-focus-scope="true"], [data-testid="side-question-panel"]';
  const SEL_SLASH_OPT =
    '[id^="typeahead-item-"][role="option"], [role="listbox"] [role="option"], [data-testid="slash-command-menu"] [role="option"]';
  const SEL_SEND_BTN =
    '[data-testid="input-send-button"], [data-testid="send-button"], [data-testid="agent-input-box"] button[type="submit"], #antigravity\\.agentSidePanelInputBox button[aria-label*="Send"]';
  const SEL_CTX_EXCLUDE =
    '[data-testid="agent-input-box"], #antigravity\\.agentSidePanelInputBox, [contenteditable="true"], input, textarea, select, [role="textbox"], .monaco-editor, .cm-editor, a[href], button, [role="button"], aside, [data-testid="conversation-row-sidebar"], [data-side-panel-focus-scope="true"], [data-testid="side-question-panel"], [role="dialog"], [role="menu"], [data-antigravity-prism-owned="1"], #antigravity-prism-root, img, video, audio, canvas, iframe';
  const NON_STOP_RE =
    /取消置顶|取消固定|取消收藏|unpin|\b(?:pin|menu|more|options|delete|trash|archive|rename|close|dismiss)\b|置顶|固定|更多|菜单|选项|删除|归档|重命名/i;
  const STREAM_SKIP_ANCESTOR =
    'pre, code, table, script, style, textarea, input, [data-testid="user-input-step"], [data-testid="user-message-bubble"], [data-antigravity-prism-owned="1"], #antigravity-prism-root';

  let destroyed = false;
  let mutatingGuard = 0;

  const safe = (fn, fallback) => {
    try {
      return fn();
    } catch (_) {
      return fallback;
    }
  };

  const nowMs = () => (typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now());
  const qs = (sel, root) => safe(() => (root || doc).querySelector(sel), null);
  const qsa = (sel, root) => safe(() => (root || doc).querySelectorAll(sel), []);

  // 统一统计指标（供 getDebugState 与控制台检查）
  const stats = {
    codeFoldButtons: 0,
    codeFoldToggles: 0,
    outlineJumps: 0,
    stepsCollapsedLastRun: 0,
    contextMenuOpens: 0,
    streamFadeRanges: 0,
    scrollGlides: 0,
    healedScrollFloors: 0,
    schedulerRuns: 0,
    lastSchedulerCostMs: 0,
  };

  // =========================================================================
  // 统一资源清理注册表（确保 100% 零内存泄漏）
  // =========================================================================
  const listeners = [];
  const observers = new Set();
  const timers = new Set();
  const rafs = new Set();
  const cleanupHooks = new Set();

  const registry = {
    addListener(target, type, handler, options) {
      if (!target || typeof target.addEventListener !== "function") return () => {};
      const wrapped = function (ev) {
        if (destroyed) return;
        try {
          return handler.call(this, ev);
        } catch (_) {}
      };
      safe(() => target.addEventListener(type, wrapped, options));
      const record = { target, type, handler: wrapped, options, active: true };
      listeners.push(record);
      return () => {
        if (!record.active) return;
        record.active = false;
        safe(() => target.removeEventListener(type, wrapped, options));
      };
    },
    trackObserver(obs) {
      if (obs) observers.add(obs);
      return obs;
    },
    untrackObserver(obs) {
      if (!obs) return;
      safe(() => obs.disconnect());
      observers.delete(obs);
    },
    addTimeout(fn, ms) {
      if (destroyed) return 0;
      const id = win.setTimeout(() => {
        timers.delete(id);
        if (!destroyed) safe(fn);
      }, ms);
      timers.add(id);
      return id;
    },
    clearTimeout(id) {
      if (!id) return 0;
      timers.delete(id);
      safe(() => win.clearTimeout(id));
      return 0;
    },
    addRaf(fn) {
      if (destroyed || typeof win.requestAnimationFrame !== "function") return 0;
      const id = win.requestAnimationFrame((ts) => {
        rafs.delete(id);
        if (!destroyed) safe(() => fn(ts));
      });
      rafs.add(id);
      return id;
    },
    cancelRaf(id) {
      if (!id) return 0;
      rafs.delete(id);
      safe(() => win.cancelAnimationFrame(id));
      return 0;
    },
    onCleanup(fn) {
      if (typeof fn === "function") cleanupHooks.add(fn);
    },
    listenerCount() {
      let count = 0;
      for (let i = 0; i < listeners.length; i++) {
        if (listeners[i].active) count += 1;
      }
      return count;
    },
    observerCount() {
      return observers.size;
    },
    disposeAll() {
      destroyed = true;
      for (const hook of cleanupHooks) safe(hook);
      cleanupHooks.clear();
      for (const id of timers) safe(() => win.clearTimeout(id));
      timers.clear();
      for (const id of rafs) safe(() => win.cancelAnimationFrame(id));
      rafs.clear();
      for (const obs of observers) safe(() => obs.disconnect());
      observers.clear();
      for (let i = listeners.length - 1; i >= 0; i--) {
        const rec = listeners[i];
        if (rec.active) {
          rec.active = false;
          safe(() => rec.target.removeEventListener(rec.type, rec.handler, rec.options));
        }
      }
      listeners.length = 0;
    },
  };

  /**
   * 为所有 Prism 自建 DOM 节点打标（归属标识 + 汉化跳过标识）
   */
  function markOwned(el) {
    if (!el || typeof el.setAttribute !== "function") return el;
    el.setAttribute("data-antigravity-prism-owned", "1");
    el.setAttribute("data-antigravity-zh-skip", "1");
    el.setAttribute("translate", "no");
    return el;
  }

  function createEl(tag, className, text) {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = String(text);
    return markOwned(el);
  }

  function createSvg(pathList, size) {
    const px = size || 14;
    const svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(px));
    svg.setAttribute("height", String(px));
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    markOwned(svg);
    for (let i = 0; i < pathList.length; i++) {
      const p = doc.createElementNS(SVG_NS, "path");
      p.setAttribute("d", pathList[i]);
      svg.appendChild(p);
    }
    return svg;
  }

  function runGuardedMutation(fn) {
    mutatingGuard += 1;
    try {
      return fn();
    } finally {
      mutatingGuard = Math.max(0, mutatingGuard - 1);
    }
  }

  // =========================================================================
  // 持久化用户偏好与实时状态管理
  // =========================================================================
  function loadSavedPrefs() {
    return safe(() => {
      const raw = win.localStorage ? win.localStorage.getItem(PREFS_STORAGE_KEY) : null;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    }, null);
  }

  const savedPrefs = loadSavedPrefs();
  const savedFeatures = savedPrefs && typeof savedPrefs.features === "object" ? savedPrefs.features : {};

  // 若外部 CLI 显式传入 --perf-mode（perfModeExplicit 为真），强制优先采用外部配置；
  // 否则优先读取用户在控制面板保存的本地持久化偏好。
  const initialPerfMode = CONFIG.perfModeExplicit
    ? CONFIG.perfMode === "performance"
      ? "performance"
      : "balanced"
    : savedPrefs && (savedPrefs.perfMode === "performance" || savedPrefs.perfMode === "balanced")
      ? savedPrefs.perfMode
      : CONFIG.perfMode || "balanced";

  const clampNum = (v, min, max, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fb;
  };

  const HABITAT_PROP_OPTIONS = [
    ["auto", "随昼夜自动轮换"],
    ["lamp", "台灯（深夜暖光）"],
    ["lantern", "提灯（夜行微光）"],
    ["candle", "蜡烛（暖黄摇曳）"],
    ["campfire", "篝火（营地火光）"],
    ["crystal", "棱镜水晶（星芒）"],
    ["starjar", "星光瓶（萤火）"],
    ["cactus", "盆栽仙人掌"],
    ["hourglass", "金砂沙漏"],
    ["coffee", "热手冲咖啡"],
    ["books", "精装书堆"],
    ["vinyl", "黑胶唱片"],
  ];
  const HABITAT_VALID_SET = new Set(HABITAT_PROP_OPTIONS.map((item) => item[0]));
  const normHabitatPropMode = (val, fb) => {
    const k = typeof val === "string" ? val.trim() : "";
    if (HABITAT_VALID_SET.has(k)) return k;
    return fb && HABITAT_VALID_SET.has(fb) ? fb : "auto";
  };

  const state = {
    perfMode: initialPerfMode,
    scrimOpacity: clampNum(
      savedPrefs && savedPrefs.scrimOpacity != null ? savedPrefs.scrimOpacity : CONFIG.theme?.scrimOpacity,
      0,
      0.65,
      0
    ),
    surfaceAlpha: clampNum(
      savedPrefs && savedPrefs.surfaceAlpha != null ? savedPrefs.surfaceAlpha : 0.9,
      0.7,
      0.98,
      0.9
    ),
    focusDim: Boolean(savedPrefs && savedPrefs.focusDim),
    petAuroraMode:
      savedPrefs && (savedPrefs.petAuroraMode === "always" || savedPrefs.petAuroraMode === "auto")
        ? savedPrefs.petAuroraMode
        : CONFIG.petAuroraMode === "always"
          ? "always"
          : "auto",
    habitatPropMode: normHabitatPropMode(
      savedPrefs && savedPrefs.habitatPropMode != null ? savedPrefs.habitatPropMode : CONFIG.habitatPropMode,
      "auto"
    ),
    features: {
      codeFold: savedFeatures.codeFold != null ? Boolean(savedFeatures.codeFold) : CONFIG.features.codeFold !== false,
      outlineNav: savedFeatures.outlineNav != null ? Boolean(savedFeatures.outlineNav) : CONFIG.features.outlineNav !== false,
      contextMenu:
        savedFeatures.contextMenu != null ? Boolean(savedFeatures.contextMenu) : CONFIG.features.contextMenu !== false,
      streamInk: savedFeatures.streamInk != null ? Boolean(savedFeatures.streamInk) : CONFIG.features.streamInk !== false,
      smoothCaret:
        savedFeatures.smoothCaret != null ? Boolean(savedFeatures.smoothCaret) : CONFIG.features.smoothCaret !== false,
      controlPanel: CONFIG.features.controlPanel !== false,
      motion: savedFeatures.motion != null ? Boolean(savedFeatures.motion) : CONFIG.features.motion !== false,
      opticalVial:
        savedFeatures.opticalVial != null ? Boolean(savedFeatures.opticalVial) : CONFIG.features.opticalVial !== false,
      pixelPets:
        savedFeatures.pixelPets != null ? Boolean(savedFeatures.pixelPets) : CONFIG.features.pixelPets !== false,
      habitatProps:
        savedFeatures.habitatProps != null ? Boolean(savedFeatures.habitatProps) : CONFIG.features.habitatProps !== false,
    },
  };

  function persistPrefs() {
    safe(() => {
      if (!win.localStorage) return;
      win.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          perfMode: state.perfMode,
          scrimOpacity: state.scrimOpacity,
          surfaceAlpha: state.surfaceAlpha,
          focusDim: state.focusDim,
          petAuroraMode: state.petAuroraMode,
          habitatPropMode: state.habitatPropMode,
          features: { ...state.features },
        })
      );
    });
  }

  // 子模块间轻量事件总线（供光学细节与像素伙伴联动，卸载时统一清空）
  const eventBusMap = new Map();
  let opticalCtl = null;
  let petsCtl = null;

  function emitEvent(name, detail) {
    if (destroyed || !name) return;
    const set = eventBusMap.get(name);
    if (!set || set.size === 0) return;
    for (const handler of Array.from(set)) {
      safe(() => handler(detail));
    }
  }

  function onEvent(name, handler) {
    if (!name || typeof handler !== "function") return () => {};
    let set = eventBusMap.get(name);
    if (!set) {
      set = new Set();
      eventBusMap.set(name, set);
    }
    set.add(handler);
    return () => {
      set.delete(handler);
      if (set.size === 0) eventBusMap.delete(name);
    };
  }

  // 若 CLI 显式覆盖了性能模式且与本地旧缓存不一致，立即同步回写 localStorage
  if (CONFIG.perfModeExplicit && savedPrefs && savedPrefs.perfMode !== state.perfMode) {
    persistPrefs();
  }

  function prefersReducedMotion() {
    return Boolean(
      safe(() => win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches, false)
    );
  }

  function isMotionActive() {
    return Boolean(state.features.motion && state.perfMode !== "performance" && !prefersReducedMotion());
  }

  // =========================================================================
  // 注入样式节点与浮层门户根容器
  // =========================================================================
  const styleEl = doc.createElement("style");
  styleEl.id = STYLE_ID;
  markOwned(styleEl);
  styleEl.textContent = PRISM_CSS;
  doc.head.appendChild(styleEl);

  const portalRoot = createEl("div");
  portalRoot.id = ROOT_ID;
  doc.body.appendChild(portalRoot);

  // =========================================================================
  // 物理阻尼弹簧曲线求解器（生成原生 CSS linear(...) 缓动）
  // =========================================================================
  const springCache = new Map();
  const supportsLinearEasing = Boolean(
    safe(() => typeof CSS !== "undefined" && CSS.supports && CSS.supports("animation-timing-function", "linear(0, 1)"), false)
  );

  function solveSpringLinear(stiffness, damping, mass, sampleCount) {
    const k = clampNum(stiffness, 40, 2000, 380);
    const c = clampNum(damping, 4, 200, 26);
    const m = clampNum(mass, 0.2, 10, 1);
    const n = Math.round(clampNum(sampleCount, 16, 48, 36));
    const key = k + "|" + c + "|" + m + "|" + n;
    if (springCache.has(key)) return springCache.get(key);

    const w0 = Math.sqrt(k / m);
    const zeta = c / (2 * Math.sqrt(k * m));
    let pos;
    let vel;
    if (zeta < 1 - 1e-5) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const b = (-zeta * w0) / wd;
      pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-zeta * w0 * t) * (-Math.cos(wd * t) + b * Math.sin(wd * t)));
      vel = (t) => {
        if (t <= 0) return 0;
        const cv = Math.cos(wd * t);
        const sv = Math.sin(wd * t);
        return Math.exp(-zeta * w0 * t) * (-zeta * w0 * (-cv + b * sv) + wd * sv + b * wd * cv);
      };
    } else if (zeta > 1 + 1e-5) {
      const g = w0 * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * w0 + g;
      const r2 = -zeta * w0 - g;
      const c1 = r2 / (2 * g);
      const c2 = -1 - c1;
      pos = (t) => (t <= 0 ? 0 : 1 + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
      vel = (t) => (t <= 0 ? 0 : c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t));
    } else {
      pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-w0 * t) * (-1 - w0 * t));
      vel = (t) => (t <= 0 ? 0 : w0 * w0 * t * Math.exp(-w0 * t));
    }

    const dt = 1 / 180;
    let endT = 0.12;
    for (let t = dt; t <= 2.4; t += dt) {
      if (Math.abs(1 - pos(t)) > 0.002 || Math.abs(vel(t)) > 0.005) endT = t;
    }
    const sec = clampNum(endT + dt, 0.14, 1.2, 0.32);
    const samples = new Array(n);
    samples[0] = 0;
    for (let i = 1; i < n - 1; i++) {
      samples[i] = Number(pos((i / (n - 1)) * sec).toFixed(4));
    }
    samples[n - 1] = 1;
    const result = {
      easing: supportsLinearEasing ? "linear(" + samples.join(", ") + ")" : "cubic-bezier(0.22, 1.25, 0.36, 1)",
      durationMs: Math.round(sec * 1000),
    };
    springCache.set(key, result);
    return result;
  }

  const snappySpring = solveSpringLinear(420, 30, 0.9, 36);
  const gentleSpring = solveSpringLinear(280, 26, 1.0, 36);

  function animateOverlayIn(el, offsetY) {
    if (!el || !isMotionActive() || typeof el.animate !== "function") return;
    const dy = typeof offsetY === "number" ? offsetY : -6;
    safe(() => {
      el.animate(
        [
          { opacity: 0, transform: "translate3d(0, " + dy + "px, 0) scale(0.97)" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        {
          duration: Math.min(280, snappySpring.durationMs),
          easing: snappySpring.easing,
          fill: "none",
        }
      );
    });
  }

  function applyRootVisualState() {
    const de = doc.documentElement;
    if (!de) return;
    runGuardedMutation(() => {
      de.setAttribute("data-antigravity-prism-version", ENGINE_VERSION);
      de.setAttribute("data-ag-prism-perf", state.perfMode);
      de.setAttribute("data-ag-prism-motion", isMotionActive() ? "on" : "off");
      if (state.focusDim) de.setAttribute("data-ag-prism-focus-dim", "1");
      else de.removeAttribute("data-ag-prism-focus-dim");

      const effectiveScrim = state.focusDim ? Math.max(state.scrimOpacity, 0.45) : state.scrimOpacity;
      if (de.style) {
        de.style.setProperty("--antigravity-skin-scrim", String(Number(effectiveScrim.toFixed(3))));
        de.style.setProperty("--ag-prism-surface-alpha", String(Number(state.surfaceAlpha.toFixed(2))));
        de.style.setProperty("--ag-prism-spring-snappy", snappySpring.easing);
        de.style.setProperty("--ag-prism-spring-gentle", gentleSpring.easing);
      }
    });
  }

  applyRootVisualState();

  // =========================================================================
  // 公共 Toast 提示与剪贴板工具
  // =========================================================================
  let toastEl = null;
  let toastTimer = 0;

  function clearToast() {
    toastTimer = registry.clearTimeout(toastTimer);
    if (toastEl) {
      safe(() => toastEl.remove());
      toastEl = null;
    }
  }

  function showToast(message, tone) {
    if (destroyed || !message) return;
    clearToast();
    const el = createEl("div", "ag-prism-toast", message);
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("data-tone", tone || "info");
    portalRoot.appendChild(el);
    animateOverlayIn(el, 8);
    toastEl = el;
    toastTimer = registry.addTimeout(() => {
      if (toastEl === el) {
        safe(() => el.remove());
        toastEl = null;
      }
      toastTimer = 0;
    }, 2400);
  }

  async function copyToClipboard(text) {
    if (!text) return false;
    const nav = win.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
      try {
        await nav.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    return safe(() => {
      const ta = createEl("textarea");
      ta.setAttribute("readonly", "true");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;";
      portalRoot.appendChild(ta);
      ta.select();
      const ok = Boolean(doc.execCommand && doc.execCommand("copy"));
      ta.remove();
      return ok;
    }, false);
  }

  // =========================================================================
  // 宿主 DOM 探测器（带降级链路与运行态检测）
  // =========================================================================
  function isEditableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = String(el.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.getAttribute("contenteditable") === "true" || el.isContentEditable === true) return true;
    return Boolean(safe(() => el.closest('[contenteditable="true"], input, textarea, select, [role="textbox"]'), null));
  }

  function isFormalConv(el) {
    return Boolean(
      el &&
        el.isConnected !== false &&
        el.hidden !== true &&
        el.style?.display !== "none" &&
        !safe(() => el.closest('[data-testid="subagent-tab-conversation"]'), null) &&
        !safe(() => el.closest(".agy-home"), null)
    );
  }

  function getConvView(hintEl) {
    if (hintEl && hintEl.nodeType === 1) {
      const hit = safe(() => (hintEl.matches(SEL_CONV_PRIMARY) ? hintEl : hintEl.closest(SEL_CONV_PRIMARY)), null);
      if (isFormalConv(hit)) return hit;
    }
    const primaryList = qsa(SEL_CONV_PRIMARY);
    for (let i = 0; i < primaryList.length; i++) {
      if (isFormalConv(primaryList[i])) return primaryList[i];
    }
    if (primaryList.length > 0) return primaryList[0];
    return qs(SEL_CONV_FALLBACK);
  }

  function getScrollViewport(startEl) {
    if (startEl && startEl.nodeType === 1) {
      const up = safe(() => startEl.closest(SEL_VP_PRIMARY), null);
      if (up) return up;
      const cv = safe(() => startEl.closest(SEL_CONV_PRIMARY), null);
      if (cv) {
        const inner = qs(SEL_VP_PRIMARY, cv) || qs(SEL_VP_FALLBACK, cv);
        if (inner) return inner;
      }
    }
    const cv = getConvView(startEl);
    return qs(SEL_VP_PRIMARY, cv) || qs(SEL_VP_PRIMARY) || qs(SEL_VP_FALLBACK, cv) || qs(SEL_VP_FALLBACK);
  }

  function getUserTurns(convView) {
    const scope = convView || getConvView();
    if (!scope) return [];
    const primary = Array.from(qsa(SEL_TURN_PRIMARY, scope));
    if (primary.length > 0) return primary;
    return Array.from(qsa(SEL_TURN_FALLBACK, scope));
  }

  function isStopButton(btn) {
    if (!btn || btn.disabled || btn.hidden) return false;
    const label = String(btn.getAttribute("aria-label") || btn.textContent || "").trim();
    if (label && NON_STOP_RE.test(label)) return false;
    return true;
  }

  function isConvRunning(scope) {
    const root = scope || doc;
    const primary = qsa(SEL_RUN_PRIMARY, root);
    for (let i = 0; i < primary.length; i++) {
      if (isStopButton(primary[i])) return true;
    }
    const inputBox = qs(SEL_INPUT_BOX, root);
    if (inputBox) {
      const fb = qsa(SEL_RUN_FALLBACK, inputBox);
      for (let j = 0; j < fb.length; j++) {
        if (isStopButton(fb[j])) return true;
      }
    }
    return false;
  }

  function getMainComposerEditor() {
    const candidates = [
      qs('[data-testid="agent-input-box"] [contenteditable="true"]'),
      qs('[data-testid="agent-input-box"] textarea'),
      qs('[contenteditable="true"]', doc.getElementById("antigravity.agentSidePanelInputBox")),
      qs("textarea", doc.getElementById("antigravity.agentSidePanelInputBox")),
    ];
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el && !safe(() => el.closest(SEL_SIDE_PANEL), null)) return el;
    }
    return null;
  }

  function readEditorText(editor) {
    if (!editor) return "";
    const isField = /^(INPUT|TEXTAREA)$/i.test(String(editor.tagName || ""));
    const raw = isField ? editor.value : editor.textContent;
    return String(raw || "").replace(/\u200B/g, "").trim();
  }

  function insertTextIntoEditor(editor, text) {
    if (!editor || !text) return false;
    safe(() => editor.focus());
    const isField = /^(INPUT|TEXTAREA)$/i.test(String(editor.tagName || ""));
    let shouldDispatchInput = false;
    if (isField) {
      const nextVal = String(editor.value || "") + text;
      const proto =
        String(editor.tagName).toUpperCase() === "INPUT"
          ? win.HTMLInputElement?.prototype
          : win.HTMLTextAreaElement?.prototype;
      const setter = proto && Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(editor, nextVal);
      else editor.value = nextVal;
      shouldDispatchInput = true;
    } else {
      safe(() => {
        const sel = win.getSelection && win.getSelection();
        if (sel && doc.createRange) {
          const range = doc.createRange();
          range.selectNodeContents(editor);
          range.collapse(false);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      });
      const ok = safe(() => doc.execCommand && doc.execCommand("insertText", false, text), false);
      if (!ok) {
        editor.textContent = String(editor.textContent || "") + text;
        shouldDispatchInput = true;
      }
    }
    if (shouldDispatchInput) {
      safe(() => {
        const Ctor = win.InputEvent || win.Event;
        if (Ctor) {
          editor.dispatchEvent(new Ctor("input", { bubbles: true, inputType: "insertText", data: text }));
        }
      });
    }
    return true;
  }

  function clampPopupPosition(x, y, width, height, pad) {
    const margin = pad || 12;
    const vw = win.innerWidth || 1280;
    const vh = win.innerHeight || 800;
    const left = Math.max(margin, Math.min(x, vw - width - margin));
    const top = Math.max(margin, Math.min(y, vh - height - margin));
    return { left: Math.round(left), top: Math.round(top) };
  }

  // =========================================================================
  // 模块 1：工作台阅读与导航增强（代码块折叠 + 会话大纲 + 一键收起步骤 + 平滑回底）
  // =========================================================================
  const codeLineCache = new WeakMap();
  const codePreCache = new WeakMap();
  const sonarTimerMap = new WeakMap();

  function resolveCodeCardParts(pre) {
    if (!pre || pre.nodeType !== 1) return null;
    const card = pre.firstElementChild;
    if (!card || String(card.tagName || "").toUpperCase() !== "DIV") return null;
    const kids = card.children;
    if (!kids || kids.length < 2) return null;
    const header = kids[0];
    const body = kids[1];
    if (!header || !body || header.nodeType !== 1 || body.nodeType !== 1) return null;
    const headerCls = String(header.className || "");
    if (!headerCls.includes("border-b") && !headerCls.includes("justify-between") && !qs("button", header)) {
      return null;
    }
    return { card, header, body };
  }

  function countCodeLines(bodyEl) {
    if (!bodyEl) return 0;
    const lineNodes = qsa(".code-line", bodyEl);
    if (lineNodes.length > 0) return lineNodes.length;
    const raw = String(bodyEl.textContent || "");
    const len = raw.length;
    const cached = codeLineCache.get(bodyEl);
    if (cached && cached.len === len) return cached.count;
    let count = 0;
    const end = len > 0 && raw.charCodeAt(len - 1) === 10 ? len - 1 : len;
    if (end > 0) {
      count = 1;
      for (let pos = 0; (pos = raw.indexOf("\n", pos)) !== -1 && pos < end; pos += 1) {
        count += 1;
      }
    }
    codeLineCache.set(bodyEl, { len, count });
    return count;
  }

  function hasFollowingSiblingInResp(pre, resp) {
    for (let cur = pre; cur && cur !== resp; cur = cur.parentElement) {
      if (cur.nextElementSibling) return true;
    }
    return false;
  }

  function toggleCodeCardFold(card, btn) {
    if (!card || !btn) return;
    const lines = parseInt(btn.getAttribute("data-lines") || "0", 10) || CONFIG.codeFoldMinLines;
    const folded = card.getAttribute("data-ag-prism-code-folded") === "1";

    if (!folded) {
      // 读阶段：先采集几何信息，再写入样式，避免布局抖动与视口跳动
      const vp = getScrollViewport(card);
      const cardRect = safe(() => card.getBoundingClientRect(), null);
      const vpRect = safe(() => vp && vp.getBoundingClientRect(), null);

      runGuardedMutation(() => {
        card.setAttribute("data-ag-prism-code-folded", "1");
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "展开 (" + lines + "行)";
      });
      stats.codeFoldToggles += 1;

      if (vp && cardRect && vpRect && cardRect.top < vpRect.top) {
        const delta = Math.round(cardRect.top - vpRect.top - 12);
        vp.scrollTop = Math.max(0, (vp.scrollTop || 0) + delta);
      }
    } else {
      runGuardedMutation(() => {
        card.removeAttribute("data-ag-prism-code-folded");
        btn.setAttribute("aria-expanded", "true");
        btn.textContent = "折叠 (" + lines + "行)";
      });
      stats.codeFoldToggles += 1;
    }
  }

  function teardownCodeFold() {
    runGuardedMutation(() => {
      const btns = qsa(".ag-prism-code-fold-btn");
      for (let i = 0; i < btns.length; i++) safe(() => btns[i].remove());
      const folded = qsa('[data-ag-prism-code-folded="1"]');
      for (let i = 0; i < folded.length; i++) folded[i].removeAttribute("data-ag-prism-code-folded");
      const sticky = qsa('[data-ag-prism-code-sticky="1"]');
      for (let i = 0; i < sticky.length; i++) sticky[i].removeAttribute("data-ag-prism-code-sticky");
    });
    stats.codeFoldButtons = 0;
  }

  function getCodeBodyStamp(body) {
    if (!body) return "";
    const ch = body.children;
    const cLen = ch ? ch.length : 0;
    const cnLen = body.childNodes ? body.childNodes.length : 0;
    if (cLen > 1) {
      const first = ch[0];
      const last = ch[cLen - 1];
      return "c:" + cLen + ":" + cnLen + ":" + (first?.childNodes?.length || 0) + ":" + (last?.childNodes?.length || 0);
    }
    const target = cLen === 1 ? ch[0] : body;
    const sub = target.children;
    if (sub && sub.length > 1) {
      return "s:" + sub.length + ":" + (sub[sub.length - 1]?.childNodes?.length || 0);
    }
    const fc = target.firstChild;
    if (fc && fc.nodeType === 3) {
      return "t:" + cnLen + ":" + (fc.data ? fc.data.length : 0);
    }
    return "n:" + cnLen + ":" + (target.childNodes ? target.childNodes.length : 0);
  }

  function syncCodeBlocks() {
    if (destroyed) return;
    if (!state.features.codeFold) {
      if (stats.codeFoldButtons > 0 || qs('[data-ag-prism-code-sticky="1"]')) {
        teardownCodeFold();
      }
      return;
    }

    const cv = getConvView();
    const pres = qsa(
      '[data-testid="conversation-view"] pre, [data-testid="planner-response-text"] pre, [data-testid="agent-response"] pre, [data-testid="artifact-view"] pre'
    );
    if (!pres.length) return;

    // 流式输出末尾正在写入的代码块自动跳过，避免干扰渲染与误判行数
    let streamingTailPre = null;
    if (cv && isConvRunning(cv)) {
      const responses = qsa('[data-testid="planner-response-text"], [data-testid="agent-response"]', cv);
      const lastResp = responses.length ? responses[responses.length - 1] : null;
      if (lastResp) {
        const rPres = qsa("pre", lastResp);
        const tail = rPres.length ? rPres[rPres.length - 1] : null;
        if (tail && !hasFollowingSiblingInResp(tail, lastResp)) {
          streamingTailPre = tail;
        }
      }
    }

    const minLines = CONFIG.codeFoldMinLines;
    let totalButtons = 0;

    runGuardedMutation(() => {
      for (let i = 0; i < pres.length; i++) {
        const pre = pres[i];
        if (!pre || pre === streamingTailPre) continue;

        const parts = resolveCodeCardParts(pre);
        if (!parts) continue;
        const { card, header, body } = parts;

        const cached = codePreCache.get(pre);
        const stamp = getCodeBodyStamp(body);
        if (
          cached &&
          cached.header === header &&
          cached.body === body &&
          cached.stamp === stamp &&
          header.getAttribute("data-ag-prism-code-sticky") === "1" &&
          (!cached.btn || cached.btn.isConnected !== false)
        ) {
          if (cached.btn) totalButtons += 1;
          continue;
        }

        header.setAttribute("data-ag-prism-code-sticky", "1");
        const lines = countCodeLines(body);
        let btn = qs(".ag-prism-code-fold-btn", header);

        if (lines < minLines) {
          if (btn) safe(() => btn.remove());
          card.removeAttribute("data-ag-prism-code-folded");
          codePreCache.set(pre, { header, body, stamp, btn: null });
          continue;
        }

        const isFolded = card.getAttribute("data-ag-prism-code-folded") === "1";
        const label = isFolded ? "展开 (" + lines + "行)" : "折叠 (" + lines + "行)";
        if (!btn) {
          btn = createEl("button", "ag-prism-code-fold-btn", label);
          btn.type = "button";
          btn.setAttribute("data-lines", String(lines));
          btn.setAttribute("aria-expanded", isFolded ? "false" : "true");
          btn.addEventListener("click", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            toggleCodeCardFold(card, btn);
          });
          const lastChild = header.lastElementChild;
          if (lastChild && lastChild !== header.firstElementChild && String(lastChild.tagName).toUpperCase() === "DIV") {
            lastChild.insertBefore(btn, lastChild.firstChild);
          } else {
            header.appendChild(btn);
          }
        } else {
          btn.setAttribute("data-lines", String(lines));
          btn.setAttribute("aria-expanded", isFolded ? "false" : "true");
          if (btn.textContent !== label) btn.textContent = label;
        }
        totalButtons += 1;
        codePreCache.set(pre, { header, body, stamp, btn });
      }
    });

    stats.codeFoldButtons = totalButtons;
  }

  // 声呐脉冲定位与平滑跳转
  function pulseSonar(target) {
    if (!target || destroyed) return;
    const prevTimer = sonarTimerMap.get(target);
    if (prevTimer) registry.clearTimeout(prevTimer);
    runGuardedMutation(() => target.setAttribute("data-ag-prism-sonar", "1"));
    const tid = registry.addTimeout(() => {
      sonarTimerMap.delete(target);
      if (!destroyed && target.isConnected !== false) {
        runGuardedMutation(() => target.removeAttribute("data-ag-prism-sonar"));
      }
    }, SONAR_DURATION_MS);
    sonarTimerMap.set(target, tid);
  }

  function jumpToTurnElement(target) {
    if (!target || destroyed) return;
    const vp = getScrollViewport(target);
    // 严格分离几何读与滚动写
    const targetRect = safe(() => target.getBoundingClientRect(), null);
    const vpRect = safe(() => vp && vp.getBoundingClientRect(), null);
    if (vp && targetRect && vpRect && vpRect.height > 0) {
      const nextTop = Math.max(0, Math.round((vp.scrollTop || 0) + (targetRect.top - vpRect.top) - 16));
      if (typeof vp.scrollTo === "function") {
        vp.scrollTo({ top: nextTop, behavior: isMotionActive() ? "smooth" : "auto" });
      } else {
        vp.scrollTop = nextTop;
      }
    } else {
      safe(() => target.scrollIntoView({ block: "start", behavior: isMotionActive() ? "smooth" : "auto" }));
    }
    pulseSonar(target);
    stats.outlineJumps += 1;
  }

  function jumpUserTurnByDelta(delta) {
    if (destroyed || !delta) return false;
    const cv = getConvView();
    const turns = getUserTurns(cv);
    if (!turns.length) return false;
    const vp = getScrollViewport(cv);
    const vpRect = safe(() => vp && vp.getBoundingClientRect(), null);
    const anchorY = vpRect && vpRect.height > 0 ? vpRect.top + 38 : 80;
    let targetIdx = -1;
    if (delta < 0) {
      for (let i = turns.length - 1; i >= 0; i--) {
        const r = safe(() => turns[i].getBoundingClientRect(), null);
        if (r && r.top < anchorY - 8) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx < 0) targetIdx = 0;
    } else {
      for (let i = 0; i < turns.length; i++) {
        const r = safe(() => turns[i].getBoundingClientRect(), null);
        if (r && r.top > anchorY + 8) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx < 0) targetIdx = turns.length - 1;
    }
    const target = turns[targetIdx];
    if (!target) return false;
    jumpToTurnElement(target);
    return true;
  }

  // 一键按帧（每 rAF 2 项）收起历史步骤，不折叠当前最后一轮
  let collapseStepsRaf = 0;

  function collapseHistorySteps() {
    if (destroyed) return 0;
    collapseStepsRaf = registry.cancelRaf(collapseStepsRaf);

    const cv = getConvView();
    if (!cv) {
      showToast("未检测到当前会话视图", "warn");
      return 0;
    }

    const turns = getUserTurns(cv);
    const lastTurn = turns.length ? turns[turns.length - 1] : null;
    const allExpanded = Array.from(qsa(SEL_COLLAPSE_STEPS, cv));
    const queue = [];

    for (let i = 0; i < allExpanded.length; i++) {
      const btn = allExpanded[i];
      if (!btn || btn.disabled) continue;
      // 跳过属于最后一轮（当前轮次）的步骤，防止误收起正在查看的思考过程
      if (lastTurn && typeof lastTurn.compareDocumentPosition === "function") {
        const pos = lastTurn.compareDocumentPosition(btn);
        // DOCUMENT_POSITION_FOLLOWING (4) 或 CONTAINED_BY (16) 表示该按钮在最后一个提问之后或之内
        if ((pos & 4) !== 0 || (pos & 16) !== 0) continue;
      }
      queue.push(btn);
    }

    if (!queue.length) {
      stats.stepsCollapsedLastRun = 0;
      showToast("历史步骤已是最简状态", "info");
      return 0;
    }

    let collapsed = 0;
    let cursor = 0;

    const stepBatch = () => {
      collapseStepsRaf = 0;
      if (destroyed) return;
      let processed = 0;
      while (cursor < queue.length && processed < 2) {
        const btn = queue[cursor++];
        if (btn && btn.isConnected !== false && btn.getAttribute("aria-expanded") === "true") {
          safe(() => btn.click());
          collapsed += 1;
          processed += 1;
        }
      }
      if (cursor < queue.length) {
        collapseStepsRaf = registry.addRaf(stepBatch);
      } else {
        stats.stepsCollapsedLastRun = collapsed;
        showToast(collapsed > 0 ? "已收起 " + collapsed + " 项历史步骤" : "历史步骤已是最简状态", "ok");
      }
    };

    collapseStepsRaf = registry.addRaf(stepBatch);
    return queue.length;
  }

  // 会话大纲浮层
  let outlineTriggerEl = null;
  let outlinePopoverEl = null;
  let outlineHideTimer = 0;
  let outlineOpen = false;
  let outlineFilter = "";

  function closeOutlinePopover() {
    outlineHideTimer = registry.clearTimeout(outlineHideTimer);
    outlineOpen = false;
    if (outlineTriggerEl) outlineTriggerEl.setAttribute("aria-expanded", "false");
    if (outlinePopoverEl) {
      safe(() => outlinePopoverEl.remove());
      outlinePopoverEl = null;
    }
  }

  function extractTurnSnippet(turnEl) {
    const raw = String(turnEl?.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!raw) return "（空白或仅含附件的提问）";
    return raw.length > 96 ? raw.slice(0, 96) + "…" : raw;
  }

  function openOutlinePopover(anchorEl) {
    if (destroyed || !state.features.outlineNav) return;
    outlineHideTimer = registry.clearTimeout(outlineHideTimer);
    closeContextMenu();
    closeControlPanel();

    if (outlinePopoverEl) {
      safe(() => outlinePopoverEl.remove());
      outlinePopoverEl = null;
    }

    const cv = getConvView();
    const turns = getUserTurns(cv);
    const pop = createEl("div", "ag-prism-outline-popover");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "会话提问大纲");

    const head = createEl("div", "ag-prism-outline-head");
    const title = createEl("span", "ag-prism-outline-title", "提问大纲 · " + turns.length + " 轮");
    const foldStepsBtn = createEl("button", "ag-prism-mini-btn", "收起历史步骤");
    foldStepsBtn.type = "button";
    foldStepsBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      collapseHistorySteps();
    });
    head.appendChild(title);
    head.appendChild(foldStepsBtn);
    pop.appendChild(head);

    const searchWrap = createEl("div", "ag-prism-outline-search-wrap");
    const searchInput = createEl("input", "ag-prism-outline-search");
    searchInput.type = "text";
    searchInput.placeholder = "筛选本会话提问...";
    searchInput.value = outlineFilter;
    searchWrap.appendChild(searchInput);
    pop.appendChild(searchWrap);

    const listEl = createEl("div", "ag-prism-outline-list");
    pop.appendChild(listEl);

    const renderList = () => {
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      const kw = outlineFilter.trim().toLowerCase();
      let matched = 0;
      for (let i = 0; i < turns.length; i++) {
        const snippet = extractTurnSnippet(turns[i]);
        if (kw && !snippet.toLowerCase().includes(kw)) continue;
        matched += 1;
        const item = createEl("button", "ag-prism-outline-item");
        item.type = "button";
        const idxBadge = createEl("span", "ag-prism-outline-idx", String(i + 1));
        const txtSpan = createEl("span", "ag-prism-outline-text", snippet);
        item.appendChild(idxBadge);
        item.appendChild(txtSpan);
        const targetTurn = turns[i];
        item.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          closeOutlinePopover();
          jumpToTurnElement(targetTurn);
        });
        listEl.appendChild(item);
      }
      if (matched === 0) {
        const emptyMsg = turns.length === 0 ? "当前会话暂无提问轮次" : "未找到匹配的提问内容";
        listEl.appendChild(createEl("div", "ag-prism-outline-empty", emptyMsg));
      }
    };

    searchInput.addEventListener("input", () => {
      outlineFilter = searchInput.value || "";
      renderList();
    });

    pop.addEventListener("mouseenter", () => {
      outlineHideTimer = registry.clearTimeout(outlineHideTimer);
    });
    pop.addEventListener("mouseleave", () => {
      outlineHideTimer = registry.addTimeout(closeOutlinePopover, 260);
    });

    renderList();
    portalRoot.appendChild(pop);

    // 定位到导航轨左侧（或兜底贴近触发按钮）
    const anchorRect = safe(() => (anchorEl || outlineTriggerEl)?.getBoundingClientRect(), null);
    const popWidth = 310;
    const popHeight = Math.min(440, (win.innerHeight || 800) - 80);
    const rawX = anchorRect ? anchorRect.left - popWidth - 10 : (win.innerWidth || 1280) - popWidth - 48;
    const rawY = anchorRect ? anchorRect.top : 72;
    const pos = clampPopupPosition(rawX, rawY, popWidth, popHeight, 12);
    pop.style.left = pos.left + "px";
    pop.style.top = pos.top + "px";

    outlinePopoverEl = pop;
    outlineOpen = true;
    if (outlineTriggerEl) outlineTriggerEl.setAttribute("aria-expanded", "true");
    animateOverlayIn(pop, -6);
  }

  function syncOutlineTrigger() {
    if (destroyed) return;
    if (!state.features.outlineNav) {
      closeOutlinePopover();
      if (outlineTriggerEl) {
        safe(() => outlineTriggerEl.remove());
        outlineTriggerEl = null;
      }
      return;
    }

    const rail = qs(SEL_NAV_RAIL);
    if (!rail) {
      if (outlineTriggerEl && outlineTriggerEl.isConnected === false) {
        outlineTriggerEl = null;
      }
      return;
    }

    if (outlineTriggerEl && outlineTriggerEl.isConnected !== false && rail.contains(outlineTriggerEl)) {
      return;
    }

    const existing = qs(".ag-prism-outline-trigger", rail);
    if (existing) {
      outlineTriggerEl = existing;
      return;
    }

    runGuardedMutation(() => {
      const btn = createEl("button", "ag-prism-outline-trigger");
      btn.type = "button";
      btn.title = "会话提问大纲（Alt+↑/↓ 切换轮次）";
      btn.setAttribute("aria-label", "会话提问大纲");
      btn.setAttribute("aria-expanded", "false");
      btn.appendChild(createSvg(["M2.5 4h11", "M2.5 8h11", "M2.5 12h7.5"], 13));

      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (outlineOpen) closeOutlinePopover();
        else openOutlinePopover(btn);
      });
      btn.addEventListener("mouseenter", () => {
        outlineHideTimer = registry.clearTimeout(outlineHideTimer);
        if (!outlineOpen) openOutlinePopover(btn);
      });
      btn.addEventListener("mouseleave", () => {
        outlineHideTimer = registry.addTimeout(closeOutlinePopover, 260);
      });

      rail.insertBefore(btn, rail.firstChild);
      outlineTriggerEl = btn;
    });
  }

  // 阻尼平滑回底（1 - (1 - t)^3.6，用户滚轮/点击/按键立即让权）
  let glideRaf = 0;
  let glideAbortCleanup = null;

  function stopScrollGlide() {
    glideRaf = registry.cancelRaf(glideRaf);
    if (glideAbortCleanup) {
      safe(glideAbortCleanup);
      glideAbortCleanup = null;
    }
  }

  function startSmoothScrollToBottom(vp) {
    if (!vp || destroyed) return;
    stopScrollGlide();
    const startTop = vp.scrollTop || 0;
    const maxTop = Math.max(0, (vp.scrollHeight || 0) - (vp.clientHeight || 0));
    const dist = maxTop - startTop;
    if (dist <= 8) return;

    const duration = clampNum(240 + Math.sqrt(dist) * 4.5, 280, 560, 380);
    const startAt = nowMs();

    const abort = () => stopScrollGlide();
    const offWheel = registry.addListener(win, "wheel", abort, { capture: true, passive: true });
    const offPtr = registry.addListener(win, "pointerdown", abort, { capture: true, passive: true });
    const offTouch = registry.addListener(win, "touchstart", abort, { capture: true, passive: true });
    const offKey = registry.addListener(
      win,
      "keydown",
      (ev) => {
        if (ev && /^(ArrowUp|PageUp|Home|Space| )$/.test(ev.key || "")) abort();
      },
      { capture: true, passive: true }
    );
    glideAbortCleanup = () => {
      offWheel();
      offPtr();
      offTouch();
      offKey();
    };

    stats.scrollGlides += 1;
    const step = (ts) => {
      glideRaf = 0;
      if (destroyed || vp.isConnected === false) return stopScrollGlide();
      const elapsed = (ts || nowMs()) - startAt;
      const t = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3.6);
      const liveMax = Math.max(0, (vp.scrollHeight || 0) - (vp.clientHeight || 0));
      vp.scrollTop = Math.round(startTop + (liveMax - startTop) * eased);
      if (t < 1) {
        glideRaf = registry.addRaf(step);
      } else {
        stopScrollGlide();
      }
    };
    glideRaf = registry.addRaf(step);
  }

  // 轻量自愈 autoscroll-viewport 偶发超大 minHeight 空洞（纯属性预检 + 独立 rAF 测量，零同步回流）
  let healFloorRaf = 0;

  function healViewportScrollFloor() {
    if (destroyed || isConvRunning() || healFloorRaf) return;
    const vp = qs(SEL_VP_PRIMARY);
    if (!vp) return;
    const candidates = vp.firstElementChild ? [vp.firstElementChild, vp.firstElementChild.firstElementChild] : [];

    // 先纯属性读取 style.minHeight（不触发布局计算），无异常大值直接短路返回
    const suspectNodes = [];
    for (let i = 0; i < candidates.length; i++) {
      const node = candidates[i];
      const rawMinH = node && node.style ? node.style.minHeight : "";
      if (!rawMinH) continue;
      const mh = parseFloat(rawMinH);
      if (Number.isFinite(mh) && mh > 1200) {
        suspectNodes.push({ node, mh });
      }
    }
    if (!suspectNodes.length) return;

    // 仅在发现可疑超大 minHeight 时延迟到下一帧 rAF 读写分离测量，杜绝同步强制回流
    healFloorRaf = registry.addRaf(() => {
      healFloorRaf = 0;
      if (destroyed || doc.hidden || isConvRunning() || vp.isConnected === false) return;
      const vpHeight = vp.clientHeight || 0;
      if (vpHeight < 200) return;
      const threshold = Math.max(vpHeight * 3, 2400);
      const toReset = [];
      for (let i = 0; i < suspectNodes.length; i++) {
        const { node, mh } = suspectNodes[i];
        if (!node || node.isConnected === false || mh <= threshold) continue;
        const lastChild = node.lastElementChild;
        const lastRect = safe(() => lastChild && lastChild.getBoundingClientRect(), null);
        const nodeRect = safe(() => node.getBoundingClientRect(), null);
        if (lastRect && nodeRect && nodeRect.bottom - lastRect.bottom > vpHeight * 1.6) {
          toReset.push(node);
        }
      }
      if (!toReset.length) return;
      runGuardedMutation(() => {
        for (let i = 0; i < toReset.length; i++) {
          toReset[i].style.minHeight = "";
          toReset[i].setAttribute("data-ag-prism-healed-floor", "1");
          stats.healedScrollFloors += 1;
        }
      });
    });
  }

  // 拦截 .agy-scroll-bottom 点击实现阻尼平滑回底
  registry.addListener(
    doc,
    "click",
    (ev) => {
      if (!state.features.outlineNav || !isMotionActive()) return;
      const target = ev && ev.target && ev.target.nodeType === 1 ? ev.target : ev?.target?.parentElement;
      const btn = safe(() => target && target.closest(".agy-scroll-bottom"), null);
      if (!btn) return;
      const vp = getScrollViewport(btn);
      if (!vp) return;
      ev.preventDefault();
      ev.stopPropagation();
      startSmoothScrollToBottom(vp);
    },
    true
  );

  // =========================================================================
  // 模块 2：会话右键快捷菜单与 /btw 侧边追问
  // =========================================================================
  let ctxMenuEl = null;
  let ctxItems = [];
  let ctxActiveIdx = -1;
  let ctxSelectionText = "";
  let slashBusy = false;

  const CTX_ICONS = {
    copy: ["M5 5h8v9H5z", "M3 11V3h8"],
    btw: ["M2 3h12v8H6l-3 3v-3H2z", "M10 3v8"],
    plan: ["M3 4h1", "M6 4h7", "M3 8h1", "M6 8h7", "M3 12h1", "M6 12h5"],
    compact: ["M3 8h10", "M8 2v4", "M6 4l2 2 2-2", "M8 14v-4", "M6 12l2-2 2 2"],
    learn: ["M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z"],
    grill: ["M2 3h8v6H5l-2 2V9H2z", "M10 6h4v6h-1v2l-2-2H7v-1"],
  };

  function closeContextMenu() {
    if (ctxMenuEl) {
      safe(() => ctxMenuEl.remove());
      ctxMenuEl = null;
    }
    ctxItems = [];
    ctxActiveIdx = -1;
  }

  function clipSelection(raw, maxLen) {
    const limit = maxLen || 1600;
    const cleaned = String(raw || "")
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return cleaned.length > limit ? cleaned.slice(0, limit - 3) + "..." : cleaned;
  }

  function findReduxStoreReadOnly() {
    return safe(() => {
      const pickStore = (fiber) => {
        const candidates = [
          fiber?.memoizedProps?.value?.store,
          fiber?.pendingProps?.value?.store,
          fiber?.memoizedProps?.store,
        ];
        for (let i = 0; i < candidates.length; i++) {
          const s = candidates[i];
          if (s && typeof s.dispatch === "function" && typeof s.getState === "function") return s;
        }
        return null;
      };

      const seen = new WeakSet();
      const queue = [];
      const enqueue = (node) => {
        if (node && typeof node === "object" && !seen.has(node)) {
          seen.add(node);
          queue.push(node);
        }
      };

      const roots = [getConvView(), doc.getElementById("root"), doc.body?.firstElementChild, doc.body];
      for (let r = 0; r < roots.length; r++) {
        const el = roots[r];
        if (!el) continue;
        const keys = Object.keys(el);
        for (let k = 0; k < keys.length; k++) {
          if (!keys[k].startsWith("__reactFiber$") && !keys[k].startsWith("__reactContainer$")) continue;
          const val = el[keys[k]];
          const starts = [val?.current, val?.stateNode?.current, val];
          for (let s = 0; s < starts.length; s++) {
            const start = starts[s];
            if (!start || typeof start !== "object") continue;
            for (let cur = start, depth = 0; cur && depth < 512 && !seen.has(cur); cur = cur.return, depth++) {
              seen.add(cur);
              const found = pickStore(cur);
              if (found) return found;
              if (cur === start) {
                enqueue(cur.child);
                enqueue(cur.sibling);
              }
            }
          }
        }
      }

      for (let i = 0; i < queue.length && i < 4000; i++) {
        const fiber = queue[i];
        const found = pickStore(fiber);
        if (found) return found;
        enqueue(fiber.child);
        enqueue(fiber.sibling);
      }
      return null;
    }, null);
  }

  function resolveCascadeId() {
    const pathname = String(safe(() => win.location.pathname, "") || "");
    const match = pathname.match(/\/c\/([^/?#]+)/);
    if (match && match[1]) {
      return safe(() => decodeURIComponent(match[1]), match[1]);
    }
    const row = qs('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    return String(row?.getAttribute?.("data-cascade-id") || row?.dataset?.cascadeId || "").trim();
  }

  function triggerBtwAction(selectedText) {
    const quote = clipSelection(selectedText, 6000);
    // 路径 1：存在原生选区追问按钮时直接点击
    if (quote) {
      const nativeBtn = qs('[data-testid="selection-btw-button"]');
      if (nativeBtn && typeof nativeBtn.click === "function") {
        if (safe(() => (nativeBtn.click(), true), false)) {
          return true;
        }
      }
    }

    // 路径 2：只读探测 React Fiber Redux Store 派发侧边追问面板
    const store = findReduxStoreReadOnly();
    const cascadeId = resolveCascadeId();
    if (store && cascadeId) {
      const panelScope = { kind: "cascadeId", cascadeId };
      const payload = {
        panelScope,
        content: { type: "sideQuestionView", sideQuestionView: {} },
        tabId: "side_question__draft",
      };
      const prevState = safe(() => store.getState(), null);
      const actions = [
        ["sidePanelV2/setContent", payload],
        ["sidePanel/setContent", payload],
        ["sidePanel/setSidePanelOpen", { panelScope, isOpen: true }],
      ];
      if (quote) {
        actions.push(["sideQuestion/enqueueDraftSideQuestionQuote", { parentCascadeId: cascadeId, text: quote }]);
      }
      let dispatched = 0;
      for (let i = 0; i < actions.length; i++) {
        if (safe(() => (store.dispatch({ type: actions[i][0], payload: actions[i][1] }), true), false)) {
          dispatched += 1;
        }
      }
      if (dispatched > 0 && (safe(() => store.getState(), null) !== prevState || qs(SEL_SIDE_PANEL))) {
        registry.addRaf(() => {
          const sideInput = qs(
            '[data-side-panel-focus-scope="true"] [contenteditable="true"], [data-testid="side-question-panel"] [contenteditable="true"]'
          );
          safe(() => sideInput && sideInput.focus());
        });
        return true;
      }
    }

    // 路径 3：优雅降级至主输入框（保留原有草稿，绝不覆盖）
    const editor = getMainComposerEditor();
    if (!editor) {
      showToast("未找到主输入框，无法发起侧边追问", "warn");
      return false;
    }
    if (readEditorText(editor)) {
      showToast("主输入框已有草稿，请先发送或清空", "warn");
      return false;
    }
    insertTextIntoEditor(editor, quote ? "/btw " + clipSelection(quote, 1200) : "/btw ");
    showToast("已填入 /btw 指令", "ok");
    return true;
  }

  function waitDelay(ms) {
    return new Promise((resolve) => {
      if (destroyed) return resolve();
      registry.addTimeout(resolve, ms);
    });
  }

  async function triggerSlashAction(cmd, selectedText, autoSubmit) {
    if (destroyed || slashBusy) return false;
    const norm = cmd.startsWith("/") ? cmd : "/" + cmd;
    const editor = getMainComposerEditor();
    if (!editor) {
      showToast("未找到主输入框", "warn");
      return false;
    }
    if (readEditorText(editor)) {
      showToast("主输入框已有草稿，请先发送或清空", "warn");
      return false;
    }

    slashBusy = true;
    try {
      const quote = norm === "/compact" ? "" : clipSelection(selectedText, 1200);
      insertTextIntoEditor(editor, norm);

      const bare = norm.slice(1).toLowerCase();
      let pickedOption = null;
      for (let round = 0; round < 6 && !pickedOption; round++) {
        await waitDelay(40);
        if (destroyed || editor.isConnected === false) return false;
        const options = qsa(SEL_SLASH_OPT);
        for (let i = 0; i < options.length; i++) {
          const opt = options[i];
          if (opt.getAttribute("aria-disabled") === "true") continue;
          const labelEl = qs('[data-testid="menu-option-label"]', opt);
          const text = String((labelEl ? labelEl.textContent : opt.textContent) || "")
            .trim()
            .toLowerCase();
          if (text === bare || text === norm || text.startsWith(norm + " ")) {
            pickedOption = labelEl || opt;
            break;
          }
        }
      }

      if (pickedOption && typeof pickedOption.click === "function") {
        safe(() => pickedOption.click());
      }

      if (quote) {
        await waitDelay(40);
        if (destroyed || editor.isConnected === false) return false;
        insertTextIntoEditor(editor, "\n" + quote);
      }

      if (!autoSubmit) {
        showToast("已填入 " + norm + "，按回车即可发送", "ok");
        return true;
      }

      await waitDelay(40);
      if (destroyed || editor.isConnected === false) return false;
      const sendButtons = qsa(SEL_SEND_BTN);
      let sendBtn = null;
      for (let i = 0; i < sendButtons.length; i++) {
        const b = sendButtons[i];
        if (
          b &&
          !b.disabled &&
          b.getAttribute("aria-disabled") !== "true" &&
          !safe(() => b.closest(SEL_SIDE_PANEL), null)
        ) {
          sendBtn = b;
          break;
        }
      }
      if (sendBtn && typeof sendBtn.click === "function") {
        safe(() => sendBtn.click());
      } else {
        safe(() => {
          const K = win.KeyboardEvent || win.Event;
          editor.dispatchEvent(
            new K("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true })
          );
        });
      }
      return true;
    } finally {
      slashBusy = false;
    }
  }

  function setCtxActiveIndex(nextIdx) {
    if (!ctxItems.length) {
      ctxActiveIdx = -1;
      return;
    }
    ctxActiveIdx = ((nextIdx % ctxItems.length) + ctxItems.length) % ctxItems.length;
    for (let i = 0; i < ctxItems.length; i++) {
      if (i === ctxActiveIdx) {
        ctxItems[i].el.setAttribute("data-active", "1");
        safe(() => ctxItems[i].el.focus());
      } else {
        ctxItems[i].el.removeAttribute("data-active");
      }
    }
  }

  function executeCtxAction(actionId) {
    const selText = ctxSelectionText;
    closeContextMenu();
    if (actionId === "copy") {
      copyToClipboard(selText).then((ok) => {
        if (ok) showToast("已复制到剪贴板", "ok");
      });
      return;
    }
    if (actionId === "btw") {
      triggerBtwAction(selText);
      return;
    }
    triggerSlashAction("/" + actionId, actionId === "compact" ? "" : selText, true).catch(() => {});
  }

  function openContextMenu(clientX, clientY, selectedText) {
    closeContextMenu();
    closeOutlinePopover();
    closeControlPanel();

    ctxSelectionText = selectedText || "";
    const hasSel = Boolean(ctxSelectionText);

    const entries = hasSel
      ? [
          { id: "copy", label: "复制选区", cmd: "", icon: CTX_ICONS.copy },
          { id: "btw", label: "侧边追问选区", cmd: "/btw", icon: CTX_ICONS.btw },
          { id: "plan", label: "基于选区规划", cmd: "/plan", icon: CTX_ICONS.plan },
          { sep: true },
          { id: "compact", label: "压缩上下文", cmd: "/compact", icon: CTX_ICONS.compact },
          { id: "learn", label: "沉淀经验规则", cmd: "/learn", icon: CTX_ICONS.learn },
          { id: "grill-me", label: "访谈对齐需求", cmd: "/grill-me", icon: CTX_ICONS.grill },
        ]
      : [
          { id: "btw", label: "打开侧边会话", cmd: "/btw", icon: CTX_ICONS.btw },
          { sep: true },
          { id: "compact", label: "压缩上下文", cmd: "/compact", icon: CTX_ICONS.compact },
          { id: "learn", label: "沉淀经验规则", cmd: "/learn", icon: CTX_ICONS.learn },
          { id: "grill-me", label: "访谈对齐需求", cmd: "/grill-me", icon: CTX_ICONS.grill },
        ];

    const menu = createEl("div", "ag-prism-ctx-menu");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "会话快捷操作菜单");
    ctxItems = [];

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (entry.sep) {
        menu.appendChild(createEl("div", "ag-prism-ctx-sep"));
        continue;
      }
      const btn = createEl("button", "ag-prism-ctx-item");
      btn.type = "button";
      btn.setAttribute("role", "menuitem");
      const left = createEl("span", "ag-prism-ctx-item-left");
      left.appendChild(createSvg(entry.icon, 13));
      left.appendChild(createEl("span", "", entry.label));
      btn.appendChild(left);
      if (entry.cmd) {
        btn.appendChild(createEl("span", "ag-prism-ctx-item-cmd", entry.cmd));
      }
      const idx = ctxItems.length;
      btn.addEventListener("mouseenter", () => setCtxActiveIndex(idx));
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        executeCtxAction(entry.id);
      });
      menu.appendChild(btn);
      ctxItems.push({ id: entry.id, el: btn });
    }

    menu.appendChild(createEl("div", "ag-prism-ctx-hint", "按住 Shift + 右键可使用原生菜单"));
    portalRoot.appendChild(menu);

    const rect = safe(() => menu.getBoundingClientRect(), { width: 236, height: 240 });
    const pos = clampPopupPosition(clientX, clientY, rect.width || 236, rect.height || 240, 10);
    menu.style.left = pos.left + "px";
    menu.style.top = pos.top + "px";
    ctxMenuEl = menu;
    stats.contextMenuOpens += 1;
    animateOverlayIn(menu, -4);
  }

  registry.addListener(
    doc,
    "contextmenu",
    (ev) => {
      if (!state.features.contextMenu || !ev) return;
      // Shift + 右键放行宿主原生右键菜单
      if (ev.shiftKey) return;
      const target = ev.target && ev.target.nodeType === 1 ? ev.target : ev.target?.parentElement;
      if (!target) return;
      const inConv = safe(() => target.closest(SEL_CONV_PRIMARY) || target.closest(SEL_CONV_FALLBACK), null);
      if (!inConv) return;
      if (safe(() => target.closest(SEL_CTX_EXCLUDE), null)) return;

      const selected = safe(() => String((win.getSelection && win.getSelection().toString()) || "").trim(), "");
      ev.preventDefault();
      ev.stopPropagation();
      openContextMenu(ev.clientX, ev.clientY, selected);
    },
    true
  );

  // =========================================================================
  // 模块 3：丝绒流式水墨渐显（5-Step Ink Streaming，原生 CSS.highlights）
  // =========================================================================
  let streamObserver = null;
  let streamObservedRoot = null;
  let streamIdleDetachTimer = 0;
  let hlBuckets = null;
  const fadeItems = [];
  let fadeRaf = 0;
  let fadeTimer = 0;
  const textLenMap = new WeakMap();

  function canRunStreamInk() {
    return Boolean(
      !destroyed &&
        state.features.streamInk &&
        state.perfMode !== "performance" &&
        !prefersReducedMotion() &&
        !doc.hidden &&
        typeof CSS !== "undefined" &&
        CSS.highlights &&
        typeof Highlight === "function" &&
        typeof doc.createRange === "function"
    );
  }

  function ensureHighlightBuckets() {
    if (!canRunStreamInk()) return null;
    if (!hlBuckets) {
      hlBuckets = HIGHLIGHT_NAMES.map((name) => {
        const hl = (CSS.highlights.get && CSS.highlights.get(name)) || new Highlight();
        CSS.highlights.set(name, hl);
        return hl;
      });
    }
    return hlBuckets;
  }

  function dropFadeItem(item) {
    if (hlBuckets && item.bucket >= 0 && item.bucket < 5) {
      safe(() => hlBuckets[item.bucket].delete(item.range));
    }
    item.bucket = -1;
  }

  function clearStreamFades() {
    fadeTimer = registry.clearTimeout(fadeTimer);
    fadeRaf = registry.cancelRaf(fadeRaf);
    for (let i = 0; i < fadeItems.length; i++) {
      dropFadeItem(fadeItems[i]);
    }
    fadeItems.length = 0;
  }

  function stepHighlightFade() {
    fadeRaf = 0;
    if (destroyed || doc.hidden || !fadeItems.length || !hlBuckets) {
      clearStreamFades();
      return;
    }

    const now = nowMs();
    let nextDue = Infinity;

    for (let i = fadeItems.length - 1; i >= 0; i--) {
      const item = fadeItems[i];
      if (!item.node || item.node.isConnected === false) {
        dropFadeItem(item);
        fadeItems.splice(i, 1);
        continue;
      }
      const elapsed = now - item.startAt;
      const targetBucket = Math.floor(elapsed / STREAM_STEP_MS);
      if (targetBucket >= 5) {
        dropFadeItem(item);
        fadeItems.splice(i, 1);
        continue;
      }
      if (targetBucket !== item.bucket) {
        dropFadeItem(item);
        item.bucket = targetBucket;
        safe(() => hlBuckets[targetBucket].add(item.range));
      }
      const itemNext = item.startAt + (targetBucket + 1) * STREAM_STEP_MS;
      if (itemNext < nextDue) nextDue = itemNext;
    }

    if (!fadeItems.length) return;
    const waitMs = Math.max(12, Math.round(nextDue - nowMs()));
    fadeTimer = registry.addTimeout(() => {
      fadeTimer = 0;
      if (!destroyed && fadeItems.length && !doc.hidden) {
        fadeRaf = registry.addRaf(stepHighlightFade);
      }
    }, waitMs);
  }

  function enqueueTextNodeFade(textNode) {
    if (!textNode || textNode.nodeType !== 3 || !canRunStreamInk()) return;
    const parent = textNode.parentElement;
    if (!parent || safe(() => parent.closest(STREAM_SKIP_ANCESTOR), null)) return;

    const text = String(textNode.data || "");
    const len = text.length;
    const prevLen = textLenMap.has(textNode) ? textLenMap.get(textNode) : 0;
    textLenMap.set(textNode, len);
    if (len <= prevLen || len === 0) return;

    const buckets = ensureHighlightBuckets();
    if (!buckets) return;

    const range = safe(() => {
      const r = doc.createRange();
      r.setStart(textNode, Math.min(prevLen, len));
      r.setEnd(textNode, len);
      return r;
    }, null);
    if (!range) return;

    // 超过上限时丢弃最旧渐显区间，保障 O(1) 内存与绘制开销
    while (fadeItems.length >= MAX_FADE_RANGES) {
      dropFadeItem(fadeItems.shift());
    }

    const item = { node: textNode, range, startAt: nowMs(), bucket: 0 };
    safe(() => buckets[0].add(range));
    fadeItems.push(item);
    stats.streamFadeRanges += 1;

    if (!fadeRaf && !fadeTimer) {
      fadeRaf = registry.addRaf(stepHighlightFade);
    }
  }

  function detachStreamInkObserver() {
    streamIdleDetachTimer = registry.clearTimeout(streamIdleDetachTimer);
    if (streamObserver) {
      registry.untrackObserver(streamObserver);
      streamObserver = null;
    }
    streamObservedRoot = null;
  }

  function syncStreamInkRunningState() {
    if (destroyed || !canRunStreamInk()) {
      detachStreamInkObserver();
      clearStreamFades();
      return;
    }

    const cv = getConvView();
    const running = Boolean(cv && isConvRunning(cv));

    if (!running) {
      if (streamObserver && !streamIdleDetachTimer) {
        // 留出 1200ms 尾帧过渡窗口，随后断开观察器进入 0fps 休眠
        streamIdleDetachTimer = registry.addTimeout(() => {
          streamIdleDetachTimer = 0;
          if (!isConvRunning()) {
            detachStreamInkObserver();
          }
        }, 1200);
      }
      return;
    }

    streamIdleDetachTimer = registry.clearTimeout(streamIdleDetachTimer);
    if (streamObserver && streamObservedRoot === cv) return;

    detachStreamInkObserver();
    if (!cv || typeof MutationObserver !== "function") return;

    streamObservedRoot = cv;
    streamObserver = registry.trackObserver(
      new MutationObserver((records) => {
        if (destroyed || mutatingGuard > 0 || !canRunStreamInk()) return;
        const startT = nowMs();
        for (let i = 0; i < records.length; i++) {
          if (nowMs() - startT > 2.5) break; // 单回调严格预算 < 3ms
          const m = records[i];
          if (m.type === "characterData") {
            enqueueTextNodeFade(m.target);
          } else if (m.type === "childList" && m.addedNodes && m.addedNodes.length) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              const node = m.addedNodes[j];
              if (!node) continue;
              if (node.nodeType === 3) {
                enqueueTextNodeFade(node);
              } else if (node.nodeType === 1) {
                if (safe(() => node.matches(STREAM_SKIP_ANCESTOR) || node.closest(STREAM_SKIP_ANCESTOR), false)) {
                  continue;
                }
                // 仅扫描轻量文本子节点，控制上限防长节点阻塞
                const walker = safe(() => doc.createTreeWalker(node, NodeFilter.SHOW_TEXT), null);
                if (walker) {
                  let count = 0;
                  let cur = walker.nextNode();
                  while (cur && count < 12) {
                    enqueueTextNodeFade(cur);
                    cur = walker.nextNode();
                    count += 1;
                  }
                }
              }
            }
          }
        }
      })
    );

    safe(() => streamObserver.observe(cv, { childList: true, subtree: true, characterData: true }));
  }

  // =========================================================================
  // 模块 4：FastDOM 流畅打字光标（读写分离 + ResizeObserver 缓存）
  // =========================================================================
  const caretEl = createEl("div", "ag-prism-smooth-caret");
  caretEl.setAttribute("aria-hidden", "true");
  caretEl.setAttribute("data-ag-prism-caret-visible", "0");
  caretEl.setAttribute("data-ag-prism-caret-typing", "0");
  portalRoot.appendChild(caretEl);

  let caretActiveHost = null;
  let caretRaf = 0;
  let caretBlinkTimer = 0;
  let caretEditorRectCache = null;
  let caretEditorRectEpoch = 0;
  const caretMetricsCache = new WeakMap();
  let caretRo = null;
  let caretRoTarget = null;

  function canRunSmoothCaret() {
    return Boolean(!destroyed && state.features.smoothCaret && state.perfMode !== "performance" && !prefersReducedMotion());
  }

  function hideSmoothCaret() {
    caretBlinkTimer = registry.clearTimeout(caretBlinkTimer);
    caretRaf = registry.cancelRaf(caretRaf);
    caretEl.setAttribute("data-ag-prism-caret-visible", "0");
    caretEl.setAttribute("data-ag-prism-caret-typing", "0");
    if (caretActiveHost) {
      safe(() => caretActiveHost.removeAttribute("data-ag-prism-caret-host"));
      caretActiveHost = null;
    }
  }

  function getFocusedComposerContentEditable() {
    const active = doc.activeElement;
    if (!active || active.nodeType !== 1) return null;
    if (active.getAttribute("contenteditable") !== "true") return null;
    if (!safe(() => active.closest(SEL_INPUT_BOX), null)) return null;
    return active;
  }

  function ensureCaretResizeObserver(editor) {
    if (caretRoTarget === editor) return;
    if (caretRo) {
      registry.untrackObserver(caretRo);
      caretRo = null;
    }
    caretRoTarget = editor;
    caretEditorRectCache = null;
    if (!editor || typeof ResizeObserver !== "function") return;
    caretRo = registry.trackObserver(
      new ResizeObserver(() => {
        caretEditorRectCache = null;
        caretEditorRectEpoch += 1;
        if (caretActiveHost === editor) scheduleSmoothCaretSync(false);
      })
    );
    safe(() => caretRo.observe(editor));
  }

  function getEditorMetrics(editor) {
    let m = caretMetricsCache.get(editor);
    if (m && m.epoch === caretEditorRectEpoch) return m;
    const cs = safe(() => win.getComputedStyle(editor), null);
    const fs = parseFloat(cs?.fontSize) || 14;
    const lh = parseFloat(cs?.lineHeight) || fs * 1.45;
    const padL = parseFloat(cs?.paddingLeft) || 6;
    const padT = parseFloat(cs?.paddingTop) || 6;
    const height = Math.max(15, Math.min(24, Math.round(fs * 1.28)));
    m = { padL, padT: padT + Math.max(0, Math.round((lh - height) / 2)), height, epoch: caretEditorRectEpoch };
    caretMetricsCache.set(editor, m);
    return m;
  }

  let caretPendingTyping = false;

  function flushSmoothCaret() {
    caretRaf = 0;
    if (!canRunSmoothCaret() || doc.hidden) {
      hideSmoothCaret();
      return;
    }

    const editor = getFocusedComposerContentEditable();
    if (!editor) {
      hideSmoothCaret();
      return;
    }
    ensureCaretResizeObserver(editor);

    // 阶段一（纯读 Measure）：获取编辑器边界与选区光标几何位置
    const sel = safe(() => win.getSelection && win.getSelection(), null);
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) {
      hideSmoothCaret();
      return;
    }
    const range = safe(() => sel.getRangeAt(0), null);
    if (!range || !editor.contains(range.startContainer)) {
      hideSmoothCaret();
      return;
    }

    const edRect = caretEditorRectCache || safe(() => editor.getBoundingClientRect(), null);
    if (!edRect || edRect.width <= 0 || edRect.height <= 0) {
      hideSmoothCaret();
      return;
    }
    caretEditorRectCache = edRect;

    const metrics = getEditorMetrics(editor);
    let box = null;
    const rects = safe(() => range.getClientRects(), null);
    if (rects && rects.length > 0) {
      const r = rects[rects.length - 1];
      if (r && r.height > 0) {
        box = { left: r.left, top: r.top, height: Math.max(14, Math.min(26, r.height)) };
      }
    }
    if (!box) {
      const b = safe(() => range.getBoundingClientRect(), null);
      if (b && b.height > 0 && (b.left > 0 || b.top > 0)) {
        box = { left: b.left, top: b.top, height: Math.max(14, Math.min(26, b.height)) };
      }
    }
    if (!box) {
      // 编辑器为空或刚换行时的稳态兜底坐标
      box = { left: edRect.left + metrics.padL, top: edRect.top + metrics.padT, height: metrics.height };
    }

    // 超出可视编辑区时退回原生光标
    if (box.top < edRect.top - 4 || box.top + box.height > edRect.bottom + 6) {
      hideSmoothCaret();
      return;
    }
    const clampedLeft = Math.max(edRect.left + 2, Math.min(box.left, edRect.right - 4));
    const isTyping = caretPendingTyping;
    caretPendingTyping = false;

    // 阶段二（纯写 Mutate）：仅更新合成层 transform / height / opacity
    if (caretActiveHost && caretActiveHost !== editor) {
      safe(() => caretActiveHost.removeAttribute("data-ag-prism-caret-host"));
    }
    caretActiveHost = editor;
    if (editor.getAttribute("data-ag-prism-caret-host") !== "1") {
      editor.setAttribute("data-ag-prism-caret-host", "1");
    }

    caretEl.style.transform =
      "translate3d(" + Math.round(clampedLeft * 2) / 2 + "px, " + Math.round(box.top * 2) / 2 + "px, 0)";
    caretEl.style.height = Math.round(box.height) + "px";
    caretEl.setAttribute("data-ag-prism-caret-visible", "1");
    if (isTyping) {
      caretEl.setAttribute("data-ag-prism-caret-typing", "1");
      caretBlinkTimer = registry.clearTimeout(caretBlinkTimer);
      caretBlinkTimer = registry.addTimeout(() => {
        caretBlinkTimer = 0;
        if (!destroyed) caretEl.setAttribute("data-ag-prism-caret-typing", "0");
      }, 520);
    }
  }

  function scheduleSmoothCaretSync(typing) {
    if (!canRunSmoothCaret()) {
      if (caretActiveHost) hideSmoothCaret();
      return;
    }
    if (typing) caretPendingTyping = true;
    if (!caretRaf) {
      caretRaf = registry.addRaf(flushSmoothCaret);
    }
  }

  registry.addListener(doc, "selectionchange", () => scheduleSmoothCaretSync(false), { passive: true });
  registry.addListener(doc, "input", () => scheduleSmoothCaretSync(true), { capture: true, passive: true });
  registry.addListener(doc, "keyup", () => scheduleSmoothCaretSync(true), { capture: true, passive: true });
  registry.addListener(doc, "pointerup", () => scheduleSmoothCaretSync(false), { capture: true, passive: true });
  registry.addListener(doc, "focusin", () => {
    caretEditorRectCache = null;
    scheduleSmoothCaretSync(false);
  }, { capture: true, passive: true });
  registry.addListener(
    doc,
    "focusout",
    () => {
      registry.addTimeout(() => {
        if (!getFocusedComposerContentEditable()) hideSmoothCaret();
      }, 30);
    },
    { capture: true, passive: true }
  );
  registry.addListener(
    win,
    "resize",
    () => {
      caretEditorRectCache = null;
      caretEditorRectEpoch += 1;
    },
    { passive: true }
  );

  // =========================================================================
  // 模块 5：顶栏轻量棱镜控制面板（皮肤实时微调 + 会话胶囊 + 模块热开关）
  // =========================================================================
  let triggerBtnEl = null;
  let triggerIsFloating = false;
  let panelEl = null;
  let panelOpen = false;

  function closeControlPanel() {
    panelOpen = false;
    if (triggerBtnEl) triggerBtnEl.setAttribute("aria-expanded", "false");
    if (panelEl) {
      safe(() => panelEl.remove());
      panelEl = null;
    }
  }

  function computeSessionStatsOnDemand() {
    const cv = getConvView();
    const turns = getUserTurns(cv);
    let charCount = 0;
    if (cv) {
      const blocks = qsa(
        '[data-testid="user-input-step"], [data-testid="planner-response-text"], [data-testid="agent-response"]',
        cv
      );
      if (blocks.length) {
        for (let i = 0; i < blocks.length; i++) {
          charCount += String(blocks[i].textContent || "").trim().length;
        }
      } else {
        charCount = String(cv.textContent || "").trim().length;
      }
    }
    const approxTokens = Math.round(charCount * 0.6);
    const formatCompact = (n) => (n >= 10000 ? (n / 1000).toFixed(1) + "k" : String(n));
    return {
      turns: turns.length,
      charsText: formatCompact(charCount),
      tokensText: "~" + formatCompact(approxTokens),
    };
  }

  function applyLiveFeatureChange() {
    applyRootVisualState();
    persistPrefs();
    syncCodeBlocks();
    syncOutlineTrigger();
    syncStreamInkRunningState();
    if (!canRunSmoothCaret()) hideSmoothCaret();
    safe(() => opticalCtl && typeof opticalCtl.onPrefsChange === "function" && opticalCtl.onPrefsChange());
    safe(() => petsCtl && typeof petsCtl.onPrefsChange === "function" && petsCtl.onPrefsChange());
  }

  function openControlPanel() {
    if (destroyed || !state.features.controlPanel) return;
    closeContextMenu();
    closeOutlinePopover();
    if (panelEl) {
      safe(() => panelEl.remove());
      panelEl = null;
    }

    const panel = createEl("div", "ag-prism-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "棱镜光学控制面板");

    // 1. 头部：品牌 + 版本 + 性能模式快切
    const head = createEl("div", "ag-prism-panel-head");
    const brand = createEl("div", "ag-prism-panel-brand");
    brand.appendChild(createSvg(["M8 1.8L14 12.6H2L8 1.8z", "M8 1.8v10.8"], 15));
    brand.appendChild(createEl("span", "ag-prism-panel-title", "棱镜光学控制台"));
    brand.appendChild(createEl("span", "ag-prism-badge", "v" + ENGINE_VERSION));

    const seg = createEl("div", "ag-prism-seg");
    const balBtn = createEl("button", "ag-prism-seg-btn", "平衡高质");
    balBtn.type = "button";
    const perfBtn = createEl("button", "ag-prism-seg-btn", "极致省电");
    perfBtn.type = "button";

    const syncPerfSeg = () => {
      balBtn.setAttribute("data-active", state.perfMode === "balanced" ? "1" : "0");
      perfBtn.setAttribute("data-active", state.perfMode === "performance" ? "1" : "0");
    };
    syncPerfSeg();

    balBtn.addEventListener("click", () => {
      state.perfMode = "balanced";
      syncPerfSeg();
      applyLiveFeatureChange();
      showToast("已切换至平衡高质模式", "ok");
    });
    perfBtn.addEventListener("click", () => {
      state.perfMode = "performance";
      syncPerfSeg();
      applyLiveFeatureChange();
      showToast("已切换至极致省电模式（关闭模糊与流式渐显）", "ok");
    });

    seg.appendChild(balBtn);
    seg.appendChild(perfBtn);
    head.appendChild(brand);
    head.appendChild(seg);
    panel.appendChild(head);

    const body = createEl("div", "ag-prism-panel-body");

    // 2. 本会话状态胶囊（按需统计，零后台轮询）
    const sessionSec = createEl("div", "ag-prism-section");
    sessionSec.appendChild(createEl("div", "ag-prism-section-title", "当前会话概览"));
    const sessionStats = computeSessionStatsOnDemand();
    const statsRow = createEl("div", "ag-prism-stats-row");
    const statDefs = [
      ["提问轮次", sessionStats.turns + " 轮"],
      ["可见字符", sessionStats.charsText],
      ["预估 Token", sessionStats.tokensText],
    ];
    for (let i = 0; i < statDefs.length; i++) {
      const pill = createEl("div", "ag-prism-stat-pill");
      pill.appendChild(createEl("span", "ag-prism-stat-label", statDefs[i][0]));
      pill.appendChild(createEl("span", "ag-prism-stat-val", statDefs[i][1]));
      statsRow.appendChild(pill);
    }
    sessionSec.appendChild(statsRow);

    const quickRow = createEl("div", "ag-prism-btn-row");
    const collapseBtn = createEl("button", "ag-prism-mini-btn", "收起历史步骤");
    collapseBtn.type = "button";
    collapseBtn.addEventListener("click", () => {
      closeControlPanel();
      collapseHistorySteps();
    });
    const compactBtn = createEl("button", "ag-prism-mini-btn", "填入 /compact");
    compactBtn.type = "button";
    compactBtn.addEventListener("click", () => {
      closeControlPanel();
      triggerSlashAction("/compact", "", false).catch(() => {});
    });
    quickRow.appendChild(collapseBtn);
    quickRow.appendChild(compactBtn);
    sessionSec.appendChild(quickRow);
    body.appendChild(sessionSec);

    // 3. 皮肤实时微调与预设主题速览
    const skinSec = createEl("div", "ag-prism-section");
    const skinHead = createEl("div", "ag-prism-section-title");
    skinHead.appendChild(createEl("span", "", "皮肤光学微调"));
    const focusDimBtn = createEl("button", "ag-prism-mini-btn", "专注暗幕");
    focusDimBtn.type = "button";
    focusDimBtn.setAttribute("data-active", state.focusDim ? "1" : "0");
    focusDimBtn.addEventListener("click", () => {
      state.focusDim = !state.focusDim;
      focusDimBtn.setAttribute("data-active", state.focusDim ? "1" : "0");
      applyRootVisualState();
      persistPrefs();
      showToast(state.focusDim ? "已开启专注暗幕，增强阅读对比度" : "已关闭专注暗幕", "ok");
    });
    skinHead.appendChild(focusDimBtn);
    skinSec.appendChild(skinHead);

    const themeLabel =
      "当前主题：" +
      (CONFIG.theme?.name || CONFIG.theme?.id || "自定义壁纸") +
      (CONFIG.theme?.tagline ? " · " + CONFIG.theme.tagline : "");
    skinSec.appendChild(createEl("div", "ag-prism-theme-meta", themeLabel));

    // 壁纸暗幕滑块（0% ~ 65%）
    const scrimRow = createEl("div", "ag-prism-slider-row");
    const scrimMeta = createEl("div", "ag-prism-slider-meta");
    scrimMeta.appendChild(createEl("span", "", "壁纸压暗遮罩"));
    const scrimValEl = createEl("span", "", Math.round(state.scrimOpacity * 100) + "%");
    scrimMeta.appendChild(scrimValEl);
    const scrimSlider = createEl("input", "ag-prism-slider");
    scrimSlider.type = "range";
    scrimSlider.min = "0";
    scrimSlider.max = "65";
    scrimSlider.step = "1";
    scrimSlider.value = String(Math.round(state.scrimOpacity * 100));
    scrimSlider.addEventListener("input", () => {
      state.scrimOpacity = clampNum(Number(scrimSlider.value) / 100, 0, 0.65, 0);
      scrimValEl.textContent = Math.round(state.scrimOpacity * 100) + "%";
      applyRootVisualState();
      persistPrefs();
    });
    scrimRow.appendChild(scrimMeta);
    scrimRow.appendChild(scrimSlider);
    skinSec.appendChild(scrimRow);

    // 浮层玻璃深度滑块（70% ~ 98%）
    const glassRow = createEl("div", "ag-prism-slider-row");
    const glassMeta = createEl("div", "ag-prism-slider-meta");
    glassMeta.appendChild(createEl("span", "", "浮层玻璃不透明度"));
    const glassValEl = createEl("span", "", Math.round(state.surfaceAlpha * 100) + "%");
    glassMeta.appendChild(glassValEl);
    const glassSlider = createEl("input", "ag-prism-slider");
    glassSlider.type = "range";
    glassSlider.min = "70";
    glassSlider.max = "98";
    glassSlider.step = "1";
    glassSlider.value = String(Math.round(state.surfaceAlpha * 100));
    glassSlider.addEventListener("input", () => {
      state.surfaceAlpha = clampNum(Number(glassSlider.value) / 100, 0.7, 0.98, 0.9);
      glassValEl.textContent = Math.round(state.surfaceAlpha * 100) + "%";
      applyRootVisualState();
      persistPrefs();
    });
    glassRow.appendChild(glassMeta);
    glassRow.appendChild(glassSlider);
    skinSec.appendChild(glassRow);

    // 本地预设主题列表（点击复制切换命令）
    if (Array.isArray(CONFIG.themes) && CONFIG.themes.length > 0) {
      const chipsWrap = createEl("div", "ag-prism-theme-chips");
      for (let i = 0; i < CONFIG.themes.length; i++) {
        const item = CONFIG.themes[i];
        const chip = createEl("button", "ag-prism-theme-chip", item.name);
        chip.type = "button";
        if (item.id === CONFIG.theme?.id) chip.setAttribute("data-current", "1");
        chip.title =
          (item.tagline ? item.tagline + " · " : "") +
          "焦点 (" +
          Math.round((item.focusX || 0.5) * 100) +
          "%, " +
          Math.round((item.focusY || 0.5) * 100) +
          "%) · 点击复制切换命令";
        chip.addEventListener("click", () => {
          const cmd = "node scripts/apply_skin.mjs --theme " + item.id;
          copyToClipboard(cmd).then((ok) => {
            showToast(ok ? "已复制切换命令：" + item.name : cmd, "ok");
          });
        });
        chipsWrap.appendChild(chip);
      }
      skinSec.appendChild(chipsWrap);
    }

    body.appendChild(skinSec);

    // 4. 功能模块热开关
    const modSec = createEl("div", "ag-prism-section");
    modSec.appendChild(createEl("div", "ag-prism-section-title", "Prism 增强模块热开关"));
    const toggleList = createEl("div", "ag-prism-toggle-list");
    const featureDefs = [
      ["opticalVial", "光学上下文试管与推理滑块"],
      ["pixelPets", "输入框像素伙伴"],
      ["habitatProps", "昼夜像素摆件（11 款）"],
      ["codeFold", "长代码块折叠与吸顶顶栏"],
      ["outlineNav", "会话大纲与 Alt+↑/↓ 导航"],
      ["contextMenu", "右键快捷菜单与 /btw 追问"],
      ["streamInk", "丝绒流式水墨渐显"],
      ["smoothCaret", "流畅阻尼打字光标"],
      ["motion", "阻尼弹簧微动效"],
    ];

    const switchMap = {};
    for (let i = 0; i < featureDefs.length; i++) {
      const key = featureDefs[i][0];
      const label = featureDefs[i][1];
      const row = createEl("label", "ag-prism-toggle-row");
      row.appendChild(createEl("span", "", label));
      const sw = createEl("button", "ag-prism-switch");
      sw.type = "button";
      sw.setAttribute("role", "switch");
      sw.setAttribute("data-feature-key", key);
      sw.setAttribute("aria-label", label);
      sw.setAttribute("aria-checked", state.features[key] ? "true" : "false");
      sw.addEventListener("click", (ev) => {
        ev.preventDefault();
        state.features[key] = !state.features[key];
        sw.setAttribute("aria-checked", state.features[key] ? "true" : "false");
        applyLiveFeatureChange();
      });
      switchMap[key] = sw;
      row.appendChild(sw);
      toggleList.appendChild(row);
    }
    modSec.appendChild(toggleList);

    // 4.1 昼夜像素摆件款式切换（自动 / 11 款精选）
    const habitatRow = createEl("div", "ag-prism-control-row");
    habitatRow.appendChild(createEl("span", "", "昼夜像素摆件款式"));
    const habitatSelect = createEl("select", "ag-prism-select");
    habitatSelect.setAttribute("aria-label", "昼夜像素摆件款式切换");
    for (let i = 0; i < HABITAT_PROP_OPTIONS.length; i++) {
      const opt = createEl("option", "", HABITAT_PROP_OPTIONS[i][1]);
      opt.value = HABITAT_PROP_OPTIONS[i][0];
      if (HABITAT_PROP_OPTIONS[i][0] === state.habitatPropMode) opt.selected = true;
      habitatSelect.appendChild(opt);
    }
    habitatSelect.addEventListener("change", () => {
      const chosen = normHabitatPropMode(habitatSelect.value, "auto");
      state.habitatPropMode = chosen;
      if (!state.features.habitatProps) {
        state.features.habitatProps = true;
        if (switchMap.habitatProps) switchMap.habitatProps.setAttribute("aria-checked", "true");
      }
      applyLiveFeatureChange();
      const found = HABITAT_PROP_OPTIONS.find((item) => item[0] === chosen);
      showToast("昼夜摆件已切换：" + (found ? found[1] : chosen), "ok");
    });
    habitatRow.appendChild(habitatSelect);
    modSec.appendChild(habitatRow);

    // 4.2 小紫猫彩虹极光模式（自动觉醒 / 常亮）
    const auroraRow = createEl("div", "ag-prism-control-row");
    auroraRow.appendChild(createEl("span", "", "小紫猫彩虹极光"));
    const auroraSeg = createEl("div", "ag-prism-seg");
    const auroraAutoBtn = createEl("button", "ag-prism-seg-btn", "自动");
    auroraAutoBtn.type = "button";
    const auroraAlwaysBtn = createEl("button", "ag-prism-seg-btn", "常亮");
    auroraAlwaysBtn.type = "button";
    const syncAuroraSeg = () => {
      auroraAutoBtn.setAttribute("data-active", state.petAuroraMode === "auto" ? "1" : "0");
      auroraAlwaysBtn.setAttribute("data-active", state.petAuroraMode === "always" ? "1" : "0");
    };
    syncAuroraSeg();
    auroraAutoBtn.addEventListener("click", () => {
      state.petAuroraMode = "auto";
      syncAuroraSeg();
      applyLiveFeatureChange();
      showToast("小紫猫彩虹极光：已切为自动觉醒（叠塔/抚摸/共振触发）", "ok");
    });
    auroraAlwaysBtn.addEventListener("click", () => {
      state.petAuroraMode = "always";
      syncAuroraSeg();
      if (!state.features.pixelPets) {
        state.features.pixelPets = true;
        if (switchMap.pixelPets) switchMap.pixelPets.setAttribute("aria-checked", "true");
      }
      applyLiveFeatureChange();
      showToast("小紫猫彩虹极光：已开启全息常亮", "ok");
    });
    auroraSeg.appendChild(auroraAutoBtn);
    auroraSeg.appendChild(auroraAlwaysBtn);
    auroraRow.appendChild(auroraSeg);
    modSec.appendChild(auroraRow);

    body.appendChild(modSec);
    panel.appendChild(body);

    // 5. 底部快捷提示与恢复默认
    const foot = createEl("div", "ag-prism-panel-foot");
    foot.appendChild(createEl("span", "", "Alt+↑/↓ 切换轮次 · Shift+右键 原生菜单"));
    const resetBtn = createEl("button", "ag-prism-mini-btn", "恢复默认");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", () => {
      state.perfMode = CONFIG.perfMode || "balanced";
      state.scrimOpacity = clampNum(CONFIG.theme?.scrimOpacity, 0, 0.65, 0);
      state.surfaceAlpha = 0.9;
      state.focusDim = false;
      state.petAuroraMode = CONFIG.petAuroraMode === "always" ? "always" : "auto";
      state.habitatPropMode = normHabitatPropMode(CONFIG.habitatPropMode, "auto");
      state.features.opticalVial = CONFIG.features.opticalVial !== false;
      state.features.pixelPets = CONFIG.features.pixelPets !== false;
      state.features.habitatProps = CONFIG.features.habitatProps !== false;
      state.features.codeFold = CONFIG.features.codeFold !== false;
      state.features.outlineNav = CONFIG.features.outlineNav !== false;
      state.features.contextMenu = CONFIG.features.contextMenu !== false;
      state.features.streamInk = CONFIG.features.streamInk !== false;
      state.features.smoothCaret = CONFIG.features.smoothCaret !== false;
      state.features.motion = CONFIG.features.motion !== false;
      safe(() => win.localStorage && win.localStorage.removeItem(PREFS_STORAGE_KEY));
      applyLiveFeatureChange();
      closeControlPanel();
      showToast("已恢复 Prism 默认配置", "ok");
    });
    foot.appendChild(resetBtn);
    panel.appendChild(foot);

    portalRoot.appendChild(panel);

    const anchorRect = safe(() => triggerBtnEl && triggerBtnEl.getBoundingClientRect(), null);
    const panelW = 344;
    const panelH = Math.min(580, (win.innerHeight || 800) - 64);
    const rawX = anchorRect ? anchorRect.right - panelW : (win.innerWidth || 1280) - panelW - 16;
    const rawY = anchorRect ? anchorRect.bottom + 8 : 48;
    const pos = clampPopupPosition(rawX, rawY, panelW, panelH, 12);
    panel.style.left = pos.left + "px";
    panel.style.top = pos.top + "px";

    panelEl = panel;
    panelOpen = true;
    if (triggerBtnEl) triggerBtnEl.setAttribute("aria-expanded", "true");
    animateOverlayIn(panel, -6);
  }

  function syncControlTrigger() {
    if (destroyed || !state.features.controlPanel) {
      closeControlPanel();
      if (triggerBtnEl) {
        safe(() => triggerBtnEl.remove());
        triggerBtnEl = null;
      }
      return;
    }

    const hostBar = qs(SEL_TITLEBAR_PRIMARY) || qs(SEL_TITLEBAR_FALLBACK);

    // 若之前使用兜底浮动按钮，现在顶栏就绪则无缝迁回顶栏
    if (triggerBtnEl && triggerBtnEl.isConnected !== false) {
      if (hostBar && triggerIsFloating) {
        safe(() => triggerBtnEl.remove());
        triggerBtnEl = null;
      } else {
        return;
      }
    }

    runGuardedMutation(() => {
      const btn = createEl("button", "ag-prism-trigger-btn");
      btn.type = "button";
      btn.title = "棱镜光学控制台（点击展开微调与热开关）";
      btn.setAttribute("aria-label", "棱镜光学控制台");
      btn.setAttribute("aria-expanded", "false");
      btn.appendChild(createSvg(["M8 1.8L14 12.6H2L8 1.8z", "M8 1.8v10.8"], 13));
      btn.appendChild(createEl("span", "", "棱镜"));

      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (panelOpen) closeControlPanel();
        else openControlPanel();
      });

      if (hostBar) {
        triggerIsFloating = false;
        hostBar.insertBefore(btn, hostBar.firstChild);
      } else {
        triggerIsFloating = true;
        btn.classList.add("ag-prism-trigger-btn--floating");
        portalRoot.appendChild(btn);
      }
      triggerBtnEl = btn;
    });
  }

  // =========================================================================
  // 全局快捷键与点击外部关闭浮层
  // =========================================================================
  registry.addListener(
    doc,
    "mousedown",
    (ev) => {
      const target = ev && ev.target;
      if (ctxMenuEl && !ctxMenuEl.contains(target)) closeContextMenu();
      if (panelEl && !panelEl.contains(target) && (!triggerBtnEl || !triggerBtnEl.contains(target))) {
        closeControlPanel();
      }
      if (outlinePopoverEl && !outlinePopoverEl.contains(target) && (!outlineTriggerEl || !outlineTriggerEl.contains(target))) {
        closeOutlinePopover();
      }
    },
    true
  );

  registry.addListener(
    doc,
    "keydown",
    (ev) => {
      if (!ev) return;

      // 右键菜单键盘导航
      if (ctxMenuEl) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          closeContextMenu();
          return;
        }
        if (ev.key === "ArrowDown") {
          ev.preventDefault();
          setCtxActiveIndex(ctxActiveIdx + 1);
          return;
        }
        if (ev.key === "ArrowUp") {
          ev.preventDefault();
          setCtxActiveIndex(ctxActiveIdx <= 0 ? ctxItems.length - 1 : ctxActiveIdx - 1);
          return;
        }
        if (ev.key === "Enter" && ctxActiveIdx >= 0 && ctxItems[ctxActiveIdx]) {
          ev.preventDefault();
          executeCtxAction(ctxItems[ctxActiveIdx].id);
          return;
        }
      }

      if (ev.key === "Escape") {
        if (panelOpen) {
          ev.preventDefault();
          closeControlPanel();
          return;
        }
        if (outlineOpen) {
          ev.preventDefault();
          closeOutlinePopover();
          return;
        }
      }

      // 非编辑态 Alt+↑ / Alt+↓ 轮次跳转
      if (state.features.outlineNav && ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) {
        if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
          if (isEditableElement(doc.activeElement)) return;
          if (jumpUserTurnByDelta(ev.key === "ArrowUp" ? -1 : 1)) {
            ev.preventDefault();
          }
          return;
        }
      }

      // 输入框回车提交时，延迟唤醒流式渐显状态检测（零轮询）
      if (ev.key === "Enter" && !ev.shiftKey && state.features.streamInk) {
        const active = doc.activeElement;
        if (active && safe(() => active.closest(SEL_INPUT_BOX), null)) {
          registry.addTimeout(syncStreamInkRunningState, 220);
        }
      }
    },
    true
  );

  // 标签页隐藏时立即终止渐显动画与光标定时，实现后台 0fps
  registry.addListener(doc, "visibilitychange", () => {
    if (doc.hidden) {
      clearStreamFades();
      hideSmoothCaret();
      stopScrollGlide();
    } else {
      scheduleStructuralSync();
    }
  });

  // =========================================================================
  // 模块 6：统一单点结构化 DOM 调度器（零全页 characterData，流式期间 >=220ms 降频）
  // =========================================================================
  let schedulerTimer = 0;
  let schedulerRaf = 0;
  let lastSchedulerRunAt = 0;

  function runStructuralSync() {
    schedulerRaf = 0;
    if (destroyed || doc.hidden) return;
    const t0 = nowMs();
    lastSchedulerRunAt = t0;
    stats.schedulerRuns += 1;

    safe(syncControlTrigger);
    safe(syncOutlineTrigger);
    safe(syncCodeBlocks);
    safe(syncStreamInkRunningState);
    safe(healViewportScrollFloor);
    safe(() => opticalCtl && typeof opticalCtl.sync === "function" && opticalCtl.sync());
    safe(() => petsCtl && typeof petsCtl.sync === "function" && petsCtl.sync());

    stats.lastSchedulerCostMs = Number((nowMs() - t0).toFixed(2));
  }

  function scheduleStructuralSync() {
    if (destroyed || doc.hidden || schedulerRaf || schedulerTimer) return;
    const running = isConvRunning();
    const minGap = running ? 220 : 80;
    const elapsed = nowMs() - lastSchedulerRunAt;
    if (elapsed >= minGap) {
      schedulerRaf = registry.addRaf(runStructuralSync);
    } else {
      schedulerTimer = registry.addTimeout(() => {
        schedulerTimer = 0;
        if (!destroyed && !doc.hidden && !schedulerRaf) {
          schedulerRaf = registry.addRaf(runStructuralSync);
        }
      }, Math.max(16, Math.round(minGap - elapsed)));
    }
  }

  function isRelevantAddedElement(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.getAttribute("data-antigravity-prism-owned") === "1" || node.id === ROOT_ID) return false;
    const tag = String(node.tagName || "").toUpperCase();
    if (tag === "PRE" || tag === "MAIN") return true;
    if (node.id === "antigravity.agentSidePanelInputBox") return true;
    if (node.hasAttribute && node.hasAttribute("data-radix-popper-content-wrapper")) return true;
    if (
      node.classList &&
      (node.classList.contains("agy-overlay") || node.classList.contains("agy-composer-footer"))
    ) {
      return true;
    }
    const tid = node.getAttribute("data-testid") || "";
    if (
      tid === "conversation-view" ||
      tid === "conversation-navigator" ||
      tid === "pane-titlebar-toolbar" ||
      tid === "title-menu-bar" ||
      tid === "autoscroll-viewport" ||
      tid === "user-input-step" ||
      tid === "input-cancel-button" ||
      tid === "stop-button" ||
      tid === "planner-response-text" ||
      tid === "agent-response" ||
      tid === "agent-input-box" ||
      tid === "model-selector-panel" ||
      tid === "model-selector-trigger"
    ) {
      return true;
    }
    if (node.childElementCount > 0) {
      return Boolean(
        safe(
          () =>
            node.querySelector(
              'pre, [data-testid="conversation-navigator"], [data-testid="pane-titlebar-toolbar"], [data-testid="title-menu-bar"], [data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="conversation-view"], [data-testid="agent-input-box"], [data-testid="model-selector-panel"], [data-testid="model-selector-trigger"], .agy-composer-footer, .agy-overlay, [data-radix-popper-content-wrapper]'
            ),
          null
        )
      );
    }
    return false;
  }

  if (typeof MutationObserver === "function") {
    const bodyObserver = registry.trackObserver(
      new MutationObserver((records) => {
        if (destroyed || mutatingGuard > 0 || doc.hidden) return;
        let shouldSchedule = false;
        const startT = nowMs();
        for (let i = 0; i < records.length; i++) {
          if (nowMs() - startT > 2.2) break; // 短路时间预算保护
          const m = records[i];
          if (m.type !== "childList") continue;
          const target = m.target;
          if (
            target &&
            target.nodeType === 1 &&
            (target.id === ROOT_ID || safe(() => target.closest('[data-antigravity-prism-owned="1"]'), null))
          ) {
            continue;
          }
          if (m.addedNodes && m.addedNodes.length) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              if (isRelevantAddedElement(m.addedNodes[j])) {
                shouldSchedule = true;
                break;
              }
            }
          }
          if (!shouldSchedule && m.removedNodes && m.removedNodes.length) {
            for (let j = 0; j < m.removedNodes.length; j++) {
              const rn = m.removedNodes[j];
              if (rn && rn.nodeType === 1) {
                const tid = rn.getAttribute("data-testid") || "";
                if (
                  tid === "input-cancel-button" ||
                  tid === "stop-button" ||
                  tid === "model-selector-panel" ||
                  rn === triggerBtnEl ||
                  rn === outlineTriggerEl ||
                  rn.hasAttribute("data-ag-prism-optical-host") ||
                  rn.hasAttribute("data-ag-prism-pets-host")
                ) {
                  shouldSchedule = true;
                  break;
                }
              }
            }
          }
          if (shouldSchedule) break;
        }
        if (shouldSchedule) scheduleStructuralSync();
      })
    );
    safe(() => bodyObserver.observe(doc.body, { childList: true, subtree: true }));
  }

  // =========================================================================
  // 模块 7：子模块统一装配上下文（光学细节 + 输入框像素伙伴与昼夜摆件）
  // =========================================================================
  const subModuleCtx = {
    win,
    doc,
    portalRoot,
    config: CONFIG,
    getPrefs() {
      return {
        perfMode: state.perfMode,
        scrimOpacity: state.scrimOpacity,
        surfaceAlpha: state.surfaceAlpha,
        focusDim: state.focusDim,
        petAuroraMode: state.petAuroraMode,
        habitatPropMode: state.habitatPropMode,
        features: { ...state.features },
      };
    },
    updatePrefs(patch) {
      if (destroyed || !patch || typeof patch !== "object") return;
      if (patch.perfMode === "balanced" || patch.perfMode === "performance") {
        state.perfMode = patch.perfMode;
      }
      if (patch.petAuroraMode === "auto" || patch.petAuroraMode === "always") {
        state.petAuroraMode = patch.petAuroraMode;
      }
      if (typeof patch.habitatPropMode === "string" && patch.habitatPropMode.trim()) {
        state.habitatPropMode = normHabitatPropMode(patch.habitatPropMode, state.habitatPropMode);
      }
      if (patch.features && typeof patch.features === "object") {
        const keys = Object.keys(state.features);
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (patch.features[k] != null) state.features[k] = Boolean(patch.features[k]);
        }
      }
      applyLiveFeatureChange();
    },
    registerCleanup: registry.onCleanup,
    registry,
    markOwned,
    createEl,
    createSvg,
    runGuardedMutation,
    showToast,
    triggerSlashAction,
    collapseHistorySteps,
    isConvRunning,
    clampPopupPosition,
    animateOverlayIn,
    emitEvent,
    onEvent,
  };

  if (typeof MOUNT_OPTICAL_FN === "function") {
    opticalCtl = safe(() => MOUNT_OPTICAL_FN(subModuleCtx), null);
  }
  if (typeof MOUNT_PETS_FN === "function") {
    petsCtl = safe(() => MOUNT_PETS_FN(subModuleCtx), null);
  }

  // 注册额外清理钩子
  registry.onCleanup(() => {
    clearToast();
    closeContextMenu();
    closeOutlinePopover();
    closeControlPanel();
    stopScrollGlide();
    detachStreamInkObserver();
    clearStreamFades();
    hideSmoothCaret();
    teardownCodeFold();
    safe(() => opticalCtl && typeof opticalCtl.dispose === "function" && opticalCtl.dispose());
    safe(() => petsCtl && typeof petsCtl.dispose === "function" && petsCtl.dispose());
    opticalCtl = null;
    petsCtl = null;
    eventBusMap.clear();
  });

  // 暴露幂等全局卸载与调试接口
  win.__antigravityPrismCleanup = function antigravityPrismCleanup() {
    registry.disposeAll();
    safe(() => styleEl.remove());
    safe(() => portalRoot.remove());
    safe(() => {
      const owned = doc.querySelectorAll('[data-antigravity-prism-owned="1"]');
      for (let i = 0; i < owned.length; i++) owned[i].remove();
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
      "data-ag-prism-pets-host",
    ];
    for (let i = 0; i < hostAttrs.length; i++) {
      const nodes = qsa("[" + hostAttrs[i] + "]");
      for (let j = 0; j < nodes.length; j++) safe(() => nodes[j].removeAttribute(hostAttrs[i]));
    }
    const de = doc.documentElement;
    if (de) {
      de.removeAttribute("data-antigravity-prism-version");
      de.removeAttribute("data-ag-prism-perf");
      de.removeAttribute("data-ag-prism-motion");
      de.removeAttribute("data-ag-prism-focus-dim");
      if (de.style) {
        de.style.removeProperty("--antigravity-skin-scrim");
        de.style.removeProperty("--ag-prism-surface-alpha");
        de.style.removeProperty("--ag-prism-spring-snappy");
        de.style.removeProperty("--ag-prism-spring-gentle");
      }
    }
    if (typeof CSS !== "undefined" && CSS.highlights && typeof CSS.highlights.delete === "function") {
      for (let i = 0; i < HIGHLIGHT_NAMES.length; i++) {
        safe(() => CSS.highlights.delete(HIGHLIGHT_NAMES[i]));
      }
    }
    try {
      delete win.__antigravityPrism;
    } catch (_) {
      win.__antigravityPrism = undefined;
    }
    try {
      delete win.__antigravityPrismCleanup;
    } catch (_) {
      win.__antigravityPrismCleanup = undefined;
    }
    return { success: true, cleaned: true };
  };

  const enabledModules = Object.keys(state.features).filter((k) => state.features[k]);

  win.__antigravityPrism = {
    version: ENGINE_VERSION,
    getDebugState() {
      return {
        version: ENGINE_VERSION,
        perfMode: state.perfMode,
        scrimOpacity: state.scrimOpacity,
        surfaceAlpha: state.surfaceAlpha,
        focusDim: state.focusDim,
        petAuroraMode: state.petAuroraMode,
        habitatPropMode: state.habitatPropMode,
        features: { ...state.features },
        modules: Object.keys(state.features).filter((k) => state.features[k]),
        stats: { ...stats },
        listeners: registry.listenerCount(),
        observers: registry.observerCount(),
        ownedNodeCount: qsa('[data-antigravity-prism-owned="1"]').length,
        hasStyle: Boolean(doc.getElementById(STYLE_ID)),
        hasRoot: Boolean(doc.getElementById(ROOT_ID)),
        isRunning: isConvRunning(),
        optical: safe(() => (opticalCtl && typeof opticalCtl.getDebugState === "function" ? opticalCtl.getDebugState() : null), null),
        pets: safe(() => (petsCtl && typeof petsCtl.getDebugState === "function" ? petsCtl.getDebugState() : null), null),
      };
    },
    setPrefs: subModuleCtx.updatePrefs,
    collapseHistorySteps,
    openControlPanel,
    closeControlPanel,
    cleanup: win.__antigravityPrismCleanup,
  };

  // 首帧初始化挂载
  runStructuralSync();

  return {
    success: true,
    version: ENGINE_VERSION,
    modules: enabledModules,
  };
}

/**
 * 构建可经由 CDP Runtime.evaluate 执行的 Prism 注入脚本（IIFE 字符串）
 * @param {object} [prismConfig] Prism 配置对象
 * @returns {string}
 */
function buildPrismInjectScript(prismConfig) {
  const merged = mergePrismConfig(prismConfig);
  const css = generatePrismCss(merged);
  const opticalFnCode = typeof getPrismOpticalCode === "function" ? getPrismOpticalCode() : "null";
  const petsFnCode = typeof getPrismPetsCode === "function" ? getPrismPetsCode() : "null";
  return (
    "(" +
    prismRuntimeBootstrap.toString() +
    ")(" +
    safeJsonSerialize(merged) +
    ", " +
    safeJsonSerialize(css) +
    ", " +
    safeJsonSerialize(PRISM_ENGINE_VERSION) +
    ", " +
    opticalFnCode +
    ", " +
    petsFnCode +
    ")"
  );
}

/**
 * 构建可经由 CDP Runtime.evaluate 执行的 Prism 无损清理脚本（IIFE 字符串）
 * @returns {string}
 */
function buildPrismCleanupScript() {
  return "(" + prismCleanupBootstrap.toString() + ")()";
}

module.exports = {
  PRISM_ENGINE_VERSION,
  PRISM_DEFAULT_CONFIG,
  buildPrismInjectScript,
  buildPrismCleanupScript,
};
