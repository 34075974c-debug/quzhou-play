import { copyFile, readdir, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
let written = 0;
// Next 16.5 uses OS-native path.relative() during export, but the client
// encodes every slash in an RSC segment name as a dot.
async function visit(dir, segmentRoot) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await visit(file, segmentRoot ?? (entry.name.startsWith("__next.") ? dir : undefined));
    } else if (segmentRoot && entry.name.endsWith(".txt")) {
      const name = path.relative(segmentRoot, file).split(path.sep).join(".");
      const target = path.join(segmentRoot, name);
      try {
        await copyFile(file, target, constants.COPYFILE_EXCL);
        written++;
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        if (!(await readFile(file)).equals(await readFile(target))) {
          throw new Error("Conflicting static segment: " + name);
        }
      }
    }
  }
}
await visit(root);
console.log("Static segment aliases written:", written);
