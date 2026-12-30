// Copies MediaPipe's wasm runtime into public/ so the trial room loads it
// from our own origin (no third-party CDN sees visitors). Runs before
// `dev` and `build`; the copy is gitignored.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules", "@mediapipe", "tasks-vision", "wasm");
const to = join(root, "public", "mediapipe", "wasm");

if (!existsSync(from)) {
  console.error("copy-mediapipe-wasm: @mediapipe/tasks-vision is not installed");
  process.exit(1);
}
mkdirSync(to, { recursive: true });
cpSync(from, to, { recursive: true });
console.log("copy-mediapipe-wasm: copied to public/mediapipe/wasm");
