import { readFile, access } from "node:fs/promises";

const source = await readFile(new URL("../src/data/projects.ts", import.meta.url), "utf8");
const projectBlocks = source.match(/\{[\s\S]*?\n\s*\},/g) ?? [];
const imageMatches = [...source.matchAll(/image:\s*"([^"]+)"/g)];

if (imageMatches.length !== 5) {
  console.error(`Expected 5 project images, found ${imageMatches.length}.`);
  process.exit(1);
}

const missing = [];
for (const [, imagePath] of imageMatches) {
  if (!/^\/projects\/.+\.(webp|jpg|jpeg)$/.test(imagePath)) {
    missing.push(`${imagePath} (invalid project image path)`);
    continue;
  }
  const publicPath = new URL(`../public${imagePath}`, import.meta.url);
  try {
    await access(publicPath);
  } catch {
    missing.push(imagePath);
  }
}

if (missing.length > 0) {
  console.error(`Missing project images:\n${missing.join("\n")}`);
  process.exit(1);
}

console.log("Project images validated.");
