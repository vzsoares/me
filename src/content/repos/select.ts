import type { Repo } from "./index";

export type SnapshotRow = Repo & { isPrivate: boolean };

export type GhRow = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  updated: string;
  topics: string[];
  url: string;
  isPrivate: boolean;
  isFork: boolean;
  isArchived: boolean;
};

export type Gh = (args: string[]) => Promise<string>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function str(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function topicName(value: unknown): string | null {
  if (!isRecord(value)) return null;
  return str(value.name) ?? (isRecord(value.topic) ? str(value.topic.name) : null);
}

function parseRow(value: unknown): GhRow {
  if (!isRecord(value)) throw new Error("gh returned a non-object repo row");
  const name = str(value.name);
  const url = str(value.url);
  const updated = str(value.pushedAt);
  if (!name || !url || !updated)
    throw new Error("gh returned a repo row without name, url or pushedAt");
  const topics = Array.isArray(value.repositoryTopics) ? value.repositoryTopics : [];
  return {
    name,
    url,
    updated,
    description: str(value.description) || null,
    language: isRecord(value.primaryLanguage) ? str(value.primaryLanguage.name) : null,
    stars: typeof value.stargazerCount === "number" ? value.stargazerCount : 0,
    topics: topics.flatMap((topic) => topicName(topic) ?? []),
    isPrivate: value.isPrivate === true,
    isFork: value.isFork === true,
    isArchived: value.isArchived === true,
  };
}

/** Parses only rows named in `names`, so an unrelated odd repo (e.g. empty, no pushedAt) cannot abort a refresh. */
export function parseGhList(json: string, names: readonly string[]): GhRow[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) throw new Error("gh repo list did not return an array");
  return data.filter((v) => isRecord(v) && names.includes(String(v.name))).map(parseRow);
}

/** Picked repos in picks order. Forks and archived repos are dropped; a private pick outside `allowed` throws. */
export function buildSnapshot(
  rows: readonly GhRow[],
  picks: readonly string[],
  allowed: readonly string[],
): { repos: SnapshotRow[]; missing: string[] } {
  const byName = new Map(rows.map((row) => [row.name, row]));
  const repos: SnapshotRow[] = [];
  const missing: string[] = [];
  for (const name of picks) {
    const row = byName.get(name);
    if (!row || row.isFork || row.isArchived) {
      missing.push(name);
      continue;
    }
    if (row.isPrivate && !allowed.includes(name)) {
      throw new Error(`"${name}" is private and not in privatePicks; refusing to snapshot it`);
    }
    repos.push({
      name: row.name,
      description: row.description,
      language: row.language,
      stars: row.stars,
      updated: row.updated,
      topics: row.topics,
      url: row.url,
      isPrivate: row.isPrivate,
    });
  }
  return { repos, missing };
}

export async function fetchSnapshot(
  gh: Gh,
  owner: string,
  picks: readonly string[],
  allowed: readonly string[],
) {
  const json = await gh([
    "repo",
    "list",
    owner,
    "--limit",
    "500",
    "--json",
    "name,description,primaryLanguage,stargazerCount,pushedAt,repositoryTopics,url,isPrivate,isFork,isArchived",
  ]);
  return buildSnapshot(parseGhList(json, picks), picks, allowed);
}

/** Runtime filter over the committed snapshot: only picked rows, private ones only when allowed. Picks order. */
export function selectRepos(
  rows: readonly SnapshotRow[],
  picks: readonly string[],
  allowed: readonly string[],
): Repo[] {
  const byName = new Map(rows.map((row) => [row.name, row]));
  return picks.flatMap((name) => {
    const row = byName.get(name);
    if (!row || (row.isPrivate && !allowed.includes(name))) return [];
    const { isPrivate: _isPrivate, ...repo } = row;
    return [repo];
  });
}
