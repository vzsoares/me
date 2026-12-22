export const COLS = 24;
export const ROWS = 15;
export const CELL = 10;

export const GLYPH = { x: CELL * 1.2, baseline: ROWS * CELL - CELL * 1.4, size: CELL * 3.2 };
// Geist Pixel advances about 0.6em; the margin keeps a clear cell around the glyph.
const GLYPH_ADVANCE = 0.62;

export type LitCell = { x: number; y: number; o: number };

function random(seed: number) {
  let state = seed * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/** Grid cells the glyph covers, plus one cell of margin; lit cells there make it hard to read. */
export function glyphBox(glyph: string) {
  const width = [...glyph].length * GLYPH.size * GLYPH_ADVANCE;
  return {
    maxCol: Math.ceil((GLYPH.x + width) / CELL),
    minRow: Math.floor((GLYPH.baseline - GLYPH.size) / CELL),
    maxRow: Math.ceil(GLYPH.baseline / CELL),
  };
}

/**
 * Lit cells of a cover: a dense band reads like provisioned capacity, a few strays like busy
 * slots. Deterministic per seed, so the server and every build draw the same picture.
 */
export function litCells(seed: number, glyph: string): LitCell[] {
  const rand = random(seed);
  const box = glyphBox(glyph);
  const band = Math.floor(rand() * 6) + 4;
  const cells: LitCell[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const r = rand();
      const inBand = y >= band && y < band + 4;
      const lit = inBand ? r > 0.25 : r > 0.93;
      if (!lit) continue;
      const o = 0.35 + rand() * 0.65;
      const behindGlyph = x <= box.maxCol && y >= box.minRow && y <= box.maxRow;
      if (!behindGlyph) cells.push({ x, y, o });
    }
  }
  return cells;
}
