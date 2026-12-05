/**
 * Antigravity Prism 光学细节子模块（上下文试管 · 推理星辰滑块 · 切工水晶条）
 *
 * 架构与规范约束：
 * 1. 采用 CommonJS 导出（getPrismOpticalCss / getPrismOpticalCode），零外部依赖。
 * 2. getPrismOpticalCode() 返回完全自包含的 mountPrismOptical 函数源码，无任何外部闭包引用，
 *    可经由 `node --check` 完整静态语法校验，并由 prism_engine.js 直接拼入 IIFE。
 * 3. 安全红线：严禁使用 HTML 字符串注入、动态脚本求值与常驻间隔轮询；
 *    全部 DOM/SVG/Canvas 均由 createElement / createElementNS 安全构建。
 * 4. 隔离红线：所有自建节点均标记 data-antigravity-prism-owned="1" 与 data-antigravity-zh-skip="1"；
 *    所有样式限定在 .ag-opt-* 与 #antigravity-prism-root 命名空间下。
 * 5. 性能红线：零 WebGL2，动态流式区零 backdrop-filter；试管与切工水晶 2D Canvas 静止或隐藏即刻
 *    停帧至 0fps；performance 性能模式下自动降级为高对比静态光学形态。
 */

"use strict";

/**
 * 净化 CSS 令牌，防止异常配置破坏样式表结构
 * @param {unknown} value 原始值
 * @param {string} fallback 安全兜底值
 * @returns {string}
 */
function sanitizeOpticalCssToken(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 96 || /[;{}<>\\]/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

/**
 * 生成光学细节子模块隔离样式表
 * @param {object} [prismConfig] Prism 全局配置
 * @returns {string} 纯 CSS 字符串
 */
function getPrismOpticalCss(prismConfig = {}) {
  const theme = prismConfig && typeof prismConfig.theme === "object" ? prismConfig.theme : {};
  const accent = sanitizeOpticalCssToken(theme.accentColor, "#f59e0b");
  const border = sanitizeOpticalCssToken(theme.warmBorder, "rgba(255, 222, 190, 0.24)");

  return `
/* =========================================================================
   Antigravity Prism 光学细节模块样式（上下文试管 · 推理星辰滑块 · 切工水晶条）
   ========================================================================= */
:root {
  --ag-opt-accent: ${accent};
  --ag-opt-border: ${border};
  --ag-opt-cyan: #38bdf8;
  --ag-opt-violet: #a78bfa;
  --ag-opt-gold: #f59e0b;
  --ag-opt-danger: #f87171;
  --ag-opt-ok: #34d399;
}

/* 1. 输入框底栏：紧凑光学上下文试管液位胶囊按钮 */
html body .ag-opt-vial-btn,
html body .agy-composer-footer .ag-opt-vial-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  height: 24px !important;
  padding: 0 9px 0 6px !important;
  margin-left: 6px !important;
  flex-shrink: 0 !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(255, 222, 190, 0.24) !important;
  background: linear-gradient(135deg, rgba(24, 18, 34, 0.88), rgba(16, 13, 24, 0.92)) !important;
  background-color: rgba(20, 15, 29, 0.90) !important;
  color: rgba(255, 247, 238, 0.94) !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  line-height: 1 !important;
  letter-spacing: 0.01em !important;
  font-variant-numeric: tabular-nums !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  user-select: none !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  transition: transform 150ms var(--ag-prism-spring-snappy, ease), border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease !important;
}

html body .ag-opt-vial-btn:hover,
html body .agy-composer-footer .ag-opt-vial-btn:hover,
html body .ag-opt-vial-btn[aria-expanded="true"],
html body .agy-composer-footer .ag-opt-vial-btn[aria-expanded="true"] {
  border: 1px solid rgba(255, 224, 186, 0.50) !important;
  border-color: rgba(255, 224, 186, 0.50) !important;
  background: linear-gradient(135deg, rgba(36, 26, 48, 0.95), rgba(22, 18, 34, 0.96)) !important;
  background-color: rgba(30, 22, 42, 0.95) !important;
  color: #ffffff !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.34), 0 0 12px rgba(245, 158, 11, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.2) !important;
}

html body .ag-opt-vial-btn[data-level="warn"] {
  border-color: rgba(245, 158, 11, 0.56) !important;
  color: #fde68a !important;
}

html body .ag-opt-vial-btn[data-level="crit"] {
  border-color: rgba(248, 113, 113, 0.66) !important;
  color: #fecaca !important;
  box-shadow: 0 2px 12px rgba(248, 113, 113, 0.26) !important;
}

.ag-opt-mini-tube {
  position: relative !important;
  display: inline-flex !important;
  align-items: flex-end !important;
  width: 9px !important;
  height: 15px !important;
  padding: 1px !important;
  border-radius: 3px 3px 5px 5px !important;
  border: 1px solid rgba(255, 236, 214, 0.45) !important;
  background: rgba(8, 10, 18, 0.78) !important;
  overflow: hidden !important;
  flex-shrink: 0 !important;
}

.ag-opt-mini-tube-fill {
  display: block !important;
  width: 100% !important;
  min-height: 2px !important;
  border-radius: 1px 1px 3px 3px !important;
  background: linear-gradient(180deg, #5cc6fc 0%, #a78bfa 55%, #f59e0b 100%) !important;
  transition: height 240ms ease !important;
}

html body .ag-opt-vial-btn[data-level="crit"] .ag-opt-mini-tube-fill {
  background: linear-gradient(180deg, #fda4af 0%, #f87171 55%, #f59e0b 100%) !important;
}

.ag-opt-vial-pct {
  font-weight: 700 !important;
  color: inherit !important;
}

.ag-opt-vial-cap {
  font-size: 10px !important;
  font-weight: 500 !important;
  color: rgba(255, 238, 220, 0.68) !important;
}

/* 2. 光学用量浮窗（挂载在 #antigravity-prism-root，仅静态按需浮层使用单层磨砂） */
#antigravity-prism-root .ag-opt-popover {
  position: fixed !important;
  width: min(432px, calc(100vw - 24px)) !important;
  max-height: calc(100vh - 24px) !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  pointer-events: auto !important;
  z-index: 9996 !important;
  border-radius: 16px !important;
  border: 1px solid rgba(255, 224, 192, 0.28) !important;
  background: linear-gradient(162deg, rgba(20, 15, 29, 0.94), rgba(11, 10, 18, 0.97)) !important;
  background-color: rgba(15, 12, 23, 0.95) !important;
  backdrop-filter: blur(18px) saturate(145%) !important;
  -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255, 255, 255, 0.06) inset, 0 0 26px rgba(245, 158, 11, 0.12) !important;
  color: #ffffff !important;
  display: flex !important;
  flex-direction: column !important;
  contain: layout style !important;
}

[data-ag-prism-perf="performance"] #antigravity-prism-root .ag-opt-popover {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  background: rgba(16, 13, 24, 0.98) !important;
  background-color: rgba(16, 13, 24, 0.98) !important;
}

#antigravity-prism-root .ag-opt-pop-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 11px 14px 10px !important;
  border-bottom: 1px solid rgba(255, 226, 198, 0.14) !important;
  background: linear-gradient(90deg, rgba(245, 158, 11, 0.10), rgba(56, 189, 248, 0.07), transparent) !important;
  cursor: grab !important;
  user-select: none !important;
}

#antigravity-prism-root .ag-opt-pop-head[data-dragging="1"] {
  cursor: grabbing !important;
}

#antigravity-prism-root .ag-opt-pop-title-group {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  min-width: 0 !important;
}

#antigravity-prism-root .ag-opt-pop-title {
  font-size: 13px !important;
  font-weight: 700 !important;
  color: #fffaf4 !important;
  white-space: nowrap !important;
}

#antigravity-prism-root .ag-opt-pop-subhint {
  font-size: 10px !important;
  color: rgba(255, 236, 214, 0.62) !important;
  white-space: nowrap !important;
}

#antigravity-prism-root .ag-opt-pop-close {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 24px !important;
  height: 24px !important;
  border-radius: 8px !important;
  border: 1px solid rgba(255, 224, 192, 0.18) !important;
  background: rgba(255, 255, 255, 0.05) !important;
  background-color: rgba(255, 255, 255, 0.05) !important;
  color: rgba(255, 244, 232, 0.85) !important;
  cursor: pointer !important;
  font-size: 13px !important;
  line-height: 1 !important;
}

#antigravity-prism-root .ag-opt-pop-close:hover {
  background: rgba(255, 215, 175, 0.18) !important;
  background-color: rgba(255, 215, 175, 0.18) !important;
  border-color: rgba(255, 226, 196, 0.42) !important;
  color: #ffffff !important;
}

#antigravity-prism-root .ag-opt-pop-grid {
  display: grid !important;
  grid-template-columns: 112px minmax(0, 1fr) !important;
  gap: 12px !important;
  padding: 12px 14px 14px !important;
  overflow-y: auto !important;
}

/* 左侧：3D 光学玻璃试管井 */
#antigravity-prism-root .ag-opt-vial-well {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 10px 6px 9px !important;
  border-radius: 13px !important;
  border: 1px solid rgba(255, 228, 200, 0.16) !important;
  background: radial-gradient(ellipse at 50% 25%, rgba(56, 189, 248, 0.10), rgba(10, 8, 18, 0.82) 72%) !important;
  box-shadow: inset 0 1px 12px rgba(0, 0, 0, 0.45) !important;
}

#antigravity-prism-root .ag-opt-well-head {
  width: 100% !important;
  display: flex !important;
  align-items: baseline !important;
  justify-content: space-between !important;
  padding: 0 4px !important;
  font-variant-numeric: tabular-nums !important;
}

#antigravity-prism-root .ag-opt-well-tag {
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  color: rgba(255, 232, 206, 0.65) !important;
}

#antigravity-prism-root .ag-opt-well-pct {
  font-size: 14px !important;
  font-weight: 800 !important;
  color: #ffffff !important;
}

#antigravity-prism-root .ag-opt-well-pct[data-level="warn"] {
  color: #fbbf24 !important;
}

#antigravity-prism-root .ag-opt-well-pct[data-level="crit"] {
  color: #f87171 !important;
}

#antigravity-prism-root .ag-opt-vial-canvas {
  width: 96px !important;
  height: 220px !important;
  display: block !important;
  cursor: pointer !important;
  touch-action: none !important;
}

#antigravity-prism-root .ag-opt-status-pill {
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  padding: 3px 8px !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(255, 228, 200, 0.18) !important;
  background: rgba(255, 255, 255, 0.05) !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  color: rgba(255, 245, 234, 0.86) !important;
}

#antigravity-prism-root .ag-opt-status-dot {
  width: 6px !important;
  height: 6px !important;
  border-radius: 9999px !important;
  background: var(--ag-opt-ok) !important;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.75) !important;
}

#antigravity-prism-root .ag-opt-status-pill[data-active="1"] {
  border-color: rgba(56, 189, 248, 0.48) !important;
  background: rgba(56, 189, 248, 0.14) !important;
  color: #bae6fd !important;
}

#antigravity-prism-root .ag-opt-status-pill[data-active="1"] .ag-opt-status-dot {
  background: var(--ag-opt-cyan) !important;
  box-shadow: 0 0 10px rgba(56, 189, 248, 0.9) !important;
}

/* 右侧：模型状态、上下文切片、配额池、快捷操作 */
#antigravity-prism-root .ag-opt-right-col {
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  min-width: 0 !important;
}

#antigravity-prism-root .ag-opt-card {
  padding: 9px 10px !important;
  border-radius: 11px !important;
  border: 1px solid rgba(255, 226, 198, 0.14) !important;
  background: rgba(255, 255, 255, 0.035) !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 7px !important;
}

#antigravity-prism-root .ag-opt-card-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 6px !important;
}

#antigravity-prism-root .ag-opt-card-title {
  font-size: 11px !important;
  font-weight: 700 !important;
  color: rgba(255, 240, 224, 0.88) !important;
}

#antigravity-prism-root .ag-opt-badge {
  display: inline-flex !important;
  align-items: center !important;
  padding: 2px 6px !important;
  border-radius: 9999px !important;
  font-size: 10px !important;
  font-weight: 600 !important;
  line-height: 1.2 !important;
  border: 1px solid rgba(255, 226, 198, 0.22) !important;
  background: rgba(255, 220, 190, 0.10) !important;
  color: rgba(255, 240, 220, 0.9) !important;
  white-space: nowrap !important;
}

#antigravity-prism-root .ag-opt-badge[data-tone="live"] {
  border-color: rgba(52, 211, 153, 0.45) !important;
  background: rgba(52, 211, 153, 0.14) !important;
  color: #a7f3d0 !important;
}

#antigravity-prism-root .ag-opt-badge[data-tone="est"] {
  border-color: rgba(245, 158, 11, 0.42) !important;
  background: rgba(245, 158, 11, 0.14) !important;
  color: #fde68a !important;
}

#antigravity-prism-root .ag-opt-badge[data-tone="orch"] {
  border-color: rgba(167, 139, 250, 0.5) !important;
  background: linear-gradient(120deg, rgba(56, 189, 248, 0.2), rgba(167, 139, 250, 0.22), rgba(245, 158, 11, 0.2)) !important;
  color: #ede9fe !important;
}

#antigravity-prism-root .ag-opt-model-name {
  font-size: 13px !important;
  font-weight: 700 !important;
  color: #ffffff !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}

#antigravity-prism-root .ag-opt-model-meta {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 6px !important;
  font-size: 10.5px !important;
  color: rgba(255, 236, 218, 0.68) !important;
  font-variant-numeric: tabular-nums !important;
}

/* 上下文三切片进度条 */
#antigravity-prism-root .ag-opt-slice-bar {
  position: relative !important;
  width: 100% !important;
  height: 8px !important;
  border-radius: 9999px !important;
  background: rgba(255, 255, 255, 0.08) !important;
  overflow: hidden !important;
  display: flex !important;
  gap: 1px !important;
}

#antigravity-prism-root .ag-opt-slice-seg {
  height: 100% !important;
  transition: width 220ms ease, filter 140ms ease, opacity 140ms ease !important;
  min-width: 0 !important;
}

#antigravity-prism-root .ag-opt-slice-seg[data-slice="0"] {
  background: linear-gradient(90deg, #d97706, #fbbf24) !important;
}

#antigravity-prism-root .ag-opt-slice-seg[data-slice="1"] {
  background: linear-gradient(90deg, #0284c7, #38bdf8) !important;
}

#antigravity-prism-root .ag-opt-slice-seg[data-slice="2"] {
  background: linear-gradient(90deg, #7c3aed, #c084fc) !important;
}

#antigravity-prism-root .ag-opt-slice-seg[data-hover="1"] {
  filter: brightness(1.32) !important;
}

#antigravity-prism-root .ag-opt-slice-thresh {
  position: absolute !important;
  top: 0 !important;
  bottom: 0 !important;
  left: 85% !important;
  width: 1px !important;
  background: rgba(255, 255, 255, 0.45) !important;
  pointer-events: none !important;
}

#antigravity-prism-root .ag-opt-slice-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}

#antigravity-prism-root .ag-opt-slice-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 6px !important;
  padding: 3px 5px !important;
  border-radius: 6px !important;
  font-size: 11px !important;
  font-variant-numeric: tabular-nums !important;
  cursor: default !important;
  transition: background-color 140ms ease !important;
}

#antigravity-prism-root .ag-opt-slice-row:hover,
#antigravity-prism-root .ag-opt-slice-row[data-hover="1"] {
  background: rgba(255, 224, 192, 0.10) !important;
}

#antigravity-prism-root .ag-opt-slice-lbl {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  color: rgba(255, 245, 236, 0.88) !important;
}

#antigravity-prism-root .ag-opt-dot {
  width: 7px !important;
  height: 7px !important;
  border-radius: 9999px !important;
  flex-shrink: 0 !important;
}

#antigravity-prism-root .ag-opt-slice-val {
  color: rgba(255, 236, 218, 0.76) !important;
  font-weight: 600 !important;
}

/* 模型配额池 */
#antigravity-prism-root .ag-opt-qtabs {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 4px !important;
}

#antigravity-prism-root .ag-opt-qtab {
  padding: 2px 8px !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(255, 224, 192, 0.18) !important;
  background: rgba(255, 255, 255, 0.04) !important;
  background-color: rgba(255, 255, 255, 0.04) !important;
  color: rgba(255, 238, 220, 0.76) !important;
  font-size: 10px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}

#antigravity-prism-root .ag-opt-qtab[aria-pressed="true"],
#antigravity-prism-root .ag-opt-qtab:hover {
  border-color: rgba(245, 158, 11, 0.56) !important;
  background: rgba(245, 158, 11, 0.18) !important;
  background-color: rgba(245, 158, 11, 0.18) !important;
  color: #fef3c7 !important;
}

#antigravity-prism-root .ag-opt-qrow {
  display: flex !important;
  flex-direction: column !important;
  gap: 3px !important;
  font-variant-numeric: tabular-nums !important;
}

#antigravity-prism-root .ag-opt-qrow-top {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 10.5px !important;
  color: rgba(255, 240, 224, 0.82) !important;
}

#antigravity-prism-root .ag-opt-qbar {
  width: 100% !important;
  height: 6px !important;
  border-radius: 9999px !important;
  background: rgba(255, 255, 255, 0.09) !important;
  overflow: hidden !important;
}

#antigravity-prism-root .ag-opt-qfill {
  display: block !important;
  height: 100% !important;
  border-radius: 9999px !important;
  background: linear-gradient(90deg, #38bdf8, #34d399) !important;
  transition: width 240ms ease !important;
}

#antigravity-prism-root .ag-opt-qrow[data-warn="1"] .ag-opt-qfill {
  background: linear-gradient(90deg, #f59e0b, #fbbf24) !important;
}

#antigravity-prism-root .ag-opt-qrow[data-warn="2"] .ag-opt-qfill {
  background: linear-gradient(90deg, #ef4444, #f87171) !important;
}

#antigravity-prism-root .ag-opt-qnote {
  font-size: 10px !important;
  color: rgba(255, 232, 208, 0.58) !important;
  line-height: 1.35 !important;
}

/* 快捷操作栏 */
#antigravity-prism-root .ag-opt-actions {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  flex-wrap: wrap !important;
}

#antigravity-prism-root .ag-opt-act-btn {
  flex: 1 1 auto !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
  height: 27px !important;
  padding: 0 9px !important;
  border-radius: 8px !important;
  border: 1px solid rgba(255, 224, 192, 0.22) !important;
  background: rgba(255, 224, 192, 0.08) !important;
  background-color: rgba(255, 224, 192, 0.08) !important;
  color: rgba(255, 248, 240, 0.94) !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease !important;
}

#antigravity-prism-root .ag-opt-act-btn:hover {
  border-color: rgba(245, 158, 11, 0.58) !important;
  background: rgba(245, 158, 11, 0.20) !important;
  background-color: rgba(245, 158, 11, 0.20) !important;
  color: #ffffff !important;
}

/* =========================================================================
   3. 模型选择弹窗：推理等级星辰滑块 & Auto/Orchestrator 切工水晶条
   ========================================================================= */
html body [data-testid="model-selector-panel"] .ag-opt-effort-section,
html body .ag-opt-effort-section {
  width: 100% !important;
  min-width: 0 !important;
  margin: 6px 0 2px !important;
  padding: 9px 10px 10px !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255, 224, 192, 0.22) !important;
  background: linear-gradient(155deg, rgba(24, 18, 36, 0.92), rgba(13, 11, 22, 0.96)) !important;
  background-color: rgba(18, 14, 28, 0.94) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 6px 18px rgba(0, 0, 0, 0.28) !important;
  display: flex !important;
  flex-direction: column !important;
  flex: 0 0 auto !important;
  align-self: stretch !important;
  gap: 7px !important;
  user-select: none !important;
  box-sizing: border-box !important;
}

html body .ag-opt-effort-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}

html body .ag-opt-effort-title {
  font-size: 11px !important;
  font-weight: 700 !important;
  color: rgba(255, 240, 224, 0.84) !important;
  letter-spacing: 0.02em !important;
}

html body .ag-opt-effort-val {
  font-size: 11px !important;
  font-weight: 700 !important;
  padding: 2px 8px !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(245, 158, 11, 0.42) !important;
  background: rgba(245, 158, 11, 0.16) !important;
  color: #fde68a !important;
  white-space: nowrap !important;
}

html body .ag-opt-effort-section[data-mode="crystal"] .ag-opt-effort-val {
  border-color: rgba(167, 139, 250, 0.56) !important;
  background: linear-gradient(120deg, rgba(56, 189, 248, 0.22), rgba(167, 139, 250, 0.26), rgba(245, 158, 11, 0.22)) !important;
  color: #f5f3ff !important;
}

/* 星辰滑块轨道 */
html body .ag-opt-slider-track {
  position: relative !important;
  width: 100% !important;
  height: 28px !important;
  border-radius: 9999px !important;
  border: 1px solid rgba(255, 228, 200, 0.20) !important;
  background: linear-gradient(180deg, rgba(8, 10, 18, 0.94), rgba(18, 15, 30, 0.92)) !important;
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.58) !important;
  overflow: hidden !important;
  cursor: pointer !important;
  touch-action: none !important;
}

html body .ag-opt-slider-fill {
  position: absolute !important;
  left: 0 !important;
  top: 0 !important;
  bottom: 0 !important;
  width: var(--ag-opt-fill, 50%) !important;
  border-radius: 9999px !important;
  background: linear-gradient(90deg, #1d4ed8 0%, #38bdf8 38%, #a78bfa 72%, #f59e0b 100%) !important;
  box-shadow: 0 0 18px rgba(56, 189, 248, 0.36) !important;
  transition: width 160ms var(--ag-prism-spring-snappy, ease) !important;
  pointer-events: none !important;
}

/* 22 颗黄金分割星辰粒子层（纯 CSS transform3d 合成层动画） */
@keyframes ag-opt-star-drift {
  0% {
    transform: translate3d(-12px, 0, 0) scale(0.75);
    opacity: 0;
  }
  18% {
    opacity: var(--ag-star-alpha, 0.85);
  }
  82% {
    opacity: var(--ag-star-alpha, 0.85);
  }
  100% {
    transform: translate3d(240px, 0, 0) scale(1.1);
    opacity: 0;
  }
}

html body .ag-opt-star-layer {
  position: absolute !important;
  inset: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
  clip-path: inset(0 calc(100% - var(--ag-opt-fill, 50%)) 0 0 round 9999px) !important;
}

html body .ag-opt-star {
  position: absolute !important;
  left: 0 !important;
  width: 2.5px !important;
  height: 2.5px !important;
  border-radius: 9999px !important;
  background: #ffffff !important;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.92), 0 0 10px rgba(186, 230, 253, 0.72) !important;
  will-change: transform, opacity !important;
  animation-name: ag-opt-star-drift !important;
  animation-timing-function: linear !important;
  animation-iteration-count: infinite !important;
}

html[data-ag-prism-perf="performance"] body .ag-opt-star,
html[data-ag-prism-motion="off"] body .ag-opt-star,
[data-ag-prism-perf="performance"] .ag-opt-star,
[data-ag-prism-motion="off"] .ag-opt-star {
  animation-play-state: paused !important;
  will-change: auto !important;
}

/* 刻度点与阻尼旋钮 */
html body .ag-opt-slider-ticks {
  position: absolute !important;
  inset: 0 14px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  pointer-events: none !important;
}

html body .ag-opt-tick {
  width: 4px !important;
  height: 4px !important;
  border-radius: 9999px !important;
  background: rgba(255, 255, 255, 0.34) !important;
  transition: transform 140ms ease, background-color 140ms ease !important;
}

html body .ag-opt-tick[data-reached="1"] {
  background: rgba(255, 255, 255, 0.95) !important;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.75) !important;
}

html body .ag-opt-slider-knob {
  position: absolute !important;
  top: 50% !important;
  left: var(--ag-opt-knob-left, 50%) !important;
  width: 22px !important;
  height: 22px !important;
  transform: translate3d(-50%, -50%, 0) !important;
  border-radius: 9999px !important;
  border: 1.5px solid rgba(255, 255, 255, 0.85) !important;
  background: radial-gradient(circle at 35% 32%, #ffffff 0%, #fef3c7 35%, #f59e0b 100%) !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.55), 0 0 12px rgba(245, 158, 11, 0.55) !important;
  pointer-events: none !important;
  transition: left 160ms var(--ag-prism-spring-snappy, ease) !important;
}

html body .ag-opt-level-pills {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 4px !important;
}

html body .ag-opt-level-pill {
  flex: 1 1 0 !important;
  height: 22px !important;
  padding: 0 4px !important;
  border-radius: 7px !important;
  border: 1px solid rgba(255, 224, 192, 0.14) !important;
  background: rgba(255, 255, 255, 0.04) !important;
  background-color: rgba(255, 255, 255, 0.04) !important;
  color: rgba(255, 240, 224, 0.74) !important;
  font-size: 10px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  text-align: center !important;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease !important;
}

html body .ag-opt-level-pill:hover,
html body .ag-opt-level-pill[aria-pressed="true"] {
  border-color: rgba(245, 158, 11, 0.56) !important;
  background: rgba(245, 158, 11, 0.22) !important;
  background-color: rgba(245, 158, 11, 0.22) !important;
  color: #ffffff !important;
}

/* Auto / Orchestrator 切工水晶条（Faceted Crystal Bar） */
html body .ag-opt-crystal-track {
  position: relative !important;
  width: 100% !important;
  height: 30px !important;
  border-radius: 9999px !important;
  overflow: hidden !important;
  border: 1px solid rgba(226, 232, 255, 0.34) !important;
  background: linear-gradient(110deg, #10162a 0%, #1d2644 45%, #2a1d3d 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.30), 0 4px 16px rgba(56, 189, 248, 0.18) !important;
}

html body .ag-opt-crystal-canvas {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
}

html body .ag-opt-crystal-caption {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 10px !important;
  color: rgba(224, 231, 255, 0.74) !important;
}
`;
}

/**
 * 浏览器运行时挂载函数：光学细节子模块（上下文试管 · 推理星辰滑块 · 切工水晶条）
 * 严禁引用任何外部 Node 作用域变量，完全通过入参 ctx 交互。
 * @param {object} ctx 由 prism_engine.js 传入的统一运行时上下文
 * @returns {{ sync: Function, onPrefsChange: Function, dispose: Function, getDebugState: Function }}
 */
function mountPrismOptical(ctx) {
  "use strict";

  const win = (ctx && ctx.win) || (typeof window !== "undefined" ? window : null);
  const doc = (ctx && ctx.doc) || (typeof document !== "undefined" ? document : null);
  const portalRoot = (ctx && ctx.portalRoot) || (doc && doc.getElementById("antigravity-prism-root")) || (doc && doc.body);
  if (!win || !doc || !portalRoot) {
    return {
      sync() {},
      onPrefsChange() {},
      dispose() {},
      getDebugState() {
        return { enabled: false, ready: false };
      },
    };
  }

  // =========================================================================
  // 安全基础工具（与主引擎契约兼容，带本地兜底）
  // =========================================================================
  const safe = (fn, fallback) => {
    try {
      return fn();
    } catch (_) {
      return fallback;
    }
  };
  const nowMs = () =>
    typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const qs = (sel, root) => safe(() => (root || doc).querySelector(sel), null);
  const qsa = (sel, root) => safe(() => (root || doc).querySelectorAll(sel), []);

  const markOwned = (el) => {
    if (!el || typeof el.setAttribute !== "function") return el;
    if (ctx && typeof ctx.markOwned === "function") {
      ctx.markOwned(el);
    } else {
      el.setAttribute("data-antigravity-prism-owned", "1");
      el.setAttribute("data-antigravity-zh-skip", "1");
      el.setAttribute("translate", "no");
    }
    return el;
  };

  const createEl = (tag, className, text) => {
    if (ctx && typeof ctx.createEl === "function") {
      return ctx.createEl(tag, className, text);
    }
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = String(text);
    return markOwned(el);
  };

  const runGuarded = (fn) => {
    if (ctx && typeof ctx.runGuardedMutation === "function") {
      return ctx.runGuardedMutation(fn);
    }
    return fn();
  };

  const showToast = (msg, tone) => {
    if (ctx && typeof ctx.showToast === "function") {
      safe(() => ctx.showToast(msg, tone));
    }
  };

  const emitEvent = (name, detail) => {
    if (ctx && typeof ctx.emitEvent === "function") {
      safe(() => ctx.emitEvent(name, detail));
    }
  };

  const isConvRunning = () => {
    if (ctx && typeof ctx.isConvRunning === "function") {
      return Boolean(safe(() => ctx.isConvRunning(), false));
    }
    return Boolean(qs('[data-testid="input-cancel-button"], [data-testid="stop-button"]'));
  };

  const clampPopup = (x, y, w, h, pad) => {
    if (ctx && typeof ctx.clampPopupPosition === "function") {
      return ctx.clampPopupPosition(x, y, w, h, pad);
    }
    const m = typeof pad === "number" ? pad : 12;
    const vw = win.innerWidth || 1280;
    const vh = win.innerHeight || 800;
    return {
      left: Math.round(clamp(x, m, Math.max(m, vw - w - m))),
      top: Math.round(clamp(y, m, Math.max(m, vh - h - m))),
    };
  };

  const animateIn = (el, dy) => {
    if (ctx && typeof ctx.animateOverlayIn === "function") {
      safe(() => ctx.animateOverlayIn(el, dy));
    }
  };

  // 本地资源清理表（支持模块独立热关与全局无损卸载）
  let disposed = false;
  const localListeners = [];
  const localObservers = new Set();
  const localTimers = new Set();
  const localRafs = new Set();

  function addListener(target, type, handler, opts) {
    if (!target || typeof target.addEventListener !== "function") return () => {};
    const wrapped = function (ev) {
      if (disposed) return;
      try {
        return handler.call(this, ev);
      } catch (_) {}
    };
    safe(() => target.addEventListener(type, wrapped, opts));
    const rec = { target, type, handler: wrapped, opts, active: true };
    localListeners.push(rec);
    return () => {
      if (!rec.active) return;
      rec.active = false;
      safe(() => target.removeEventListener(type, wrapped, opts));
    };
  }

  function addTimeout(fn, ms) {
    if (disposed) return 0;
    const id = win.setTimeout(() => {
      localTimers.delete(id);
      if (!disposed) safe(fn);
    }, ms);
    localTimers.add(id);
    return id;
  }

  function clearTimer(id) {
    if (!id) return 0;
    localTimers.delete(id);
    safe(() => win.clearTimeout(id));
    return 0;
  }

  function addRaf(fn) {
    if (disposed || typeof win.requestAnimationFrame !== "function") return 0;
    const id = win.requestAnimationFrame((ts) => {
      localRafs.delete(id);
      if (!disposed) safe(() => fn(ts));
    });
    localRafs.add(id);
    return id;
  }

  function cancelRaf(id) {
    if (!id) return 0;
    localRafs.delete(id);
    safe(() => win.cancelAnimationFrame(id));
    return 0;
  }

  function trackObserver(obs) {
    if (obs) localObservers.add(obs);
    return obs;
  }

  function untrackObserver(obs) {
    if (!obs) return;
    safe(() => obs.disconnect());
    localObservers.delete(obs);
  }

  // =========================================================================
  // 偏好与常量配置
  // =========================================================================
  const MAX_CONTEXT_TOKENS = 384000;
  const WEEKLY_STORAGE_KEY = "antigravity_prism_weekly_est_v1";
  const SEL_FOOTER = ".agy-composer-footer";
  const SEL_FOOTER_FB = '[data-testid="input-box-bottom-toolbar"]';
  const SEL_MODEL_TRIGGER = '[data-testid="model-selector-trigger"], button[aria-label^="Select model"]';
  const SEL_MODEL_PANEL = '[data-testid="model-selector-panel"]';
  const SEL_VIEWPORT = '[data-testid="autoscroll-viewport"]';
  const SEL_CONV_VIEW = '[data-testid="conversation-view"], [data-cascade-id], main';
  const SEL_INPUT_EDITOR = '[data-lexical-editor="true"], [data-testid="agent-input-box"] [contenteditable="true"], textarea';

  const EFFORT_ORDER = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
  const EFFORT_ZH_MAP = {
    off: "关闭 · Off",
    minimal: "极低 · Minimal",
    low: "低 · Low",
    medium: "中 · Medium",
    high: "高 · High",
    xhigh: "极高 · XHigh",
    max: "极限 · Max",
  };
  const EFFORT_SHORT_ZH = {
    off: "关",
    minimal: "极低",
    low: "低",
    medium: "中",
    high: "高",
    xhigh: "极高",
    max: "极限",
  };
  const MODEL_EFFORT_RE = /^(.*?)\s*\((off|minimal|low|medium|high|xhigh|extra(?:\s+high)?|max)(?:\s+thinking)?\)\s*$/i;
  const ORCH_RE = /\borchestrator\b|\bauto\b|编排|调度器|自动/i;

  // 22 颗黄金分割星辰粒子（与 obsidian-prism 上游分布对齐）
  const GOLDEN_RATIO = 0.6180339887498949;
  const STAR_Y_SLOTS = [10, 21, 1, 8, 19, 6, 17, 4, 15, 2, 13, 20, 0, 11, 18, 9, 16, 7, 14, 5, 12, 3];
  const STAR_PARTICLES = (() => {
    const count = 22;
    const list = [];
    const byPhase = [];
    for (let i = 0; i < count; i++) {
      const h = (((i * 2654435761) ^ 61) >>> 8) % 1000;
      const b = 0.42 + 0.58 * (h / 1000);
      list.push({
        id: i,
        y: 50,
        phase: ((i + 1) * GOLDEN_RATIO) % 1,
        brightness: Number(b.toFixed(3)),
      });
      byPhase.push(i);
    }
    byPhase.sort((a, b) => list[a].phase - list[b].phase);
    for (let r = 0; r < count; r++) {
      list[byPhase[r]].y = Number((10 + (STAR_Y_SLOTS[r] / (count - 1)) * 80).toFixed(2));
    }
    return list;
  })();

  // 切工水晶条 4 路异步星芒锚点（对齐 crystal-prism-core.js）
  const GLINT_ANCHORS = [
    { u: 0.17, v: 0.30, freq: 0.2718282, phase: 0.15, wobFreq: 0.0713, wobAmp: 0.55, wobPhase: 0.4 },
    { u: 0.41, v: 0.64, freq: 0.3819660, phase: 1.72, wobFreq: 0.0527, wobAmp: 0.62, wobPhase: 2.1 },
    { u: 0.63, v: 0.32, freq: 0.2236068, phase: 3.29, wobFreq: 0.0891, wobAmp: 0.48, wobPhase: 4.3 },
    { u: 0.83, v: 0.62, freq: 0.3141593, phase: 4.86, wobFreq: 0.0618, wobAmp: 0.58, wobPhase: 5.6 },
  ];

  function readPrefs() {
    const raw = ctx && typeof ctx.getPrefs === "function" ? safe(() => ctx.getPrefs(), null) : null;
    const features = raw && raw.features && typeof raw.features === "object" ? raw.features : {};
    const perfMode = raw && raw.perfMode === "performance" ? "performance" : "balanced";
    const reduced = Boolean(
      safe(() => win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches, false)
    );
    const motionOn = features.motion !== false && perfMode !== "performance" && !reduced;
    return {
      enabled: features.opticalVial !== false,
      perfMode,
      motionOn,
    };
  }

  function normEffortKey(raw) {
    const s = String(raw || "")
      .trim()
      .replace(/^[(\uff08]+|[)\uff09]+$/g, "")
      .replace(/\s+thinking$/i, "")
      .toLowerCase();
    if (!s) return "";
    if (/^(xhigh|extra|extra\s+high|超高|极高|特高)$/.test(s)) return "xhigh";
    if (/^(high|高)$/.test(s)) return "high";
    if (/^(medium|med|中|中等)$/.test(s)) return "medium";
    if (/^(low|低)$/.test(s)) return "low";
    if (/^(minimal|极低|最低|最小)$/.test(s)) return "minimal";
    if (/^(max|最高|最大|极限)$/.test(s)) return "max";
    if (/^(off|none|disabled|关闭|关|无)$/.test(s)) return "off";
    return "";
  }

  function formatTokensK(tokens) {
    const n = Number(tokens);
    if (!Number.isFinite(n) || n <= 0) return "0k";
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(n >= 100000 ? 0 : 1) + "k";
    return String(Math.round(n));
  }

  function formatCountdown(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return "即将刷新";
    const sec = Math.max(1, Math.round(ms / 1000));
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    if (days > 0) return days + "天" + hours + "时";
    if (hours > 0) return hours + "时" + mins + "分";
    return Math.max(1, mins) + "分钟";
  }

  function parseResetMs(resetTime) {
    if (!resetTime) return -1;
    if (typeof resetTime === "number") return resetTime > 1e12 ? resetTime : resetTime * 1000;
    if (typeof resetTime === "bigint") return Number(resetTime) * 1000;
    if (typeof resetTime === "string") {
      const t = Date.parse(resetTime);
      return Number.isFinite(t) ? t : -1;
    }
    if (typeof resetTime === "object") {
      if (resetTime.seconds != null) {
        const s = Number(resetTime.seconds);
        return Number.isFinite(s) && s > 0 ? s * 1000 : -1;
      }
      if (resetTime.resetAt != null) return parseResetMs(resetTime.resetAt);
    }
    return -1;
  }

  function detectBrand(label) {
    const s = String(label || "");
    if (ORCH_RE.test(s)) return { key: "orch", name: "Orchestrator" };
    if (/claude|anthropic|sonnet|opus|haiku/i.test(s)) return { key: "claude", name: "Claude" };
    if (/gemini|google|neon|carbon|hydrogen|argon/i.test(s)) return { key: "gemini", name: "Gemini" };
    if (/gpt|openai|o1|o3|codex/i.test(s)) return { key: "openai", name: "OpenAI" };
    return { key: "other", name: "模型" };
  }

  // =========================================================================
  // 1. 只读 React Fiber 探针（零 Sidecar 获取实时模型与 5h 配额池）
  // =========================================================================
  function getReactFiber(el) {
    if (!el || typeof el !== "object") return null;
    const keys = safe(() => Object.keys(el), []);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$")) {
        return el[k];
      }
    }
    return null;
  }

  function probeModelFiber() {
    const trigger = qs(SEL_MODEL_TRIGGER);
    const panel = qs(SEL_MODEL_PANEL);
    const seeds = [trigger, panel].filter(Boolean);
    let selectedModel = null;
    let modelOptions = [];
    let setSelectedModel = null;

    for (let s = 0; s < seeds.length; s++) {
      let fiber = getReactFiber(seeds[s]);
      let steps = 0;
      while (fiber && steps < 42) {
        const props = fiber.memoizedProps;
        if (props && typeof props === "object") {
          if (!selectedModel && props.selectedModel && typeof props.selectedModel === "object") {
            selectedModel = props.selectedModel;
          }
          if (modelOptions.length === 0 && Array.isArray(props.modelOptions) && props.modelOptions.length > 0) {
            modelOptions = props.modelOptions;
          }
          if (!setSelectedModel && typeof props.setSelectedModel === "function") {
            setSelectedModel = props.setSelectedModel;
          }
          if (selectedModel && modelOptions.length > 0 && setSelectedModel) break;
        }
        fiber = fiber.return;
        steps += 1;
      }
      if (selectedModel && modelOptions.length > 0) break;
    }

    const triggerText = trigger
      ? String(trigger.textContent || trigger.getAttribute("aria-label") || "")
          .replace(/^Select model[:\s]*/i, "")
          .trim()
      : "";
    const modelLabel =
      (selectedModel && typeof selectedModel.label === "string" && selectedModel.label.trim()) ||
      triggerText ||
      "Antigravity 模型";

    // 从 modelOptions 汇总按品牌分组的 5h 配额池（真实只读数据）
    const groupMap = new Map();
    const registerQuota = (opt) => {
      if (!opt || typeof opt !== "object" || !opt.quotaInfo) return;
      const fracRaw = Number(opt.quotaInfo.remainingFraction);
      if (!Number.isFinite(fracRaw)) return;
      const frac = clamp(fracRaw, 0, 1);
      const resetAtMs = parseResetMs(opt.quotaInfo.resetTime);
      const lbl = String(opt.label || opt.modelId || "");
      const brand = detectBrand(lbl);
      const existing = groupMap.get(brand.key);
      if (!existing || (selectedModel && opt.value === selectedModel.value)) {
        groupMap.set(brand.key, {
          key: brand.key,
          name: brand.name,
          label: lbl,
          remainingFraction: frac,
          resetAtMs,
          source: "fiber",
        });
      }
    };

    for (let i = 0; i < modelOptions.length; i++) {
      registerQuota(modelOptions[i]);
    }
    if (selectedModel) registerQuota(selectedModel);

    return {
      hasFiber: Boolean(selectedModel || modelOptions.length > 0),
      selectedModel,
      modelOptions,
      setSelectedModel,
      modelLabel,
      brand: detectBrand(modelLabel),
      isOrchestrator: ORCH_RE.test(modelLabel),
      quotaGroups: Array.from(groupMap.values()),
    };
  }

  // =========================================================================
  // 2. 高精度本地上下文估算器（System / Conversation / Tools 三切片）
  // =========================================================================
  function countMixedTokens(text) {
    if (!text) return 0;
    const len = text.length;
    if (len === 0) return 0;
    let cjk = 0;
    const step = len > 48000 ? 4 : 1;
    for (let i = 0; i < len; i += step) {
      const code = text.charCodeAt(i);
      if (code >= 0x4e00 && code <= 0x9fff) cjk += step;
    }
    const other = Math.max(0, len - cjk);
    return Math.round(cjk / 1.42 + other / 3.75);
  }

  function updateWeeklyEstimate(currentTokens) {
    return safe(() => {
      const storage = win.localStorage;
      if (!storage) return { usedRatio: clamp(currentTokens / 3200000, 0.02, 0.96), totalTokens: currentTokens };
      const now = Date.now();
      const weekMs = 7 * 86400 * 1000;
      let rec = null;
      const raw = storage.getItem(WEEKLY_STORAGE_KEY);
      if (raw) rec = JSON.parse(raw);
      if (!rec || typeof rec !== "object" || !Number.isFinite(rec.startedAt) || now - rec.startedAt > weekMs) {
        rec = { startedAt: now, peakTokens: 0, accumulated: 0, lastSnap: 0 };
      }
      if (currentTokens > rec.lastSnap) {
        rec.accumulated += currentTokens - rec.lastSnap;
      } else if (currentTokens > 0 && rec.lastSnap - currentTokens > 12000) {
        // 切换会话后保留已累计值并更新基线
        rec.accumulated += Math.min(currentTokens, 8000);
      }
      rec.lastSnap = currentTokens;
      rec.peakTokens = Math.max(rec.peakTokens || 0, currentTokens);
      storage.setItem(WEEKLY_STORAGE_KEY, JSON.stringify(rec));
      const total = Math.max(currentTokens, rec.accumulated || 0);
      const weeklyBudget = 4200000;
      const remain = clamp(1 - total / weeklyBudget, 0.05, 0.99);
      return {
        remainingFraction: remain,
        totalTokens: total,
        resetInMs: Math.max(60000, rec.startedAt + weekMs - now),
      };
    }, { remainingFraction: 0.88, totalTokens: currentTokens, resetInMs: 5 * 86400 * 1000 });
  }

  let metricsCache = {
    sampledAt: 0,
    usedTokens: 14000,
    maxTokens: MAX_CONTEXT_TOKENS,
    usedFraction: 14000 / MAX_CONTEXT_TOKENS,
    ratios: [0.036, 0, 0],
    sliceTokens: [14000, 0, 0],
    turns: 0,
    codeBlocks: 0,
    toolBlocks: 0,
    modelLabel: "Antigravity 模型",
    brand: { key: "gemini", name: "Gemini" },
    isOrchestrator: false,
    hasFiber: false,
    quotaGroups: [],
    weeklyEst: { remainingFraction: 0.92, totalTokens: 14000, resetInMs: 6 * 86400 * 1000 },
  };

  function sampleAllMetrics(force) {
    const t = nowMs();
    if (!force && metricsCache.sampledAt > 0 && t - metricsCache.sampledAt < 1400) {
      return metricsCache;
    }

    const fiber = probeModelFiber();
    const scope = qs(SEL_VIEWPORT) || qs(SEL_CONV_VIEW);
    let totalChars = 0;
    let totalTokens = 0;
    let toolTokens = 0;
    let turns = 0;
    let codeBlocks = 0;
    let toolBlocks = 0;

    if (scope) {
      const fullText = safe(() => scope.innerText || scope.textContent || "", "");
      totalChars = fullText.length;
      totalTokens = countMixedTokens(fullText);

      const userTurns = qsa('[data-testid="user-input-step"], [data-testid="user-message-bubble"]', scope);
      turns = userTurns.length;

      const pres = qsa("pre", scope);
      codeBlocks = pres.length;
      for (let i = 0; i < Math.min(pres.length, 40); i++) {
        toolTokens += Math.round(countMixedTokens(pres[i].textContent || "") * 0.45);
      }

      const tools = qsa(
        '[data-testid="worked-for-collapsible"], [data-testid="thinking-collapsible-trigger"], [data-testid*="tool"]',
        scope
      );
      toolBlocks = tools.length;
      toolTokens += toolBlocks * 420;
    }

    // 系统规则基线 + 对话轮次 + 工具与子代理三切片拆解
    const hasConversation = turns > 0 || totalChars > 80;
    const systemTokens = hasConversation ? 14000 : 4800;
    const clampedTools = Math.min(Math.round(totalTokens * 0.58) + toolBlocks * 320, Math.max(0, totalTokens + toolBlocks * 320));
    const convTokens = Math.max(0, totalTokens - Math.round(clampedTools * 0.45));
    const usedTokens = Math.min(MAX_CONTEXT_TOKENS * 2, systemTokens + convTokens + clampedTools);
    const usedFraction = clamp(usedTokens / MAX_CONTEXT_TOKENS, 0.012, 1);

    const sumParts = Math.max(1, systemTokens + convTokens + clampedTools);
    const rSys = (systemTokens / sumParts) * usedFraction;
    const rConv = (convTokens / sumParts) * usedFraction;
    const rTool = Math.max(0, usedFraction - rSys - rConv);

    const weeklyEst = updateWeeklyEstimate(usedTokens);

    metricsCache = {
      sampledAt: t,
      usedTokens,
      maxTokens: MAX_CONTEXT_TOKENS,
      usedFraction,
      ratios: [rSys, rConv, rTool],
      sliceTokens: [systemTokens, convTokens, clampedTools],
      turns,
      codeBlocks,
      toolBlocks,
      modelLabel: fiber.modelLabel,
      brand: fiber.brand,
      isOrchestrator: fiber.isOrchestrator,
      hasFiber: fiber.hasFiber,
      quotaGroups: fiber.quotaGroups,
      weeklyEst,
    };
    return metricsCache;
  }

  // =========================================================================
  // 3. 左侧 3D 刻度光学玻璃试管 2D Canvas 物理引擎（零 WebGL2，静止自动 0fps）
  // =========================================================================
  function createVialRenderer(canvas) {
    const W = 96;
    const H = 220;
    const WAVE_N = 24;
    const TUBE_CX = 48;
    const TUBE_IN_R = 18.5;
    const TUBE_OUT_R = 21.0;
    const TOP_Y = 20;
    const BOT_Y = 198;
    const TUBE_SPAN = BOT_Y - TOP_Y - 12;

    const waveH = new Float32Array(WAVE_N);
    const waveV = new Float32Array(WAVE_N);
    const bubbles = [];

    let fill = 0.08;
    let targetFill = 0.08;
    let tilt = 0;
    let tiltVel = 0;
    let streamClock = 0;
    let active = false;
    let hoveredSlice = -1;
    let ratios = [0.04, 0, 0];
    let staticMode = false;
    let dirty = true;
    let ctx2d = null;

    const initCtx = () => {
      const dpr = Math.min(2, Math.max(1, Number(win.devicePixelRatio) || 1));
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx2d = safe(() => canvas.getContext("2d"), null);
      if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx2d;
    };

    const getSurfaceY = () => BOT_Y - 8 - clamp(fill, 0.04, 0.96) * TUBE_SPAN;

    const sampleWave = (nx) => {
      const u = clamp((nx + 1) * 0.5, 0, 1) * (WAVE_N - 1);
      const i0 = Math.min(WAVE_N - 2, Math.floor(u));
      const f = u - i0;
      return waveH[i0] * (1 - f) + waveH[i0 + 1] * f;
    };

    const spawnBubble = (normX, count) => {
      if (staticMode) return;
      const surfY = getSurfaceY();
      for (let i = 0; i < count; i++) {
        if (bubbles.length >= 10) bubbles.shift();
        bubbles.push({
          x: clamp(normX * (TUBE_IN_R - 4) + (Math.random() - 0.5) * 8, -(TUBE_IN_R - 4), TUBE_IN_R - 4),
          y: Math.min(BOT_Y - 14, Math.max(surfY + 8, BOT_Y - 18 - Math.random() * 24)),
          r: 1.0 + Math.random() * 1.4,
          vy: -(18 + Math.random() * 22),
          phase: Math.random() * Math.PI * 2,
          alpha: 0.55 + Math.random() * 0.35,
        });
      }
    };

    const injectSlosh = (impulse) => {
      dirty = true;
      if (staticMode) return;
      const s = clamp(Number(impulse) || 0, -3.5, 3.5);
      tiltVel += s * 1.8;
      for (let i = 0; i < WAVE_N; i++) {
        const nm = (i / (WAVE_N - 1)) * 2 - 1;
        waveV[i] += nm * s * 16;
      }
      if (Math.abs(s) > 0.6) spawnBubble(s > 0 ? 0.2 : -0.2, 2);
    };

    const injectPoke = (normX) => {
      dirty = true;
      if (staticMode) return;
      const idx = clamp(((normX + 1) * 0.5) * (WAVE_N - 1), 0, WAVE_N - 1);
      for (let i = 0; i < WAVE_N; i++) {
        const d = Math.abs(i - idx);
        if (d <= 4.5) {
          waveV[i] = clamp(waveV[i] - 24 * 0.5 * (1 + Math.cos((d / 4.5) * Math.PI)), -58, 58);
        }
      }
      tiltVel += normX * 0.7;
      spawnBubble(normX * 0.6, 2);
    };

    const computeEnergy = () => {
      let e = 0;
      for (let i = 0; i < WAVE_N; i++) e += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05;
      return e;
    };

    const isSettled = () => {
      if (dirty) return false;
      if (staticMode) return true;
      return (
        !active &&
        bubbles.length === 0 &&
        Math.abs(targetFill - fill) < 0.0015 &&
        Math.abs(tilt) < 0.004 &&
        Math.abs(tiltVel) < 0.015 &&
        computeEnergy() < 0.18
      );
    };

    const stepPhysics = (dtRaw) => {
      const dt = clamp(dtRaw || 0.016, 0.004, 0.045);
      if (staticMode) {
        fill = targetFill;
        tilt = 0;
        tiltVel = 0;
        waveH.fill(0);
        waveV.fill(0);
        bubbles.length = 0;
        return;
      }

      const diff = targetFill - fill;
      if (Math.abs(diff) < 0.0005) fill = targetFill;
      else fill += diff * Math.min(1, dt * 6.5);

      let torque = 0;
      if (active) {
        streamClock += dt;
        torque = Math.sin(streamClock * 1.7) * 0.18 + Math.sin(streamClock * 2.9 + 1.0) * 0.07;
        if (bubbles.length < 4 && Math.random() < dt * 2.2) {
          spawnBubble((Math.random() - 0.5) * 1.1, 1);
        }
      }
      const omega = 7.0;
      const zeta = 0.42;
      const acc = -2 * zeta * omega * tiltVel - omega * omega * tilt + torque;
      tiltVel += acc * dt;
      tilt = clamp(tilt + tiltVel * dt, -0.42, 0.42);
      if (!active && Math.abs(tilt) < 0.0004 && Math.abs(tiltVel) < 0.0015) {
        tilt = 0;
        tiltVel = 0;
      }

      const c2 = 320;
      const damp = 2.8;
      const restore = 24;
      for (let i = 0; i < WAVE_N; i++) {
        const hL = i > 0 ? waveH[i - 1] : waveH[0];
        const hR = i < WAVE_N - 1 ? waveH[i + 1] : waveH[WAVE_N - 1];
        const nm = (i / (WAVE_N - 1)) * 2 - 1;
        waveV[i] += (c2 * (hL + hR - 2 * waveH[i]) - damp * waveV[i] - restore * waveH[i] - acc * 0.25 * nm) * dt;
      }
      let sum = 0;
      for (let i = 0; i < WAVE_N; i++) {
        waveH[i] = clamp(waveH[i] + waveV[i] * dt, -8, 8);
        sum += waveH[i];
      }
      const mean = (sum / WAVE_N) * 0.03;
      for (let i = 0; i < WAVE_N; i++) waveH[i] -= mean;

      const surfY = getSurfaceY();
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.phase += dt * 4.5;
        b.y += b.vy * dt;
        b.x = clamp(b.x + Math.sin(b.phase) * 5.2 * dt, -(TUBE_IN_R - b.r - 2), TUBE_IN_R - b.r - 2);
        if (b.y <= surfY + 3) {
          bubbles.splice(i, 1);
        }
      }
    };

    const traceTubePath = (g, radius, topY, botY) => {
      const left = TUBE_CX - radius;
      const right = TUBE_CX + radius;
      const arcTop = topY + 6;
      const arcBot = botY - radius;
      g.beginPath();
      g.moveTo(left, arcTop);
      g.quadraticCurveTo(left, topY, left + 6, topY);
      g.lineTo(right - 6, topY);
      g.quadraticCurveTo(right, topY, right, arcTop);
      g.lineTo(right, arcBot);
      g.arc(TUBE_CX, arcBot, radius, 0, Math.PI, false);
      g.closePath();
    };

    const draw = () => {
      const g = initCtx();
      if (!g) return;
      g.clearRect(0, 0, W, H);

      const isCrit = fill >= 0.85;
      const isWarn = !isCrit && fill >= 0.72;
      const surfY = getSurfaceY();

      // 1. 底部微弱光学投影光晕
      const glowGrad = g.createRadialGradient(TUBE_CX, BOT_Y + 4, 2, TUBE_CX, BOT_Y + 4, 28);
      glowGrad.addColorStop(0, isCrit ? "rgba(248, 113, 113, 0.36)" : "rgba(56, 189, 248, 0.28)");
      glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = glowGrad;
      g.fillRect(10, BOT_Y - 12, 76, 30);

      // 2. 玻璃试管背底（深邃光学玻璃腔体）
      traceTubePath(g, TUBE_OUT_R, TOP_Y, BOT_Y);
      const backGrad = g.createLinearGradient(TUBE_CX - TUBE_OUT_R, 0, TUBE_CX + TUBE_OUT_R, 0);
      backGrad.addColorStop(0, "rgba(255, 244, 232, 0.14)");
      backGrad.addColorStop(0.22, "rgba(14, 16, 30, 0.80)");
      backGrad.addColorStop(0.78, "rgba(10, 12, 24, 0.86)");
      backGrad.addColorStop(1, "rgba(186, 230, 253, 0.16)");
      g.fillStyle = backGrad;
      g.fill();

      // 3. 裁剪至试管内壁并渲染电离光谱液面与切片分层
      g.save();
      traceTubePath(g, TUBE_IN_R, TOP_Y + 2, BOT_Y - 2);
      g.clip();

      const tanT = Math.tan(tilt);
      g.beginPath();
      for (let i = 0; i < WAVE_N; i++) {
        const nx = (i / (WAVE_N - 1)) * 2 - 1;
        const px = TUBE_CX + nx * (TUBE_IN_R + 1.5);
        const py = surfY + tanT * (nx * TUBE_IN_R) + sampleWave(nx);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.lineTo(TUBE_CX + TUBE_IN_R + 2, BOT_Y + 4);
      g.lineTo(TUBE_CX - TUBE_IN_R - 2, BOT_Y + 4);
      g.closePath();

      // 电离光谱流体渐变（暖金 / 虹紫 / 电离青）
      const liqGrad = g.createLinearGradient(TUBE_CX, surfY - 6, TUBE_CX, BOT_Y);
      if (isCrit) {
        liqGrad.addColorStop(0, "rgba(253, 164, 175, 0.95)");
        liqGrad.addColorStop(0.35, "rgba(248, 113, 113, 0.90)");
        liqGrad.addColorStop(0.75, "rgba(245, 158, 11, 0.88)");
        liqGrad.addColorStop(1, "rgba(180, 83, 9, 0.95)");
      } else if (isWarn) {
        liqGrad.addColorStop(0, "rgba(253, 230, 138, 0.94)");
        liqGrad.addColorStop(0.4, "rgba(245, 158, 11, 0.90)");
        liqGrad.addColorStop(0.8, "rgba(167, 139, 250, 0.86)");
        liqGrad.addColorStop(1, "rgba(56, 189, 248, 0.92)");
      } else {
        liqGrad.addColorStop(0, "rgba(125, 211, 252, 0.95)");
        liqGrad.addColorStop(0.38, "rgba(56, 189, 248, 0.88)");
        liqGrad.addColorStop(0.72, "rgba(167, 139, 250, 0.86)");
        liqGrad.addColorStop(1, "rgba(245, 158, 11, 0.92)");
      }
      g.fillStyle = liqGrad;
      g.fill();

      // 若悬浮右侧切片行，在液柱内部高亮对应分层区间
      if (hoveredSlice >= 0 && hoveredSlice <= 2 && fill > 0.04) {
        const totalR = Math.max(0.001, (ratios[0] || 0) + (ratios[1] || 0) + (ratios[2] || 0));
        const liqH = Math.max(4, BOT_Y - 2 - surfY);
        const h0 = liqH * ((ratios[0] || 0) / totalR);
        const h1 = liqH * ((ratios[1] || 0) / totalR);
        const h2 = liqH * ((ratios[2] || 0) / totalR);
        let bandY = BOT_Y - 2 - h0;
        let bandH = h0;
        if (hoveredSlice === 1) {
          bandY = BOT_Y - 2 - h0 - h1;
          bandH = h1;
        } else if (hoveredSlice === 2) {
          bandY = surfY;
          bandH = h2;
        }
        g.fillStyle = "rgba(255, 255, 255, 0.24)";
        g.fillRect(TUBE_CX - TUBE_IN_R, bandY, TUBE_IN_R * 2, Math.max(3, bandH));
      }

      // 液体内气泡
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        g.beginPath();
        g.arc(TUBE_CX + b.x, b.y, b.r, 0, Math.PI * 2);
        g.fillStyle = "rgba(255, 255, 255, " + (b.alpha * 0.45).toFixed(2) + ")";
        g.fill();
        g.strokeStyle = "rgba(255, 255, 255, " + b.alpha.toFixed(2) + ")";
        g.lineWidth = 0.7;
        g.stroke();
      }

      // 液面微光弯月面高光弧
      g.beginPath();
      for (let i = 0; i < WAVE_N; i++) {
        const nx = (i / (WAVE_N - 1)) * 2 - 1;
        const px = TUBE_CX + nx * (TUBE_IN_R + 0.5);
        const py = surfY + tanT * (nx * TUBE_IN_R) + sampleWave(nx);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokeStyle = "rgba(255, 255, 255, 0.88)";
      g.lineWidth = 1.6;
      g.stroke();

      // 左侧玻璃内壁高光条纹（3D 圆柱折射感）
      const specL = g.createLinearGradient(TUBE_CX - TUBE_IN_R, 0, TUBE_CX - TUBE_IN_R + 7, 0);
      specL.addColorStop(0, "rgba(255, 255, 255, 0.34)");
      specL.addColorStop(0.5, "rgba(255, 255, 255, 0.12)");
      specL.addColorStop(1, "rgba(255, 255, 255, 0)");
      g.fillStyle = specL;
      g.fillRect(TUBE_CX - TUBE_IN_R + 1.5, TOP_Y + 4, 6, BOT_Y - TOP_Y - 12);

      g.restore();

      // 4. 外壁玻璃描边与瓶口折光环
      traceTubePath(g, TUBE_OUT_R, TOP_Y, BOT_Y);
      g.strokeStyle = "rgba(255, 238, 220, 0.42)";
      g.lineWidth = 1.25;
      g.stroke();

      g.beginPath();
      g.ellipse(TUBE_CX, TOP_Y + 1.5, TUBE_OUT_R - 2, 3.2, 0, 0, Math.PI * 2);
      g.strokeStyle = "rgba(255, 255, 255, 0.45)";
      g.lineWidth = 1.0;
      g.stroke();

      // 5. 玻璃刻度线（128k / 256k / 384k）
      const ticks = [
        { frac: 1 / 3, label: "128k" },
        { frac: 2 / 3, label: "256k" },
        { frac: 1.0, label: "384k" },
      ];
      g.font = '600 8.5px "Segoe UI", "PingFang SC", sans-serif';
      g.textBaseline = "middle";
      g.textAlign = "left";
      for (let i = 0; i < ticks.length; i++) {
        const tk = ticks[i];
        const ty = BOT_Y - 8 - tk.frac * TUBE_SPAN;
        const reached = fill >= tk.frac - 0.01;
        g.beginPath();
        g.moveTo(TUBE_CX + TUBE_OUT_R - 5, ty);
        g.lineTo(TUBE_CX + TUBE_OUT_R + 2, ty);
        g.strokeStyle = reached ? "rgba(254, 240, 138, 0.92)" : "rgba(255, 238, 220, 0.42)";
        g.lineWidth = 1.1;
        g.stroke();
        g.fillStyle = reached ? "rgba(254, 243, 199, 0.95)" : "rgba(255, 238, 220, 0.62)";
        g.fillText(tk.label, TUBE_CX + TUBE_OUT_R + 4, ty);
      }

      dirty = false;
    };

    return {
      setState(next) {
        if (!next) return;
        const nextFill = clamp(Number(next.fill) || 0.04, 0.03, 0.98);
        if (Math.abs(nextFill - targetFill) > 0.002) {
          targetFill = nextFill;
          dirty = true;
        }
        const nextActive = Boolean(next.active);
        if (nextActive !== active) {
          active = nextActive;
          dirty = true;
        }
        const nextSlice = typeof next.hoveredSlice === "number" ? next.hoveredSlice : -1;
        if (nextSlice !== hoveredSlice) {
          hoveredSlice = nextSlice;
          dirty = true;
        }
        if (Array.isArray(next.ratios)) {
          ratios = next.ratios;
        }
        const nextStatic = Boolean(next.staticMode);
        if (nextStatic !== staticMode) {
          staticMode = nextStatic;
          dirty = true;
        }
      },
      injectSlosh,
      injectPoke,
      step(dt) {
        stepPhysics(dt);
        draw();
      },
      drawOnce() {
        stepPhysics(0.016);
        draw();
      },
      isSettled,
    };
  }

  // =========================================================================
  // 4. Auto / Orchestrator 切工水晶条 2D Canvas 光学渲染器（零 WebGL2）
  // =========================================================================
  function createCrystalBarRenderer(canvas) {
    let ctx2d = null;
    let elapsed = 0.25;
    let wakeT = 0; // 打开瞬间触发一次 700ms 冷白光学唤醒扫光
    let ptrX = -9999;
    let ptrY = -9999;
    let proximity = 0;
    let targetProx = 0;
    let staticMode = false;
    let hasDrawn = false;
    let cachedW = 240;
    let cachedH = 30;
    let cachedL = 0;
    let cachedT = 0;

    const refreshRect = () => {
      const r = safe(() => canvas.getBoundingClientRect(), null);
      if (r && r.width > 12 && r.height > 8) {
        cachedW = r.width;
        cachedH = r.height;
        cachedL = r.left;
        cachedT = r.top;
      }
    };

    const computeProx = (lx, ly, w, h) => {
      if (lx < -2000 || ly < -2000) return 0;
      const capR = Math.min(w, h) * 0.5;
      const dx = Math.max(0, Math.abs(lx - w * 0.5) - Math.max(0, w * 0.5 - capR));
      const dist = Math.hypot(dx, Math.abs(ly - h * 0.5)) - capR;
      if (dist <= 0) return 1;
      if (dist >= 105) return 0;
      const u = 1 - dist / 105;
      return u * u * (3 - 2 * u);
    };

    const glintAt = (anchor, t) => {
      const twoPi = Math.PI * 2;
      const wob = anchor.wobAmp * Math.sin(t * twoPi * anchor.wobFreq + anchor.wobPhase);
      const wv = Math.sin(t * twoPi * anchor.freq + anchor.phase + wob);
      return wv > 0 ? Math.pow(wv, 14) : 0;
    };

    const draw = (dtRaw) => {
      refreshRect();
      const cssW = Math.max(80, cachedW);
      const cssH = Math.max(20, cachedH);
      const dpr = Math.min(2, Math.max(1, Number(win.devicePixelRatio) || 1));
      const tw = Math.round(cssW * dpr);
      const th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx2d = safe(() => canvas.getContext("2d"), null);
      if (!ctx2d) return;

      const dt = clamp(dtRaw || 0.016, 0.004, 0.045);
      if (!staticMode) {
        elapsed += dt;
        const rate = targetProx > proximity ? 1 / 0.05 : 1 / 0.28;
        proximity += (targetProx - proximity) * Math.min(1, dt * rate);
        if (Math.abs(targetProx - proximity) < 0.002) proximity = targetProx;
      } else {
        wakeT = -1;
        proximity = 0;
      }

      let wakeU = -0.2;
      let wakeAmp = 0;
      if (wakeT >= 0 && !staticMode) {
        wakeT += dt;
        const p = wakeT / 0.72;
        if (p >= 1) {
          wakeT = -1;
        } else {
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          wakeU = -0.1 + 1.2 * eased;
          wakeAmp = Math.pow(Math.sin(Math.PI * p), 0.65);
        }
      }

      const g = ctx2d;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cssW, cssH);

      const rad = cssH * 0.5;
      g.save();
      g.beginPath();
      if (typeof g.roundRect === "function") {
        g.roundRect(0.5, 0.5, cssW - 1, cssH - 1, rad);
      } else {
        g.rect(0.5, 0.5, cssW - 1, cssH - 1);
      }
      g.clip();

      // 基底虹彩折射水晶渐变
      const baseGrad = g.createLinearGradient(0, 0, cssW, cssH);
      baseGrad.addColorStop(0, "#1d3b8a");
      baseGrad.addColorStop(0.28, "#3186ff");
      baseGrad.addColorStop(0.56, "#8b5cf6");
      baseGrad.addColorStop(0.82, "#d97757");
      baseGrad.addColorStop(1, "#f59e0b");
      g.fillStyle = baseGrad;
      g.fillRect(0, 0, cssW, cssH);

      // 斜切多面体折射棱面（Faceted Crystal Planes）
      const facetCount = 9;
      const stepX = cssW / facetCount;
      for (let i = 0; i < facetCount; i++) {
        const x0 = i * stepX;
        const x1 = x0 + stepX;
        const shift = (i % 2 === 0 ? 1 : -1) * cssH * 0.34;
        const shimmer = staticMode ? 0.14 : 0.10 + 0.08 * Math.sin(elapsed * 1.4 + i * 0.9);

        // 上半三角切面
        g.beginPath();
        g.moveTo(x0 - 4, 0);
        g.lineTo(x1 + 4, 0);
        g.lineTo(x0 + stepX * 0.5 + shift, cssH * 0.54);
        g.closePath();
        g.fillStyle = i % 2 === 0 ? "rgba(255, 255, 255, " + (shimmer + 0.09).toFixed(3) + ")" : "rgba(15, 23, 42, 0.16)";
        g.fill();

        // 下半折射切面
        g.beginPath();
        g.moveTo(x0 - 2, cssH);
        g.lineTo(x1 + 2, cssH);
        g.lineTo(x0 + stepX * 0.5 + shift, cssH * 0.54);
        g.closePath();
        g.fillStyle = i % 2 === 0 ? "rgba(15, 23, 42, 0.22)" : "rgba(224, 242, 254, " + shimmer.toFixed(3) + ")";
        g.fill();

        // 刀锋斜切棱线高光
        g.beginPath();
        g.moveTo(x0 + cssH * 0.38, 1);
        g.lineTo(x0 - cssH * 0.38, cssH - 1);
        g.strokeStyle = "rgba(255, 255, 255, 0.34)";
        g.lineWidth = 0.85;
        g.stroke();
      }

      // 顶部镜面玻璃反射带
      const topGloss = g.createLinearGradient(0, 0, 0, cssH * 0.52);
      topGloss.addColorStop(0, "rgba(255, 255, 255, 0.36)");
      topGloss.addColorStop(0.55, "rgba(255, 255, 255, 0.08)");
      topGloss.addColorStop(1, "rgba(255, 255, 255, 0)");
      g.fillStyle = topGloss;
      g.fillRect(0, 0, cssW, cssH * 0.52);

      // 近场指针追光
      if (proximity > 0.02 && ptrX > -2000) {
        const lx = ptrX - cachedL;
        const ly = ptrY - cachedT;
        const pg = g.createRadialGradient(lx, ly, 0, lx, ly, 68);
        pg.addColorStop(0, "rgba(255, 255, 255, " + (0.44 * proximity).toFixed(3) + ")");
        pg.addColorStop(0.5, "rgba(186, 230, 253, " + (0.18 * proximity).toFixed(3) + ")");
        pg.addColorStop(1, "rgba(255, 255, 255, 0)");
        g.fillStyle = pg;
        g.fillRect(0, 0, cssW, cssH);
      }

      // 光学唤醒扫光
      if (wakeAmp > 0.01) {
        const sx = wakeU * cssW;
        const wg = g.createLinearGradient(sx - 24, 0, sx + 24, 0);
        wg.addColorStop(0, "rgba(255, 255, 255, 0)");
        wg.addColorStop(0.5, "rgba(255, 255, 255, " + (0.68 * wakeAmp).toFixed(3) + ")");
        wg.addColorStop(1, "rgba(255, 255, 255, 0)");
        g.fillStyle = wg;
        g.fillRect(0, 0, cssW, cssH);
      }

      // 4 路异步晶体星芒（含微分光色散点）
      for (let i = 0; i < GLINT_ANCHORS.length; i++) {
        const a = GLINT_ANCHORS[i];
        let inten = staticMode ? (i === 1 ? 0.55 : i === 2 ? 0.35 : 0) : glintAt(a, elapsed);
        if (wakeAmp > 0.01) {
          const d = wakeU - a.u;
          inten = Math.max(inten, Math.exp(-(d * d) / 0.008) * 0.95);
        }
        if (inten <= 0.06) continue;
        const gx = a.u * cssW;
        const gy = a.v * cssH;
        g.save();
        g.globalAlpha = Math.min(1, inten * 0.92);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(gx - 5.2, gy - 1.2);
        g.lineTo(gx + 5.2, gy + 1.2);
        g.moveTo(gx - 1.2, gy + 5.2);
        g.lineTo(gx + 1.2, gy - 5.2);
        g.stroke();
        g.fillStyle = "#fde68a";
        g.fillRect(gx - 6.8, gy - 1.8, 1.4, 1.4);
        g.fillStyle = "#7dd3fc";
        g.fillRect(gx + 5.4, gy + 0.8, 1.4, 1.4);
        g.restore();
      }

      // 居中蚀刻「AUTO PRISM」徽标文字
      g.font = '700 10px "Segoe UI", "PingFang SC", sans-serif';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "rgba(255, 255, 255, 0.92)";
      g.fillText("AUTO · 切工水晶编排", cssW * 0.5, cssH * 0.5 + 0.5);

      g.restore();
      hasDrawn = true;
    };

    const isIdle = () => {
      if (!hasDrawn) return false;
      if (staticMode) return true;
      if (wakeT >= 0 || proximity > 0.004 || targetProx > 0.004) return false;
      // 检查是否处于异步星芒静止窗口：若所有星芒均为 0，可进入休眠，由鼠标进入再次唤醒
      let maxG = 0;
      for (let i = 0; i < GLINT_ANCHORS.length; i++) {
        maxG = Math.max(maxG, glintAt(GLINT_ANCHORS[i], elapsed));
      }
      return maxG <= 0.03;
    };

    return {
      setStaticMode(flag) {
        staticMode = Boolean(flag);
        hasDrawn = false;
      },
      setPointer(clientX, clientY) {
        ptrX = Number.isFinite(clientX) ? clientX : -9999;
        ptrY = Number.isFinite(clientY) ? clientY : -9999;
        refreshRect();
        targetProx = ptrX > -2000 ? computeProx(ptrX - cachedL, ptrY - cachedT, cachedW, cachedH) : 0;
      },
      wake() {
        if (!staticMode) wakeT = 0;
        hasDrawn = false;
      },
      draw,
      isIdle,
    };
  }

  // =========================================================================
  // 5. 底部上下文试管徽章与光学用量浮窗控制器
  // =========================================================================
  let badgeBtnEl = null;
  let badgeMiniFillEl = null;
  let badgePctEl = null;
  let badgeCapEl = null;
  let hostFooterEl = null;

  let popoverEl = null;
  let popoverOpen = false;
  let vialCanvasEl = null;
  let vialRenderer = null;
  let vialRafId = 0;
  let vialLastMs = 0;
  let hoveredSliceIdx = -1;
  let selectedQuotaKey = "";

  // 浮窗动态节点引用
  let uiWellPct = null;
  let uiStatusPill = null;
  let uiStatusText = null;
  let uiModelName = null;
  let uiModelBrandBadge = null;
  let uiModelSource = null;
  let uiModelCap = null;
  let uiSliceSegs = [];
  let uiSliceRows = [];
  let uiSliceVals = [];
  let uiQuotaTabs = null;
  let uiQuotaRows = null;
  let uiQuotaBadge = null;

  function stopVialRaf() {
    vialRafId = cancelRaf(vialRafId);
    vialLastMs = 0;
  }

  function stepVialLoop(ts) {
    vialRafId = 0;
    if (disposed || !popoverOpen || !vialRenderer || doc.hidden) return;
    const prefs = readPrefs();
    const dt = vialLastMs > 0 ? clamp((ts - vialLastMs) / 1000, 0.004, 0.045) : 0.016;
    vialLastMs = ts;
    vialRenderer.step(dt);
    if (prefs.motionOn && !vialRenderer.isSettled()) {
      vialRafId = addRaf(stepVialLoop);
    } else {
      vialLastMs = 0;
    }
  }

  function wakeVialLoop() {
    if (disposed || !popoverOpen || !vialRenderer || doc.hidden) return;
    const prefs = readPrefs();
    vialRenderer.setState({
      fill: metricsCache.usedFraction,
      active: isConvRunning(),
      hoveredSlice: hoveredSliceIdx,
      ratios: metricsCache.ratios,
      staticMode: !prefs.motionOn,
    });
    if (!prefs.motionOn) {
      stopVialRaf();
      vialRenderer.drawOnce();
      return;
    }
    if (!vialRafId) {
      vialLastMs = 0;
      vialRafId = addRaf(stepVialLoop);
    }
  }

  function setHoveredSlice(idx) {
    hoveredSliceIdx = idx;
    for (let i = 0; i < uiSliceSegs.length; i++) {
      if (uiSliceSegs[i]) uiSliceSegs[i].setAttribute("data-hover", i === idx ? "1" : "0");
    }
    for (let i = 0; i < uiSliceRows.length; i++) {
      if (uiSliceRows[i]) uiSliceRows[i].setAttribute("data-hover", i === idx ? "1" : "0");
    }
    wakeVialLoop();
  }

  function fillCompactCommand() {
    if (ctx && typeof ctx.triggerSlashAction === "function") {
      const ok = safe(() => ctx.triggerSlashAction("/compact"), false);
      if (ok) {
        showToast("已填入 /compact 指令", "ok");
        return;
      }
    }
    const ed = qs(SEL_INPUT_EDITOR);
    let inserted = false;
    if (ed) {
      inserted = safe(() => {
        ed.focus();
        const tag = String(ed.tagName || "").toUpperCase();
        if (tag === "TEXTAREA" || tag === "INPUT") {
          ed.value = "/compact";
          const EvCtor = win.Event || Event;
          ed.dispatchEvent(new EvCtor("input", { bubbles: true }));
          return true;
        }
        if (typeof doc.execCommand === "function") {
          return Boolean(doc.execCommand("insertText", false, "/compact"));
        }
        return false;
      }, false);
    }
    safe(() => win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText("/compact"));
    showToast(inserted ? "已填入 /compact，按回车压缩上下文" : "已复制 /compact 到剪贴板", "ok");
  }

  function renderQuotaSection(metrics) {
    if (!uiQuotaTabs || !uiQuotaRows || !uiQuotaBadge) return;
    while (uiQuotaTabs.firstChild) uiQuotaTabs.firstChild.remove();
    while (uiQuotaRows.firstChild) uiQuotaRows.firstChild.remove();

    const groups = metrics.quotaGroups || [];
    if (groups.length > 0) {
      uiQuotaBadge.textContent = "宿主实时";
      uiQuotaBadge.setAttribute("data-tone", "live");
      let activeGroup = groups.find((g) => g.key === selectedQuotaKey);
      if (!activeGroup) activeGroup = groups.find((g) => g.key === metrics.brand.key) || groups[0];
      selectedQuotaKey = activeGroup.key;

      if (groups.length > 1) {
        uiQuotaTabs.style.display = "flex";
        for (let i = 0; i < groups.length; i++) {
          const grp = groups[i];
          const tab = createEl("button", "ag-opt-qtab", grp.name);
          tab.type = "button";
          tab.setAttribute("aria-pressed", grp.key === activeGroup.key ? "true" : "false");
          tab.addEventListener("click", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            selectedQuotaKey = grp.key;
            renderQuotaSection(metricsCache);
          });
          uiQuotaTabs.appendChild(tab);
        }
      } else {
        uiQuotaTabs.style.display = "none";
      }

      // 5h 实时配额行
      const pct5h = Math.round(clamp(activeGroup.remainingFraction * 100, 0, 100));
      const warn5h = pct5h <= 15 ? "2" : pct5h <= 35 ? "1" : "0";
      const resetDelta = activeGroup.resetAtMs > 0 ? activeGroup.resetAtMs - Date.now() : -1;
      const row5h = createEl("div", "ag-opt-qrow");
      row5h.setAttribute("data-warn", warn5h);
      const top5h = createEl("div", "ag-opt-qrow-top");
      top5h.appendChild(createEl("span", "", "5h 配额池（" + activeGroup.name + "）"));
      top5h.appendChild(
        createEl("strong", "", pct5h + "%" + (resetDelta > 0 ? " · " + formatCountdown(resetDelta) + "重置" : ""))
      );
      const bar5h = createEl("div", "ag-opt-qbar");
      const fill5h = createEl("span", "ag-opt-qfill");
      fill5h.style.width = pct5h + "%";
      bar5h.appendChild(fill5h);
      row5h.appendChild(top5h);
      row5h.appendChild(bar5h);
      uiQuotaRows.appendChild(row5h);
    } else {
      uiQuotaBadge.textContent = "只读估算";
      uiQuotaBadge.setAttribute("data-tone", "est");
      uiQuotaTabs.style.display = "none";
      const note = createEl("div", "ag-opt-qnote", "未检测到宿主 Fiber 实时配额字段，已降级为本地只读估算视图。");
      uiQuotaRows.appendChild(note);
    }

    // 周度配额池参考（清晰标注本地估算）
    const wEst = metrics.weeklyEst || { remainingFraction: 0.9, totalTokens: metrics.usedTokens, resetInMs: 5 * 86400000 };
    const pctWk = Math.round(clamp(wEst.remainingFraction * 100, 1, 100));
    const rowWk = createEl("div", "ag-opt-qrow");
    rowWk.setAttribute("data-warn", pctWk <= 15 ? "2" : pctWk <= 35 ? "1" : "0");
    const topWk = createEl("div", "ag-opt-qrow-top");
    topWk.appendChild(createEl("span", "", "周度配额参考（本地估算）"));
    topWk.appendChild(createEl("strong", "", "约余 " + pctWk + "% · 累计 " + formatTokensK(wEst.totalTokens)));
    const barWk = createEl("div", "ag-opt-qbar");
    const fillWk = createEl("span", "ag-opt-qfill");
    fillWk.style.width = pctWk + "%";
    barWk.appendChild(fillWk);
    rowWk.appendChild(topWk);
    rowWk.appendChild(barWk);
    uiQuotaRows.appendChild(rowWk);

    if (popoverOpen) repositionPopover();
  }

  function repositionPopover() {
    if (!popoverEl || popoverEl.isConnected === false) return;
    const vw = win.innerWidth || 1280;
    const vh = win.innerHeight || 800;
    const pad = 12;
    const anchorRect = safe(() => badgeBtnEl && badgeBtnEl.getBoundingClientRect(), null);
    const hasBottomAnchor = Boolean(anchorRect && anchorRect.top > 140);
    const maxBottom = hasBottomAnchor ? Math.min(anchorRect.top - 8, vh - pad) : vh - pad;
    const maxAvailH = Math.max(200, Math.floor(maxBottom - pad));
    popoverEl.style.maxHeight = maxAvailH + "px";

    const popRect = safe(() => popoverEl.getBoundingClientRect(), null);
    const popW = popRect && popRect.width > 100 ? popRect.width : Math.min(432, vw - pad * 2);
    const popH = popRect && popRect.height > 100 ? Math.min(popRect.height, maxAvailH) : Math.min(440, maxAvailH);
    const rawX = anchorRect ? anchorRect.left - 18 : (vw - popW) * 0.5;
    const rawY = maxBottom - popH;
    const pos = clampPopup(rawX, rawY, popW, popH, pad);
    const finalTop = Math.max(pad, Math.min(pos.top, maxBottom - popH));
    popoverEl.style.left = Math.round(pos.left) + "px";
    popoverEl.style.top = Math.round(finalTop) + "px";
  }

  function updateBadgeAndPopoverUI(forceSample) {
    const metrics = sampleAllMetrics(forceSample);
    const pct = Math.round(clamp(metrics.usedFraction * 100, 1, 100));
    const level = pct >= 85 ? "crit" : pct >= 72 ? "warn" : "normal";

    if (badgeBtnEl) {
      badgeBtnEl.setAttribute("data-level", level);
      if (badgeMiniFillEl) badgeMiniFillEl.style.height = clamp(pct, 10, 100) + "%";
      if (badgePctEl) badgePctEl.textContent = pct + "%";
      if (badgeCapEl) badgeCapEl.textContent = formatTokensK(metrics.usedTokens) + "/384k";
    }

    if (!popoverOpen || !popoverEl) return;

    const running = isConvRunning();
    if (uiWellPct) {
      uiWellPct.textContent = pct + "%";
      uiWellPct.setAttribute("data-level", level);
    }
    if (uiStatusPill && uiStatusText) {
      uiStatusPill.setAttribute("data-active", running ? "1" : "0");
      uiStatusText.textContent = running ? "ACTIVE" : "IDLE";
    }
    if (uiModelName) uiModelName.textContent = metrics.modelLabel;
    if (uiModelBrandBadge) {
      uiModelBrandBadge.textContent = metrics.isOrchestrator ? "编排水晶" : metrics.brand.name;
      uiModelBrandBadge.setAttribute("data-tone", metrics.isOrchestrator ? "orch" : "live");
    }
    if (uiModelSource) {
      uiModelSource.textContent = metrics.hasFiber ? "Fiber 实时探测 · 轮次 " + metrics.turns : "DOM 只读采样 · 轮次 " + metrics.turns;
    }
    if (uiModelCap) {
      uiModelCap.textContent = "~" + formatTokensK(metrics.usedTokens) + " / 384k";
    }

    for (let i = 0; i < 3; i++) {
      const sharePct = clamp((metrics.ratios[i] || 0) * 100, 0, 100);
      if (uiSliceSegs[i]) uiSliceSegs[i].style.width = sharePct.toFixed(1) + "%";
      if (uiSliceVals[i]) {
        uiSliceVals[i].textContent = "~" + formatTokensK(metrics.sliceTokens[i] || 0) + " (" + sharePct.toFixed(1) + "%)";
      }
    }

    renderQuotaSection(metrics);
    wakeVialLoop();
  }

  function closePopover() {
    stopVialRaf();
    hoveredSliceIdx = -1;
    popoverOpen = false;
    vialRenderer = null;
    vialCanvasEl = null;
    uiWellPct = uiStatusPill = uiStatusText = uiModelName = uiModelBrandBadge = uiModelSource = uiModelCap = null;
    uiSliceSegs = [];
    uiSliceRows = [];
    uiSliceVals = [];
    uiQuotaTabs = uiQuotaRows = uiQuotaBadge = null;
    if (popoverEl) {
      safe(() => popoverEl.remove());
      popoverEl = null;
    }
    if (badgeBtnEl) badgeBtnEl.setAttribute("aria-expanded", "false");
  }

  function openPopover() {
    if (disposed || !readPrefs().enabled) return;
    if (popoverOpen && popoverEl && popoverEl.isConnected !== false) {
      closePopover();
      return;
    }
    closePopover();
    sampleAllMetrics(true);

    const pop = createEl("section", "ag-opt-popover");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "光学上下文试管与配额详情");

    // 标题栏（支持水平拖拽轻晃液面）
    const head = createEl("div", "ag-opt-pop-head");
    const titleGroup = createEl("div", "ag-opt-pop-title-group");
    titleGroup.appendChild(createEl("span", "ag-opt-pop-title", "光学上下文试管"));
    titleGroup.appendChild(createEl("span", "ag-opt-pop-subhint", "拖拽顶栏或轻触液面可晃动"));
    head.appendChild(titleGroup);

    const closeBtn = createEl("button", "ag-opt-pop-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭光学用量浮窗");
    closeBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      closePopover();
    });
    head.appendChild(closeBtn);

    let draggingHead = false;
    let lastDragX = 0;
    head.addEventListener("pointerdown", (ev) => {
      if (ev.target && safe(() => ev.target.closest("button"), null)) return;
      draggingHead = true;
      lastDragX = Number(ev.clientX) || 0;
      head.setAttribute("data-dragging", "1");
      if (typeof head.setPointerCapture === "function") safe(() => head.setPointerCapture(ev.pointerId));
    });
    head.addEventListener("pointermove", (ev) => {
      if (!draggingHead || !vialRenderer) return;
      const cx = Number(ev.clientX) || 0;
      const dx = cx - lastDragX;
      lastDragX = cx;
      if (Math.abs(dx) >= 1) {
        vialRenderer.injectSlosh(clamp(dx * 0.14, -3.2, 3.2));
        wakeVialLoop();
      }
    });
    const endHeadDrag = () => {
      if (!draggingHead) return;
      draggingHead = false;
      head.removeAttribute("data-dragging");
    };
    head.addEventListener("pointerup", endHeadDrag);
    head.addEventListener("pointercancel", endHeadDrag);
    pop.appendChild(head);

    // 主体双栏
    const grid = createEl("div", "ag-opt-pop-grid");

    // 左栏：3D 光学玻璃试管
    const well = createEl("div", "ag-opt-vial-well");
    const wellHead = createEl("div", "ag-opt-well-head");
    wellHead.appendChild(createEl("span", "ag-opt-well-tag", "CTX"));
    uiWellPct = createEl("strong", "ag-opt-well-pct", "0%");
    wellHead.appendChild(uiWellPct);
    well.appendChild(wellHead);

    vialCanvasEl = createEl("canvas", "ag-opt-vial-canvas");
    vialCanvasEl.width = 96;
    vialCanvasEl.height = 220;
    vialCanvasEl.title = "点击或滑动液面可产生流体波纹";
    vialCanvasEl.addEventListener("pointerdown", (ev) => {
      if (!vialRenderer) return;
      const r = safe(() => vialCanvasEl.getBoundingClientRect(), null);
      const nx = r && r.width > 0 ? clamp(((ev.clientX - r.left) / r.width) * 2 - 1, -1, 1) : 0;
      vialRenderer.injectPoke(nx);
      wakeVialLoop();
    });
    well.appendChild(vialCanvasEl);

    uiStatusPill = createEl("div", "ag-opt-status-pill");
    uiStatusPill.appendChild(createEl("span", "ag-opt-status-dot"));
    uiStatusText = createEl("span", "", "IDLE");
    uiStatusPill.appendChild(uiStatusText);
    well.appendChild(uiStatusPill);
    grid.appendChild(well);

    // 右栏
    const rightCol = createEl("div", "ag-opt-right-col");

    // 卡片 1：模型与采样状态
    const modelCard = createEl("div", "ag-opt-card");
    const modelHead = createEl("div", "ag-opt-card-head");
    modelHead.appendChild(createEl("span", "ag-opt-card-title", "当前推理模型"));
    uiModelBrandBadge = createEl("span", "ag-opt-badge", "Gemini");
    modelHead.appendChild(uiModelBrandBadge);
    modelCard.appendChild(modelHead);
    uiModelName = createEl("div", "ag-opt-model-name", metricsCache.modelLabel);
    modelCard.appendChild(uiModelName);
    const modelMeta = createEl("div", "ag-opt-model-meta");
    uiModelSource = createEl("span", "", "探测中");
    uiModelCap = createEl("span", "", "0k / 384k");
    modelMeta.appendChild(uiModelSource);
    modelMeta.appendChild(uiModelCap);
    modelCard.appendChild(modelMeta);
    rightCol.appendChild(modelCard);

    // 卡片 2：上下文切片拆解
    const sliceCard = createEl("div", "ag-opt-card");
    const sliceHead = createEl("div", "ag-opt-card-head");
    sliceHead.appendChild(createEl("span", "ag-opt-card-title", "上下文切片拆解"));
    const sliceEstBadge = createEl("span", "ag-opt-badge", "本地估算");
    sliceEstBadge.setAttribute("data-tone", "est");
    sliceHead.appendChild(sliceEstBadge);
    sliceCard.appendChild(sliceHead);

    const sliceBar = createEl("div", "ag-opt-slice-bar");
    uiSliceSegs = [];
    for (let i = 0; i < 3; i++) {
      const seg = createEl("span", "ag-opt-slice-seg");
      seg.setAttribute("data-slice", String(i));
      seg.addEventListener("pointerenter", () => setHoveredSlice(i));
      seg.addEventListener("pointerleave", () => setHoveredSlice(-1));
      sliceBar.appendChild(seg);
      uiSliceSegs.push(seg);
    }
    sliceBar.appendChild(createEl("span", "ag-opt-slice-thresh"));
    sliceCard.appendChild(sliceBar);

    const sliceDefs = [
      { label: "系统规则 System", color: "#f59e0b" },
      { label: "对话轮次 Conversation", color: "#38bdf8" },
      { label: "工具与子代理 Tools", color: "#a78bfa" },
    ];
    const sliceList = createEl("div", "ag-opt-slice-list");
    uiSliceRows = [];
    uiSliceVals = [];
    for (let i = 0; i < sliceDefs.length; i++) {
      const row = createEl("div", "ag-opt-slice-row");
      const lbl = createEl("span", "ag-opt-slice-lbl");
      const dot = createEl("span", "ag-opt-dot");
      dot.style.backgroundColor = sliceDefs[i].color;
      lbl.appendChild(dot);
      lbl.appendChild(createEl("span", "", sliceDefs[i].label));
      const val = createEl("span", "ag-opt-slice-val", "0k");
      row.appendChild(lbl);
      row.appendChild(val);
      row.addEventListener("pointerenter", () => setHoveredSlice(i));
      row.addEventListener("pointerleave", () => setHoveredSlice(-1));
      sliceList.appendChild(row);
      uiSliceRows.push(row);
      uiSliceVals.push(val);
    }
    sliceCard.appendChild(sliceList);
    rightCol.appendChild(sliceCard);

    // 卡片 3：模型配额池
    const quotaCard = createEl("div", "ag-opt-card");
    const quotaHead = createEl("div", "ag-opt-card-head");
    quotaHead.appendChild(createEl("span", "ag-opt-card-title", "模型配额池"));
    uiQuotaBadge = createEl("span", "ag-opt-badge", "宿主实时");
    quotaHead.appendChild(uiQuotaBadge);
    quotaCard.appendChild(quotaHead);
    uiQuotaTabs = createEl("div", "ag-opt-qtabs");
    uiQuotaRows = createEl("div", "ag-opt-slice-list");
    quotaCard.appendChild(uiQuotaTabs);
    quotaCard.appendChild(uiQuotaRows);
    rightCol.appendChild(quotaCard);

    // 快捷操作行
    const actions = createEl("div", "ag-opt-actions");
    const compactBtn = createEl("button", "ag-opt-act-btn", "填入 /compact");
    compactBtn.type = "button";
    compactBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      fillCompactCommand();
    });

    const collapseBtn = createEl("button", "ag-opt-act-btn", "收起历史步骤");
    collapseBtn.type = "button";
    collapseBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (ctx && typeof ctx.collapseHistorySteps === "function") {
        const count = safe(() => ctx.collapseHistorySteps(), 0);
        showToast(count > 0 ? "已收起 " + count + " 个历史展开步骤" : "当前没有已展开的历史步骤", "info");
      } else {
        showToast("已触发步骤整理", "info");
      }
    });

    const refreshBtn = createEl("button", "ag-opt-act-btn", "刷新采样");
    refreshBtn.type = "button";
    refreshBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      updateBadgeAndPopoverUI(true);
      if (vialRenderer) {
        vialRenderer.injectSlosh(1.25);
        wakeVialLoop();
      }
      showToast("已刷新上下文与配额采样", "ok");
    });

    actions.appendChild(compactBtn);
    actions.appendChild(collapseBtn);
    actions.appendChild(refreshBtn);
    rightCol.appendChild(actions);

    grid.appendChild(rightCol);
    pop.appendChild(grid);
    portalRoot.appendChild(pop);

    popoverEl = pop;
    popoverOpen = true;
    if (badgeBtnEl) badgeBtnEl.setAttribute("aria-expanded", "true");

    // 先完成数据与配额区填充，再依据真实高度校准位置，确保底部绝不溢出视口或遮挡底栏
    vialRenderer = createVialRenderer(vialCanvasEl);
    updateBadgeAndPopoverUI(false);
    repositionPopover();
    if (vialRenderer) {
      vialRenderer.injectSlosh(0.95);
      wakeVialLoop();
    }
    animateIn(pop, 8);
    emitEvent("vial-opened", { open: true, usedFraction: metricsCache.usedFraction });
  }

  function unmountBadge() {
    closePopover();
    if (badgeBtnEl) {
      safe(() => badgeBtnEl.remove());
      badgeBtnEl = null;
      badgeMiniFillEl = null;
      badgePctEl = null;
      badgeCapEl = null;
    }
    if (hostFooterEl) {
      safe(() => hostFooterEl.removeAttribute("data-ag-prism-optical-host"));
      hostFooterEl = null;
    }
  }

  function syncBottomVialBadge() {
    if (disposed || !readPrefs().enabled) {
      unmountBadge();
      return;
    }

    const footer = qs(SEL_FOOTER) || qs(SEL_FOOTER_FB);
    if (!footer) {
      if (badgeBtnEl && badgeBtnEl.isConnected === false) unmountBadge();
      return;
    }

    const leftGroup =
      (footer.firstElementChild && String(footer.firstElementChild.tagName || "").toUpperCase() === "DIV"
        ? footer.firstElementChild
        : null) || footer;

    if (badgeBtnEl && badgeBtnEl.isConnected !== false && leftGroup.contains(badgeBtnEl)) {
      updateBadgeAndPopoverUI(false);
      return;
    }

    unmountBadge();
    runGuarded(() => {
      footer.setAttribute("data-ag-prism-optical-host", "1");
      hostFooterEl = footer;

      const btn = createEl("button", "ag-opt-vial-btn");
      btn.type = "button";
      btn.title = "光学上下文试管 · 点击展开用量与配额浮窗";
      btn.setAttribute("aria-label", "光学上下文试管");
      btn.setAttribute("aria-expanded", "false");

      const miniTube = createEl("span", "ag-opt-mini-tube");
      badgeMiniFillEl = createEl("span", "ag-opt-mini-tube-fill");
      badgeMiniFillEl.style.height = "18%";
      miniTube.appendChild(badgeMiniFillEl);

      badgePctEl = createEl("span", "ag-opt-vial-pct", "4%");
      badgeCapEl = createEl("span", "ag-opt-vial-cap", "14k/384k");

      btn.appendChild(miniTube);
      btn.appendChild(badgePctEl);
      btn.appendChild(badgeCapEl);

      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (popoverOpen) closePopover();
        else openPopover();
      });

      leftGroup.appendChild(btn);
      badgeBtnEl = btn;
    });

    updateBadgeAndPopoverUI(true);
  }

  // =========================================================================
  // 6. 模型菜单增强：推理等级星辰滑块 & Auto/Orchestrator 切工水晶条
  // =========================================================================
  let enhancedPanelEl = null;
  let effortSectionEl = null;
  let panelObserver = null;
  let panelClickOff = null;
  let panelResyncTimer = 0;
  let crystalRenderer = null;
  let crystalRafId = 0;
  let crystalLastMs = 0;
  let lastPanelMode = "";
  let lastEffortCount = 0;
  let lastEffortIndex = -1;

  function stopCrystalRaf() {
    crystalRafId = cancelRaf(crystalRafId);
    crystalLastMs = 0;
  }

  function stepCrystalLoop(ts) {
    crystalRafId = 0;
    if (disposed || !crystalRenderer || !enhancedPanelEl || enhancedPanelEl.isConnected === false || doc.hidden) return;
    const prefs = readPrefs();
    const dt = crystalLastMs > 0 ? clamp((ts - crystalLastMs) / 1000, 0.004, 0.045) : 0.016;
    crystalLastMs = ts;
    crystalRenderer.draw(dt);
    if (prefs.motionOn && !crystalRenderer.isIdle()) {
      crystalRafId = addRaf(stepCrystalLoop);
    } else {
      crystalLastMs = 0;
    }
  }

  function wakeCrystalLoop(withSweep) {
    if (disposed || !crystalRenderer || !enhancedPanelEl || enhancedPanelEl.isConnected === false || doc.hidden) return;
    const prefs = readPrefs();
    crystalRenderer.setStaticMode(!prefs.motionOn);
    if (withSweep && prefs.motionOn) crystalRenderer.wake();
    if (!prefs.motionOn) {
      stopCrystalRaf();
      crystalRenderer.draw(0.016);
      return;
    }
    if (!crystalRafId) {
      crystalLastMs = 0;
      crystalRafId = addRaf(stepCrystalLoop);
    }
  }

  function teardownModelMenuEnhancement() {
    stopCrystalRaf();
    panelResyncTimer = clearTimer(panelResyncTimer);
    if (panelObserver) {
      untrackObserver(panelObserver);
      panelObserver = null;
    }
    if (panelClickOff) {
      safe(panelClickOff);
      panelClickOff = null;
    }
    crystalRenderer = null;
    lastPanelMode = "";
    lastEffortCount = 0;
    lastEffortIndex = -1;
    if (effortSectionEl) {
      safe(() => effortSectionEl.remove());
      effortSectionEl = null;
    }
    if (enhancedPanelEl) {
      safe(() => enhancedPanelEl.removeAttribute("data-ag-prism-effort-enhanced"));
      safe(() => enhancedPanelEl.removeAttribute("data-ag-prism-orch-crystal"));
      enhancedPanelEl = null;
    }
  }

  function resolvePanelEffortModel(panel) {
    const fiber = probeModelFiber();
    const selected = fiber.selectedModel;
    const options = fiber.modelOptions || [];

    // 判断当前面板是否选中 Orchestrator / Auto
    const activeDomRow =
      qs('[data-selected="true"], [aria-checked="true"], [data-state="checked"]', panel) ||
      qs('[data-testid="model-selector-orchestrator"][data-selected="true"]', panel);
    const activeRowText = activeDomRow ? String(activeDomRow.textContent || "").trim() : "";
    const activeLabel = (selected && selected.label) || activeRowText || fiber.modelLabel || "";

    const isOrch =
      ORCH_RE.test(activeLabel) ||
      Boolean(
        activeDomRow &&
          (activeDomRow.getAttribute("data-testid") === "model-selector-orchestrator" ||
            qs('[data-testid="model-selector-orchestrator"]', activeDomRow))
      );

    // 提取同一基础模型的全部推理等级项
    let levels = [];
    let currentIdx = -1;
    const match = activeLabel.match(MODEL_EFFORT_RE);
    const baseName = match ? match[1].trim().toLowerCase() : "";

    if (baseName && options.length > 0) {
      for (let i = 0; i < options.length; i++) {
        const opt = options[i];
        const lbl = String((opt && opt.label) || "").trim();
        const m = lbl.match(MODEL_EFFORT_RE);
        if (!m) continue;
        if (m[1].trim().toLowerCase() !== baseName) continue;
        const key = normEffortKey(m[2]);
        if (!key) continue;
        levels.push({
          key,
          label: EFFORT_ZH_MAP[key] || m[2],
          shortLabel: EFFORT_SHORT_ZH[key] || m[2],
          rawLabel: lbl,
          option: opt,
          selected: Boolean(selected && opt.value === selected.value),
        });
      }
      levels.sort((a, b) => EFFORT_ORDER.indexOf(a.key) - EFFORT_ORDER.indexOf(b.key));
      currentIdx = levels.findIndex((item) => item.selected);
    }

    // DOM 兜底：若面板内自带原生 [data-testid="model-selector-effort-option"]，读取同步
    const domEffortOpts = Array.from(qsa('[data-testid="model-selector-effort-option"]', panel));
    if (levels.length < 2 && domEffortOpts.length >= 2) {
      levels = [];
      for (let i = 0; i < domEffortOpts.length; i++) {
        const el = domEffortOpts[i];
        const txt = String(el.textContent || "").trim();
        const key = normEffortKey(txt) || "level" + i;
        const isSel =
          el.getAttribute("aria-checked") === "true" ||
          el.getAttribute("data-selected") === "true" ||
          el.getAttribute("data-state") === "checked";
        levels.push({
          key,
          label: EFFORT_ZH_MAP[key] || txt,
          shortLabel: EFFORT_SHORT_ZH[key] || txt,
          rawLabel: txt,
          domEl: el,
          selected: isSel,
        });
      }
      currentIdx = levels.findIndex((item) => item.selected);
    }

    if (levels.length > 0 && currentIdx < 0) currentIdx = Math.floor(levels.length / 2);

    return {
      isOrchestrator: isOrch,
      activeLabel,
      levels,
      currentIdx,
      setSelectedModel: fiber.setSelectedModel,
      domEffortOpts,
    };
  }

  function applyEffortSelection(panel, modelInfo, targetIdx) {
    const item = modelInfo.levels[targetIdx];
    if (!item) return;

    let applied = false;
    if (item.option && typeof modelInfo.setSelectedModel === "function") {
      applied = safe(() => {
        modelInfo.setSelectedModel(item.option);
        return true;
      }, false);
    }
    if (!applied && item.domEl && typeof item.domEl.click === "function") {
      safe(() => item.domEl.click());
      applied = true;
    }
    if (!applied && panel) {
      // 兜底查找匹配文本的原生菜单项
      const rows = qsa('[role="menuitem"], [data-testid="model-selector-item"], [data-testid="model-selector-effort-option"]', panel);
      for (let i = 0; i < rows.length; i++) {
        const txt = String(rows[i].textContent || "").trim();
        if (item.rawLabel && txt.toLowerCase().indexOf(item.rawLabel.toLowerCase()) !== -1) {
          safe(() => rows[i].click());
          applied = true;
          break;
        }
      }
    }

    emitEvent("model-shift", { level: item.key, label: item.rawLabel || item.label });
    showToast("推理等级已切换：" + item.label, "ok");
    panelResyncTimer = clearTimer(panelResyncTimer);
    panelResyncTimer = addTimeout(() => {
      syncModelMenuEnhancement(true);
      updateBadgeAndPopoverUI(true);
    }, 90);
  }

  function renderModelEffortWidget(panel) {
    const info = resolvePanelEffortModel(panel);
    const mode = info.isOrchestrator ? "crystal" : info.levels.length >= 2 ? "slider" : "crystal";
    lastPanelMode = mode;
    lastEffortCount = info.levels.length;
    lastEffortIndex = info.currentIdx;

    runGuarded(() => {
      panel.setAttribute("data-ag-prism-effort-enhanced", "1");
      if (mode === "crystal") panel.setAttribute("data-ag-prism-orch-crystal", "1");
      else panel.removeAttribute("data-ag-prism-orch-crystal");

      if (effortSectionEl) {
        safe(() => effortSectionEl.remove());
        effortSectionEl = null;
      }
      stopCrystalRaf();
      crystalRenderer = null;

      const sec = createEl("div", "ag-opt-effort-section");
      sec.setAttribute("data-mode", mode);

      const head = createEl("div", "ag-opt-effort-head");
      head.appendChild(createEl("span", "ag-opt-effort-title", "光学推理等级"));

      if (mode === "crystal") {
        head.appendChild(
          createEl("span", "ag-opt-effort-val", info.isOrchestrator ? "Auto · 切工水晶" : "自动调度 · Auto")
        );
        sec.appendChild(head);

        const track = createEl("div", "ag-opt-crystal-track");
        track.setAttribute("role", "status");
        track.setAttribute("aria-label", "Auto 编排器切工水晶条");
        const cv = createEl("canvas", "ag-opt-crystal-canvas");
        track.appendChild(cv);
        sec.appendChild(track);

        const cap = createEl("div", "ag-opt-crystal-caption");
        cap.appendChild(createEl("span", "", info.isOrchestrator ? "Orchestrator 动态光学编排" : "当前模型自动控制推理深度"));
        cap.appendChild(createEl("span", "", readPrefs().perfMode === "performance" ? "静态省电" : "折射棱面"));
        sec.appendChild(cap);

        // 指针靠近水晶条时平滑点亮折射高光
        track.addEventListener("pointermove", (ev) => {
          if (!crystalRenderer) return;
          crystalRenderer.setPointer(ev.clientX, ev.clientY);
          wakeCrystalLoop(false);
        });
        track.addEventListener("pointerleave", () => {
          if (!crystalRenderer) return;
          crystalRenderer.setPointer(-9999, -9999);
          wakeCrystalLoop(false);
        });

        // 直接作为模型弹窗顶层全宽块级子节点挂载，绝不侵入任何原生模型行内 span
        panel.appendChild(sec);
        effortSectionEl = sec;

        crystalRenderer = createCrystalBarRenderer(cv);
        wakeCrystalLoop(true);
      } else {
        const count = info.levels.length;
        let activeIdx = clamp(info.currentIdx, 0, count - 1);
        const valBadge = createEl("span", "ag-opt-effort-val", info.levels[activeIdx].label);
        head.appendChild(valBadge);
        sec.appendChild(head);

        const track = createEl("div", "ag-opt-slider-track");
        track.setAttribute("role", "slider");
        track.setAttribute("aria-label", "推理等级星辰滑块");
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", String(count - 1));
        track.setAttribute("aria-valuenow", String(activeIdx));

        const fillEl = createEl("div", "ag-opt-slider-fill");
        const starLayer = createEl("div", "ag-opt-star-layer");
        const starEls = [];
        for (let i = 0; i < STAR_PARTICLES.length; i++) {
          const sp = STAR_PARTICLES[i];
          const dot = createEl("span", "ag-opt-star");
          dot.style.top = sp.y + "%";
          dot.style.setProperty("--ag-star-alpha", String(sp.brightness));
          starLayer.appendChild(dot);
          starEls.push(dot);
        }

        const ticksWrap = createEl("div", "ag-opt-slider-ticks");
        const tickEls = [];
        for (let i = 0; i < count; i++) {
          const tk = createEl("span", "ag-opt-tick");
          ticksWrap.appendChild(tk);
          tickEls.push(tk);
        }

        const knobEl = createEl("div", "ag-opt-slider-knob");
        track.appendChild(fillEl);
        track.appendChild(starLayer);
        track.appendChild(ticksWrap);
        track.appendChild(knobEl);
        sec.appendChild(track);

        const pillsWrap = createEl("div", "ag-opt-level-pills");
        const pillEls = [];

        const paintSliderVisual = (idx) => {
          activeIdx = clamp(idx, 0, count - 1);
          const ratio = count <= 1 ? 1 : activeIdx / (count - 1);
          const fillCss = "calc(14px + (100% - 28px) * " + ratio.toFixed(4) + ")";
          track.style.setProperty("--ag-opt-fill", fillCss);
          track.style.setProperty("--ag-opt-knob-left", fillCss);
          track.setAttribute("aria-valuenow", String(activeIdx));
          valBadge.textContent = info.levels[activeIdx].label;

          // 按档位渐进点亮 22 颗星辰并动态调速（纯 CSS 动画参数更新）
          const visibleStars = Math.round(5 + ratio * (STAR_PARTICLES.length - 5));
          const speedScale = 1 - ratio * 0.45;
          for (let i = 0; i < starEls.length; i++) {
            const st = starEls[i].style;
            if (i < visibleStars) {
              st.display = "";
              const dur = (1.6 + (STAR_PARTICLES[i].phase * 1.4)) * speedScale;
              st.animationDuration = dur.toFixed(2) + "s";
              st.animationDelay = (-STAR_PARTICLES[i].phase * dur).toFixed(2) + "s";
            } else {
              st.display = "none";
            }
          }

          for (let i = 0; i < tickEls.length; i++) {
            tickEls[i].setAttribute("data-reached", i <= activeIdx ? "1" : "0");
          }
          for (let i = 0; i < pillEls.length; i++) {
            pillEls[i].setAttribute("aria-pressed", i === activeIdx ? "true" : "false");
          }
        };

        for (let i = 0; i < count; i++) {
          const pill = createEl("button", "ag-opt-level-pill", info.levels[i].shortLabel);
          pill.type = "button";
          pill.addEventListener("click", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            paintSliderVisual(i);
            applyEffortSelection(panel, info, i);
          });
          pillsWrap.appendChild(pill);
          pillEls.push(pill);
        }
        sec.appendChild(pillsWrap);

        // 支持轨道点击与指针拖拽切档
        let draggingSlider = false;
        const idxFromClientX = (clientX) => {
          const r = safe(() => track.getBoundingClientRect(), null);
          if (!r || r.width <= 8) return activeIdx;
          const pct = clamp((clientX - r.left - 14) / Math.max(1, r.width - 28), 0, 1);
          return Math.round(pct * (count - 1));
        };

        track.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          draggingSlider = true;
          if (typeof track.setPointerCapture === "function") safe(() => track.setPointerCapture(ev.pointerId));
          paintSliderVisual(idxFromClientX(ev.clientX));
        });
        track.addEventListener("pointermove", (ev) => {
          if (!draggingSlider) return;
          paintSliderVisual(idxFromClientX(ev.clientX));
        });
        const finishSlide = (ev) => {
          if (!draggingSlider) return;
          draggingSlider = false;
          const nextIdx = idxFromClientX(ev.clientX);
          paintSliderVisual(nextIdx);
          applyEffortSelection(panel, info, nextIdx);
        };
        track.addEventListener("pointerup", finishSlide);
        track.addEventListener("pointercancel", () => {
          draggingSlider = false;
        });

        paintSliderVisual(activeIdx);

        // 直接作为模型弹窗顶层全宽块级子节点挂载，确保全宽展示且不撑坏原生模型行
        panel.appendChild(sec);
        effortSectionEl = sec;
      }
    });
  }

  function syncModelMenuEnhancement(forceRebuild) {
    if (disposed || !readPrefs().enabled) {
      teardownModelMenuEnhancement();
      return;
    }

    const panel = qs(SEL_MODEL_PANEL);
    if (!panel || panel.isConnected === false) {
      if (enhancedPanelEl || effortSectionEl) teardownModelMenuEnhancement();
      return;
    }

    if (enhancedPanelEl === panel && effortSectionEl && effortSectionEl.isConnected !== false && !forceRebuild) {
      return;
    }

    if (enhancedPanelEl && enhancedPanelEl !== panel) {
      teardownModelMenuEnhancement();
    }

    enhancedPanelEl = panel;
    renderModelEffortWidget(panel);

    if (!panelObserver && typeof MutationObserver === "function") {
      panelObserver = trackObserver(
        new MutationObserver((records) => {
          if (disposed || !enhancedPanelEl || enhancedPanelEl.isConnected === false) return;
          let relevant = false;
          for (let i = 0; i < records.length; i++) {
            const t = records[i].target;
            if (t && t.nodeType === 1 && safe(() => t.closest('[data-antigravity-prism-owned="1"]'), null)) continue;
            relevant = true;
            break;
          }
          if (!relevant) return;
          panelResyncTimer = clearTimer(panelResyncTimer);
          panelResyncTimer = addTimeout(() => {
            if (enhancedPanelEl && enhancedPanelEl.isConnected !== false) {
              renderModelEffortWidget(enhancedPanelEl);
            }
          }, 80);
        })
      );
      safe(() =>
        panelObserver.observe(panel, {
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-checked", "data-selected", "data-state"],
        })
      );
    }

    if (!panelClickOff) {
      panelClickOff = addListener(
        panel,
        "click",
        (ev) => {
          const target = ev && ev.target;
          if (target && target.nodeType === 1 && safe(() => target.closest('[data-antigravity-prism-owned="1"]'), null)) {
            return;
          }
          panelResyncTimer = clearTimer(panelResyncTimer);
          panelResyncTimer = addTimeout(() => {
            if (enhancedPanelEl && enhancedPanelEl.isConnected !== false) {
              renderModelEffortWidget(enhancedPanelEl);
              updateBadgeAndPopoverUI(true);
            }
          }, 90);
        },
        false
      );
    }
  }

  // =========================================================================
  // 7. 全局事件响应（外部点击关闭浮窗、Esc 关闭、隐藏页立即 0fps）
  // =========================================================================
  addListener(
    doc,
    "mousedown",
    (ev) => {
      const target = ev && ev.target;
      if (
        popoverOpen &&
        popoverEl &&
        !popoverEl.contains(target) &&
        (!badgeBtnEl || !badgeBtnEl.contains(target))
      ) {
        closePopover();
      }
    },
    true
  );

  addListener(
    doc,
    "keydown",
    (ev) => {
      if (ev && ev.key === "Escape" && popoverOpen) {
        ev.preventDefault();
        closePopover();
      }
    },
    true
  );

  addListener(doc, "visibilitychange", () => {
    if (doc.hidden) {
      stopVialRaf();
      stopCrystalRaf();
    } else {
      if (popoverOpen) wakeVialLoop();
      if (crystalRenderer) wakeCrystalLoop(false);
    }
  });

  // =========================================================================
  // 8. 生命周期导出接口（sync / onPrefsChange / dispose / getDebugState）
  // =========================================================================
  function sync() {
    if (disposed) return;
    if (!readPrefs().enabled) {
      unmountBadge();
      teardownModelMenuEnhancement();
      return;
    }
    syncBottomVialBadge();
    syncModelMenuEnhancement(false);
  }

  function onPrefsChange() {
    if (disposed) return;
    const prefs = readPrefs();
    if (!prefs.enabled) {
      unmountBadge();
      teardownModelMenuEnhancement();
      return;
    }
    syncBottomVialBadge();
    if (popoverOpen) wakeVialLoop();
    if (enhancedPanelEl && enhancedPanelEl.isConnected !== false) {
      syncModelMenuEnhancement(true);
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    unmountBadge();
    teardownModelMenuEnhancement();

    for (const id of localTimers) safe(() => win.clearTimeout(id));
    localTimers.clear();
    for (const id of localRafs) safe(() => win.cancelAnimationFrame(id));
    localRafs.clear();
    for (const obs of localObservers) safe(() => obs.disconnect());
    localObservers.clear();
    for (let i = localListeners.length - 1; i >= 0; i--) {
      const rec = localListeners[i];
      if (rec.active) {
        rec.active = false;
        safe(() => rec.target.removeEventListener(rec.type, rec.handler, rec.opts));
      }
    }
    localListeners.length = 0;

    // 兜底清理全部光学模块残留宿主属性
    const attrs = ["data-ag-prism-optical-host", "data-ag-prism-effort-enhanced", "data-ag-prism-orch-crystal"];
    for (let i = 0; i < attrs.length; i++) {
      const nodes = qsa("[" + attrs[i] + "]");
      for (let j = 0; j < nodes.length; j++) safe(() => nodes[j].removeAttribute(attrs[i]));
    }
  }

  function getDebugState() {
    const prefs = readPrefs();
    const bRect = safe(() => badgeBtnEl && badgeBtnEl.getBoundingClientRect(), null);
    const pRect = safe(() => popoverEl && popoverEl.getBoundingClientRect(), null);
    return {
      enabled: prefs.enabled,
      perfMode: prefs.perfMode,
      motionOn: prefs.motionOn,
      badgeMounted: Boolean(badgeBtnEl && badgeBtnEl.isConnected !== false),
      badgeRect: bRect
        ? {
            left: Math.round(bRect.left),
            top: Math.round(bRect.top),
            width: Math.round(bRect.width),
            height: Math.round(bRect.height),
          }
        : null,
      vialOpen: popoverOpen,
      popoverRect: pRect
        ? {
            left: Math.round(pRect.left),
            top: Math.round(pRect.top),
            width: Math.round(pRect.width),
            height: Math.round(pRect.height),
          }
        : null,
      rafActive: Boolean(vialRafId || crystalRafId),
      vialRafActive: Boolean(vialRafId),
      crystalRafActive: Boolean(crystalRafId),
      settled: vialRenderer ? vialRenderer.isSettled() : true,
      modelLabel: metricsCache.modelLabel,
      modelBrand: metricsCache.brand.name,
      isOrchestrator: metricsCache.isOrchestrator,
      usedFraction: Number(metricsCache.usedFraction.toFixed(4)),
      estimatedTokens: metricsCache.usedTokens,
      maxTokens: metricsCache.maxTokens,
      ratios: metricsCache.ratios.map((n) => Number(n.toFixed(4))),
      quotaGroupsCount: metricsCache.quotaGroups.length,
      quotaSource: metricsCache.quotaGroups.length > 0 ? "fiber" : "estimate",
      effortPanelActive: Boolean(enhancedPanelEl && enhancedPanelEl.isConnected !== false),
      effortEnhanced: Boolean(effortSectionEl && effortSectionEl.isConnected !== false),
      crystalActive: lastPanelMode === "crystal" && Boolean(crystalRenderer),
      effortMode: lastPanelMode || "idle",
      effortLevelsCount: lastEffortCount,
      currentEffortIndex: lastEffortIndex,
    };
  }

  if (ctx && typeof ctx.registerCleanup === "function") {
    ctx.registerCleanup(dispose);
  } else if (ctx && ctx.registry && typeof ctx.registry.onCleanup === "function") {
    ctx.registry.onCleanup(dispose);
  }

  // 初始挂载同步
  sync();

  return {
    sync,
    onPrefsChange,
    dispose,
    getDebugState,
  };
}

/**
 * 导出浏览器端自包含挂载函数源码字符串（供 prism_engine.js 序列化拼装）
 * @returns {string}
 */
function getPrismOpticalCode() {
  return mountPrismOptical.toString();
}

module.exports = {
  getPrismOpticalCss,
  getPrismOpticalCode,
};
