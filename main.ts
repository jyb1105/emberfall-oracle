// make.fun entrypoint (Node 22, stdlib only, no network, no secrets).
// Copies PREDICTED.json to /output/PREDICTED.json for the grader sandbox.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "PREDICTED.json");
const parsed = JSON.parse(readFileSync(src, "utf8"));
if (!parsed || typeof parsed !== "object") throw new Error("PREDICTED.json invalid");
mkdirSync("/output", { recursive: true });
copyFileSync(src, "/output/PREDICTED.json");
console.log("PREDICTED.json copied to /output");
