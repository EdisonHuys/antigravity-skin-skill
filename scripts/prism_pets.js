/**
 * Antigravity Prism 像素伙伴与昼夜摆件子模块
 *
 * 核心能力：
 * 1. 停靠聊天输入框顶边框上方的 5 只高辨识度像素伙伴（小紫猫 / 小螃蟹 / 小白龙 / 小蓝鲸 / 小巫师），
 *    采用 PX = 3 纯 2D Canvas 锐利像素渲染（image-rendering: pixelated，零 WebGL2）。
 * 2. 支持鼠标拖拽、轻量重力下落、智能吸附堆叠（最高叠成 5 层高塔）、底层联动平移及点击/双击抚摸小表情。
 * 3. 小紫猫彩虹极光彩蛋：复刻 5 色全息棱镜对角波与极光星尘，支持叠塔 >= 3 层、连点抚摸、光学共振或面板常亮触发。
 * 4. 完整内置 11 款昼夜像素摆件（台灯/提灯/蜡烛/篝火/棱镜水晶/星光瓶/仙人掌/沙漏/热咖啡/书堆/黑胶唱片），
 *    随本地时段自动切换，支持点击循环切换与面板指定/开关。
 * 5. 极致省电 0fps 休眠铁律：无操作 7 秒自动打盹停帧（取消 rAF，0fps）、流式回复/失焦/隐藏/performance 模式自动休眠。
 * 6. 安全与清理红线：零不安全 DOM 注入、零动态求值、零常驻定时轮询；所有自建节点打标
 *    data-antigravity-prism-owned="1" 与 data-antigravity-zh-skip="1"，100% 接入统一清理注册表。
 */

"use strict";

/**
 * 生成像素伙伴与 11 款昼夜摆件的隔离样式表
 * @param {object} [_prismConfig] 可选 Prism 配置对象
 * @returns {string} 纯 CSS 字符串
 */
function getPrismPetsCss(_prismConfig) {
  return `
/* =========================================================================
   Antigravity Prism 像素伙伴舞台与 11 款昼夜像素摆件（严格命名空间隔离）
   ========================================================================= */
.ag-prism-pets-stage {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 100% !important;
  height: 158px !important;
  pointer-events: none !important;
  overflow: visible !important;
  z-index: 12 !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  contain: layout style !important;
}

.ag-prism-pets-stage[data-pets-hidden="1"] {
  display: none !important;
}

/* 单个像素伙伴可交互热区：仅此区域响应鼠标悬停、点击与拖拽 */
.ag-prism-pet-actor {
  position: absolute !important;
  left: 0 !important;
  bottom: -2px !important;
  width: 66px !important;
  height: 54px !important;
  pointer-events: auto !important;
  cursor: grab !important;
  touch-action: none !important;
  will-change: transform !important;
  transform-origin: center bottom !important;
  transition: filter 180ms ease !important;
}

.ag-prism-pet-actor:hover {
  filter: drop-shadow(0 2px 6px rgba(255, 224, 178, 0.28)) !important;
}

.ag-prism-pet-actor[data-dragging="1"] {
  cursor: grabbing !important;
  filter: drop-shadow(0 8px 14px rgba(18, 12, 28, 0.45)) !important;
}

.ag-prism-pet-actor[data-aurora="1"] {
  filter: drop-shadow(0 0 8px rgba(155, 114, 203, 0.62)) drop-shadow(0 0 14px rgba(92, 198, 252, 0.42)) !important;
}

.ag-prism-pet-canvas {
  display: block !important;
  width: 66px !important;
  height: 54px !important;
  image-rendering: pixelated !important;
  image-rendering: crisp-edges !important;
  pointer-events: none !important;
}

/* 伙伴轻气泡提示（双击/叠塔/彩虹极光简短反馈，零模糊） */
.ag-prism-pet-badge {
  position: absolute !important;
  left: 50% !important;
  bottom: calc(100% + 2px) !important;
  transform: translate3d(-50%, 0, 0) !important;
  padding: 2px 7px !important;
  border-radius: 9999px !important;
  background: rgba(24, 18, 34, 0.92) !important;
  border: 1px solid rgba(255, 222, 190, 0.34) !important;
  color: #fff6e8 !important;
  font-size: 10px !important;
  line-height: 1.35 !important;
  white-space: nowrap !important;
  pointer-events: none !important;
  opacity: 0 !important;
  transition: opacity 180ms ease, transform 180ms ease !important;
  z-index: 60 !important;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif !important;
}

.ag-prism-pet-badge[data-visible="1"] {
  opacity: 1 !important;
  transform: translate3d(-50%, -3px, 0) !important;
}

/* 11 款昼夜像素摆件容器（仅摆件自身可点击切换，带纯 CSS 柔光呼吸晕，零模糊） */
.ag-prism-habitat-prop {
  position: absolute !important;
  bottom: -1px !important;
  width: 30px !important;
  height: 36px !important;
  pointer-events: auto !important;
  cursor: pointer !important;
  z-index: 6 !important;
  overflow: visible !important;
  display: flex !important;
  align-items: flex-end !important;
  justify-content: center !important;
  transition: transform 160ms ease !important;
}

.ag-prism-habitat-prop:hover {
  transform: translate3d(0, -2px, 0) !important;
}

.ag-prism-habitat-prop[data-hidden="1"] {
  display: none !important;
}

.ag-prism-habitat-canvas {
  display: block !important;
  width: 27px !important;
  height: 33px !important;
  image-rendering: pixelated !important;
  image-rendering: crisp-edges !important;
  pointer-events: none !important;
}

/* 夜间/氛围摆件纯 CSS 柔光晕（无滤镜，性能开销极低） */
.ag-prism-habitat-prop[data-habitat-light] {
  --ag-pet-hc0: 253, 230, 138;
  --ag-pet-hc1: 242, 184, 75;
  --ag-pet-hd: 4.6s;
}

.ag-prism-habitat-prop[data-habitat-light="prism"] {
  --ag-pet-hc0: 164, 208, 255;
  --ag-pet-hc1: 155, 114, 203;
  --ag-pet-hd: 5.2s;
}

.ag-prism-habitat-prop[data-habitat-mode="candle"],
.ag-prism-habitat-prop[data-habitat-mode="campfire"] {
  --ag-pet-hd: 3.9s;
}

.ag-prism-habitat-prop[data-habitat-light]::before,
.ag-prism-habitat-prop[data-habitat-light]::after {
  content: "" !important;
  position: absolute !important;
  left: 50% !important;
  pointer-events: none !important;
  z-index: -1 !important;
  animation: ag-prism-pet-hab-breath var(--ag-pet-hd) ease-in-out infinite !important;
}

.ag-prism-habitat-prop[data-habitat-light]::before {
  top: 40% !important;
  width: 52px !important;
  height: 50px !important;
  transform: translate(-50%, -50%) !important;
  border-radius: 50% !important;
  background: radial-gradient(
    circle closest-side at 50% 50%,
    rgba(var(--ag-pet-hc0), 0.34) 0%,
    rgba(var(--ag-pet-hc0), 0.14) 36%,
    rgba(var(--ag-pet-hc1), 0.05) 66%,
    rgba(var(--ag-pet-hc1), 0) 92%
  ) !important;
}

.ag-prism-habitat-prop[data-habitat-light]::after {
  bottom: 2px !important;
  width: 56px !important;
  height: 8px !important;
  transform: translateX(-50%) !important;
  background: radial-gradient(
    ellipse closest-side at 50% 50%,
    rgba(var(--ag-pet-hc0), 0.28) 0%,
    rgba(var(--ag-pet-hc1), 0.10) 48%,
    rgba(var(--ag-pet-hc1), 0) 85%
  ) !important;
}

@keyframes ag-prism-pet-hab-breath {
  0%,
  100% {
    opacity: 0.72;
  }
  50% {
    opacity: 1;
  }
}

/* 休眠态、性能模式、关闭动效或系统减少动效时全面暂停光晕动画（0fps） */
.ag-prism-pets-stage[data-pets-sleeping="1"] .ag-prism-habitat-prop[data-habitat-light]::before,
.ag-prism-pets-stage[data-pets-sleeping="1"] .ag-prism-habitat-prop[data-habitat-light]::after,
html[data-ag-prism-perf="performance"] .ag-prism-habitat-prop[data-habitat-light]::before,
html[data-ag-prism-perf="performance"] .ag-prism-habitat-prop[data-habitat-light]::after,
html[data-ag-prism-motion="off"] .ag-prism-habitat-prop[data-habitat-light]::before,
html[data-ag-prism-motion="off"] .ag-prism-habitat-prop[data-habitat-light]::after {
  animation: none !important;
  opacity: 0.82 !important;
}

@media (prefers-reduced-motion: reduce) {
  .ag-prism-habitat-prop[data-habitat-light]::before,
  .ag-prism-habitat-prop[data-habitat-light]::after {
    animation: none !important;
    opacity: 0.82 !important;
  }
}
`;
}

/**
 * 浏览器端像素伙伴子模块挂载工厂函数
 * 严禁引用任何外部 Node 作用域变量，完全自包含以便序列化注入。
 * @param {object} ctx Prism 引擎提供的运行时上下文对象
 * @returns {{ sync: Function, onPrefsChange: Function, dispose: Function, getDebugState: Function }}
 */
function mountPrismPets(ctx) {
  "use strict";

  const win = (ctx && ctx.win) || (typeof window !== "undefined" ? window : null);
  const doc = (ctx && ctx.doc) || (typeof document !== "undefined" ? document : null);
  if (!win || !doc) {
    return {
      sync() {},
      onPrefsChange() {},
      dispose() {},
      getDebugState() {
        return { mounted: false, reason: "no-dom" };
      },
    };
  }

  // =========================================================================
  // 1. 安全辅助工具与上下文兼容兜底
  // =========================================================================
  const safe = (fn, fallback) => {
    try {
      return fn();
    } catch (_) {
      return fallback;
    }
  };

  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val));
  const nowMs = () =>
    typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();

  const localDisposers = [];
  const stageDisposers = [];
  const localTimeouts = new Set();
  const localRafs = new Set();

  const markOwned =
    ctx && typeof ctx.markOwned === "function"
      ? ctx.markOwned
      : (el) => {
          if (el && typeof el.setAttribute === "function") {
            el.setAttribute("data-antigravity-prism-owned", "1");
            el.setAttribute("data-antigravity-zh-skip", "1");
            el.setAttribute("translate", "no");
          }
          return el;
        };

  const createEl =
    ctx && typeof ctx.createEl === "function"
      ? ctx.createEl
      : (tag, className, text) => {
          const el = doc.createElement(tag);
          if (className) el.className = className;
          if (text != null) el.textContent = String(text);
          return markOwned(el);
        };

  const runGuardedMutation =
    ctx && typeof ctx.runGuardedMutation === "function" ? ctx.runGuardedMutation : (fn) => fn();

  const addListener = (target, type, handler, options, bucket) => {
    const store = bucket || localDisposers;
    if (ctx && ctx.registry && typeof ctx.registry.addListener === "function") {
      const off = ctx.registry.addListener(target, type, handler, options);
      store.push(off);
      return off;
    }
    if (!target || typeof target.addEventListener !== "function") return () => {};
    target.addEventListener(type, handler, options);
    const off = () => safe(() => target.removeEventListener(type, handler, options));
    store.push(off);
    return off;
  };

  const scheduleTimeout = (fn, ms) => {
    if (ctx && ctx.registry && typeof ctx.registry.addTimeout === "function") {
      const id = ctx.registry.addTimeout(() => {
        localTimeouts.delete(id);
        fn();
      }, ms);
      if (id) localTimeouts.add(id);
      return id;
    }
    const id = win.setTimeout(() => {
      localTimeouts.delete(id);
      safe(fn);
    }, ms);
    localTimeouts.add(id);
    return id;
  };

  const cancelTimeout = (id) => {
    if (!id) return 0;
    localTimeouts.delete(id);
    if (ctx && ctx.registry && typeof ctx.registry.clearTimeout === "function") {
      return ctx.registry.clearTimeout(id);
    }
    safe(() => win.clearTimeout(id));
    return 0;
  };

  const scheduleRaf = (fn) => {
    if (ctx && ctx.registry && typeof ctx.registry.addRaf === "function") {
      const id = ctx.registry.addRaf((ts) => {
        localRafs.delete(id);
        fn(ts);
      });
      if (id) localRafs.add(id);
      return id;
    }
    if (typeof win.requestAnimationFrame !== "function") return 0;
    const id = win.requestAnimationFrame((ts) => {
      localRafs.delete(id);
      safe(() => fn(ts));
    });
    localRafs.add(id);
    return id;
  };

  const cancelRaf = (id) => {
    if (!id) return 0;
    localRafs.delete(id);
    if (ctx && ctx.registry && typeof ctx.registry.cancelRaf === "function") {
      return ctx.registry.cancelRaf(id);
    }
    safe(() => win.cancelAnimationFrame(id));
    return 0;
  };

  const readPrefs = () => {
    const raw = ctx && typeof ctx.getPrefs === "function" ? safe(() => ctx.getPrefs(), null) : null;
    const feats = raw && typeof raw.features === "object" ? raw.features : {};
    return {
      perfMode: raw && raw.perfMode === "performance" ? "performance" : "balanced",
      pixelPets: feats.pixelPets !== false,
      habitatProps: feats.habitatProps !== false,
      motion: feats.motion !== false,
      petAuroraMode: raw && raw.petAuroraMode === "always" ? "always" : "auto",
      habitatPropMode:
        raw && typeof raw.habitatPropMode === "string" && raw.habitatPropMode.trim()
          ? raw.habitatPropMode.trim()
          : "auto",
    };
  };

  const updatePrefsSafe = (patch) => {
    if (ctx && typeof ctx.updatePrefs === "function") {
      safe(() => ctx.updatePrefs(patch));
    }
  };

  const notifyToast = (msg, tone) => {
    if (ctx && typeof ctx.showToast === "function") {
      safe(() => ctx.showToast(msg, tone || "info"));
    }
  };

  const checkConvRunning = () => {
    if (ctx && typeof ctx.isConvRunning === "function") {
      return Boolean(safe(() => ctx.isConvRunning(), false));
    }
    return false;
  };

  // =========================================================================
  // 2. 像素点阵常量、调色板与解码器（复刻 obsidian-prism PX = 3 像素语法）
  // =========================================================================
  const PX = 3;
  const ACTOR_CSS_W = 66;
  const ACTOR_CSS_H = 54;
  const ACTOR_OX_GRID = 3; // 16 格角色居中于 22 格画布（留两侧爪/尾与上方表情空间）
  const ACTOR_OY_GRID = 7; // 底部落在 y = (7 + 10) * 3 = 51px
  const MAX_TOWER_DEPTH = 5; // 最多允许叠成 5 层高塔
  const STACK_STEP_PX = 25; // 每层垂直叠高步进（视觉紧凑且不遮眼睛）
  const STACK_SNAP_RADIUS_PX = 38; // 松手吸附水平半径
  const IDLE_SLEEP_MS = 7000; // 无操作 7 秒自动休眠（0fps）
  const HOST_ATTR = "data-ag-prism-pets-host";
  const SEL_HOST_PRIMARY = "#antigravity\\.agentSidePanelInputBox";
  const SEL_HOST_FALLBACK = '[data-testid="agent-input-box"]';
  const SEL_HOLIDAY_BTN = '[data-testid="holiday-frost-dismiss-button"]';

  function decodePalette(spec, base) {
    const out = base ? { ...base } : {};
    const parts = spec.split(";");
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i];
      if (!seg) continue;
      out[seg[0]] = seg[1] === "r" ? seg.slice(1) : "#" + seg.slice(1);
    }
    return out;
  }

  const SHARED_PROP_PALETTE = decodePalette(
    "k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);" +
      "d9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;" +
      "mrgba(120, 112, 104, 0.55);G7dff9b;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;" +
      "irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);Pd87e64;Mded6cc;Rff3b4f;K9b72f2;S3f7f5c"
  );

  const PALETTES = {
    cat: decodePalette("#947fd6;s735eb5;o141413;ka89fc4;B6a8fd6;O947fd6;qb6a7e6;Qd9cff6", SHARED_PROP_PALETTE),
    clawd: decodePalette("#d97757;sbf684c;o141413;Od97757;qe8a88e;Qf1cbbb", SHARED_PROP_PALETTE),
    dragon: decodePalette("#d7dfef;s95a1c2;o1e1936;Oc6cce6;qbfbde6;Qe2e1f7;Uedf1fc;Ta3a5d6;X818ab2", SHARED_PROP_PALETTE),
    whale: decodePalette("#4e6fff;s3450cf;o141413;O4e6fff;q86a2ff;Qc7d6ff;Ue5f0ff;Ta8cbff;X38bdf8", SHARED_PROP_PALETTE),
    wizard: decodePalette("#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)", SHARED_PROP_PALETTE),
  };

  function expandRows(encoded) {
    if (!encoded) return [];
    const rows = [];
    const segs = encoded.split("/");
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const star = seg.indexOf("*");
      const raw = star >= 0 ? seg.slice(0, star) : seg;
      const times = star >= 0 ? Number(seg.slice(star + 1)) || 1 : 1;
      const row = raw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(Number(cnt)));
      for (let t = 0; t < times; t++) rows.push(row);
    }
    return rows;
  }

  function makeLayer(ox, oy, encoded) {
    return { ox, oy, rows: expandRows(encoded) };
  }

  function mirrorLayer(layer) {
    let w = 0;
    for (let i = 0; i < layer.rows.length; i++) {
      if (layer.rows[i].length > w) w = layer.rows[i].length;
    }
    const rows = layer.rows.map((r) => r.padEnd(w, ".").split("").reverse().join(""));
    return { ox: 16 - (layer.ox + w), oy: layer.oy, rows };
  }

  // 共享阴影、眼睛与互动小表情点阵
  const SHADOW = {
    w12: makeLayer(2, 10, "12h"),
    w14: makeLayer(1, 10, "14h"),
  };

  const EYES_BASE = {
    open: makeLayer(4, 2, "o6.o*2"),
    openL: makeLayer(3, 2, "o6.o*2"),
    openR: makeLayer(5, 2, "o6.o*2"),
    half: makeLayer(4, 3, "o6.o"),
    shut: makeLayer(3, 3, "oo6.oo"),
    happy: makeLayer(3, 2, ".o6.o./o.o4.o.o"),
    wide: makeLayer(3, 2, "oo6.oo*2"),
    blink: makeLayer(3, 3, "ss6.ss"),
    loafShut: makeLayer(3, 6, "oo6.oo"),
  };

  const EYES_FELINE = {};
  const eyeKeys = Object.keys(EYES_BASE);
  for (let i = 0; i < eyeKeys.length; i++) {
    const k = eyeKeys[i];
    EYES_FELINE[k] = k === "loafShut" ? EYES_BASE[k] : { ox: EYES_BASE[k].ox, oy: EYES_BASE[k].oy + 1, rows: EYES_BASE[k].rows };
  }

  const SYMS = {
    heart: makeLayer(5, -6, ".r.r./5r/.3r./..r.."),
    spark: makeLayer(5, -6, "..y..*2/5y/..y..*2"),
    note: makeLayer(5, -6, "..kk./..k.k/..k../3k../kk3."),
    z1: makeLayer(10, -4, "4k/..k./.k../4k"),
    z2: makeLayer(12, -7, "3k/.k./3k"),
  };

  // 小螃蟹部件
  const CLAWD = {
    body: {
      stand: makeLayer(2, 0, "12#*8"),
      squash: makeLayer(1, 2, ".12s./14#*6"),
      turnL: makeLayer(2, 0, "11#s*8"),
      turnR: mirrorLayer(makeLayer(2, 0, "11#s*8")),
    },
    legs: {
      stand: makeLayer(2, 8, ".#.#4.#.#.*2"),
      crouch: makeLayer(2, 9, ".#.#4.#.#."),
      tuck: makeLayer(2, 8, "..#.#..#.#..*2"),
      walkA: makeLayer(2, 8, ".#.s4.#.s./.#6.#3."),
      walkB: mirrorLayer(makeLayer(2, 8, ".#.s4.#.s./.#6.#3.")),
      dangle: makeLayer(2, 8, ".#.#4.#.#./.#.#8.*2"),
      flail: makeLayer(2, 8, "#3.#..#3.#/#10.#"),
    },
    clawL: {
      stub: makeLayer(0, 5, "##*2"),
      up: makeLayer(0, -1, "##*2/#."),
    },
    clawR: {
      stub: makeLayer(14, 5, "##*2"),
      up: makeLayer(14, -1, "##*2/.#"),
    },
  };

  // 小紫猫部件
  const CAT = {
    ears: {
      stand: makeLayer(2, -1, "#10.#/##8.##"),
      nod: makeLayer(2, 0, "#10.#/##8.##"),
      loaf: makeLayer(2, 2, "#10.#/##8.##"),
      airplane: makeLayer(0, 0, "##12.##/3#10.3#"),
    },
    body: {
      stand: makeLayer(2, 1, "12#*7"),
      squash: makeLayer(1, 2, ".12s./14#*6"),
      loaf: makeLayer(1, 4, ".12s./14#*5"),
      turnL: makeLayer(2, 1, "11#s*7"),
      turnR: mirrorLayer(makeLayer(2, 1, "11#s*7")),
    },
    paws: {
      cheer: makeLayer(0, 2, "#14.#*2"),
      up: makeLayer(0, -1, "##12.##*2"),
    },
    tail: {
      up: makeLayer(14, 3, ".s/.#*2/##"),
      sway: makeLayer(14, 3, ".#*2/s#/#."),
      curl: makeLayer(14, 4, "##/.#/s#"),
      loaf: makeLayer(14, 6, ".#*2/s#"),
      puff: makeLayer(14, 2, ".#/##*2/s#/#."),
    },
  };

  // 小白龙部件
  const DRAGON = {
    ears: {
      stand: makeLayer(1, -1, ".T12.T./..XT8.TX.."),
      nod: makeLayer(1, 0, ".T12.T./..XT8.TX.."),
      airplane: makeLayer(1, -1, "T14.T/.XT10.TX."),
    },
    body: {
      stand: makeLayer(2, 1, "12#*4/3#6U3#/3#6q3#/3#6U3#"),
      squash: makeLayer(1, 2, ".12s./14#*2/4#6U4#/4#6q4#/4#6U4#"),
      turnL: makeLayer(2, 1, "11#s*4/##6U3#s/##6q3#s/##6U3#s"),
      turnR: mirrorLayer(makeLayer(2, 1, "11#s*4/##6U3#s/##6q3#s/##6U3#s")),
    },
    legs: {
      stand: makeLayer(2, 8, ".##6.##.*2"),
      crouch: makeLayer(2, 9, ".##6.##."),
      tuck: makeLayer(2, 8, "..##4.##..*2"),
      walkA: makeLayer(2, 8, ".##6.ss./.##9."),
      walkB: mirrorLayer(makeLayer(2, 8, ".##6.ss./.##9.")),
      dangle: makeLayer(2, 8, ".##6.##./.##9.*2"),
    },
    paws: {
      none: makeLayer(0, 2, "X14.X/Xq12.qX/.X12.X."),
      cheer: makeLayer(0, 0, "X14.X/Xq12.qX/.XX10.XX."),
      tuck: makeLayer(1, 4, "X12.X*2"),
    },
    tail: {
      up: makeLayer(14, 4, "3.T/..XT/.##./##s."),
      sway: makeLayer(14, 5, "3.T/.##T/##s."),
      curl: makeLayer(14, 6, ".##T/##s."),
      puff: makeLayer(14, 3, "3.T/..#T/.##./##s."),
    },
  };

  // 小蓝鲸部件
  const WHALE = {
    body: {
      stand: makeLayer(2, 1, ".10#./12#*4/##8U##/#10U#/.#8U#./..8T.."),
      squash: makeLayer(1, 3, "..10s../.12#./14#*2/##10U##/.#10U#./..10T.."),
      loaf: makeLayer(2, 4, ".10s./12#*2/##8U##/#10U#/.10T."),
      turnL: makeLayer(2, 1, ".9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T.."),
      turnR: mirrorLayer(makeLayer(2, 1, ".9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..")),
    },
    paws: {
      none: makeLayer(0, 6, ".s/ss"),
      flap: makeLayer(0, 5, "ss/.s"),
      cheer: makeLayer(0, 4, "ss12.ss/.s12.s."),
      tuck: makeLayer(1, 7, "s"),
    },
    tail: {
      up: makeLayer(13, 1, "..#..#/..4#/3.##./..3#./.3#../##s3."),
      sway: makeLayer(13, 2, "3.#..#/..4#./..3#../.3#3./##s4."),
      loaf: makeLayer(13, 5, "..#.#./.3#../##s3."),
      puff: makeLayer(13, 0, "..#..#/..4#/..3#./.3#../3#3./##s3."),
    },
    eyesLoafShut: makeLayer(3, 5, "oo6.oo"),
  };

  // 小巫师精灵帧（独立戴星芒尖顶帽方块伙伴）
  const WIZARD_FRAMES = {
    stand: makeLayer(0, 0, "7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3."),
    walkB: makeLayer(0, 0, "7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../..s#.#4.#.#s.."),
    happy: makeLayer(0, -1, "5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y."),
    sleep: makeLayer(0, 1, "7.MM7./6.MyMM6./5.6M5./..12M../..12#../..#oo6#oo#../16#/..12#../4.#.#..#.#4."),
    dangle: makeLayer(0, -1, "7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../..#..#4.#..#.."),
  };

  // =========================================================================
  // 3. 完整 11 款昼夜像素摆件（点阵、中文名、时段池与氛围光晕分类）
  // =========================================================================
  const HABITAT_MODES = [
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
  ];

  const HABITAT_LABELS = {
    lamp: "暖光台灯",
    lantern: "复古提灯",
    candle: "摇曳蜡烛",
    campfire: "温暖篝火",
    crystal: "棱镜水晶",
    starjar: "星光瓶",
    cactus: "桌面仙人掌",
    hourglass: "时光沙漏",
    coffee: "热气咖啡",
    books: "精装书堆",
    vinyl: "黑胶唱片",
  };

  const HABITAT_LIGHT_KIND = {
    lamp: "warm",
    lantern: "warm",
    candle: "warm",
    campfire: "warm",
    crystal: "prism",
    starjar: "prism",
  };

  const HABITAT_POOLS = {
    night: ["lamp", "lantern", "candle", "campfire", "crystal", "starjar"],
    morning: ["coffee", "cactus", "books"],
    afternoon: ["cactus", "coffee", "books", "vinyl", "crystal"],
    evening: ["lantern", "lamp", "starjar", "candle", "vinyl"],
  };

  const HABITAT_SPRITES = {
    lamp: makeLayer(0, 0, "3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl."),
    lantern: makeLayer(0, 0, "3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n."),
    candle: makeLayer(0, 0, "3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn.."),
    campfire: makeLayer(0, 0, "5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz."),
    crystal: makeLayer(0, 0, "4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z."),
    starjar: makeLayer(0, 0, "3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b.."),
    cactus: makeLayer(0, 0, "3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n.."),
    hourglass: makeLayer(0, 0, ".5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n."),
    coffee: makeLayer(0, 0, "..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg."),
    books: makeLayer(0, 0, "..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S"),
    vinyl: makeLayer(0, 0, "6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn"),
  };

  function resolveAutoHabitatMode(timeMs) {
    const t = Number.isFinite(timeMs) ? timeMs : Date.now();
    const hour = new Date(t).getHours();
    const pool =
      hour >= 21 || hour < 6
        ? HABITAT_POOLS.night
        : hour < 11
          ? HABITAT_POOLS.morning
          : hour < 17
            ? HABITAT_POOLS.afternoon
            : HABITAT_POOLS.evening;
    const idx = Math.abs(Math.floor(t / 864e5) * 7 + hour) % pool.length;
    return pool[idx];
  }

  // =========================================================================
  // 4. 小紫猫 5 色全息棱镜彩虹极光波插值（复刻 CHROMA_HEX）
  // =========================================================================
  const CHROMA_HEX = ["#4285F4", "#9B72CB", "#EA4335", "#FBBC04", "#5CC6FC"];
  const CHROMA_STOPS = CHROMA_HEX.map((hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]);
  const chromaCache = Object.create(null);

  function evalChromaColor(gx, gy, phaseStep, isShadow) {
    const step = ((phaseStep % 12) + 12) % 12;
    const sum = gx + gy;
    const key = (step << 9) | ((sum + 32) << 1) | (isShadow ? 1 : 0);
    if (chromaCache[key]) return chromaCache[key];

    const raw = (sum * 0.068 - step / 12) % 1;
    const u = (raw < 0 ? raw + 1 : raw) * CHROMA_STOPS.length;
    const i0 = Math.floor(u) % CHROMA_STOPS.length;
    const i1 = (i0 + 1) % CHROMA_STOPS.length;
    const t = u - Math.floor(u);
    const s = t * t * (3 - 2 * t);
    const c0 = CHROMA_STOPS[i0];
    const c1 = CHROMA_STOPS[i1];

    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (isShadow) {
      r = r * 0.68 + 18 * 0.14;
      g = g * 0.68 + 22 * 0.14;
      b = b * 0.72 + 40 * 0.14;
    }
    const toHex = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
    const color = "#" + toHex(r) + toHex(g) + toHex(b);
    chromaCache[key] = color;
    return color;
  }

  // 像素层绘制引擎（行内同色游程合并减少 fillRect 调用）
  function drawLayers(c2, oxGrid, oyGrid, pxSize, palette, layers, colorResolver) {
    let lastFill = "";
    for (let li = 0; li < layers.length; li++) {
      const part = layers[li];
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry];
        const gy = part.oy + ry;
        const py = (oyGrid + gy) * pxSize;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === "." || ch === " ") continue;
          const gx = part.ox + rx;
          const col = colorResolver ? colorResolver(ch, gx, gy, palette) : palette[ch];
          if (!col) continue;
          let span = 1;
          while (rx + span < row.length) {
            const nch = row[rx + span];
            if (nch === "." || nch === " ") break;
            const ncol = colorResolver ? colorResolver(nch, gx + span, gy, palette) : palette[nch];
            if (ncol !== col) break;
            span += 1;
          }
          if (col !== lastFill) {
            c2.fillStyle = col;
            lastFill = col;
          }
          c2.fillRect((oxGrid + gx) * pxSize, py, pxSize * span, pxSize);
          rx += span - 1;
        }
      }
    }
  }

  // =========================================================================
  // 5. 宠物实体定义、堆叠高塔求解器与物理逻辑
  // =========================================================================
  const ACTOR_SPECS = [
    { id: "cat", label: "小紫猫", ratio: 0.16, halfW: 22 },
    { id: "clawd", label: "小螃蟹", ratio: 0.34, halfW: 22 },
    { id: "dragon", label: "小白龙", ratio: 0.52, halfW: 22 },
    { id: "whale", label: "小蓝鲸", ratio: 0.68, halfW: 22 },
    { id: "wizard", label: "小巫师", ratio: 0.82, halfW: 20 },
  ];

  let destroyed = false;
  let hostEl = null;
  let stageEl = null;
  let habitatEl = null;
  let habitatCanvas = null;
  let hostResizeObs = null;
  let stageWidth = 720;
  let rightSafePad = 48;
  let dpr = Math.min(2, Math.max(1, Number(win.devicePixelRatio) || 1));

  // 运行时动画与休眠状态
  let rafId = 0;
  let sleeping = false;
  let sleepReason = "init";
  let lastActiveAt = nowMs();
  let lastFrameAt = 0;
  let tickIndex = 0;
  let tickAccumMs = 0;
  let windowBlurred = false;

  // 彩虹极光彩蛋状态
  let auroraManualBoost = false;
  let auroraPulseUntil = 0;
  let auroraActive = false;
  let catPetClicks = [];

  // 摆件状态
  let currentHabitatKey = "";
  let lastHabitatCheckAt = 0;

  // 拖拽状态
  let dragState = null;

  // 构建 5 只伙伴实体
  const actors = ACTOR_SPECS.map((spec, idx) => ({
    id: spec.id,
    label: spec.label,
    ratio: spec.ratio,
    halfW: spec.halfW,
    x: 64 + idx * 108, // 中心 X（像素）
    y: 0, // 离地高度（>=0，越大越高）
    vx: 0,
    vy: 0,
    dir: idx % 2 === 0 ? 1 : -1,
    pose: "idle",
    sym: null,
    symUntil: 0,
    stackedOn: null, // 所站底座伙伴 id
    dragging: false,
    falling: false,
    walkUntil: 0,
    nextWalkAt: 1600 + idx * 950,
    blinkUntil: 0,
    nextBlinkAt: 2200 + idx * 1300,
    badgeTimer: 0,
    el: null,
    canvas: null,
    badgeEl: null,
    lastFrameSig: "",
    lastDomTransform: "",
    lastDomZ: "",
    lastClickAt: 0,
  }));

  const actorMap = Object.create(null);
  for (let i = 0; i < actors.length; i++) {
    actorMap[actors[i].id] = actors[i];
  }

  function getActor(id) {
    return id ? actorMap[id] || null : null;
  }

  // 查询某伙伴正上方的直接叠加者
  function getRiderOf(baseId) {
    for (let i = 0; i < actors.length; i++) {
      if (actors[i].stackedOn === baseId) return actors[i];
    }
    return null;
  }

  // 沿底座链向上/向下追踪当前高塔状态（防循环）
  function walkStack(id) {
    const seen = new Set();
    let cur = getActor(id);
    let depth = 0;
    while (cur && cur.stackedOn && !seen.has(cur.id)) {
      seen.add(cur.id);
      const base = getActor(cur.stackedOn);
      if (!base) {
        cur.stackedOn = null;
        break;
      }
      cur = base;
      depth += 1;
    }
    return { root: cur, depth };
  }

  function getTowerChainFrom(baseId) {
    const chain = [];
    const seen = new Set();
    let cur = getActor(baseId);
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.push(cur);
      cur = getRiderOf(cur.id);
    }
    return chain;
  }

  function getTowerHeightOf(anyId) {
    const info = walkStack(anyId);
    if (!info.root) return 1;
    return getTowerChainFrom(info.root.id).length;
  }

  function getTowerTopOf(anyId) {
    const info = walkStack(anyId);
    if (!info.root) return getActor(anyId);
    const chain = getTowerChainFrom(info.root.id);
    return chain[chain.length - 1] || info.root;
  }

  function computeTowerStats() {
    let maxDepth = 1;
    let catInTallTower = false;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.stackedOn) continue;
      const chain = getTowerChainFrom(a.id);
      if (chain.length > maxDepth) maxDepth = chain.length;
      if (chain.length >= 3) {
        for (let j = 0; j < chain.length; j++) {
          if (chain[j].id === "cat") catInTallTower = true;
        }
      }
    }
    return { maxDepth, catInTallTower };
  }

  function getStageBounds() {
    const minX = 28;
    const maxX = Math.max(minX + 60, stageWidth - rightSafePad - 28);
    return { minX, maxX };
  }

  // 一维地面刚体分离，确保地面伙伴/塔底座不重叠
  function separateGroundActors(lockedId) {
    const bounds = getStageBounds();
    const ground = [];
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.stackedOn && !a.dragging && !a.falling) ground.push(a);
    }
    if (ground.length < 2) {
      if (ground.length === 1) {
        ground[0].x = clamp(ground[0].x, bounds.minX, bounds.maxX);
      }
      return;
    }

    ground.sort((a, b) => a.x - b.x);
    const minGap = 6;
    for (let iter = 0; iter < 5; iter++) {
      let moved = false;
      for (let i = 0; i < ground.length - 1; i++) {
        const left = ground[i];
        const right = ground[i + 1];
        const req = left.halfW + right.halfW + minGap;
        const dist = right.x - left.x;
        if (dist >= req - 0.1) continue;
        const push = req - dist;
        moved = true;
        if (left.id === lockedId) {
          right.x = clamp(right.x + push, bounds.minX, bounds.maxX);
        } else if (right.id === lockedId) {
          left.x = clamp(left.x - push, bounds.minX, bounds.maxX);
        } else {
          left.x = clamp(left.x - push * 0.5, bounds.minX, bounds.maxX);
          right.x = clamp(right.x + push * 0.5, bounds.minX, bounds.maxX);
        }
      }
      if (!moved) break;
    }
  }

  // 同步所有已堆叠高塔的水平与垂直坐标
  function syncAllTowers() {
    const bounds = getStageBounds();
    for (let i = 0; i < actors.length; i++) {
      const root = actors[i];
      if (root.stackedOn) continue;
      if (!root.dragging) {
        root.x = clamp(root.x, bounds.minX, bounds.maxX);
      }
      const chain = getTowerChainFrom(root.id);
      for (let lv = 1; lv < chain.length; lv++) {
        const rider = chain[lv];
        rider.x = root.x;
        rider.y = root.y + lv * STACK_STEP_PX;
        rider.vx = 0;
        rider.vy = 0;
        rider.falling = false;
      }
    }
  }

  function showActorBadge(actor, text, durationMs) {
    if (!actor || !actor.badgeEl || destroyed) return;
    actor.badgeTimer = cancelTimeout(actor.badgeTimer);
    actor.badgeEl.textContent = text;
    actor.badgeEl.setAttribute("data-visible", "1");
    actor.badgeTimer = scheduleTimeout(() => {
      if (actor.badgeEl) actor.badgeEl.removeAttribute("data-visible");
      actor.badgeTimer = 0;
    }, durationMs || 1500);
  }

  // 判定当前小紫猫彩虹极光是否激活
  function evaluateAuroraState(now) {
    const prefs = readPrefs();
    const tStats = computeTowerStats();
    const active =
      prefs.petAuroraMode === "always" ||
      auroraManualBoost ||
      tStats.catInTallTower ||
      now < auroraPulseUntil;
    auroraActive = active;
    const cat = getActor("cat");
    if (cat && cat.el) {
      if (active) cat.el.setAttribute("data-aurora", "1");
      else cat.el.removeAttribute("data-aurora");
    }
    return active;
  }

  // =========================================================================
  // 6. 帧绘制：5 只像素伙伴（含小紫猫彩虹极光与星尘）与 11 款昼夜摆件
  // =========================================================================
  function buildActorLayers(actor, isSleepingNow, now) {
    const id = actor.id;
    const isDragging = actor.dragging;
    const isFalling = actor.falling;
    const isHappy = actor.sym === "heart" || actor.sym === "spark" || actor.sym === "note";
    const isWalking = !isSleepingNow && !isDragging && !isFalling && !actor.stackedOn && now < actor.walkUntil;
    const isBlinking = !isSleepingNow && !isDragging && !isHappy && now < actor.blinkUntil;
    const walkStep = Math.floor(tickIndex / 2) % 4;
    const layers = [];

    // 非悬空时绘制地面阴影
    if (!isDragging && actor.y <= 1) {
      layers.push(isSleepingNow ? SHADOW.w14 : SHADOW.w12);
    }

    if (id === "wizard") {
      if (isDragging) layers.push(WIZARD_FRAMES.dangle);
      else if (isSleepingNow) layers.push(WIZARD_FRAMES.sleep);
      else if (isHappy) layers.push(WIZARD_FRAMES.happy);
      else if (isWalking && walkStep % 2 === 1) layers.push(WIZARD_FRAMES.walkB);
      else layers.push(WIZARD_FRAMES.stand);
    } else if (id === "cat") {
      if (isSleepingNow) {
        layers.push(CAT.ears.loaf, CAT.body.loaf, EYES_FELINE.loafShut, CAT.tail.loaf);
      } else if (isDragging) {
        layers.push(CAT.ears.airplane, CLAWD.legs.dangle, CAT.body.stand, EYES_FELINE.wide, CAT.tail.puff);
      } else if (isHappy) {
        layers.push(
          CAT.ears.nod,
          CLAWD.legs.crouch,
          CAT.body.squash,
          EYES_FELINE.happy,
          CAT.paws.cheer,
          tickIndex % 2 === 0 ? CAT.tail.up : CAT.tail.puff
        );
      } else {
        const leg = isWalking ? (walkStep === 0 ? CLAWD.legs.walkA : walkStep === 2 ? CLAWD.legs.walkB : CLAWD.legs.stand) : CLAWD.legs.stand;
        const body = isWalking ? (actor.dir < 0 ? CAT.body.turnL : CAT.body.turnR) : CAT.body.stand;
        const eye = isBlinking ? EYES_FELINE.blink : isWalking ? (actor.dir < 0 ? EYES_FELINE.openL : EYES_FELINE.openR) : EYES_FELINE.open;
        const tail = tickIndex % 6 < 3 ? CAT.tail.up : CAT.tail.sway;
        layers.push(CAT.ears.stand, leg, body, eye, tail);
      }
    } else if (id === "clawd") {
      if (isSleepingNow) {
        layers.push(CLAWD.legs.tuck, CLAWD.body.squash, EYES_BASE.shut, CLAWD.clawL.stub, CLAWD.clawR.stub);
      } else if (isDragging) {
        layers.push(
          tickIndex % 2 === 0 ? CLAWD.legs.dangle : CLAWD.legs.flail,
          CLAWD.body.stand,
          EYES_BASE.wide,
          CLAWD.clawL.up,
          CLAWD.clawR.up
        );
      } else if (isHappy) {
        layers.push(CLAWD.legs.crouch, CLAWD.body.squash, EYES_BASE.happy, CLAWD.clawL.up, CLAWD.clawR.up);
      } else {
        const leg = isWalking ? (walkStep === 0 ? CLAWD.legs.walkA : walkStep === 2 ? CLAWD.legs.walkB : CLAWD.legs.stand) : CLAWD.legs.stand;
        const body = isWalking ? (actor.dir < 0 ? CLAWD.body.turnL : CLAWD.body.turnR) : CLAWD.body.stand;
        const eye = isBlinking ? EYES_BASE.blink : isWalking ? (actor.dir < 0 ? EYES_BASE.openL : EYES_BASE.openR) : EYES_BASE.open;
        layers.push(leg, body, eye, CLAWD.clawL.stub, CLAWD.clawR.stub);
      }
    } else if (id === "dragon") {
      if (isSleepingNow) {
        layers.push(DRAGON.ears.nod, DRAGON.legs.tuck, DRAGON.body.squash, EYES_FELINE.shut, DRAGON.paws.tuck, DRAGON.tail.curl);
      } else if (isDragging) {
        layers.push(DRAGON.ears.airplane, DRAGON.legs.dangle, DRAGON.body.stand, EYES_FELINE.wide, DRAGON.paws.cheer, DRAGON.tail.puff);
      } else if (isHappy) {
        layers.push(DRAGON.ears.nod, DRAGON.legs.crouch, DRAGON.body.squash, EYES_FELINE.happy, DRAGON.paws.cheer, DRAGON.tail.puff);
      } else {
        const leg = isWalking ? (walkStep === 0 ? DRAGON.legs.walkA : walkStep === 2 ? DRAGON.legs.walkB : DRAGON.legs.stand) : DRAGON.legs.stand;
        const body = isWalking ? (actor.dir < 0 ? DRAGON.body.turnL : DRAGON.body.turnR) : DRAGON.body.stand;
        const eye = isBlinking ? EYES_FELINE.blink : isWalking ? (actor.dir < 0 ? EYES_FELINE.openL : EYES_FELINE.openR) : EYES_FELINE.open;
        const tail = tickIndex % 6 < 3 ? DRAGON.tail.up : DRAGON.tail.sway;
        layers.push(DRAGON.ears.stand, leg, body, eye, isWalking && walkStep % 2 === 0 ? DRAGON.paws.cheer : DRAGON.paws.none, tail);
      }
    } else if (id === "whale") {
      if (isSleepingNow) {
        layers.push(WHALE.body.loaf, WHALE.eyesLoafShut, WHALE.paws.tuck, WHALE.tail.loaf);
      } else if (isDragging) {
        layers.push(WHALE.body.stand, EYES_FELINE.wide, WHALE.paws.cheer, WHALE.tail.puff);
      } else if (isHappy) {
        layers.push(WHALE.body.squash, EYES_FELINE.happy, WHALE.paws.cheer, WHALE.tail.puff);
      } else {
        const body = isWalking ? (actor.dir < 0 ? WHALE.body.turnL : WHALE.body.turnR) : WHALE.body.stand;
        const eye = isBlinking ? EYES_FELINE.blink : isWalking ? (actor.dir < 0 ? EYES_FELINE.openL : EYES_FELINE.openR) : EYES_FELINE.open;
        const paw = isWalking && walkStep < 2 ? WHALE.paws.flap : WHALE.paws.none;
        const tail = tickIndex % 6 < 3 ? WHALE.tail.up : WHALE.tail.sway;
        layers.push(body, eye, paw, tail);
      }
    }

    // 表情或休眠 Zzz 叠加
    if (actor.sym && now < actor.symUntil && SYMS[actor.sym]) {
      layers.push(SYMS[actor.sym]);
    } else if (isSleepingNow) {
      layers.push(actor.id === "cat" || actor.id === "clawd" ? SYMS.z1 : SYMS.z2);
    }

    return layers;
  }

  function renderActor(actor, isSleepingNow, now, force) {
    if (!actor.canvas) return;
    const isAuroraCat = actor.id === "cat" && auroraActive;
    const auroraStep = isAuroraCat ? (isSleepingNow ? 0 : tickIndex % 12) : -1;
    const isWalking = !isSleepingNow && !actor.dragging && !actor.falling && !actor.stackedOn && now < actor.walkUntil;
    const walkStep = isWalking ? Math.floor(tickIndex / 2) % 4 : 0;
    const blinkFlag = !isSleepingNow && !actor.dragging && now < actor.blinkUntil ? 1 : 0;
    const symKey = actor.sym && now < actor.symUntil ? actor.sym : isSleepingNow ? "zzz" : "";
    const sig =
      (isSleepingNow ? "S" : "A") +
      "|" +
      (actor.dragging ? "D" : actor.falling ? "F" : "G") +
      "|" +
      (actor.y <= 1 ? "0" : "1") +
      "|" +
      walkStep +
      "|" +
      actor.dir +
      "|" +
      blinkFlag +
      "|" +
      symKey +
      "|" +
      auroraStep +
      "|" +
      (tickIndex % 6 < 3 ? 0 : 1);

    if (!force && actor.lastFrameSig === sig) return;
    actor.lastFrameSig = sig;

    const c2 = actor.canvas._ctx || (actor.canvas._ctx = actor.canvas.getContext("2d"));
    if (!c2) return;

    const expectW = Math.round(ACTOR_CSS_W * dpr);
    const expectH = Math.round(ACTOR_CSS_H * dpr);
    if (actor.canvas.width !== expectW || actor.canvas.height !== expectH) {
      actor.canvas.width = expectW;
      actor.canvas.height = expectH;
    }

    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2.clearRect(0, 0, ACTOR_CSS_W, ACTOR_CSS_H);
    c2.imageSmoothingEnabled = false;

    const palette = PALETTES[actor.id] || PALETTES.clawd;
    const layers = buildActorLayers(actor, isSleepingNow, now);

    // 小紫猫彩虹极光：先绘制像素星尘光环，再以 5 色全息棱镜波着色主体与暗部
    let colorResolver = null;
    if (isAuroraCat) {
      colorResolver = (ch, gx, gy, pal) => {
        if (ch === "#") return evalChromaColor(gx, gy, auroraStep, false);
        if (ch === "s") return evalChromaColor(gx, gy, auroraStep, true);
        return pal[ch];
      };
      // 绘制 4 颗绕身漂浮的极光像素星尘
      const sparkles = [
        [1, 0, 0],
        [15, 1, 3],
        [0, 6, 6],
        [16, 5, 9],
      ];
      for (let si = 0; si < sparkles.length; si++) {
        const sp = sparkles[si];
        const dy = ((auroraStep + sp[2]) % 4) === 0 ? -1 : 0;
        c2.fillStyle = evalChromaColor(sp[0] + si * 3, sp[1], auroraStep, false);
        c2.fillRect((ACTOR_OX_GRID + sp[0]) * PX, (ACTOR_OY_GRID + sp[1] + dy) * PX, PX, PX);
      }
    }

    drawLayers(c2, ACTOR_OX_GRID, ACTOR_OY_GRID, PX, palette, layers, colorResolver);
  }

  function renderHabitat(force) {
    if (!habitatEl || !habitatCanvas) return;
    const prefs = readPrefs();
    if (!prefs.habitatProps || !prefs.pixelPets) {
      habitatEl.setAttribute("data-hidden", "1");
      return;
    }
    habitatEl.removeAttribute("data-hidden");

    const now = Date.now();
    if (!force && currentHabitatKey && now - lastHabitatCheckAt < 60000) return;
    lastHabitatCheckAt = now;

    const mode =
      prefs.habitatPropMode !== "auto" && HABITAT_MODES.indexOf(prefs.habitatPropMode) >= 0
        ? prefs.habitatPropMode
        : resolveAutoHabitatMode(now);

    if (!force && mode === currentHabitatKey) return;
    currentHabitatKey = mode;

    const sprite = HABITAT_SPRITES[mode] || HABITAT_SPRITES.cactus;
    const lightKind = HABITAT_LIGHT_KIND[mode] || "";

    habitatEl.setAttribute("data-habitat-mode", mode);
    if (lightKind) habitatEl.setAttribute("data-habitat-light", lightKind);
    else habitatEl.removeAttribute("data-habitat-light");

    const modeIndex = HABITAT_MODES.indexOf(mode);
    const label = HABITAT_LABELS[mode] || "桌面摆件";
    habitatEl.title =
      label +
      "（" +
      (modeIndex + 1) +
      "/" +
      HABITAT_MODES.length +
      " · " +
      (prefs.habitatPropMode === "auto" ? "随昼夜自动切换" : "已固定") +
      " · 点击切换下一款）";
    habitatEl.setAttribute("aria-label", "昼夜像素摆件：" + label);

    const c2 = habitatCanvas._ctx || (habitatCanvas._ctx = habitatCanvas.getContext("2d"));
    if (!c2) return;
    const cssW = 27;
    const cssH = 33;
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (habitatCanvas.width !== w || habitatCanvas.height !== h) {
      habitatCanvas.width = w;
      habitatCanvas.height = h;
    }
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2.clearRect(0, 0, cssW, cssH);
    c2.imageSmoothingEnabled = false;

    const rowsH = sprite.rows.length;
    const oyGrid = Math.max(0, Math.floor(cssH / PX) - rowsH);
    drawLayers(c2, 0, oyGrid, PX, PALETTES.clawd, [sprite], null);
  }

  function applyActorDomPositions() {
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.el) continue;
      const tx = Math.round(a.x - ACTOR_CSS_W / 2);
      const ty = Math.round(-a.y);
      const tr = "translate3d(" + tx + "px, " + ty + "px, 0)";
      if (a.lastDomTransform !== tr) {
        a.lastDomTransform = tr;
        a.el.style.transform = tr;
      }
      const depth = a.stackedOn ? walkStack(a.id).depth : 0;
      const z = a.dragging ? "45" : String(15 + depth * 4);
      if (a.lastDomZ !== z) {
        a.lastDomZ = z;
        a.el.style.zIndex = z;
      }
    }
  }

  // =========================================================================
  // 7. 唤醒与 0fps 休眠调度器
  // =========================================================================
  function shouldForceSleep() {
    const prefs = readPrefs();
    if (!prefs.pixelPets) return "disabled";
    if (prefs.perfMode === "performance") return "performance";
    if (doc.hidden) return "hidden";
    if (windowBlurred) return "blur";
    if (checkConvRunning()) return "streaming";
    return "";
  }

  function enterSleep(reason) {
    if (rafId) {
      rafId = cancelRaf(rafId);
    }
    sleeping = true;
    sleepReason = reason || "idle";
    if (stageEl) stageEl.setAttribute("data-pets-sleeping", "1");

    const now = nowMs();
    evaluateAuroraState(now);
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (!a.dragging) {
        a.vx = 0;
        a.vy = 0;
        if (a.falling) {
          a.falling = false;
          a.y = 0;
        }
      }
    }
    syncAllTowers();
    applyActorDomPositions();
    for (let i = 0; i < actors.length; i++) {
      renderActor(actors[i], true, now, true);
    }
  }

  function wakeStage(reason) {
    if (destroyed || !stageEl) return;
    const forced = shouldForceSleep();
    if (forced) {
      enterSleep(forced);
      return;
    }
    lastActiveAt = nowMs();
    sleeping = false;
    sleepReason = reason || "active";
    stageEl.removeAttribute("data-pets-sleeping");
    if (!rafId) {
      lastFrameAt = lastActiveAt;
      rafId = scheduleRaf(stepFrame);
    }
  }

  function stepFrame(ts) {
    rafId = 0;
    if (destroyed || !stageEl) return;

    const forced = shouldForceSleep();
    if (forced) {
      enterSleep(forced);
      return;
    }

    const now = Number.isFinite(ts) ? ts : nowMs();
    const dt = clamp((now - (lastFrameAt || now)) / 1000, 0.001, 0.05);
    lastFrameAt = now;

    // 100ms 离散像素动画节拍
    tickAccumMs += dt * 1000;
    if (tickAccumMs >= 100) {
      tickIndex = (tickIndex + Math.floor(tickAccumMs / 100)) % 100000;
      tickAccumMs = tickAccumMs % 100;
    }

    const bounds = getStageBounds();
    let anyActivePhysics = Boolean(dragState);
    let anyEffectRunning = now < auroraPulseUntil;

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.sym && now >= a.symUntil) {
        a.sym = null;
        a.symUntil = 0;
      } else if (a.sym && now < a.symUntil) {
        anyEffectRunning = true;
      }

      // 重力下落物理
      if (a.falling && !a.dragging) {
        anyActivePhysics = true;
        a.vy -= 920 * dt;
        a.y += a.vy * dt;
        a.x = clamp(a.x + a.vx * dt, bounds.minX, bounds.maxX);
        if (a.y <= 0) {
          a.y = 0;
          a.vy = 0;
          a.vx = 0;
          a.falling = false;
          separateGroundActors(a.id);
        }
      } else if (!a.dragging && !a.stackedOn && !a.falling) {
        // 温和散步逻辑（无塔载时偶尔散步，有高塔时尽量稳重）
        const isTowerBase = Boolean(getRiderOf(a.id));
        if (!isTowerBase && now >= a.nextWalkAt) {
          a.walkUntil = now + 900 + (i % 3) * 350;
          a.nextWalkAt = a.walkUntil + 2200 + ((i * 733) % 1900);
          if (a.x <= bounds.minX + 26) a.dir = 1;
          else if (a.x >= bounds.maxX - 26) a.dir = -1;
          else a.dir = (tickIndex + i) % 2 === 0 ? 1 : -1;
        }
        if (now < a.walkUntil && !isTowerBase) {
          a.x += a.dir * 26 * dt;
          if (a.x <= bounds.minX) {
            a.x = bounds.minX;
            a.dir = 1;
          } else if (a.x >= bounds.maxX) {
            a.x = bounds.maxX;
            a.dir = -1;
          }
        }
      }

      // 自然眨眼
      if (!a.dragging && now >= a.nextBlinkAt) {
        a.blinkUntil = now + 150;
        a.nextBlinkAt = now + 2600 + ((i * 887 + tickIndex * 19) % 2400);
      }
    }

    if (!dragState) {
      separateGroundActors(null);
    }
    syncAllTowers();
    evaluateAuroraState(now);
    applyActorDomPositions();

    for (let i = 0; i < actors.length; i++) {
      renderActor(actors[i], false, now, false);
    }

    // 检查是否满足无操作自动休眠条件（满 7 秒且无拖拽/下落/临时特效）
    if (!anyActivePhysics && !anyEffectRunning && now - lastActiveAt >= IDLE_SLEEP_MS) {
      enterSleep("idle");
      return;
    }

    rafId = scheduleRaf(stepFrame);
  }

  // =========================================================================
  // 8. 拖拽、智能 5 层叠塔吸附与点击/双击抚摸互动
  // =========================================================================
  function attemptStackSnap(droppedActor) {
    const chain = getTowerChainFrom(droppedActor.id);
    const chainIds = new Set(chain.map((item) => item.id));
    const subHeight = chain.length;

    let bestTop = null;
    let bestDist = Infinity;

    for (let i = 0; i < actors.length; i++) {
      const candidate = actors[i];
      if (chainIds.has(candidate.id) || candidate.dragging || candidate.falling) continue;
      // 必须找所在塔的最顶层伙伴作为落点
      const top = getTowerTopOf(candidate.id);
      if (!top || chainIds.has(top.id)) continue;
      const targetTowerHeight = getTowerHeightOf(top.id);
      if (targetTowerHeight + subHeight > MAX_TOWER_DEPTH) continue;

      const dx = Math.abs(droppedActor.x - top.x);
      const aboveTarget = droppedActor.y >= top.y - 14;
      if (dx <= STACK_SNAP_RADIUS_PX && aboveTarget && dx < bestDist) {
        bestDist = dx;
        bestTop = top;
      }
    }

    if (!bestTop) return false;

    droppedActor.stackedOn = bestTop.id;
    droppedActor.falling = false;
    droppedActor.vx = 0;
    droppedActor.vy = 0;
    syncAllTowers();

    const now = nowMs();
    const newHeight = getTowerHeightOf(droppedActor.id);
    droppedActor.sym = newHeight >= 3 ? "spark" : "heart";
    droppedActor.symUntil = now + 1500;
    bestTop.sym = "heart";
    bestTop.symUntil = now + 1200;

    const auroraNow = evaluateAuroraState(now);
    if (newHeight >= MAX_TOWER_DEPTH) {
      showActorBadge(droppedActor, "满级 5 层高塔达成！", 2000);
      notifyToast("像素伙伴成功叠成 5 层满级高塔！", "ok");
    } else if (newHeight >= 3 && auroraNow) {
      showActorBadge(droppedActor, newHeight + " 层高塔 · 小紫猫极光觉醒！", 1900);
    } else {
      showActorBadge(droppedActor, "叠成 " + newHeight + " 层啦", 1300);
    }
    return true;
  }

  function handleActorPet(actor, isDouble) {
    const now = nowMs();
    actor.sym = isDouble ? "spark" : "heart";
    actor.symUntil = now + (isDouble ? 1800 : 1200);
    wakeStage("pet");

    // 小紫猫连续抚摸 4 次（3 秒内）切换彩虹极光彩蛋
    if (actor.id === "cat") {
      catPetClicks = catPetClicks.filter((t) => now - t <= 3000);
      catPetClicks.push(now);
      if (catPetClicks.length >= 4) {
        catPetClicks = [];
        auroraManualBoost = !auroraManualBoost;
        evaluateAuroraState(now);
        const msg = auroraManualBoost ? "小紫猫披上了彩虹极光！" : "小紫猫收起了彩虹极光";
        showActorBadge(actor, msg, 1800);
        notifyToast(msg, "ok");
        return;
      }
    }

    if (isDouble) {
      showActorBadge(actor, actor.label + " 开心转圈中", 1400);
    } else {
      showActorBadge(actor, actor.label + " 蹭了蹭你", 1100);
    }
  }

  function bindActorPointerEvents(actor) {
    if (!actor.el) return;

    addListener(
      actor.el,
      "mouseenter",
      () => {
        wakeStage("hover");
      },
      undefined,
      stageDisposers
    );

    addListener(
      actor.el,
      "pointerdown",
      (ev) => {
        if (!ev || ev.button !== 0) return;
        ev.preventDefault();
        ev.stopPropagation();
        wakeStage("drag-start");

        const stageRect = safe(() => stageEl.getBoundingClientRect(), null);
        if (!stageRect) return;

        dragState = {
          actor,
          pointerId: ev.pointerId,
          startClientX: ev.clientX,
          startClientY: ev.clientY,
          startX: actor.x,
          startY: actor.y,
          moved: false,
          stageRect,
        };
        safe(() => actor.el.setPointerCapture && actor.el.setPointerCapture(ev.pointerId));
      },
      undefined,
      stageDisposers
    );

    addListener(
      actor.el,
      "pointermove",
      (ev) => {
        if (!dragState || dragState.actor !== actor || ev.pointerId !== dragState.pointerId) return;
        const dx = ev.clientX - dragState.startClientX;
        const dy = ev.clientY - dragState.startClientY;
        if (!dragState.moved && Math.hypot(dx, dy) >= 5) {
          dragState.moved = true;
          // 脱离原底座（若上方还有叠加者，整段子塔一起被拖起）
          actor.stackedOn = null;
          actor.dragging = true;
          actor.falling = false;
          actor.el.setAttribute("data-dragging", "1");
          const chain = getTowerChainFrom(actor.id);
          for (let k = 1; k < chain.length; k++) {
            chain[k].dragging = true;
            if (chain[k].el) chain[k].el.setAttribute("data-dragging", "1");
          }
        }
        if (!dragState.moved) return;

        const bounds = getStageBounds();
        actor.x = clamp(dragState.startX + dx, bounds.minX, bounds.maxX);
        actor.y = clamp(dragState.startY - dy, 0, 132);
        lastActiveAt = nowMs();
        syncAllTowers();
        applyActorDomPositions();
      },
      undefined,
      stageDisposers
    );

    const finishDrag = (ev) => {
      if (!dragState || dragState.actor !== actor || (ev && ev.pointerId !== dragState.pointerId)) return;
      const wasMoved = dragState.moved;
      safe(() => actor.el.releasePointerCapture && actor.el.releasePointerCapture(dragState.pointerId));
      dragState = null;

      const chain = getTowerChainFrom(actor.id);
      for (let k = 0; k < chain.length; k++) {
        chain[k].dragging = false;
        if (chain[k].el) chain[k].el.removeAttribute("data-dragging");
      }

      if (!wasMoved) {
        const now = nowMs();
        const isDouble = now - actor.lastClickAt < 340;
        actor.lastClickAt = now;
        handleActorPet(actor, isDouble);
        return;
      }

      // 尝试吸附叠塔，否则轻量重力落回地面
      if (!attemptStackSnap(actor)) {
        if (actor.y > 2) {
          actor.falling = true;
          actor.vy = 0;
        } else {
          actor.y = 0;
          separateGroundActors(actor.id);
        }
        syncAllTowers();
        evaluateAuroraState(nowMs());
      }
      lastActiveAt = nowMs();
    };

    addListener(actor.el, "pointerup", finishDrag, undefined, stageDisposers);
    addListener(actor.el, "pointercancel", finishDrag, undefined, stageDisposers);
  }

  // =========================================================================
  // 9. 宿主输入框挂载、尺寸自适应与事件桥接
  // =========================================================================
  function findHostInputBox() {
    const primary = safe(() => doc.querySelector(SEL_HOST_PRIMARY), null);
    if (primary && primary.isConnected !== false) return primary;
    const fallback = safe(() => doc.querySelector(SEL_HOST_FALLBACK), null);
    if (fallback && fallback.isConnected !== false) return fallback;
    return null;
  }

  function updateStageGeometry() {
    if (!hostEl || !stageEl) return;
    const rect = safe(() => hostEl.getBoundingClientRect(), null);
    if (!rect || rect.width < 120) return;

    const prevW = stageWidth;
    stageWidth = Math.round(rect.width);
    const hasHolidayDismiss = Boolean(safe(() => hostEl.querySelector(SEL_HOLIDAY_BTN), null));
    rightSafePad = hasHolidayDismiss ? 74 : 44;

    if (habitatEl) {
      habitatEl.style.right = (hasHolidayDismiss ? 42 : 12) + "px";
    }

    // 首次挂载或宽度发生显著变化时按比例重排地面伙伴，确保不越界
    const bounds = getStageBounds();
    if (Math.abs(stageWidth - prevW) > 12 || prevW === 720) {
      const span = Math.max(80, bounds.maxX - bounds.minX);
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (!a.stackedOn && !a.dragging) {
          a.x = clamp(bounds.minX + span * a.ratio, bounds.minX, bounds.maxX);
        }
      }
      separateGroundActors(null);
    } else {
      for (let i = 0; i < actors.length; i++) {
        if (!actors[i].stackedOn && !actors[i].dragging) {
          actors[i].x = clamp(actors[i].x, bounds.minX, bounds.maxX);
        }
      }
    }
    syncAllTowers();
    applyActorDomPositions();
  }

  function detachStageFromHost() {
    for (let i = stageDisposers.length - 1; i >= 0; i--) {
      safe(() => stageDisposers[i]());
    }
    stageDisposers.length = 0;
    dragState = null;
    if (hostResizeObs) {
      safe(() => hostResizeObs.disconnect());
      if (ctx && ctx.registry && typeof ctx.registry.untrackObserver === "function") {
        ctx.registry.untrackObserver(hostResizeObs);
      }
      hostResizeObs = null;
    }
    if (hostEl) {
      safe(() => hostEl.removeAttribute(HOST_ATTR));
      hostEl = null;
    }
    if (stageEl) {
      safe(() => stageEl.remove());
      stageEl = null;
    }
    habitatEl = null;
    habitatCanvas = null;
    for (let i = 0; i < actors.length; i++) {
      actors[i].badgeTimer = cancelTimeout(actors[i].badgeTimer);
      actors[i].el = null;
      actors[i].canvas = null;
      actors[i].badgeEl = null;
      actors[i].lastFrameSig = "";
      actors[i].lastDomTransform = "";
      actors[i].lastDomZ = "";
    }
  }

  function mountStageIntoHost(targetHost) {
    detachStageFromHost();
    if (!targetHost || destroyed) return;

    runGuardedMutation(() => {
      hostEl = targetHost;
      hostEl.setAttribute(HOST_ATTR, "1");

      const stage = createEl("div", "ag-prism-pets-stage");
      stage.setAttribute("role", "group");
      stage.setAttribute("aria-label", "像素伙伴与昼夜摆件舞台");

      // 构建 11 款昼夜像素摆件节点
      const hab = createEl("div", "ag-prism-habitat-prop");
      hab.setAttribute("role", "button");
      hab.setAttribute("tabindex", "-1");
      const habCvs = createEl("canvas", "ag-prism-habitat-canvas");
      hab.appendChild(habCvs);
      stage.appendChild(hab);

      addListener(hab, "mouseenter", () => wakeStage("habitat-hover"), undefined, stageDisposers);
      addListener(
        hab,
        "click",
        (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const curIdx = HABITAT_MODES.indexOf(currentHabitatKey);
          const nextMode = HABITAT_MODES[(curIdx + 1) % HABITAT_MODES.length];
          updatePrefsSafe({ habitatPropMode: nextMode });
          currentHabitatKey = "";
          renderHabitat(true);
          const nextIdx = HABITAT_MODES.indexOf(nextMode);
          notifyToast(
            "已切换昼夜摆件：" + (HABITAT_LABELS[nextMode] || nextMode) + "（" + (nextIdx + 1) + "/" + HABITAT_MODES.length + "）",
            "ok"
          );
          wakeStage("habitat-click");
        },
        undefined,
        stageDisposers
      );

      habitatEl = hab;
      habitatCanvas = habCvs;

      // 构建 5 只像素伙伴节点
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        const wrap = createEl("div", "ag-prism-pet-actor");
        wrap.setAttribute("data-pet-id", a.id);
        wrap.title = a.label + "（拖拽可叠最高 5 层高塔 · 点击/双击抚摸互动）";

        const cvs = createEl("canvas", "ag-prism-pet-canvas");
        const badge = createEl("div", "ag-prism-pet-badge");
        wrap.appendChild(cvs);
        wrap.appendChild(badge);
        stage.appendChild(wrap);

        a.el = wrap;
        a.canvas = cvs;
        a.badgeEl = badge;
        bindActorPointerEvents(a);
      }

      hostEl.appendChild(stage);
      stageEl = stage;
    });

    if (typeof ResizeObserver === "function") {
      hostResizeObs = new ResizeObserver(() => {
        if (!destroyed) updateStageGeometry();
      });
      if (ctx && ctx.registry && typeof ctx.registry.trackObserver === "function") {
        ctx.registry.trackObserver(hostResizeObs);
      }
      safe(() => hostResizeObs.observe(hostEl));
    }

    updateStageGeometry();
    renderHabitat(true);
    applyPrefsAndVisibility();
  }

  function applyPrefsAndVisibility() {
    const prefs = readPrefs();
    if (!stageEl) return;

    if (!prefs.pixelPets) {
      stageEl.setAttribute("data-pets-hidden", "1");
      enterSleep("disabled");
      return;
    }

    stageEl.removeAttribute("data-pets-hidden");
    renderHabitat(true);
    evaluateAuroraState(nowMs());

    const forced = shouldForceSleep();
    if (forced) {
      enterSleep(forced);
    } else {
      wakeStage("prefs");
    }
  }

  // 订阅失焦/聚焦/隐藏与光学联动事件
  addListener(doc, "visibilitychange", () => {
    if (doc.hidden) enterSleep("hidden");
    else if (!shouldForceSleep()) wakeStage("visible");
  });

  addListener(win, "blur", () => {
    windowBlurred = true;
    enterSleep("blur");
  });

  addListener(win, "focus", () => {
    windowBlurred = false;
    if (!shouldForceSleep()) wakeStage("focus");
  });

  if (ctx && typeof ctx.onEvent === "function") {
    const offVial = safe(() =>
      ctx.onEvent("vial-opened", () => {
        if (destroyed) return;
        auroraPulseUntil = nowMs() + 6000;
        const cat = getActor("cat");
        if (cat) {
          cat.sym = "spark";
          cat.symUntil = nowMs() + 1600;
        }
        evaluateAuroraState(nowMs());
        if (!shouldForceSleep()) wakeStage("vial-resonance");
      })
    );
    if (typeof offVial === "function") localDisposers.push(offVial);

    const offModel = safe(() =>
      ctx.onEvent("model-shift", () => {
        if (destroyed) return;
        auroraPulseUntil = nowMs() + 5000;
        evaluateAuroraState(nowMs());
        if (!shouldForceSleep()) wakeStage("model-resonance");
      })
    );
    if (typeof offModel === "function") localDisposers.push(offModel);
  }

  // =========================================================================
  // 10. 公开生命周期契约：sync / onPrefsChange / dispose / getDebugState
  // =========================================================================
  function sync() {
    if (destroyed) return;
    dpr = Math.min(2, Math.max(1, Number(win.devicePixelRatio) || 1));
    const targetHost = findHostInputBox();
    if (!targetHost) {
      if (stageEl) {
        enterSleep("no-host");
        detachStageFromHost();
      }
      return;
    }
    if (targetHost !== hostEl || !stageEl || stageEl.isConnected === false) {
      mountStageIntoHost(targetHost);
      return;
    }

    // 宿主存在且已挂载：检查流式回复休眠与昼夜摆件时段刷新
    const forced = shouldForceSleep();
    if (forced && !sleeping) {
      enterSleep(forced);
    } else if (!forced && sleeping && (sleepReason === "streaming" || sleepReason === "hidden" || sleepReason === "blur")) {
      wakeStage("resume");
    }
    renderHabitat(false);
  }

  function onPrefsChange() {
    if (destroyed) return;
    currentHabitatKey = "";
    applyPrefsAndVisibility();
  }

  function dispose() {
    if (destroyed) return;
    destroyed = true;
    if (rafId) rafId = cancelRaf(rafId);
    for (const id of Array.from(localRafs)) cancelRaf(id);
    localRafs.clear();
    for (const id of Array.from(localTimeouts)) cancelTimeout(id);
    localTimeouts.clear();
    for (let i = localDisposers.length - 1; i >= 0; i--) {
      safe(() => localDisposers[i]());
    }
    localDisposers.length = 0;
    detachStageFromHost();
  }

  function getDebugState() {
    const prefs = readPrefs();
    const tStats = computeTowerStats();
    const stageRect = stageEl ? safe(() => stageEl.getBoundingClientRect(), null) : null;
    return {
      mounted: Boolean(stageEl && stageEl.isConnected !== false),
      visible: Boolean(stageEl && stageEl.getAttribute("data-pets-hidden") !== "1"),
      actorCount: actors.length,
      actors: actors.map((a) => ({
        id: a.id,
        label: a.label,
        x: Math.round(a.x),
        y: Math.round(a.y),
        stackedOn: a.stackedOn,
        dragging: a.dragging,
      })),
      rafActive: Boolean(rafId),
      sleeping,
      sleepReason,
      auroraActive,
      auroraMode: prefs.petAuroraMode,
      towerMaxDepth: tStats.maxDepth,
      maxTowerLimit: MAX_TOWER_DEPTH,
      habitatEnabled: prefs.habitatProps,
      habitatMode: currentHabitatKey || "none",
      habitatLabel: HABITAT_LABELS[currentHabitatKey] || "",
      habitatCount: HABITAT_MODES.length,
      habitatModes: HABITAT_MODES.slice(),
      stageWidth,
      stageRect: stageRect
        ? {
            left: Math.round(stageRect.left),
            top: Math.round(stageRect.top),
            width: Math.round(stageRect.width),
            height: Math.round(stageRect.height),
          }
        : null,
    };
  }

  if (ctx && typeof ctx.registerCleanup === "function") {
    ctx.registerCleanup(dispose);
  }

  // 首帧尝试立即挂载
  sync();

  return {
    sync,
    onPrefsChange,
    dispose,
    getDebugState,
  };
}

/**
 * 导出像素伙伴子模块的浏览器挂载函数源码字符串（供 prism_engine.js 序列化拼装）
 * @returns {string}
 */
function getPrismPetsCode() {
  return mountPrismPets.toString();
}

module.exports = {
  getPrismPetsCss,
  getPrismPetsCode,
};
