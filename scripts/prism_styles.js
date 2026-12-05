/**
 * Antigravity Prism 光学与工作台增强样式生成器
 *
 * 设计规范：
 * 1. 采用 CommonJS 导出，兼容 Node 18/20/22/24 被 .mjs 模块直接导入，无外部依赖。
 * 2. 所有选择器严格限定在 `.ag-prism-*`、`#antigravity-prism-*`、`[data-ag-prism-*]`
 *    与 `:root::highlight(ag-stream-f*)` 命名空间下，不污染宿主原生 CSS。
 * 3. 性能铁律：严禁对对话流式正文、代码块、吸顶气泡及滚动视口使用 `backdrop-filter`；
 *    仅允许按需弹出的静态浮层在 `balanced` 模式下使用单层磨砂，且在 `performance` 模式自动降级为 `none`。
 * 4. 视觉体系与主皮肤（暖香槟金 + 琥珀微光 + 深暖紫磨砂）保持完全统一。
 */

"use strict";

const { getPrismOpticalCss } = require("./prism_optical.js");
const { getPrismPetsCss } = require("./prism_pets.js");

/**
 * 校验并净化 CSS 颜色/数值字符串，防止异常配置破坏样式表语法
 * @param {unknown} value 待校验值
 * @param {string} fallback 安全兜底值
 * @returns {string}
 */
function sanitizeCssToken(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 96 || /[;{}<>\\]/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

/**
 * 将数值安全夹紧在指定区间
 * @param {unknown} value 原始值
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @param {number} fallback 默认值
 * @returns {number}
 */
function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * 生成 Prism 完整隔离样式表
 * @param {object} [prismConfig] Prism 配置对象
 * @returns {string} 纯 CSS 字符串
 */
function generatePrismCss(prismConfig = {}) {
  const theme = prismConfig && typeof prismConfig.theme === "object" ? prismConfig.theme : {};
  const accentColor = sanitizeCssToken(theme.accentColor, "#f59e0b");
  const warmBorder = sanitizeCssToken(theme.warmBorder, "rgba(255, 222, 190, 0.24)");
  const hoverGlass = sanitizeCssToken(theme.hoverGlass, "rgba(255, 215, 175, 0.18)");
  const surfaceAlpha = clampNumber(
    theme.surfaceAlpha,
    0.7,
    0.98,
    0.9
  );

  return `
/* =========================================================================
   Antigravity Prism 光学与工作台增强引擎样式表（命名空间严格隔离）
   ========================================================================= */
:root {
  --ag-prism-accent: ${accentColor};
  --ag-prism-accent-soft: rgba(245, 158, 11, 0.22);
  --ag-prism-accent-glow: rgba(245, 158, 11, 0.48);
  --ag-prism-border: ${warmBorder};
  --ag-prism-border-strong: rgba(255, 226, 196, 0.38);
  --ag-prism-hover: ${hoverGlass};
  --ag-prism-surface-alpha: ${surfaceAlpha};
  --ag-prism-surface-rgb: 22, 16, 28;
  --ag-prism-text: #ffffff;
  --ag-prism-text-muted: rgba(255, 240, 226, 0.76);
  --ag-prism-spring-snappy: cubic-bezier(0.22, 1.25, 0.36, 1);
  --ag-prism-spring-gentle: cubic-bezier(0.16, 1, 0.3, 1);
  --ag-prism-radius: 14px;
}

/* 浮层门户根容器：独立合成边界，默认穿透点击 */
#antigravity-prism-root {
  position: fixed !important;
  inset: 0 !important;
  pointer-events: none !important;
  z-index: 9990 !important;
  contain: layout style !important;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif !important;
  color: var(--ag-prism-text) !important;
}

#antigravity-prism-root *,
.ag-prism-code-fold-btn,
.ag-prism-outline-trigger,
.ag-prism-trigger-btn {
  box-sizing: border-box !important;
}

/* =========================================================================
   1. 丝绒流式水墨渐显（原生 CSS Custom Highlight API，零 DOM 包装、零回流）
   ========================================================================= */
:root::highlight(ag-stream-f0) {
  color: rgba(255, 246, 234, 0.18);
}
:root::highlight(ag-stream-f1) {
  color: rgba(255, 248, 238, 0.42);
}
:root::highlight(ag-stream-f2) {
  color: rgba(255, 250, 244, 0.66);
}
:root::highlight(ag-stream-f3) {
  color: rgba(255, 252, 248, 0.86);
}
:root::highlight(ag-stream-f4) {
  color: rgba(255, 255, 255, 0.98);
}

/* =========================================================================
   2. 代码块吸顶顶栏与长代码块手动折叠（严禁 backdrop-filter，防流式掉帧）
   提升选择器特异性至 html body 级，防止被宿主或主皮肤 *:hover 规则清空背景/边框
   ========================================================================= */
html body [data-ag-prism-code-sticky="1"],
html body pre [data-ag-prism-code-sticky="1"],
html body [data-ag-prism-code-sticky="1"]:hover,
html body pre [data-ag-prism-code-sticky="1"]:hover {
  position: sticky !important;
  top: 0 !important;
  z-index: 8 !important;
  background: rgba(22, 16, 30, 0.94) !important;
  background-color: rgba(22, 16, 30, 0.94) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-bottom: 1px solid var(--ag-prism-border) !important;
  border-top-left-radius: 11px !important;
  border-top-right-radius: 11px !important;
}

[data-ag-prism-code-folded="1"] > :nth-child(n + 2) {
  display: none !important;
}

html body .ag-prism-code-fold-btn,
html body pre .ag-prism-code-fold-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  height: 24px !important;
  padding: 0 9px !important;
  margin-right: 6px !important;
  border-radius: 9999px !important;
  border: 1px solid var(--ag-prism-border) !important;
  background: rgba(255, 220, 190, 0.10) !important;
  background-color: rgba(255, 220, 190, 0.10) !important;
  color: rgba(255, 245, 232, 0.92) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms var(--ag-prism-spring-snappy) !important;
  text-shadow: none !important;
}

html body .ag-prism-code-fold-btn:hover,
html body pre .ag-prism-code-fold-btn:hover {
  background: var(--ag-prism-hover) !important;
  background-color: var(--ag-prism-hover) !important;
  border: 1px solid var(--ag-prism-border-strong) !important;
  border-color: var(--ag-prism-border-strong) !important;
  color: #ffffff !important;
}

html body .ag-prism-code-fold-btn[aria-expanded="false"],
html body pre .ag-prism-code-fold-btn[aria-expanded="false"],
html body .ag-prism-code-fold-btn[aria-expanded="false"]:hover,
html body pre .ag-prism-code-fold-btn[aria-expanded="false"]:hover {
  background: var(--ag-prism-accent-soft) !important;
  background-color: var(--ag-prism-accent-soft) !important;
  border: 1px solid rgba(245, 158, 11, 0.55) !important;
  border-color: rgba(245, 158, 11, 0.55) !important;
  color: #fde68a !important;
}

/* =========================================================================
   3. 声呐脉冲定位（轮次跳转高亮）
   ========================================================================= */
@keyframes ag-prism-sonar-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.58), 0 0 0 1px rgba(255, 224, 180, 0.65);
  }
  55% {
    box-shadow: 0 0 0 10px rgba(245, 158, 11, 0.14), 0 0 22px rgba(245, 158, 11, 0.30);
  }
  100% {
    box-shadow: 0 0 0 16px rgba(245, 158, 11, 0), 0 0 0 0 rgba(245, 158, 11, 0);
  }
}

[data-ag-prism-sonar="1"] {
  animation: ag-prism-sonar-pulse 720ms var(--ag-prism-spring-gentle) 1 !important;
  border-radius: 14px !important;
}

/* =========================================================================
   4. 会话大纲触发按钮与浮层面板
   ========================================================================= */
.ag-prism-outline-trigger {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 26px !important;
  height: 26px !important;
  margin: 0 auto 6px auto !important;
  border-radius: 8px !important;
  border: 1px solid var(--ag-prism-border) !important;
  background: rgba(22, 16, 28, 0.78) !important;
  color: rgba(255, 240, 222, 0.90) !important;
  cursor: pointer !important;
  pointer-events: auto !important;
  transition: background-color 140ms ease, border-color 140ms ease, transform 160ms var(--ag-prism-spring-snappy) !important;
}

.ag-prism-outline-trigger:hover,
.ag-prism-outline-trigger[aria-expanded="true"] {
  background: var(--ag-prism-accent-soft) !important;
  border-color: rgba(245, 158, 11, 0.65) !important;
  color: #ffffff !important;
}

#antigravity-prism-root .ag-prism-outline-popover {
  position: fixed !important;
  width: 310px !important;
  max-width: calc(100vw - 24px) !important;
  max-height: min(440px, calc(100vh - 80px)) !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: var(--ag-prism-radius) !important;
  background: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  background-color: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(24px) saturate(140%) !important;
  border: 1px solid var(--ag-prism-border-strong) !important;
  box-shadow: 0 20px 56px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
  pointer-events: auto !important;
  overflow: hidden !important;
  z-index: 9992 !important;
}

.ag-prism-outline-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 10px 12px 8px 12px !important;
  border-bottom: 1px solid rgba(255, 222, 190, 0.14) !important;
}

.ag-prism-outline-title {
  font-size: 12px !important;
  font-weight: 600 !important;
  color: #fff7ed !important;
  letter-spacing: 0.2px !important;
}

.ag-prism-outline-search-wrap {
  padding: 8px 10px 6px 10px !important;
}

#antigravity-prism-root .ag-prism-outline-search {
  width: 100% !important;
  height: 30px !important;
  padding: 0 10px !important;
  border-radius: 8px !important;
  border: 1px solid rgba(255, 222, 190, 0.20) !important;
  background: rgba(12, 9, 18, 0.58) !important;
  color: #ffffff !important;
  font-size: 12px !important;
  outline: none !important;
}

#antigravity-prism-root .ag-prism-outline-search:focus {
  border-color: rgba(245, 158, 11, 0.68) !important;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.20) !important;
}

#antigravity-prism-root .ag-prism-outline-search::placeholder {
  color: rgba(255, 236, 218, 0.52) !important;
}

#antigravity-prism-root .ag-prism-outline-list {
  flex: 1 1 auto !important;
  overflow-y: auto !important;
  padding: 4px 8px 10px 8px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 3px !important;
}

#antigravity-prism-root .ag-prism-outline-item {
  display: flex !important;
  align-items: flex-start !important;
  gap: 8px !important;
  width: 100% !important;
  padding: 7px 9px !important;
  border: 1px solid transparent !important;
  border-radius: 9px !important;
  background: transparent !important;
  color: rgba(255, 248, 240, 0.92) !important;
  font-size: 12px !important;
  line-height: 1.42 !important;
  text-align: left !important;
  cursor: pointer !important;
  transition: background-color 120ms ease, border-color 120ms ease !important;
}

#antigravity-prism-root .ag-prism-outline-item:hover {
  background: var(--ag-prism-hover) !important;
  border-color: rgba(255, 222, 190, 0.24) !important;
}

.ag-prism-outline-idx {
  flex: none !important;
  min-width: 20px !important;
  height: 18px !important;
  padding: 0 5px !important;
  border-radius: 6px !important;
  background: rgba(245, 158, 11, 0.20) !important;
  color: #fcd34d !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  margin-top: 1px !important;
}

.ag-prism-outline-text {
  flex: 1 1 auto !important;
  overflow: hidden !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 2 !important;
  -webkit-box-orient: vertical !important;
  word-break: break-word !important;
}

.ag-prism-outline-empty {
  padding: 20px 12px !important;
  text-align: center !important;
  color: var(--ag-prism-text-muted) !important;
  font-size: 12px !important;
}

/* =========================================================================
   5. 会话右键快捷菜单与 Toast 提示
   ========================================================================= */
#antigravity-prism-root .ag-prism-ctx-menu {
  position: fixed !important;
  min-width: 224px !important;
  max-width: 280px !important;
  padding: 6px !important;
  border-radius: 13px !important;
  background: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  background-color: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(24px) saturate(140%) !important;
  border: 1px solid var(--ag-prism-border-strong) !important;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
  pointer-events: auto !important;
  z-index: 9995 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 2px !important;
}

#antigravity-prism-root .ag-prism-ctx-item {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  width: 100% !important;
  padding: 7px 10px !important;
  border: 1px solid transparent !important;
  border-radius: 8px !important;
  background: transparent !important;
  color: #ffffff !important;
  font-size: 12.5px !important;
  line-height: 1.35 !important;
  text-align: left !important;
  cursor: pointer !important;
  outline: none !important;
  transition: background-color 110ms ease, border-color 110ms ease !important;
}

#antigravity-prism-root .ag-prism-ctx-item:hover,
#antigravity-prism-root .ag-prism-ctx-item[data-active="1"] {
  background: var(--ag-prism-hover) !important;
  border-color: rgba(255, 222, 190, 0.28) !important;
}

.ag-prism-ctx-item-left {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  min-width: 0 !important;
}

.ag-prism-ctx-item-cmd {
  font-size: 10.5px !important;
  color: #fcd34d !important;
  opacity: 0.85 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;
}

.ag-prism-ctx-sep {
  height: 1px !important;
  margin: 4px 6px !important;
  background: rgba(255, 222, 190, 0.14) !important;
}

.ag-prism-ctx-hint {
  padding: 5px 10px 3px 10px !important;
  font-size: 10.5px !important;
  color: rgba(255, 232, 210, 0.56) !important;
  border-top: 1px solid rgba(255, 222, 190, 0.10) !important;
  margin-top: 3px !important;
}

#antigravity-prism-root .ag-prism-toast {
  position: fixed !important;
  left: 50% !important;
  bottom: 84px !important;
  transform: translate3d(-50%, 0, 0) !important;
  padding: 8px 16px !important;
  border-radius: 9999px !important;
  background: rgba(var(--ag-prism-surface-rgb), 0.94) !important;
  background-color: rgba(var(--ag-prism-surface-rgb), 0.94) !important;
  backdrop-filter: blur(20px) saturate(135%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(135%) !important;
  border: 1px solid var(--ag-prism-border-strong) !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.50) !important;
  color: #ffffff !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  letter-spacing: 0.2px !important;
  pointer-events: none !important;
  z-index: 9998 !important;
  white-space: nowrap !important;
  max-width: calc(100vw - 48px) !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

.ag-prism-toast[data-tone="ok"] {
  border-color: rgba(245, 158, 11, 0.65) !important;
  color: #fef3c7 !important;
}

.ag-prism-toast[data-tone="warn"] {
  border-color: rgba(251, 146, 60, 0.72) !important;
  color: #fed7aa !important;
}

/* =========================================================================
   6. FastDOM 流畅打字光标（零回流 GPU 合成）
   ========================================================================= */
[data-ag-prism-caret-host="1"] {
  caret-color: transparent !important;
}

@keyframes ag-prism-caret-blink {
  0%, 45% { opacity: 1; }
  55%, 100% { opacity: 0.16; }
}

.ag-prism-smooth-caret {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 2px !important;
  height: 18px !important;
  border-radius: 2px !important;
  background: linear-gradient(180deg, #fde68a 0%, var(--ag-prism-accent) 100%) !important;
  box-shadow: 0 0 8px var(--ag-prism-accent-glow) !important;
  pointer-events: none !important;
  z-index: 9991 !important;
  opacity: 0 !important;
  will-change: transform, opacity !important;
  transition: transform 72ms cubic-bezier(0.22, 1, 0.36, 1), height 90ms ease, opacity 120ms ease !important;
}

.ag-prism-smooth-caret[data-ag-prism-caret-visible="1"] {
  opacity: 1 !important;
}

.ag-prism-smooth-caret[data-ag-prism-caret-visible="1"][data-ag-prism-caret-typing="0"] {
  animation: ag-prism-caret-blink 1.06s ease-in-out infinite !important;
}

/* =========================================================================
   7. 顶栏轻量棱镜控制面板
   ========================================================================= */
.ag-prism-trigger-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 8px !important;
  border-radius: 8px !important;
  border: 1px solid var(--ag-prism-border) !important;
  background: rgba(24, 18, 32, 0.72) !important;
  color: #fde68a !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  pointer-events: auto !important;
  flex-shrink: 0 !important;
  transition: background-color 140ms ease, border-color 140ms ease, transform 150ms var(--ag-prism-spring-snappy) !important;
  -webkit-app-region: no-drag !important;
}

.ag-prism-trigger-btn:hover,
.ag-prism-trigger-btn[aria-expanded="true"] {
  background: var(--ag-prism-accent-soft) !important;
  border-color: rgba(245, 158, 11, 0.72) !important;
  color: #ffffff !important;
}

.ag-prism-trigger-btn--floating {
  position: fixed !important;
  top: 10px !important;
  right: 16px !important;
  z-index: 9993 !important;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.38) !important;
}

#antigravity-prism-root .ag-prism-panel {
  position: fixed !important;
  width: 344px !important;
  max-width: calc(100vw - 24px) !important;
  max-height: min(580px, calc(100vh - 64px)) !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 16px !important;
  background: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  background-color: rgba(var(--ag-prism-surface-rgb), var(--ag-prism-surface-alpha)) !important;
  backdrop-filter: blur(26px) saturate(145%) !important;
  -webkit-backdrop-filter: blur(26px) saturate(145%) !important;
  border: 1px solid var(--ag-prism-border-strong) !important;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;
  pointer-events: auto !important;
  overflow: hidden !important;
  z-index: 9994 !important;
}

.ag-prism-panel-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 12px 14px 10px 14px !important;
  border-bottom: 1px solid rgba(255, 222, 190, 0.14) !important;
}

.ag-prism-panel-brand {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.ag-prism-panel-title {
  font-size: 13.5px !important;
  font-weight: 700 !important;
  color: #ffffff !important;
}

.ag-prism-badge {
  padding: 1px 6px !important;
  border-radius: 9999px !important;
  background: var(--ag-prism-accent-soft) !important;
  border: 1px solid rgba(245, 158, 11, 0.45) !important;
  color: #fde68a !important;
  font-size: 10px !important;
  font-weight: 600 !important;
}

.ag-prism-panel-body {
  flex: 1 1 auto !important;
  overflow-y: auto !important;
  padding: 12px 14px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
}

.ag-prism-section {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  padding: 10px 11px !important;
  border-radius: 11px !important;
  background: rgba(255, 232, 210, 0.05) !important;
  border: 1px solid rgba(255, 222, 190, 0.13) !important;
}

.ag-prism-section-title {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
  color: #fde68a !important;
  letter-spacing: 0.2px !important;
}

.ag-prism-stats-row {
  display: grid !important;
  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  gap: 6px !important;
}

.ag-prism-stat-pill {
  padding: 6px 8px !important;
  border-radius: 8px !important;
  background: rgba(12, 9, 18, 0.45) !important;
  border: 1px solid rgba(255, 222, 190, 0.12) !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 2px !important;
}

.ag-prism-stat-label {
  font-size: 10px !important;
  color: var(--ag-prism-text-muted) !important;
}

.ag-prism-stat-val {
  font-size: 12.5px !important;
  font-weight: 700 !important;
  color: #ffffff !important;
}

.ag-prism-btn-row {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  flex-wrap: wrap !important;
}

#antigravity-prism-root .ag-prism-mini-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
  height: 26px !important;
  padding: 0 10px !important;
  border-radius: 8px !important;
  border: 1px solid var(--ag-prism-border) !important;
  background: rgba(255, 222, 190, 0.08) !important;
  color: #fff7ed !important;
  font-size: 11.5px !important;
  font-weight: 500 !important;
  cursor: pointer !important;
  transition: background-color 120ms ease, border-color 120ms ease !important;
}

#antigravity-prism-root .ag-prism-mini-btn:hover {
  background: var(--ag-prism-hover) !important;
  border-color: var(--ag-prism-border-strong) !important;
}

#antigravity-prism-root .ag-prism-mini-btn[data-active="1"] {
  background: var(--ag-prism-accent-soft) !important;
  border-color: rgba(245, 158, 11, 0.72) !important;
  color: #fde68a !important;
}

#antigravity-prism-root .ag-prism-seg {
  display: inline-flex !important;
  padding: 2px !important;
  border-radius: 9px !important;
  background: rgba(12, 9, 18, 0.56) !important;
  border: 1px solid rgba(255, 222, 190, 0.16) !important;
}

#antigravity-prism-root .ag-prism-seg-btn {
  height: 22px !important;
  padding: 0 9px !important;
  border-radius: 7px !important;
  border: none !important;
  background: transparent !important;
  color: var(--ag-prism-text-muted) !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  text-shadow: none !important;
  transition: background-color 120ms ease, color 120ms ease !important;
}

#antigravity-prism-root .ag-prism-seg-btn[data-active="1"] {
  background: var(--ag-prism-accent) !important;
  color: #16101c !important;
  text-shadow: none !important;
}

.ag-prism-slider-row {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}

.ag-prism-slider-meta {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 11.5px !important;
  color: rgba(255, 245, 236, 0.90) !important;
}

.ag-prism-slider {
  width: 100% !important;
  height: 4px !important;
  accent-color: var(--ag-prism-accent) !important;
  cursor: pointer !important;
}

.ag-prism-theme-meta {
  font-size: 11px !important;
  color: var(--ag-prism-text-muted) !important;
  line-height: 1.4 !important;
}

.ag-prism-theme-chips {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 5px !important;
}

#antigravity-prism-root .ag-prism-theme-chip {
  padding: 4px 8px !important;
  border-radius: 7px !important;
  border: 1px solid rgba(255, 222, 190, 0.18) !important;
  background: rgba(14, 10, 20, 0.48) !important;
  color: rgba(255, 244, 234, 0.88) !important;
  font-size: 11px !important;
  cursor: pointer !important;
  transition: background-color 120ms ease, border-color 120ms ease !important;
}

#antigravity-prism-root .ag-prism-theme-chip:hover {
  background: var(--ag-prism-hover) !important;
  border-color: var(--ag-prism-border-strong) !important;
}

#antigravity-prism-root .ag-prism-theme-chip[data-current="1"] {
  background: var(--ag-prism-accent-soft) !important;
  border-color: rgba(245, 158, 11, 0.72) !important;
  color: #fde68a !important;
  font-weight: 600 !important;
}

#antigravity-prism-root .ag-prism-toggle-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
}

#antigravity-prism-root .ag-prism-toggle-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  font-size: 12px !important;
  color: rgba(255, 248, 240, 0.92) !important;
  cursor: pointer !important;
}

#antigravity-prism-root .ag-prism-switch {
  position: relative !important;
  flex: none !important;
  width: 34px !important;
  height: 18px !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(255, 222, 190, 0.26) !important;
  background: rgba(255, 255, 255, 0.14) !important;
  cursor: pointer !important;
  padding: 0 !important;
  transition: background-color 150ms ease, border-color 150ms ease !important;
}

#antigravity-prism-root .ag-prism-switch::after {
  content: "" !important;
  position: absolute !important;
  top: 2px !important;
  left: 2px !important;
  width: 12px !important;
  height: 12px !important;
  border-radius: 9999px !important;
  background: #ffffff !important;
  transition: transform 160ms var(--ag-prism-spring-snappy) !important;
}

#antigravity-prism-root .ag-prism-switch[aria-checked="true"] {
  background: var(--ag-prism-accent) !important;
  border-color: rgba(255, 236, 195, 0.85) !important;
}

#antigravity-prism-root .ag-prism-switch[aria-checked="true"]::after {
  transform: translate3d(16px, 0, 0) !important;
}

#antigravity-prism-root .ag-prism-control-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding-top: 6px !important;
  margin-top: 2px !important;
  border-top: 1px dashed rgba(255, 222, 190, 0.14) !important;
  font-size: 11.5px !important;
  color: rgba(255, 245, 236, 0.90) !important;
}

#antigravity-prism-root .ag-prism-select {
  height: 24px !important;
  max-width: 158px !important;
  padding: 0 8px !important;
  border-radius: 7px !important;
  border: 1px solid rgba(255, 222, 190, 0.24) !important;
  background: rgba(14, 10, 22, 0.78) !important;
  background-color: rgba(14, 10, 22, 0.78) !important;
  color: #fff7ed !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  outline: none !important;
  cursor: pointer !important;
}

#antigravity-prism-root .ag-prism-select:focus {
  border-color: rgba(245, 158, 11, 0.72) !important;
}

#antigravity-prism-root .ag-prism-select option {
  background: #16101c !important;
  color: #ffffff !important;
}

#antigravity-prism-root .ag-prism-panel-foot {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 8px 14px 10px 14px !important;
  border-top: 1px solid rgba(255, 222, 190, 0.12) !important;
  font-size: 10.5px !important;
  color: rgba(255, 234, 212, 0.62) !important;
}

/* =========================================================================
   8. 性能模式降级与减少动态偏好支持
   ========================================================================= */
html[data-ag-prism-perf="performance"] #antigravity-prism-root .ag-prism-outline-popover,
html[data-ag-prism-perf="performance"] #antigravity-prism-root .ag-prism-ctx-menu,
html[data-ag-prism-perf="performance"] #antigravity-prism-root .ag-prism-panel,
html[data-ag-prism-perf="performance"] #antigravity-prism-root .ag-prism-toast {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  background: rgba(20, 15, 26, 0.96) !important;
  background-color: rgba(20, 15, 26, 0.96) !important;
}

html[data-ag-prism-motion="off"] .ag-prism-smooth-caret,
html[data-ag-prism-motion="off"] [data-ag-prism-sonar="1"],
html[data-ag-prism-motion="off"] .ag-prism-code-fold-btn,
html[data-ag-prism-motion="off"] .ag-prism-switch::after {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .ag-prism-smooth-caret,
  [data-ag-prism-sonar="1"],
  .ag-prism-code-fold-btn,
  .ag-prism-outline-trigger,
  .ag-prism-trigger-btn,
  .ag-prism-switch::after {
    animation: none !important;
    transition: none !important;
  }
}
` +
    "\n" +
    (typeof getPrismOpticalCss === "function" ? getPrismOpticalCss(prismConfig) : "") +
    "\n" +
    (typeof getPrismPetsCss === "function" ? getPrismPetsCss(prismConfig) : "");
}

module.exports = {
  generatePrismCss,
};
