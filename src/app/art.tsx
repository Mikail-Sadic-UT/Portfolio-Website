import { useLayoutEffect, useRef } from "react";

import { palettes, qualityLevels, usePreferences } from "./settings";

const traces = [
  "M2 16 9 9 16 16 9 23Z M16 16H128",
  "M22 16 34 4H55 M30 16 37 9H71L78 16",
  "M38 16 49 27H81 M55 16 61 22H92L98 16",
  "M86 16 93 9H105 M98 16 105 23H112",
].join(" ");
const nodes = [
  "M6 16 9 13 12 16 9 19Z M16 10 22 16 16 22 19 16Z",
  "M53 4l3 -3 3 3 -3 3Z M79 27l3 -3 3 3 -3 3Z",
  "M103 9l2 -2 2 2 -2 2Z M110 23l2 -2 2 2 -2 2Z",
  "M65 16 68 13 71 16 68 19Z M106 16 108 14 110 16 108 18Z",
].join(" ");
const angles = { up: 0, right: 90, down: 180, left: 270 };

export function Saxophone() {
  return (
    <svg viewBox="0 0 216 160" fill="currentColor">
      <path d="M5 53 23 40C46 9 58 -9 80 27L139 124C154 146 179 135 177 110
        C186 142 153 159 134 130L77 29C59 -3 47 12 26 43Z" />
      <path d="M64 22 126 129C144 160 178 152 190 129C182 154 143 165 123 131Z" />
      <path d="M97 44 137 110C149 130 165 128 164 104Q161 72 132 55
        C154 63 168 86 170 104C171 133 147 134 135 112Z" />
      <path d="M182 121C184 91 169 70 180 45Q164 65 182 121Z" />
      <ellipse cx="155" cy="48" rx="26" ry="5" transform="rotate(-12 155 48)"
        fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m74 53 4 1-1 4-4-1zm9 16 4 1-1 4-4-1zm9 16 4 1-1 4-4-1zm9 16 4 1-1 4-4-1z" />
    </svg>
  );
}

const circuits = {
  circuit: { width: 128, height: 32, traces, nodes },
  compact: {
    width: 56, height: 14,
    traces: "M1 7 5 3 9 7 5 11Z M9 7H56 M15 7 20 2H32",
    nodes: "M30 2 32 0 34 2 32 4Z",
  },
};
export function ArrowKey({ direction }: { direction: keyof typeof angles }) {
  return (
    <kbd className="arrow-key">
      <svg width="14" height="14" viewBox="0 0 14 14" role="img" aria-label={`Arrow ${direction}`}>
        <path transform={`rotate(${angles[direction]} 7 7)`} d="M7 12V2 M3 6L7 2L11 6" />
      </svg>
    </kbd>
  );
}

export function Diamond() {
  const { quality, theme, accent } = usePreferences();
  const color = palettes[accent][theme];
  const scale = qualityLevels[quality];
  const ref = useRef<HTMLCanvasElement>(null);
  const size = Math.round(14 * scale);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(size / 14, 0, 0, size / 14, 0, 0);
    ctx.clearRect(0, 0, 14, 14);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.25, .8 / scale);
    ctx.stroke(new Path2D("M7 1L13 7 7 13 1 7Z"));
    ctx.fillRect(5, 5, 4, 4);
  }, [scale, size, color]);

  return scale === 1 ? <i /> : <canvas ref={ref} width={size} height={size} aria-hidden="true" className="mark" />;
}

export function Circuit({ compact = false }: { compact?: boolean }) {
  const design = compact ? circuits.compact : circuits.circuit;
  return (
    <span className={compact ? "circuit compact" : "circuit"} aria-hidden="true">
      <svg viewBox={`0 0 ${design.width} ${design.height}`}>
        <path fill="none" stroke="currentColor" d={design.traces} />
        <path fill="currentColor" d={design.nodes} />
      </svg>
    </span>
  );
}
