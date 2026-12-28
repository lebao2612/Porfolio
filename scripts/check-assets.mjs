import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "public", "models");
const ASSETS_DIR = path.join(ROOT, "public", "assets");
const TESTS_DIR = path.join(ROOT, "tests");
const SCENE_ASSET_FILES = [
  path.join(ROOT, "components", "Studio3DScene.tsx"),
  path.join(ROOT, "components", "createAtelierRoom.ts"),
];

const MAX_SINGLE_MODEL_KB = 650;
const MAX_TOTAL_MODELS_KB = 3600;
const MAX_SINGLE_ASSET_KB = 600;
const MAX_TOTAL_ASSETS_KB = 1200;

const failures = [];

function checkDirectoryBudget(dirPath, label, maxSingleKb, maxTotalKb, extensions) {
  if (!fs.existsSync(dirPath)) {
    failures.push(`Missing directory: ${path.relative(ROOT, dirPath)}`);
    return;
  }

  const files = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .filter((name) => extensions.some((ext) => name.toLowerCase().endsWith(ext)));

  let totalBytes = 0;
  for (const name of files) {
    const full = path.join(dirPath, name);
    const bytes = fs.statSync(full).size;
    const kb = bytes / 1024;
    totalBytes += bytes;
    if (kb > maxSingleKb) {
      failures.push(
        `${label} file exceeds ${maxSingleKb} KB budget: ${name} (${kb.toFixed(1)} KB)`
      );
    }
  }

  const totalKb = totalBytes / 1024;
  if (totalKb > maxTotalKb) {
    failures.push(
      `Total ${label} size exceeds ${maxTotalKb} KB budget: ${totalKb.toFixed(1)} KB`
    );
  }
  console.log(
    `[check:assets] ${label}: ${files.length} files, ${totalKb.toFixed(1)} KB / ${maxTotalKb} KB budget`
  );
}

function checkModelReferencesExist() {
  const checked = new Set();

  for (const filePath of SCENE_ASSET_FILES) {
    if (!fs.existsSync(filePath)) continue;
    const src = fs.readFileSync(filePath, "utf8");
    const matches = [...src.matchAll(/["'`](\/(?:models|assets)\/[^"'`]+)["'`]/g)];

    for (const match of matches) {
      const rawUrl = match[1];
      const cleanRel = rawUrl.split("?")[0].replace(/^\/+/, "");
      if (checked.has(cleanRel)) continue;
      checked.add(cleanRel);

      const diskPath = path.join(ROOT, "public", cleanRel);
      if (!fs.existsSync(diskPath)) {
        failures.push(`Referenced asset not found on disk: public/${cleanRel}`);
      }
    }
  }
  console.log(`[check:assets] Verified ${checked.size} 3D scene asset references on disk`);
}

function checkNoTempTestSpecs() {
  if (!fs.existsSync(TESTS_DIR)) return;
  const leftover = fs
    .readdirSync(TESTS_DIR)
    .filter((name) => name.startsWith("_tmp_") || name.startsWith("tmp_"));
  for (const name of leftover) {
    failures.push(`Leftover temporary test file in tests/: ${name}`);
  }
}

checkDirectoryBudget(MODELS_DIR, "3D models", MAX_SINGLE_MODEL_KB, MAX_TOTAL_MODELS_KB, [
  ".glb",
  ".gltf",
]);
checkDirectoryBudget(ASSETS_DIR, "visual assets", MAX_SINGLE_ASSET_KB, MAX_TOTAL_ASSETS_KB, [
  ".webp",
  ".jpg",
  ".jpeg",
  ".png",
]);
checkModelReferencesExist();
checkNoTempTestSpecs();

if (failures.length > 0) {
  console.error("\n[check:assets] FAILED:");
  for (const msg of failures) {
    console.error(`  - ${msg}`);
  }
  process.exit(1);
}

console.log("[check:assets] PASSED");
