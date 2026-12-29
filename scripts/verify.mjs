import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const includeBuild = process.argv.includes("--build");
const ROOT = process.cwd();

function isHttpReachable(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode !== undefined && res.statusCode < 500);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function runNodeScript(label, scriptPath, args = [], extraEnv = {}) {
  return new Promise((resolve) => {
    console.log(`\n=== [verify] ${label} ===`);
    const child = spawn(process.execPath, [scriptPath, ...args], {
      stdio: "inherit",
      env: { ...process.env, ...extraEnv },
    });
    child.on("close", (code) => resolve(code ?? 1));
    child.on("error", () => resolve(1));
  });
}

async function main() {
  const steps = [
    {
      label: "Asset Budget & Reference Check",
      script: path.resolve(ROOT, "scripts/check-assets.mjs"),
      args: [],
    },
    {
      label: "TypeScript Typecheck",
      script: path.resolve(ROOT, "node_modules/typescript/bin/tsc"),
      args: ["--noEmit"],
    },
    {
      label: "ESLint Check",
      script: path.resolve(ROOT, "node_modules/eslint/bin/eslint.js"),
      args: [],
    },
  ];

  if (includeBuild) {
    steps.push({
      label: "Production Next.js Build",
      script: path.resolve(ROOT, "node_modules/next/dist/bin/next"),
      args: ["build"],
    });
  }

  for (const step of steps) {
    const code = await runNodeScript(step.label, step.script, step.args);
    if (code !== 0) {
      console.error(`\n[verify] Failed at step: ${step.label} (exit code ${code})`);
      process.exit(code);
    }
  }

  // When --build just produced a fresh .next production bundle, run E2E against `next start`
  // for fast, deterministic production parity; otherwise reuse an active dev server if present.
  const e2eEnv = {};
  if (includeBuild && !process.env.PLAYWRIGHT_BASE_URL) {
    e2eEnv.PLAYWRIGHT_USE_START = "1";
  } else if (!process.env.PLAYWRIGHT_BASE_URL) {
    const devLock = path.join(ROOT, ".next", "dev", "lock");
    if (fs.existsSync(devLock) && (await isHttpReachable("http://localhost:3000/"))) {
      console.log(
        "\n[verify] Detected running dev server at http://localhost:3000 — reusing it for E2E"
      );
      e2eEnv.PLAYWRIGHT_BASE_URL = "http://localhost:3000";
    }
  }

  const e2eCode = await runNodeScript(
    "Playwright E2E Suite",
    path.resolve(ROOT, "scripts/run-playwright.mjs"),
    ["tests/flipbook-e2e.spec.ts"],
    e2eEnv
  );
  if (e2eCode !== 0) {
    console.error(`\n[verify] Failed at step: Playwright E2E Suite (exit code ${e2eCode})`);
    process.exit(e2eCode);
  }

  console.log("\n=== [verify] ALL HARNESS CHECKS PASSED ===");
}

main();
