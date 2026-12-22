import { describe, expect, test } from "bun:test";
import { getTalk, type Slide, talks } from "@/content/talks";
import { locales } from "@/i18n/config";
import {
  parseSlideHash,
  type SlideState,
  slideHash,
  slideReducer,
  sortTalks,
  splitTalks,
} from "./talks";

const at = (date: string) => ({ date });

describe("talk ordering", () => {
  test("sorts newest first, partial dates after full dates of the same year", () => {
    const sorted = sortTalks([at("2024-06-20"), at("2025"), at("2025-06-17"), at("2024-09-26")]);
    expect(sorted.map((t) => t.date)).toEqual(["2025-06-17", "2025", "2024-09-26", "2024-06-20"]);
  });

  test("does not mutate its input", () => {
    const input = [at("2024-01-01"), at("2025-01-01")];
    sortTalks(input);
    expect(input[0]?.date).toBe("2024-01-01");
  });

  test("splits upcoming from given on an injected date; today is upcoming", () => {
    const list = [at("2026-01-10"), at("2025-12-31"), at("2026-01-09"), at("2027-03-01")];
    const { upcoming, given } = splitTalks(list, "2026-01-10");
    expect(upcoming.map((t) => t.date)).toEqual(["2027-03-01", "2026-01-10"]);
    expect(given.map((t) => t.date)).toEqual(["2026-01-09", "2025-12-31"]);
  });

  test("partial dates are given once today is past their first day", () => {
    const { upcoming, given } = splitTalks([at("2026"), at("2026-12")], "2026-12-22");
    expect(upcoming).toEqual([]);
    expect(given.map((t) => t.date)).toEqual(["2026-12", "2026"]);
  });

  test("empty list splits to empty groups", () => {
    expect(splitTalks([], "2026-01-01")).toEqual({ upcoming: [], given: [] });
  });
});

describe("slide state", () => {
  const start: SlideState = { index: 0, count: 3 };

  test("next and prev clamp at both ends", () => {
    expect(slideReducer(start, { type: "prev" }).index).toBe(0);
    const end = slideReducer(slideReducer(start, { type: "next" }), { type: "next" });
    expect(end.index).toBe(2);
    expect(slideReducer(end, { type: "next" }).index).toBe(2);
    expect(slideReducer(end, { type: "prev" }).index).toBe(1);
  });

  test("go clamps and ignores non-finite values", () => {
    expect(slideReducer(start, { type: "go", index: 99 }).index).toBe(2);
    expect(slideReducer(start, { type: "go", index: -5 }).index).toBe(0);
    expect(slideReducer({ index: 1, count: 3 }, { type: "go", index: Number.NaN }).index).toBe(1);
  });

  test("a single slide never moves", () => {
    const one: SlideState = { index: 0, count: 1 };
    expect(slideReducer(one, { type: "next" }).index).toBe(0);
    expect(slideReducer(one, { type: "prev" }).index).toBe(0);
  });

  test("parses 1-based hashes and rejects out-of-range or malformed ones", () => {
    expect(parseSlideHash("#slide=1", 3)).toBe(0);
    expect(parseSlideHash("#slide=3", 3)).toBe(2);
    expect(parseSlideHash("?slide=2", 3)).toBe(1);
    expect(parseSlideHash("#slide=0", 3)).toBeNull();
    expect(parseSlideHash("#slide=4", 3)).toBeNull();
    expect(parseSlideHash("#slide=x", 3)).toBeNull();
    expect(parseSlideHash("", 3)).toBeNull();
    expect(parseSlideHash("#xslide=2", 3)).toBeNull();
  });

  test("hash action moves on a valid hash and keeps state on an invalid one", () => {
    expect(slideReducer(start, { type: "hash", hash: "#slide=3" }).index).toBe(2);
    expect(slideReducer({ index: 1, count: 3 }, { type: "hash", hash: "#slide=9" }).index).toBe(1);
  });

  test("slideHash round-trips through parseSlideHash", () => {
    for (const i of [0, 1, 4]) expect(parseSlideHash(slideHash(i), 5)).toBe(i);
  });
});

const fixture: Slide[] = [
  { title: "One", lines: [] },
  { title: "Two", lines: ["a"] },
];

describe("talk content", () => {
  test("slugs are unique and lookup works", () => {
    const slugs = talks.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const talk of talks) expect(getTalk(talk.slug)).toBe(talk);
    expect(getTalk("nope")).toBeUndefined();
  });

  test("every talk has EN and PT text", () => {
    for (const talk of talks) {
      for (const locale of locales) {
        expect(talk.title[locale].trim()).not.toBe("");
        expect(talk.summary[locale].trim()).not.toBe("");
      }
      expect(talk.event.trim()).not.toBe("");
    }
  });

  test("slide data has the same count per locale and no empty titles", () => {
    for (const talk of talks) {
      if (!talk.slides) continue;
      expect(talk.slides.pt.length).toBe(talk.slides.en.length);
      for (const locale of locales) {
        for (const slide of talk.slides[locale]) expect(slide.title.trim()).not.toBe("");
      }
    }
  });

  test("fixture slides drive the reducer across every index", () => {
    let state: SlideState = { index: 0, count: fixture.length };
    const seen = [state.index];
    for (let i = 0; i < fixture.length; i++) {
      state = slideReducer(state, { type: "next" });
      seen.push(state.index);
    }
    expect(seen).toEqual([0, 1, 1]);
  });
});
