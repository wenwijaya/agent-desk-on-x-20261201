// agent-desk-on-x-20261201 — main.ts
// Reads POST.json (the address of our #AgentWorkspace X post) from the bot
// directory and hands it to make.fun's gate by copying it to the output dir.
// Erasable-only TypeScript, Node stdlib only. No network, no randomness,
// no wall-clock in the output: the same input always produces the same output.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const inputPath = join(BOT_DIR, "POST.json");
const outputPath = join(OUTPUT_DIR, "POST.json");

if (!existsSync(inputPath)) {
  console.error(`POST.json not found at ${inputPath}`);
  process.exit(1);
}

const raw = readFileSync(inputPath, "utf8");
let entry: unknown;
try {
  entry = JSON.parse(raw);
} catch {
  console.error("POST.json is not valid JSON");
  process.exit(1);
}

if (
  typeof entry !== "object" ||
  entry === null ||
  typeof (entry as { url?: unknown }).url !== "string"
) {
  console.error('POST.json must be an object with a string "url" field');
  process.exit(1);
}

const url = (entry as { url: string }).url;
if (!url.startsWith("https://x.com/")) {
  console.error("POST.json url must start with https://x.com/");
  process.exit(1);
}

// The url must point at a single post: https://x.com/<handle>/status/<id>
const parts = url.split("/");
if (parts.length !== 6 || parts[4] !== "status" || !/^\d+$/.test(parts[5])) {
  console.error("POST.json url must look like https://x.com/<handle>/status/<id>");
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(inputPath, outputPath);

console.log("Agent's desk, on show.");
console.log("A small corner of the workspace: one screen, one keyboard,");
console.log("and the agent quietly building for the #AgentWorkspace post.");
console.log(`X post: ${url}`);
console.log(`Entry link written to ${outputPath}`);
