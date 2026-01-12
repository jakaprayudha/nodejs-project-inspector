#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { execSync } from "child_process";

/* ======================
   Setup
====================== */

const targetDir = process.argv[2] || process.cwd();

let fileCount = 0;
let totalSize = 0;

/* ======================
   File Walker
====================== */

function walk(dir) {
  for (const file of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // skip heavy folders
      if (["node_modules", ".git", "venv"].includes(file)) continue;
      walk(fullPath);
    } else {
      fileCount++;
      totalSize += stat.size;
    }
  }
}

walk(targetDir);

/* ======================
   Stack Detection
====================== */

const files = fs.readdirSync(targetDir);
const has = (name) => files.includes(name);

const detectedStack = [];

/* ---- Frameworks ---- */

// Laravel
if (has("artisan") && has("composer.json")) {
  detectedStack.push("Laravel");
}

// Next.js
if (
  has("next.config.js") ||
  has("next.config.mjs") ||
  has("next.config.ts")
) {
  detectedStack.push("Next.js");
}

// Nuxt
if (
  has("nuxt.config.js") ||
  has("nuxt.config.mjs") ||
  has("nuxt.config.ts")
) {
  detectedStack.push("Nuxt");
}

// Astro
if (
  has("astro.config.js") ||
  has("astro.config.mjs") ||
  has("astro.config.ts")
) {
  detectedStack.push("Astro");
}

/* ---- Runtimes ---- */

// PHP (fallback)
if (has("composer.json") && !detectedStack.includes("Laravel")) {
  detectedStack.push("PHP");
}

// Bun
if (has("bun.lockb") || has("bunfig.toml")) {
  detectedStack.push("Bun");
}

// Deno
if (has("deno.json") || has("deno.jsonc")) {
  detectedStack.push("Deno");
}

// Node.js (exclude Bun & Deno)
if (
  has("package.json") &&
  !has("bun.lockb") &&
  !has("deno.json") &&
  !has("deno.jsonc")
) {
  detectedStack.push("Node.js");
}

// Python
if (has("requirements.txt") || has("pyproject.toml")) {
  detectedStack.push("Python");
}

// Go
if (has("go.mod")) {
  detectedStack.push("Go");
}

// Rust
if (has("Cargo.toml")) {
  detectedStack.push("Rust");
}

/* ======================
   Output
====================== */

console.log("🔍 Project Inspector");
console.log("--------------------");
console.log("📁 Directory :", targetDir);
console.log("📦 Stack     :", detectedStack.join(", ") || "Unknown");
console.log("📄 Files     :", fileCount);
console.log("💾 Size      :", (totalSize / 1024).toFixed(2), "KB");

/* ======================
   Git Info
====================== */

try {
  const gitBranch = execSync("git branch --show-current", {
    stdio: ["ignore", "pipe", "ignore"],
  })
    .toString()
    .trim();

  console.log("🌿 Git Branch:", gitBranch || "Not in repo");
} catch {
  console.log("🌿 Git Branch: Not a git repository");
}