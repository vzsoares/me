import type { CoverSpec } from "@/content/types";
import { color } from "@/lib/tokens";

const COLS = 24;
const ROWS = 15;
const CELL = 10;

const hues: Record<CoverSpec["hue"], string> = {
  accent: color.accent,
  sand: color.sand,
  steel: color.steel,
};

function random(seed: number) {
  let state = seed * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

type Props = { spec: CoverSpec; label: string; scrub?: boolean };

/**
 * Deterministic "rack" of cells: a dense band reads like provisioned capacity, the rest like idle
 * slots. Same seed, same picture, on the server and in every build. `scrub` ties the lit cells to
 * scroll position instead of a one-off reveal.
 */
export function Cover({ spec, label, scrub = false }: Props) {
  const rand = random(spec.seed);
  const tint = hues[spec.hue];
  const band = Math.floor(rand() * 6) + 4;
  const cells: { x: number; y: number; o: number; lit: boolean }[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const r = rand();
      const inBand = y >= band && y < band + 4;
      const lit = inBand ? r > 0.25 : r > 0.93;
      cells.push({ x, y, o: lit ? 0.35 + rand() * 0.65 : 0.08 + r * 0.06, lit });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
      role="img"
      aria-label={label}
      data-cells={scrub ? "scrub" : ""}
      className="block aspect-[8/5] w-full bg-ink-raised"
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          data-cell
          data-lit={cell.lit ? "" : undefined}
          x={cell.x * CELL + 1}
          y={cell.y * CELL + 1}
          width={CELL - 2}
          height={CELL - 2}
          fill={cell.lit ? tint : color.fg}
          opacity={cell.o}
        />
      ))}
      <text
        x={CELL * 1.2}
        y={ROWS * CELL - CELL * 1.4}
        fill={color.fg}
        fontSize={CELL * 3.2}
        className="font-pixel"
      >
        {spec.glyph}
      </text>
    </svg>
  );
}
