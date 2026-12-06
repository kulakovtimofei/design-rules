#!/usr/bin/env node
/**
 * check-layout — opens pages in a real browser at several widths and reports UI fundamentals that
 * break: horizontal overflow, text spilling out of its box, words broken mid-word, wrapped buttons,
 * hanging single words in headings, tiny text, long lines, tight line-height, low contrast,
 * small tap targets, images without alt / distorted.
 *
 * Usage: node check-layout.mjs <url> [url...] [--widths=320,375,768,1024,1440,1920] [--json]
 *        [--max=40] [--wait=1500] [--scroll]
 * Needs Playwright (the project's `playwright` / `@playwright/test`, or a global install) with Chromium.
 * Exit code: 1 if any error-level issue was found, else 0.
 */
import { createRequire } from "node:module";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const a = args.find((x) => x.startsWith(`--${name}=`));
  return a ? a.split("=").slice(1).join("=") : def;
};
const flag = (name) => args.includes(`--${name}`);
const urls = args.filter((a) => !a.startsWith("--"));
const widths = opt("widths", "320,375,768,1024,1440,1920").split(",").map(Number);
const maxPerKind = Number(opt("max", "12"));
const wait = Number(opt("wait", "1500"));
const asJson = flag("json");
const scrollThrough = !flag("no-scroll");

if (!urls.length) {
  console.error("Usage: node check-layout.mjs <url> [url...] [--widths=320,375,768,1024,1440,1920] [--json]");
  process.exit(2);
}

function loadPlaywright() {
  const req = createRequire(path.join(process.cwd(), "noop.js"));
  for (const name of ["playwright", "@playwright/test", "playwright-core"]) {
    try {
      return req(name);
    } catch {}
  }
  console.error(
    "Playwright not found. Install it in the project:  npm i -D playwright && npx playwright install chromium",
  );
  process.exit(2);
}

/** Runs inside the page. Returns a list of issues for the current viewport. */
function auditPage() {
  const issues = [];
  const vw = document.documentElement.clientWidth;
  const add = (level, kind, el, msg) => issues.push({ level, kind, sel: sel(el), msg });

  function sel(el) {
    if (!el || el === document) return "document";
    const parts = [];
    let n = el;
    for (let i = 0; n && n.nodeType === 1 && i < 4; i++, n = n.parentElement) {
      let s = n.tagName.toLowerCase();
      if (n.id) { s += "#" + n.id; parts.unshift(s); break; }
      const cls = (n.getAttribute("class") || "").split(/\s+/).filter((c) => c && !c.includes(":") && !c.includes("[")).slice(0, 2);
      if (cls.length) s += "." + cls.join(".");
      parts.unshift(s);
    }
    const text = (el.innerText || el.getAttribute?.("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return parts.join(" > ") + (text ? `  "${text}"` : "");
  }

  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
    if (el.closest("[aria-hidden='true'], [inert], .sr-only")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  /** Element sits inside something that intentionally clips/scrolls horizontally (carousel, marquee). */
  const inScroller = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return n;
    }
    return null;
  };

  const ownText = (el) => [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 1);

  // 1. Page-level horizontal overflow
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 1) add("error", "page-overflow", document, `page is ${sw}px wide in a ${vw}px viewport (horizontal scroll)`);

  const all = [...document.body.querySelectorAll("*")].filter((el) => !["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "svg", "path"].includes(el.tagName));

  for (const el of all) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const hasText = ownText(el);
    const scroller = inScroller(el);

    // 2. Element sticking out of the viewport (not inside an intentional scroller, not fixed decoration)
    if (!scroller && cs.position !== "fixed" && (r.right > vw + 1 || r.left < -1) && hasText) {
      add("error", "out-of-viewport", el, `text box spans ${Math.round(r.left)}…${Math.round(r.right)}px, viewport is ${vw}px`);
    }

    if (!hasText) continue;
    const fs = parseFloat(cs.fontSize);

    // 3. Text spilling out of / clipped by its own box
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && cs.textOverflow !== "ellipsis" && !["auto", "scroll"].includes(cs.overflowX)) {
      add(cs.overflowX === "visible" ? "error" : "warn", "text-overflow", el, `content ${el.scrollWidth}px > box ${el.clientWidth}px (${cs.overflowX === "visible" ? "spills out" : "clipped"})`);
    }

    // 4. Words broken across lines (hyphenation / break-all / overflow-wrap)
    const tn = [...el.childNodes].filter((c) => c.nodeType === 3);
    for (const t of tn) {
      const re = /[\p{L}\p{N}][\p{L}\p{N}\-]{3,}/gu;
      let m;
      let found = false;
      while ((m = re.exec(t.textContent)) && !found) {
        const range = document.createRange();
        range.setStart(t, m.index);
        range.setEnd(t, m.index + m[0].length);
        const rects = [...range.getClientRects()].filter((x) => x.width > 0);
        const lines = new Set(rects.map((x) => Math.round(x.top)));
        if (lines.size > 1 && !m[0].includes("-")) {
          add("error", "word-break", el, `word "${m[0]}" is split across lines (hyphens: ${cs.hyphens}, overflow-wrap: ${cs.overflowWrap}, word-break: ${cs.wordBreak})`);
          found = true;
        }
      }
    }

    const lh = cs.lineHeight === "normal" ? fs * 1.2 : parseFloat(cs.lineHeight);
    const lines = textLines(el);
    const tag = el.tagName;
    // Disclosure triggers (accordion questions) and full-width list rows may wrap; pills/buttons may not.
    const isDisclosure = el.closest("[aria-expanded], [role=tab], summary");
    const isControl = !isDisclosure && (el.matches("button, [role=button], a[class*='btn'], a[class*='button'], [class*='badge'], [class*='chip'], nav a, th") || !!el.closest("button, [role=button]"));

    // 5. Buttons / badges / nav labels wrapping to 2+ lines
    const words = (el.innerText || "").trim().split(/\s+/).length; // > 6 words = a message bubble, not a label
    if (isControl && lines >= 2 && words > 1 && words <= 6) {
      add("error", "control-wraps", el, `label wraps onto ${lines} lines — keep controls on one line (whitespace-nowrap + room in the container)`);
    }

    // 6. Hanging single word on the last line of a heading / short text
    if (/^H[1-6]$/.test(tag) && lines >= 2) {
      const last = tn[tn.length - 1];
      const words = (last?.textContent || "").trim().split(/\s+/);
      if (last && words.length >= 2) {
        const lw = words[words.length - 1];
        const idx = last.textContent.lastIndexOf(lw);
        const range = document.createRange();
        range.setStart(last, Math.max(0, idx - 1));
        range.setEnd(last, idx + lw.length);
        const rects = [...range.getClientRects()].filter((x) => x.width > 0);
        const prevRange = document.createRange();
        const pIdx = last.textContent.lastIndexOf(words[words.length - 2], idx - 1);
        if (pIdx >= 0) {
          prevRange.setStart(last, pIdx);
          prevRange.setEnd(last, pIdx + words[words.length - 2].length);
          const pr = prevRange.getClientRects()[0];
          const lr = rects[rects.length - 1];
          if (pr && lr && Math.round(lr.top) > Math.round(pr.top) && cs.textWrap !== "balance" && cs.textWrapStyle !== "balance") {
            add("warn", "orphan", el, `last line of heading is a single word "${lw}" — use text-wrap: balance`);
          }
        }
      }
    }

    // 7. Tiny text
    if (fs < 12) add("error", "tiny-text", el, `font-size ${fs}px (< 12px)`);
    else if (vw <= 480 && fs < 16 && tag === "P" && (el.innerText || "").length > 120) add("warn", "small-body", el, `body paragraph ${fs}px on mobile (use ≥ 16px)`);

    // 8. Line length & line-height for paragraphs
    if (tag === "P" && (el.innerText || "").length > 200) {
      const chars = r.width / (fs * 0.5);
      if (chars > 90) add("warn", "line-length", el, `~${Math.round(chars)} characters per line (aim 45–75, use max-w-[65ch])`);
      if (lh / fs < 1.35) add("warn", "line-height", el, `line-height ${(lh / fs).toFixed(2)} on body text (use 1.5–1.7)`);
    }

    // 9. Contrast (solid backgrounds only; photos/gradients reported as "check manually" once)
    const fg = parseColor(cs.color);
    const bg = effectiveBg(el);
    if (fg && bg && bg !== "image") {
      const ratio = contrast(blend(fg, bg), bg);
      const large = fs >= 24 || (fs >= 18.66 && Number(cs.fontWeight) >= 700);
      const need = large ? 3 : 4.5;
      if (ratio < need) add(ratio < need - 1 ? "error" : "warn", "contrast", el, `contrast ${ratio.toFixed(2)}:1 (needs ${need}:1)`);
    }
  }

  // 10. Tap targets
  if (vw <= 1024) {
    for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [tabindex]:not([tabindex='-1'])")) {
      if (!visible(el)) continue;
      if (el.closest("p, li p") && el.tagName === "A") continue; // inline text links are exempt
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) add("error", "tap-target", el, `${Math.round(r.width)}×${Math.round(r.height)}px (min 24, aim 44)`);
      else if (r.width < 40 || r.height < 40) add("warn", "tap-target", el, `${Math.round(r.width)}×${Math.round(r.height)}px (aim ≥ 44×44 on touch)`);
    }
  }

  // 11. Images
  for (const img of document.querySelectorAll("img")) {
    if (!visible(img)) continue;
    if (!img.hasAttribute("alt")) add("error", "img-alt", img, `image without alt (${img.currentSrc?.split("/").pop()?.slice(0, 40)})`);
    const cs = getComputedStyle(img);
    const r = img.getBoundingClientRect();
    if (img.naturalWidth && cs.objectFit === "fill" && r.height > 0) {
      const d = Math.abs(img.naturalWidth / img.naturalHeight - r.width / r.height) / (img.naturalWidth / img.naturalHeight);
      if (d > 0.05) add("error", "img-distorted", img, `aspect ratio off by ${Math.round(d * 100)}% (use object-fit: cover)`);
    }
  }

  // 12. Headings structure
  const h1 = [...document.querySelectorAll("h1")].filter(visible);
  if (h1.length !== 1) add("warn", "headings", document, `${h1.length} visible <h1> (expected exactly 1)`);

  return issues;

  /** Number of rendered text lines (from the text's own line boxes, not the element's padding box). */
  function textLines(el) {
    const tops = new Set();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(t);
      for (const rc of range.getClientRects()) if (rc.width > 1 && rc.height > 1) tops.add(Math.round(rc.top / 4));
    }
    return tops.size;
  }

  // ---- colour helpers ----
  function parseColor(s) {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  function effectiveBg(el) {
    const stack = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return "image";
      const c = parseColor(cs.backgroundColor);
      if (c && c[3] > 0) {
        stack.push(c);
        if (c[3] >= 1) break;
      }
      // a positioned sibling image/video behind the text (hero photos)
      if (n !== el && n.querySelector(":scope > img, :scope > picture, :scope > video, :scope > canvas, :scope > div > img")) {
        const pos = getComputedStyle(n).position;
        if (pos !== "static") return "image";
      }
    }
    let base = [255, 255, 255, 1];
    for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base);
    return base;
  }
  function blend(top, bottom) {
    const a = top[3] ?? 1;
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
  }
  function lum(c) {
    const [r, g, b] = c.slice(0, 3).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
}

const { chromium } = loadPlaywright();
// Prefer Playwright's own Chromium; fall back to an installed Chrome / Edge so nothing has to be downloaded.
let browser;
for (const channel of [undefined, "chrome", "msedge"]) {
  try {
    browser = await chromium.launch(channel ? { channel } : {});
    break;
  } catch (e) {
    if (channel === "msedge") {
      console.error("No browser found. Run: npx playwright install chromium\n" + e.message.split("\n")[0]);
      process.exit(2);
    }
  }
}
const report = [];
let errors = 0;

for (const url of urls) {
  for (const width of widths) {
    const height = width < 768 ? 800 : 900;
    const ctx = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: width < 768,
      hasTouch: width < 1024,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    } catch {
      await page.goto(url, { waitUntil: "load", timeout: 60000 });
    }
    await page.waitForTimeout(wait);
    if (scrollThrough) {
      // Trigger lazy content and reveal animations, then return to top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
    }
    const issues = await page.evaluate(auditPage);
    await ctx.close();

    // de-duplicate (same kind + selector) and cap per kind
    const seen = new Set();
    const perKind = {};
    const kept = [];
    for (const i of issues) {
      const key = i.kind + "|" + i.sel;
      if (seen.has(key)) continue;
      seen.add(key);
      perKind[i.kind] = (perKind[i.kind] || 0) + 1;
      if (perKind[i.kind] <= maxPerKind) kept.push(i);
    }
    errors += issues.filter((i) => i.level === "error").length;
    report.push({ url, width, counts: perKind, issues: kept });
  }
}
await browser.close();

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const r of report) {
    const total = Object.values(r.counts).reduce((a, b) => a + b, 0);
    console.log(`\n■ ${r.url} @ ${r.width}px — ${total ? total + " issue(s)" : "clean"}`);
    if (!total) continue;
    console.log("  " + Object.entries(r.counts).map(([k, v]) => `${k}: ${v}`).join(" · "));
    for (const i of r.issues) console.log(`  ${i.level === "error" ? "✖" : "▲"} [${i.kind}] ${i.sel}\n      ${i.msg}`);
  }
  console.log(`\n${errors ? `✖ ${errors} error-level issue(s)` : "✔ no error-level issues"}`);
}
process.exit(errors ? 1 : 0);
