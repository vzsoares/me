import { expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { runBiome, writeFormattedJson } from "./format-json";

const root = resolve(import.meta.dir, "..");

test("written JSON passes biome format", async () => {
  const dir = await mkdtemp(join(root, "scripts/.fixture-"));
  try {
    const path = join(dir, "snapshot.json");
    await writeFormattedJson(path, [{ name: "a", tags: ["x", "y"], n: 1 }]);
    await runBiome(["format", path]);
    expect(JSON.parse(await readFile(path, "utf8"))).toEqual([
      { name: "a", tags: ["x", "y"], n: 1 },
    ]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a biome failure rejects", async () => {
  await expect(runBiome(["format", "scripts/no-such-file.json"])).rejects.toThrow();
});
