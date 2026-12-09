import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const BIN = join(ROOT, "node_modules", ".bin");
const TSC = join(BIN, process.platform === "win32" ? "tsc.cmd" : "tsc");
const LOCAL_ZI = join(ROOT, "node_modules", "zi", "zig-out", "bin", process.platform === "win32" ? "zi.exe" : "zi");
const ZI = process.env.ZI_BIN || (existsSync(LOCAL_ZI) ? LOCAL_ZI : join(BIN, process.platform === "win32" ? "zi.cmd" : "zi"));

const args = new Set(process.argv.slice(2));
const runTsc = args.size === 0 || args.has("--typecheck");
const runTest = args.size === 0 || args.has("--test");

const examples = readdirSync(ROOT)
  .filter((name) => {
    if (name.startsWith(".") || name === "node_modules" || name === "scripts") return false;
    const p = join(ROOT, name);
    return statSync(p).isDirectory() && existsSync(join(p, "zi.yaml"));
  })
  .sort();

function hasTestFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".zi-cache") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (hasTestFiles(full)) return true;
    } else if (/\.test\.tsx?$/.test(entry.name)) {
      return true;
    }
  }
  return false;
}

const cleanEnv = { ...process.env };
delete cleanEnv.ZI_HOME;

let failures = 0;

if (runTsc) {
  console.log(`=== Typecheck (${examples.length} examples) ===`);
  for (const name of examples) {
    const cfg = join(ROOT, name, "tsconfig.json");
    try {
      execFileSync(TSC, ["-p", cfg, "--noEmit"], {
        cwd: ROOT,
        env: cleanEnv,
        stdio: "pipe",
      });
      console.log(`  PASS tsc  ${name}`);
    } catch (err) {
      failures++;
      console.error(`  FAIL tsc  ${name}`);
      const out = (err.stdout?.toString() || "") + (err.stderr?.toString() || "");
      console.error(out.trim().split("\n").map((l) => `    ${l}`).join("\n"));
    }
  }
}

if (runTest) {
  const testable = examples.filter((name) => hasTestFiles(join(ROOT, name)));
  console.log(`\n=== zi test (${testable.length} examples with tests) ===`);
  for (const name of testable) {
    try {
      execFileSync(ZI, ["test", `-C=${join(ROOT, name)}`], {
        cwd: ROOT,
        env: cleanEnv,
        stdio: "pipe",
      });
      console.log(`  PASS test ${name}`);
    } catch (err) {
      failures++;
      console.error(`  FAIL test ${name}`);
      const out = (err.stdout?.toString() || "") + (err.stderr?.toString() || "");
      console.error(out.trim().split("\n").map((l) => `    ${l}`).join("\n"));
    }
  }
}

if (failures > 0) {
  console.error(`\nFAILED: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log(`\nOK: all checks passed.`);
