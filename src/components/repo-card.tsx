import type { Repo } from "@/content/repos";
import { formatMonth } from "@/content/site";
import type { Locale } from "@/i18n/config";

type Labels = { stars: string; updated: string; visit: string };

export function RepoCard({ repo, locale, labels }: { repo: Repo; locale: Locale; labels: Labels }) {
  return (
    <li className="frame border border-line p-5" data-reveal>
      <a
        href={repo.url}
        target="_blank"
        rel="noopener"
        data-cursor={labels.visit}
        className="block hover:text-accent"
      >
        <h2 className="text-2xl tracking-tight">{repo.name} ↗</h2>
      </a>
      {repo.description ? (
        <p className="mt-3 text-fg-muted text-sm leading-relaxed">{repo.description}</p>
      ) : null}
      <p className="label mt-4 flex flex-wrap gap-x-4 gap-y-1 text-fg-subtle tabular-nums">
        {repo.language ? <span>{repo.language}</span> : null}
        <span>
          {labels.stars} {repo.stars}
        </span>
        <span>
          {labels.updated} {formatMonth(repo.updated.slice(0, 7), locale)}
        </span>
      </p>
      {repo.topics.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {repo.topics.map((topic) => (
            <li key={topic} className="label border border-line px-1.5 py-0.5 text-fg-muted">
              {topic}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
