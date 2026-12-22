import { picks, privatePicks } from "./picks";
import { type SnapshotRow, selectRepos } from "./select";
import snapshot from "./snapshot.json";

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  /** ISO timestamp of the last push. */
  updated: string;
  topics: string[];
  url: string;
};

const rows: readonly SnapshotRow[] = snapshot;

export const repos: readonly Repo[] = selectRepos(rows, picks, privatePicks);
