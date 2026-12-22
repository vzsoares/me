import { useId } from "react";
import type { CoverSpec } from "@/content/types";
import { CELL, COLS, GLYPH, litCells, ROWS } from "@/lib/cover-cells";
import { color } from "@/lib/tokens";

const IDLE_OPACITY = 0.11;

const hues: Record<CoverSpec["hue"], string> = {
  accent: color.accent,
  sand: color.sand,
  steel: color.steel,
};

type Props = { spec: CoverSpec; label: string; scrub?: boolean };

/**
 * A "rack" of cells: idle slots are one pattern-filled rect, lit cells are drawn one by one.
 * `scrub` ties the lit cells to scroll position instead of a one-off reveal.
 */
export function Cover({ spec, label, scrub = false }: Props) {
  const pattern = useId();
  const tint = hues[spec.hue];

  return (
    <svg
      viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
      role="img"
      aria-label={label}
      data-cells={scrub ? "scrub" : ""}
      className="block aspect-[8/5] w-full bg-ink-raised"
    >
      <defs>
        <pattern id={pattern} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <rect x={1} y={1} width={CELL - 2} height={CELL - 2} fill={color.fg} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pattern})`} opacity={IDLE_OPACITY} />
      {litCells(spec.seed, spec.glyph).map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          data-lit
          x={cell.x * CELL + 1}
          y={cell.y * CELL + 1}
          width={CELL - 2}
          height={CELL - 2}
          fill={tint}
          opacity={cell.o}
        />
      ))}
      <text
        x={GLYPH.x}
        y={GLYPH.baseline}
        fill={color.fg}
        fontSize={GLYPH.size}
        className="font-pixel"
      >
        {spec.glyph}
      </text>
    </svg>
  );
}
