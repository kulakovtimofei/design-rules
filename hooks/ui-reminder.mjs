#!/usr/bin/env node
/**
 * PostToolUse hook: when Claude edits a UI file (components, pages, styles), remind it — at most once
 * every 15 minutes per session — to follow ui-fundamentals and run ui-verify before finishing.
 * Silent for non-UI files. Never blocks.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  let data = {};
  try { data = JSON.parse(input || "{}"); } catch { process.exit(0); }
  const file = String(data.tool_input?.file_path || "").replace(/\\/g, "/");
  const isUi = /\.(tsx|jsx|vue|svelte|astro|html|css|scss|sass|less)$/i.test(file)
    && !/(\.test\.|\.spec\.|__tests__|\/node_modules\/|\.d\.ts$)/.test(file);
  if (!isUi) process.exit(0);

  const stamp = path.join(tmpdir(), `ui-fundamentals-${String(data.session_id || "x").replace(/[^\w-]/g, "")}`);
  const now = Date.now();
  if (existsSync(stamp) && now - Number(readFileSync(stamp, "utf8") || 0) < 15 * 60 * 1000) process.exit(0);
  writeFileSync(stamp, String(now));

  const msg = [
    "UI file changed. Before you report this work as done:",
    "• Follow the ui-fundamentals skill (no mid-word breaks, no overflow at 320px, min-w-0 on flex/grid text children,",
    "  text-balance on headings, controls never wrap, body ≥ 16px, 45–75ch lines, contrast AA, targets ≥ 44px, 4/8 spacing scale).",
    "• Run the ui-verify skill (check-layout.mjs at 320–1920px; Lighthouse for meaningful page changes) and fix what it reports.",
  ].join("\n");
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: msg } }));
});
