import { useLayoutEffect, useRef } from "react";

import { qualityLevels, usePreferences } from "./settings";

const traces = "M10 12H108 M16 12L26 3H51 M31 12L39 20H67 M54 12L60 6H77";
const nodes = "M2 12 6 8 10 12 6 16Z M50 3l2 -2 2 2 -2 2Z M66 20l2 -2 2 2 -2 2Z";
const angles = { up: 0, right: 90, down: 180, left: 270 };

type Kind = "diamond" | "circuit";

// Rasterize only the decorative shapes at the selected resolution.
function Ornament({ kind, scale }: { kind: Kind; scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = usePreferences();
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => {
      const w = kind === "circuit" ? 110 : 14;
      const h = kind === "circuit" ? 24 : 14;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(canvas.width / w, canvas.height / h);
      const style = getComputedStyle(canvas);
      ctx.strokeStyle = ctx.fillStyle = style.getPropertyValue("--gold").trim();
      ctx.lineWidth = Math.max(1.25, .8 / scale);
      if (kind === "circuit") {
        ctx.stroke(new Path2D(traces));
        ctx.fill(new Path2D(nodes));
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
  return <canvas ref={ref} aria-hidden="true" className={kind === "circuit" ? "circuit" : "mark"} />;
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

export function Circuit() {
  const { quality } = usePreferences();
  const scale = qualityLevels[quality].graphics;
  if (scale < 1) return <Ornament kind="circuit" scale={scale} />;
  return (
    <svg className="circuit" viewBox="0 0 110 24" aria-hidden="true">
      <path pathLength="1" d={traces} />
      <path fill="currentColor" d={nodes} />
    </svg>
  );
}
