"use strict";

const assert = require("assert");
const fs = require("fs");

const app = fs.readFileSync("ima-ui/src/App.jsx", "utf8");
const css = fs.readFileSync("ima-ui/src/index.css", "utf8");

// Direction is applied from the resolved locale at runtime, not hard-coded in JSX.
// NOTE: these three assertions previously named strings that no longer
// exist in App.jsx, so this contract was red on main; updated to the real
// code (same semantics, not weaker).
assert.ok(app.includes("document.documentElement.dir=RTL.has(lang)?'rtl':'ltr'"), "UI must apply locale-aware RTL/LTR direction");
assert.ok(app.includes('aria-label="IMA — אמא"'), "Mama figure must have an accessible name");
assert.ok(app.includes('aria-label="פתח שיחה עם אמא"'), "chat destination must have an accessible name");
assert.ok(app.includes('aria-label={t.write}'), "chat composer must have a programmatic label");
assert.ok(app.includes("disabled={busy||!message.trim()}"), "busy/empty state must disable the composer");
assert.ok(/onKeyDown=\{e=>e\.key===['"]Enter['"]&&send\(\)\}/.test(app), "chat must support Enter submission");
assert.ok(css.includes(".chat-panel") && css.includes(".chat-composer"), "chat layout styling must remain present");

// --- Wave-2 accessibility layer (PublicApp is the live entry) ---
const publicApp = fs.readFileSync("ima-ui/src/PublicApp.jsx", "utf8");
const a11yCss = fs.readFileSync("ima-ui/src/accessibility.css", "utf8");
const a11yJs = fs.readFileSync("ima-ui/src/accessibility.js", "utf8");
const main = fs.readFileSync("ima-ui/src/main.jsx", "utf8");
const imaIndex = fs.readFileSync("ima-ui/index.html", "utf8");

// The layer must load after the component stylesheets so it can win, and
// the bridge must actually run.
assert.ok(
  main.indexOf("accessibility.css") > main.indexOf("App.css"),
  "accessibility.css must be imported after App.css"
);
assert.ok(main.includes("enhanceAccessibility()"), "main.jsx must run the accessibility bridge");

// Skip link to a focusable main landmark (WCAG 2.4.1).
assert.ok(a11yJs.includes("ima-skip-link") && a11yJs.includes("#ima-main"), "skip link missing");
assert.ok(a11yJs.includes("דילוג לתוכן העיקרי") && a11yJs.includes("Skip to main content"), "skip link must be bilingual");
assert.ok(a11yCss.includes(".ima-skip-link:focus-visible"), "skip link must appear on focus");

// Chat replies announced (WCAG 4.1.3): live log region, keyboard-scrollable.
assert.ok(a11yJs.includes("'role', 'log'") && a11yJs.includes("'aria-live', 'polite'"), "chat must be a polite live region");
assert.ok(a11yJs.includes("'role', 'alert'"), "auth errors must be announced");
assert.ok(a11yJs.includes("'role', 'status'"), "character state must be a status region");

// Placeholder is not a label: composer + feedback get programmatic names.
assert.ok(a11yJs.includes(".composer textarea") && a11yJs.includes(".feedback-strip input"), "composer/feedback labels missing");
assert.ok(a11yJs.includes("aria-label', t.nav"), "nav landmark must be named");
assert.ok(a11yJs.includes("aria-hidden', 'true'"), "decorative elements must be hidden from AT");

// Focus visible (2.4.7) with a measured-contrast indicator, never removed.
assert.ok(a11yCss.includes(":focus-visible") && a11yCss.includes("outline: 3px solid #5f3db4"), "strong focus indicator missing");
assert.ok(!/outline:\s*(none|0)\b/.test(a11yCss.replace("main:focus { outline: none; }", "")), "accessibility layer must not remove outlines");

// Touch targets (2.5.8 AA floor is 24px; we hold 44px), form text >=16px
// (no iOS focus zoom), small-label floor, sticky-header scroll offset.
assert.ok(a11yCss.includes("min-height: 44px") && a11yCss.includes("min-width: 44px"), "44px touch targets missing");
assert.ok(a11yCss.includes("font-size: max(16px, 1rem)"), "form fields must be at least 16px");
assert.ok(a11yCss.includes("scroll-padding-top"), "anchors must clear the sticky header");

// Reduced motion must cover animation AND transition AND smooth scroll;
// forced-colors and prefers-contrast must be honoured.
const reduced = a11yCss.slice(a11yCss.indexOf("prefers-reduced-motion"));
assert.ok(reduced.includes("animation-duration") && reduced.includes("transition-duration") && reduced.includes("scroll-behavior: auto"), "reduced-motion coverage incomplete");
assert.ok(a11yCss.includes("forced-colors: active") && a11yCss.includes("Highlight"), "forced-colors support missing");
assert.ok(a11yCss.includes("prefers-contrast: more"), "prefers-contrast support missing");
// Hebrew/Arabic must not be letter-spaced.
assert.ok(a11yCss.includes('[dir="rtl"] .eyebrow'), "RTL letter-spacing fix missing");

// lang/dir defaults in the shell; zoom must not be disabled (1.4.4).
assert.ok(imaIndex.includes('<html lang="he" dir="rtl">'), "shell must default to Hebrew RTL");
assert.ok(!/user-scalable\s*=\s*no|maximum-scale/.test(imaIndex), "viewport must not disable zoom");
assert.ok(publicApp.includes("document.documentElement.dir"), "PublicApp must keep locale dir switching");

// Measured contrast (WCAG 1.4.3 AA: 4.5:1 normal text). The old .primary
// gradient stops #9b6ee0 (3.68:1) and #55cbd8 (1.92:1) must stay gone.
function luminance(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
for (const stop of ["#5f3db4", "#6d4cc4", "#0f6b7a", "#7a4a9e"]) {
  assert.ok(a11yCss.includes(stop), `contrast-fixed colour ${stop} missing`);
  assert.ok(ratio("#ffffff", stop) >= 4.5, `white on ${stop} must pass AA (${ratio("#ffffff", stop).toFixed(2)}:1)`);
}
assert.ok(ratio("#59504a", "#fffdf9") >= 4.5, "small muted text must pass AA");
assert.ok(ratio("#5f3db4", "#ffffff") >= 3, "focus indicator must pass non-text contrast");

console.log("IMA_ACCESSIBILITY_CONTRACT=PASS");
