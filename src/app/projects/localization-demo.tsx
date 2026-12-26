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

// How far it is from a recorder, through the source, to the edge of the map.
function edgeDistance(recorder: number, source: Point) {
  const dx = source.x - recorder;
  const dy = source.y - baseline;
  const reach = Math.min(
    dx ? ((dx > 0 ? width : 0) - recorder) / dx : Infinity,
    dy ? ((dy > 0 ? height : 0) - baseline) / dy : Infinity,
  );
  return Number.isFinite(reach) ? reach * distance(source, recorder) : 1;
}

// A widening beam from a recorder through the source and off the map. Its gradient fades it out on the way.
function beam(recorder: number, source: Point) {
  const range = distance(source, recorder);
  if (!range) return null;
  const reach = 400 / range;
  const x = recorder + (source.x - recorder) * reach;
  const y = baseline + (source.y - baseline) * reach;
  // Hold the width at the source steady, but don't let a close source open the beam too far.
  const spread = 9 / Math.max(range, 60);
  const dx = (x - recorder) * spread;
  const dy = (y - baseline) * spread;
  return `${recorder},${baseline} ${x - dy},${y + dx} ${x + dy},${y - dx}`;
}

export function LocalizationDemo() {
  const [source, setSource] = useState({ x: 115, y: 39 });
  const rangeA = distance(source, left);
  const rangeB = distance(source, right);
  const curve = timingCurve(rangeA - rangeB);
  const beams = [beam(left, source), beam(right, source)];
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
            {/* Each beam builds up to the source, then carries on behind it as a faint tail. */}
            {[rangeA, rangeB].map((range, index) => {
              const recorder = index ? right : left;
              const end = edgeDistance(recorder, source);
              const tail = end - range;
              return (
                <radialGradient key={index} id={`beam-falloff-${index}`} gradientUnits="userSpaceOnUse"
                  cx={recorder} cy={baseline} r={end}>
                  <stop stopColor="var(--accent)" stopOpacity={Math.max(.14, 1 - range / 200)} />
                  <stop offset={range / end} stopColor="var(--accent)" />
                  <stop offset={(range + Math.min(14, tail * .2)) / end} stopColor="var(--accent)" stopOpacity=".28" />
                  <stop offset={(range + tail * .55) / end} stopColor="var(--accent)" stopOpacity=".09" />
                  <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
                </radialGradient>
              );
            })}
            <radialGradient id="overlap-falloff" gradientUnits="userSpaceOnUse" cx={source.x} cy={source.y} r="45">
              <stop stopColor="var(--hot)" />
              <stop offset="1" stopColor="var(--hot)" stopOpacity="0" />
            </radialGradient>
            {beams.map((points, index) => points && (
              <clipPath key={index} id={index ? "beam-b" : "beam-a"}><polygon points={points} /></clipPath>
            ))}
            <filter id="localization-spread" filterUnits="userSpaceOnUse" x="-12" y="-12" width="324" height="184">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <g filter="url(#localization-spread)">
            {beams.map((points, index) => points && (
              <polygon key={index} className={styles.beam} fill={`url(#beam-falloff-${index})`} points={points} />
            ))}
            <path className={styles.timingBand} d={curve} />
            {/* Clipping one beam by the other, then the timing band by both, lights up only where they agree. */}
            {beams[0] && beams[1] && (
              <g clipPath="url(#beam-a)">
                <polygon className={styles.overlap} fill="url(#overlap-falloff)" points={beams[1]} />
                <g clipPath="url(#beam-b)"><path className={styles.match} d={curve} /></g>
              </g>
            )}
          </g>
          <path d={`M${left} ${baseline}H${right}`} stroke="currentColor" opacity=".4" strokeDasharray="1 3" />
          <g strokeOpacity=".16">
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
