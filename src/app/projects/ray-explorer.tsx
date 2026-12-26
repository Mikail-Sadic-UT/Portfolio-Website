import { useId, useState, type PointerEvent } from "react";
import { camera, defaultAngle, light, materials, objects, search, trace } from "./ray-path";
import shared from "./globe.module.css";
import styles from "./ray-tracer.module.css";

function Materials({ path }: { path: ReturnType<typeof trace> }) {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2="35%" y2="100%">
          <stop stopColor="currentColor" stopOpacity=".12" />
          <stop offset=".48" stopColor="currentColor" stopOpacity=".55" />
          <stop offset=".5" stopColor="currentColor" stopOpacity=".08" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".3" />
        </linearGradient>
      </defs>
      {materials.map(({ x, y, r, name }) => (
        <g key={name} transform={`translate(${x} ${y})`} className={styles[name]}>
          <circle r={r} stroke="currentColor" fill={name === "Mirror" ? `url(#${id})` : "currentColor"}
            fillOpacity={name === "Glass" ? .09 : .8} />
          {name === "Glass" && <path d="M-26 -5 A27 27 0 0 1 -6 -26" fill="none" stroke="currentColor" strokeWidth="2" />}
          <text x={name === "Matte" ? 51 : 0} y={name === "Matte" ? 4 : r + 16}>{name}</text>
        </g>
      ))}
      <g transform={`translate(${light.x} ${light.y})`}>
        <circle r="17" fill="currentColor" opacity=".1" />
        <circle r="6" fill="currentColor" />
        <circle r="12" stroke="currentColor" strokeWidth="5" strokeDasharray="1.4 8.025" fill="none" />
        <text y="32">Light</text>
      </g>
      {path.map(({ from, to, shadow }, i) => (
        <g key={i} className={shadow ? styles.shadow : styles.ray}>
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeDasharray={shadow ? "4 3" : undefined} />
          <path d="M-3 -3 3 0 -3 3" fill="currentColor"
            transform={`translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2}) rotate(${Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI})`} />
          <circle cx={to.x} cy={to.y} r="2.6" fill="currentColor" />
        </g>
      ))}
    </>
  );
}

function Hierarchy({ result }: { result: ReturnType<typeof search> }) {
  const { boxes, opened, tested, hit, end } = result;
  return (
    <>
      {boxes.map((box, i) => (
        <rect key={i} x={box.x} y={box.y} width={box.right - box.x} height={box.bottom - box.y}
          fill="none" stroke="currentColor" opacity={opened.has(box) ? .8 : .3}
          strokeDasharray={opened.has(box) ? undefined : "3 3"} />
      ))}
      {objects.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r} opacity={tested.has(c) ? 1 : .22}
          fill={c === hit ? "var(--accent)" : "currentColor"} className={styles.Glass} />
      ))}
      <line className={styles.ray} x1={camera.x} y1={camera.y} x2={end.x} y2={end.y} />
      <circle cx={end.x} cy={end.y} r="3" fill="currentColor" />
    </>
  );
}

export function RayExplorer() {
  const [bvh, setBvh] = useState(false);
  const [angle, setAngle] = useState(defaultAngle);
  const [step, setStep] = useState(0);
  const [tree, setTree] = useState(true);
  const path = trace(angle);
  const visible = step ? path.slice(0, step) : path;
  const result = search(angle, tree);

  function aim(value: number) {
    setAngle(Math.max(-45, Math.min(45, Math.round(value * 2) / 2)));
    setStep(0);
  }

  function point(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 384 / rect.width;
    const y = (event.clientY - rect.top) * 216 / rect.height;
    aim(Math.atan2(camera.y - y, Math.max(1, x - camera.x)) * 180 / Math.PI);
  }

  return (
    <div className={shared.demo}>
      <h4>Inside the ray tracer</h4>
      <div className={`${styles.tabs} ${styles.modes}`} role="group" aria-label="Ray tracer demo">
        <span aria-hidden="true" style={{ transform: `translateX(${bvh ? 100 : 0}%)` }} />
        <button type="button" aria-pressed={!bvh} onClick={() => setBvh(false)}>Follow a ray</button>
        <button type="button" aria-pressed={bvh} onClick={() => setBvh(true)}>BVH</button>
      </div>
      <svg className={`${styles.media} ${styles.diagram}`} viewBox="0 0 384 216" aria-hidden="true"
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          point(event);
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event);
        }}>
        {bvh ? <Hierarchy result={result} /> : <Materials path={visible} />}
        <g transform={`translate(32 108) rotate(${-angle})`} fill="currentColor">
          <rect x="-23" y="-7" width="15" height="14" rx="2" />
          <path d="M-7 -3 0 -7 0 7 -7 3Z" />
        </g>
      </svg>
      <div>
        <div className={styles.actions}>
          <label>Angle
            <input type="range" min="-45" max="45" step=".5" value={angle} aria-valuetext={`${angle} degrees`}
              onChange={event => aim(event.target.valueAsNumber)} />
            <output>{angle}°</output>
          </label>
          {bvh ? <button type="button" className="control" onClick={() => setTree(!tree)}>
            {tree ? "Try brute force" : "Use BVH"}
          </button> : <button type="button" className="control" disabled={path.length === 1}
            onClick={() => setStep(step + 1 >= path.length ? 0 : step + 1)}>
            {step ? "Next step" : "Step through"}
          </button>}
          <button type="button" className="control" onClick={() => { aim(defaultAngle); setTree(true); }}>Reset</button>
        </div>
        {bvh ? <>
          <dl className={styles.times} aria-live="polite">
            <div><dt>Box tests</dt><dd>{result.boxes.length}</dd></div>
            <div><dt>Object tests</dt><dd>{result.tested.size} / {objects.length}</dd></div>
            <div><dt>Skipped</dt><dd>{objects.length - result.tested.size}</dd></div>
          </dl>
          <p>{tree ? "Drag to aim. The bounding volume hierarchy (BVH) skips whole groups of objects. Dashed boxes show groups the ray can rule out."
            : "Brute force checks every object to find the closest hit. Switch back to see how many checks the BVH saves."}</p>
        </> : <>
          <p className={styles.route} aria-live="polite">Camera → {visible.map(s => s.label).join(" → ")}</p>
          <p>Drag to aim or adjust the angle. Glass bends the ray and the mirror reflects it. The dashed ray checks if light reaches the matte surface.</p>
        </>}
      </div>
    </div>
  );
}
