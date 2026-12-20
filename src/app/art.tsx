import { useLayoutEffect, useRef } from "react";

import { qualityLevels, usePreferences } from "./settings";

// Both renderers share the same outward-facing engraving.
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

const circuits = {
  circuit: { width: 128, height: 32, traces, nodes },
  compact: {
    width: 56, height: 14,
    traces: "M1 7 5 3 9 7 5 11Z M9 7H56 M15 7 20 2H32",
    nodes: "M30 2 32 0 34 2 32 4Z",
  },
};
type Kind = "diamond" | keyof typeof circuits;

// Rasterize only the decorative shapes at the selected resolution.
function Ornament({ kind, scale }: { kind: Kind; scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = usePreferences();
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => {
      const design = kind === "diamond" ? null : circuits[kind];
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(canvas.width / (design?.width ?? 14), canvas.height / (design?.height ?? 14));
      const style = getComputedStyle(canvas);
      ctx.strokeStyle = ctx.fillStyle = style.getPropertyValue("--gold").trim();
      ctx.lineWidth = Math.max(1.25, .8 / scale);
      if (design) {
        ctx.stroke(new Path2D(design.traces));
        ctx.fill(new Path2D(design.nodes));
      } else {
        ctx.stroke(new Path2D("M7 1L13 7 7 13 1 7Z"));
        ctx.fillRect(5, 5, 4, 4);
      }
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [kind, scale, theme]);
  return <canvas ref={ref} aria-hidden="true" className={kind === "diamond" ? "mark" : undefined} />;
}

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
  const { quality } = usePreferences();
  const scale = qualityLevels[quality].effects;
  return scale < 1 ? <Ornament kind="diamond" scale={scale} /> : <i />;
}

export function Circuit({ compact = false }: { compact?: boolean }) {
  const { quality } = usePreferences();
  const scale = qualityLevels[quality].graphics;
  const kind = compact ? "compact" : "circuit";
  const design = circuits[kind];
  return (
    <span className={compact ? "circuit compact" : "circuit"} aria-hidden="true">
      {scale < 1 ? <Ornament kind={kind} scale={scale} /> : (
        <svg viewBox={`0 0 ${design.width} ${design.height}`}>
          <path fill="none" stroke="currentColor" d={design.traces} />
          <path fill="currentColor" d={design.nodes} />
        </svg>
      )}
    </span>
  );
}
