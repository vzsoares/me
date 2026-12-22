// Refreshes src/content/repos/snapshot.json from the GitHub API through gh. The site build never calls GitHub.
import { writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { owner, picks, privatePicks } from "../src/content/repos/picks";
import { fetchSnapshot } from "../src/content/repos/select";

const out = join(resolve(import.meta.dir, ".."), "src/content/repos/snapshot.json");

const { repos, missing } = await fetchSnapshot(
  async (args) => {
    const proc = Bun.spawn(["gh", ...args], { stdout: "pipe", stderr: "inherit" });
    const text = await new Response(proc.stdout).text();
    if ((await proc.exited) !== 0) throw new Error(`gh ${args.slice(0, 2).join(" ")} failed`);
    return text;
  },
  owner,
  picks,
  privatePicks,
);

if (missing.length > 0) {
  console.error(`repos: refusing to write; missing, fork or archived: ${missing.join(", ")}`);
  process.exit(1);
}

await writeFile(out, `${JSON.stringify(repos, null, 2)}\n`);
console.log(`repos: wrote ${repos.length} to snapshot.json`);
