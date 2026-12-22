import { describe, expect, test } from "bun:test";
import { COLS, glyphBox, litCells, ROWS } from "./cover-cells";

describe("litCells", () => {
  test("is deterministic per seed", () => {
    expect(litCells(5, "-80%")).toEqual(litCells(5, "-80%"));
    expect(litCells(5, "-80%")).not.toEqual(litCells(7, "-80%"));
  });

  test("keeps the cells behind the glyph unlit", () => {
    for (const seed of [3, 5, 7, 11]) {
      const box = glyphBox("-80%");
      const hidden = litCells(seed, "-80%").filter(
        (cell) => cell.x <= box.maxCol && cell.y >= box.minRow && cell.y <= box.maxRow,
      );
      expect(hidden).toEqual([]);
    }
  });

  test("lights a minority of cells inside the grid", () => {
    const cells = litCells(5, "x");
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.length).toBeLessThan((COLS * ROWS) / 2);
    for (const cell of cells) {
      expect(cell.x).toBeLessThan(COLS);
      expect(cell.y).toBeLessThan(ROWS);
      expect(cell.o).toBeGreaterThanOrEqual(0.35);
    }
  });
});
