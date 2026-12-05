import { cpSync, mkdirSync } from "node:fs";

mkdirSync("public/vision-runtime", { recursive: true });
cpSync("node_modules/@mediapipe/tasks-vision/wasm", "public/vision-runtime", { recursive: true });
