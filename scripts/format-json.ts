import { writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");

export async function runBiome(args: string[]): Promise<void> {
  const proc = Bun.spawn([join(root, "node_modules/.bin/biome"), ...args], {
    cwd: root,
    stdout: "inherit",
    stderr: "inherit",
  });
  if ((await proc.exited) !== 0) throw new Error(`biome ${args[0]} failed`);
}

export async function writeFormattedJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
  await runBiome(["format", "--write", path]);
}
