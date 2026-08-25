import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync, mkdirSync } from "fs";
import path from "path";
import { readdir } from "fs/promises";
import { rmSync } from 'fs';

const workerFiles = [
  { entry: "core/scripts/telegram/workers/BaseWorker.ts", out: "dist/core/scripts/telegram/workers/BaseWorker.cjs" },
  { entry: "core/scripts/telegram/workers/documentDownloader.ts", out: "dist/core/scripts/telegram/workers/documentDownloader.cjs" },
  { entry: "core/scripts/telegram/workers/pollingChannel.ts", out: "dist/core/scripts/telegram/workers/pollingChannel.cjs" },
  { entry: "core/scripts/telegram/workers/sendMessageAlbum.ts", out: "dist/core/scripts/telegram/workers/sendMessageAlbum.cjs" },
  { entry: "core/scripts/telegram/workers/sendMessageSingle.ts", out: "dist/core/scripts/telegram/workers/sendMessageSingle.cjs" },
];

for (const worker of workerFiles) {
  mkdirSync(path.dirname(worker.out), { recursive: true });
  await build({
    entryPoints: [worker.entry],
    bundle: true,
    platform: "node",
    target: "node18",
    format: "cjs",
    outfile: worker.out,
    external: [],
  });
}

async function generateResources() {
  const rootDir = "dist/core";
  const outputFile = "core/resources.cjs";
  const resources = {};

  if (!existsSync(rootDir)) {
    return;
  }

  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else {
        const content = await readFile(fullPath);
        const relative = path.relative(rootDir, fullPath);
        const key = relative.split(path.sep).join("/");
        resources[key] = content.toString("base64");
      }
    }
  }

  await walk(rootDir);

  const jsContent = `module.exports = ${JSON.stringify(resources)};\n`;
  await writeFile(outputFile, jsContent, "utf8");
}
await generateResources();

await build({
  entryPoints: ["core/extractResources.js"],
  bundle: true,
  platform: "node",
  target: "node18",
  format: "cjs",
  outfile: "dist/bundle.cjs",
  external: [],
  banner: {
    js: `
      if (typeof __dirname === 'undefined') {
        global.__dirname = process.cwd();
      }
      if (typeof __filename === 'undefined') {
        global.__filename = process.cwd() + '/bundle.js';
      }
    `,
  },
});
rmSync('core/resources.cjs', { force: true });
console.log("✅ Все файлы упакованы");