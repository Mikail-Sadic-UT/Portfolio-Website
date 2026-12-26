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
      <g transform="translate(78 32) rotate(-32)">
        <path d="M-74 -14 -53 -16C-30 -12 3 -42 6 2L10 103
          C11 127 38 124 40 100C39 128 8 129 7 103L3 2
          C1 -36 -28 -9 -53 -12Z" />
        <path d="M-6 0 -4 103C-4 132 37 136 45 107C41 137 -9 137 -7 103Z" />
        <path d="M12 52 15 97C17 114 29 111 29 95C31 73 35 55 29 39
          C39 54 34 75 31 95C30 114 14 116 13 97Z" />
        <path d="M46 106C44 82 51 68 76 61C56 69 49 81 46 106Z" />
        <ellipse cx="52" cy="50" rx="26" ry="4.5" transform="rotate(25 52 50)"
          fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M-3 28V51M-3 34 1 33M-3 40 1 39M-3 46 1.8 45
          M4 74V98M4 80 0 79M4 87 0 86M4 94 -1 93"
          fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="1" cy="33" r="2" />
        <circle cx="1" cy="39" r="2" />
        <circle cx="1.8" cy="45" r="2" />
        <circle cy="79" r="2" />
        <circle cy="86" r="2" />
        <circle cx="-1" cy="93" r="2" />
      </g>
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
