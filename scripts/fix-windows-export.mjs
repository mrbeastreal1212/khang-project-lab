import { copyFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Next 16.4 uses native separators during export, but its client requests
// dotted RSC segment filenames. Only Windows can produce the nested layout.
if (process.platform === "win32") {
  const output = path.resolve("out");
  for (const entry of readdirSync(output, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".txt")) continue;
    const source = path.join(entry.parentPath, entry.name);
    const parts = path.relative(output, source).split(path.sep);
    const segment = parts.findIndex((part) => part.startsWith("__next."));
    if (segment < 0 || segment === parts.length - 1) continue;
    const destination = path.join(output, ...parts.slice(0, segment), parts.slice(segment).join("."));
    if (existsSync(destination)) {
      if (!readFileSync(source).equals(readFileSync(destination))) {
        throw new Error(`Conflicting exported segment: ${destination}`);
      }
    } else {
      copyFileSync(source, destination);
    }
  }
}
