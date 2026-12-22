import type { Talk } from "@/content/talks";

/** Newest first; ties keep input order. A partial date (`2025`) sorts after full dates of that year and is `given` once today is past its first day, so planned partial dates are not supported. */
export function sortTalks<T extends Pick<Talk, "date">>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** `today` is `YYYY-MM-DD`. A talk dated today counts as upcoming. */
export function splitTalks<T extends Pick<Talk, "date">>(
  list: readonly T[],
  today: string,
): { upcoming: T[]; given: T[] } {
  const sorted = sortTalks(list);
  return {
    upcoming: sorted.filter((talk) => talk.date >= today),
    given: sorted.filter((talk) => talk.date < today),
  };
}

export type SlideState = { index: number; count: number };

export type SlideAction =
  | { type: "next" }
  | { type: "prev" }
  | { type: "go"; index: number }
  | { type: "hash"; hash: string };

/** Parses `#slide=3` or `?slide=3` style values (1-based) to a 0-based index, or null. */
export function parseSlideHash(hash: string, count: number): number | null {
  const match = /(?:^|[#?&])slide=(\d+)$/.exec(hash);
  if (!match?.[1]) return null;
  const n = Number(match[1]);
  return n >= 1 && n <= count ? n - 1 : null;
}

export function slideReducer(state: SlideState, action: SlideAction): SlideState {
  const clamp = (i: number) => Math.max(0, Math.min(state.count - 1, i));
  switch (action.type) {
    case "next":
      return { ...state, index: clamp(state.index + 1) };
    case "prev":
      return { ...state, index: clamp(state.index - 1) };
    case "go":
      return {
        ...state,
        index: Number.isFinite(action.index) ? clamp(Math.trunc(action.index)) : state.index,
      };
    case "hash": {
      const index = parseSlideHash(action.hash, state.count);
      return index === null ? state : { ...state, index };
    }
  }
}

export function slideHash(index: number): string {
  return `#slide=${index + 1}`;
}
