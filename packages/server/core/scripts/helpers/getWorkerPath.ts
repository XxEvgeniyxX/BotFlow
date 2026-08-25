import path from "path";

export function getWorkerPath(): string {
  const isPkg = !!(process as any).pkg;
  const baseRelative = "core/scripts/telegram/workers";
  const fileName = `BaseWorker.cjs`;

  if (isPkg) {
    // В pkg папка core распакована рядом с .exe
    return path.join(path.dirname(process.execPath), baseRelative, fileName);
  }

  // В обычной Node.js (разработка) используем собранные файлы из dist
  // (предполагается, что воркеры собраны через build.js)
  return path.join(process.cwd(), "dist", baseRelative, fileName);
}
