import { useState, type PointerEvent } from "react";
import styles from "./localization-demo.module.css";

// One map unit is one meter. Both recorders and the source are at the same depth.
const width = 300;
const height = 160;
const baseline = 100;
const left = 65;
const right = 235;
const metersPerMs = 1.5;
type Point = { x: number; y: number };

function distance(point: Point, recorder: number) {
  return Math.hypot(point.x - recorder, point.y - baseline);
}

// The signed range difference picks the branch of the TDOA hyperbola.
function timingCurve(difference: number) {
  const center = (left + right) / 2;
  const halfSpacing = (right - left) / 2;
  const a = difference / 2;
  if (a === 0) return `M${center} 0V${height}`;
  if (Math.abs(a) >= halfSpacing) {
    return a < 0 ? `M${left} ${baseline}H0` : `M${right} ${baseline}H${width}`;
  }

  const b = Math.sqrt(halfSpacing ** 2 - a ** 2);
  // Stop at the first map edge, even for nearly horizontal branches.
  const limit = Math.acosh(center / Math.abs(a));
  const top = Math.min(limit, Math.asinh(baseline / b));
  const bottom = Math.min(limit, Math.asinh((height - baseline) / b));
  const points = [];
  for (let i = 0; i <= 64; i++) {
    const t = i < 32 ? top * (i - 32) / 32 : bottom * (i - 32) / 32;
    points.push([center + a * Math.cosh(t), baseline + b * Math.sinh(t)]);
  }
  return "M" + points.join("L");
}

export function LocalizationDemo() {
  const [source, setSource] = useState({ x: 115, y: 39 });
  const rangeA = distance(source, left);
  const rangeB = distance(source, right);
  const curve = timingCurve(rangeA - rangeB);
  const timeA = rangeA / metersPerMs;
  const timeB = rangeB / metersPerMs;
  const gap = Math.abs(timeA - timeB);
  const ambiguous = Math.abs(rangeA - rangeB) >= right - left;

  function move(x: number, y: number) {
    setSource({
      x: Math.max(8, Math.min(width - 8, Math.round(x))),
      y: Math.max(8, Math.min(height - 8, Math.round(y))),
    });
  }

  function point(event: PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    move((event.clientX - rect.left) * width / rect.width, (event.clientY - rect.top) * height / rect.height);
  }

  return (
    <div className={styles.demo}>
      <button type="button" className={styles.map} aria-label="Move sound source with the arrow keys. Press Enter to center it."
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          point(event);
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event);
        }}
        onClick={event => { if (event.detail === 0) move(width / 2, height / 2); }}
        onKeyDown={event => {
          const step = event.shiftKey ? 10 : 2;
          const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
          const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
          if (!dx && !dy) return;
          event.preventDefault();
          event.stopPropagation();
          move(source.x + dx, source.y + dy);
        }}>
        <svg viewBox="0 0 300 160" aria-hidden="true">
          <defs>
            <radialGradient id="beam-falloff" gradientUnits="userSpaceOnUse" cx={source.x} cy={source.y} r="180">
              <stop stopColor="var(--accent)" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity=".25" />
            </radialGradient>
            <filter id="localization-spread" filterUnits="userSpaceOnUse" x="-12" y="-12" width="324" height="184">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>
          <g filter="url(#localization-spread)">
            {[left, right].map((x, index) => {
              const range = index === 0 ? rangeA : rangeB;
              if (!range) return null;
              // Keep the width at the source fixed so blur doesn't dim shorter beams.
              const dx = (source.x - x) * 6 / range;
              const dy = (source.y - baseline) * 6 / range;
              const strength = .85 / (1 + range / 85);
              return (
                <polygon key={x} fill="url(#beam-falloff)" opacity={strength}
                  points={`${x},${baseline} ${source.x - dy},${source.y + dx} ${source.x + dy},${source.y - dx}`} />
              );
            })}
            <path className={styles.timingBand} d={curve} />
          </g>
          <path d={`M${left} ${baseline}H${right}`} stroke="currentColor" opacity=".4" strokeDasharray="1 3" />
          <g strokeOpacity=".32">
            {[left, right].map(x => (
              <line key={x} x1={x} y1={baseline} x2={source.x} y2={source.y} stroke="var(--accent)" />
            ))}
            <path d={curve} fill="none" stroke="var(--timing)" strokeDasharray="6 4" />
          </g>
          {[left, right].map((x, index) => (
            <g key={x} transform={`translate(${x} ${baseline})`}>
              <circle r="6" stroke="var(--accent)" fill="var(--surface)" />
              <text y="2.6">{index ? "B" : "A"}</text>
            </g>
          ))}
          <text x="150" y="114">170 m</text>
          <g transform={`translate(${source.x} ${source.y})`} stroke="var(--source)" fill="none">
            <circle className={styles.pulse} r="5" />
            <circle r="4" fill="var(--surface)" />
            <circle r="1.6" stroke="none" fill="var(--source)" />
          </g>
        </svg>
      </button>
      <div className={styles.panel}>
        <strong>Localization simulation</strong>
        <div className={styles.legend}>
          <span>Beamforming</span>
          <span>TDOA</span>
          <span>{ambiguous ? "Sound source" : "Intersection"}</span>
        </div>
        <div className={styles.readings} aria-live="polite">
          <span>A · {timeA.toFixed(1)} ms</span>
          <span>B · {timeB.toFixed(1)} ms</span>
          <strong>{gap < .05 ? "Same arrival time" : `${timeA < timeB ? "A" : "B"} leads by ${gap.toFixed(1)} ms`}</strong>
        </div>
        <div>{ambiguous ? "The bearings and timing overlap along a ray. Move off the line to find a single intersection." : "Drag the source or use the arrow keys."}</div>
      </div>
    </div>
  );
}
