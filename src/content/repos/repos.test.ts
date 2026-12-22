import { describe, expect, test } from "bun:test";
import { repos } from "./index";
import { picks, privatePicks } from "./picks";
import {
  buildSnapshot,
  fetchSnapshot,
  type GhRow,
  parseGhList,
  type SnapshotRow,
  selectRepos,
} from "./select";
import snapshot from "./snapshot.json";

function gh(name: string, over: Partial<GhRow> = {}): GhRow {
  return {
    name,
    description: `${name} desc`,
    language: "Go",
    stars: 1,
    updated: "2026-01-02T00:00:00Z",
    topics: [],
    url: `https://github.com/o/${name}`,
    isPrivate: false,
    isFork: false,
    isArchived: false,
    ...over,
  };
}

function row(name: string, over: Partial<SnapshotRow> = {}): SnapshotRow {
  const { isFork: _f, isArchived: _a, ...rest } = gh(name);
  return { ...rest, ...over };
}

describe("selectRepos", () => {
  test("drops rows not in picks", () => {
    expect(selectRepos([row("a"), row("b")], ["a"], []).map((r) => r.name)).toEqual(["a"]);
  });

  test("drops a private row unless allowlisted", () => {
    const rows = [row("a", { isPrivate: true }), row("b", { isPrivate: true })];
    expect(selectRepos(rows, ["a", "b"], ["b"]).map((r) => r.name)).toEqual(["b"]);
  });

  test("does not leak the private flag", () => {
    expect(selectRepos([row("a")], ["a"], [])[0]).not.toHaveProperty("isPrivate");
  });

  test("order follows picks, not input order", () => {
    const rows = [row("a"), row("b"), row("c")];
    expect(selectRepos(rows, ["c", "a", "b"], []).map((r) => r.name)).toEqual(["c", "a", "b"]);
    expect(selectRepos([...rows].reverse(), ["c", "a", "b"], []).map((r) => r.name)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });
});

describe("buildSnapshot", () => {
  test("drops forks and archived repos and reports them", () => {
    const rows = [gh("a"), gh("b", { isFork: true }), gh("c", { isArchived: true })];
    const { repos: out, missing } = buildSnapshot(rows, ["a", "b", "c", "d"], []);
    expect(out.map((r) => r.name)).toEqual(["a"]);
    expect(missing).toEqual(["b", "c", "d"]);
  });

  test("refuses a private pick that is not allowlisted", () => {
    expect(() => buildSnapshot([gh("a", { isPrivate: true })], ["a"], [])).toThrow(/private/);
  });

  test("accepts a private pick that is allowlisted", () => {
    const { repos: out } = buildSnapshot([gh("a", { isPrivate: true })], ["a"], ["a"]);
    expect(out[0]?.isPrivate).toBe(true);
  });

  test("ignores private repos that are not picked", () => {
    const { repos: out } = buildSnapshot([gh("a"), gh("secret", { isPrivate: true })], ["a"], []);
    expect(out.map((r) => r.name)).toEqual(["a"]);
  });
});

describe("fetchSnapshot", () => {
  test("parses gh output through an injected runner", async () => {
    const calls: string[][] = [];
    const output = JSON.stringify([
      {
        name: "a",
        description: "",
        primaryLanguage: { name: "Rust" },
        stargazerCount: 3,
        pushedAt: "2026-02-03T00:00:00Z",
        repositoryTopics: [{ name: "cli" }, { topic: { name: "go" } }],
        url: "https://github.com/o/a",
        isPrivate: false,
        isFork: false,
        isArchived: false,
      },
    ]);
    const { repos: out } = await fetchSnapshot(
      async (args) => {
        calls.push(args);
        return output;
      },
      "o",
      ["a"],
      [],
    );
    expect(calls[0]?.slice(0, 3)).toEqual(["repo", "list", "o"]);
    expect(out[0]).toMatchObject({
      name: "a",
      description: null,
      language: "Rust",
      stars: 3,
      topics: ["cli", "go"],
    });
  });

  test("rejects malformed gh output", () => {
    expect(() => parseGhList("{}", ["a"])).toThrow();
    expect(() => parseGhList('[{"name":"a"}]', ["a"])).toThrow();
  });

  test("ignores unpicked rows that would not parse", () => {
    const json = JSON.stringify([{ name: "empty", pushedAt: null }]);
    expect(parseGhList(json, ["a"])).toEqual([]);
  });
});

describe("committed content", () => {
  test("picks are unique and the allowlist has no private entries", () => {
    expect(new Set(picks).size).toBe(picks.length);
    expect(privatePicks).toEqual([]);
  });

  test("the raw snapshot holds only picked rows and no private row outside the allowlist", () => {
    const rows: readonly SnapshotRow[] = snapshot;
    for (const row of rows) {
      expect(picks).toContain(row.name);
      if (row.isPrivate) expect(privatePicks).toContain(row.name);
    }
  });

  test("the site list only holds picked repos", () => {
    for (const repo of repos) expect(picks).toContain(repo.name);
  });
});
