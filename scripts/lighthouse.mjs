#!/usr/bin/env node
/**
 * lighthouse — runs Lighthouse (mobile + desktop) on a URL and prints scores plus the failing audits
 * that matter for UI fundamentals (contrast, tap targets, font size, CLS, LCP, image sizing…).
 * Usage: node lighthouse.mjs <url> [--desktop-only|--mobile-only]
 * Needs Chrome/Chromium installed; uses `npx lighthouse` (downloads on first run).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const url = process.argv[2];
if (!url) {
  console.error("Usage: node lighthouse.mjs <url> [--desktop-only|--mobile-only]");
  process.exit(2);
}
const modes = process.argv.includes("--desktop-only") ? ["desktop"] : process.argv.includes("--mobile-only") ? ["mobile"] : ["mobile", "desktop"];
const TARGET = { performance: 85, accessibility: 95, "best-practices": 95, seo: 95 };
const WATCH = new Set([
  "color-contrast", "target-size", "font-size", "tap-targets", "viewport", "image-aspect-ratio", "image-size-responsive",
  "cumulative-layout-shift", "largest-contentful-paint", "uses-responsive-images", "heading-order", "image-alt",
  "button-name", "link-name", "label", "document-title", "html-has-lang", "meta-description", "unsized-images",
  "layout-shifts", "total-blocking-time", "offscreen-images", "modern-image-formats",
]);

const dir = mkdtempSync(path.join(tmpdir(), "lh-"));
let failed = false;
try {
  for (const mode of modes) {
    const out = path.join(dir, `${mode}.json`);
    const flags = [
      "-y", "lighthouse", url, "--quiet", "--output=json", `--output-path=${out}`,
      "--only-categories=performance,accessibility,best-practices,seo",
      "--chrome-flags=--headless=new --no-sandbox",
    ];
    if (mode === "desktop") flags.push("--preset=desktop");
    try {
      execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", flags, { stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32" });
    } catch {
      console.error(`Lighthouse failed (${mode}). Is Chrome installed? Try: npx lighthouse ${url}`);
      failed = true;
      continue;
    }
    const lhr = JSON.parse(readFileSync(out, "utf8"));
    console.log(`\n■ Lighthouse ${mode} — ${url}`);
    for (const [id, cat] of Object.entries(lhr.categories)) {
      const s = Math.round(cat.score * 100);
      const ok = s >= (TARGET[id] ?? 90);
      if (!ok) failed = true;
      console.log(`  ${ok ? "✔" : "✖"} ${cat.title.padEnd(16)} ${String(s).padStart(3)}  (target ${TARGET[id] ?? 90})`);
    }
    const bad = Object.values(lhr.audits).filter((a) => WATCH.has(a.id) && a.score !== null && a.score < 0.9);
    for (const a of bad) {
      const items = a.details?.items?.slice(0, 5).map((i) => i.node?.snippet || i.node?.selector || i.url || "").filter(Boolean) ?? [];
      console.log(`  ▲ ${a.title}${a.displayValue ? " — " + a.displayValue : ""}`);
      for (const it of items) console.log(`      ${String(it).slice(0, 140)}`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
