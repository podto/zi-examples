import { existsSync, lstatSync, rmSync, symlinkSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const targetArg = process.argv[2] || process.env.ZI_LOCAL_PATH || resolve(ROOT, "../../millken/zi");
const target = resolve(targetArg);

if (!existsSync(join(target, "package.json"))) {
  console.error(`link-local: not a zi repo: ${target}`);
  process.exit(1);
}

const nm = join(ROOT, "node_modules");
const binDir = join(nm, ".bin");
mkdirSync(binDir, { recursive: true });

function forceLink(src, dst) {
  try {
    lstatSync(dst);
    rmSync(dst, { recursive: true, force: true });
  } catch {
    // not present
  }
  symlinkSync(src, dst);
}

forceLink(target, join(nm, "zi"));
console.log(`linked node_modules/zi -> ${target}`);

const exeName = process.platform === "win32" ? "zi.exe" : "zi";
const localBin = join(target, "zig-out", "bin", exeName);
if (existsSync(localBin)) {
  forceLink(localBin, join(binDir, exeName));
  console.log(`linked node_modules/.bin/${exeName} -> ${localBin}`);
} else {
  console.warn(`warn: ${localBin} not found (run 'zig build' in ${target} first)`);
}
