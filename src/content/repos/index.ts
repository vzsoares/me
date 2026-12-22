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

export const repos: readonly Repo[] = [];
