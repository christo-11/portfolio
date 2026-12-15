import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/data/projects.ts", import.meta.url), "utf8");
const matches = [...source.matchAll(/githubUrl:\s*"([^"]+)"/g)].map((match) => match[1]);
const projectBlocks = [...source.matchAll(/\bid:\s*"/g)].length;

if (projectBlocks !== 5) {
  console.error(`Expected 5 projects, found ${projectBlocks}.`);
  process.exit(1);
}

if (matches.length !== 5) {
  console.error(`Expected 5 GitHub URLs, found ${matches.length}.`);
  process.exit(1);
}

const invalid = matches.filter((url) =>
  url.includes("<REPO_NAME>") ||
  !url.startsWith("https://github.com/christo-11/")
);

if (invalid.length) {
  console.error(`Invalid GitHub URLs:\n${invalid.join("\n")}`);
  process.exit(1);
}

console.log("Project GitHub links validated.");
