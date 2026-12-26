import { useRef, useState, type CSSProperties } from "react";
import { name, tagline } from "@/content/site";
import { Cracks } from "../cracks";
import { Embers } from "../embers";
import { sections } from "../sections";
import { palettes, qualityLevels, usePreferences } from "../settings";
import styles from "./portfolio-layers.module.css";

const initialView = { pitch: -18, yaw: -42 };
const initialSpacing = 67;
const layers = ["Stone", "Cracks", "Embers", "Title", "Menu"];

export function PortfolioLayers() {
  const prefs = usePreferences();
  const palette = palettes[prefs.accent];
  const scale = qualityLevels[prefs.quality];
  const reduced = prefs.motion === "Reduced";
  const [spacing, setSpacing] = useState(initialSpacing);
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState<string | null>(null);
  const drag = useRef({ x: 0, y: 0, ...initialView });
  const spread = spacing / 100;
  const planes = [
    <div key="stone" className={`home-backdrop ${styles.backdrop}`}><div className="stone" /></div>,
    <Cracks key="cracks" preview scale={scale} reducedMotion={reduced} accent={palette[prefs.theme]} />,
    <Embers key="embers" selection="Projects" level={0} palette={palette} scale={scale} reactivity={0}
      reducedMotion={reduced || prefs.particles === "Off"} speed={prefs.speed / 100} spawnRate={prefs.spawnRate / 100} />,
    <div key="title" className={styles.title}>
      {name}
      <small>{tagline}</small>
      <div className={styles.rule}><i /></div>
    </div>,
    <div key="menu" className={styles.menu}>
      {sections.map(section => <span key={section.name}>{section.name}</span>)}
    </div>,
  ];

  function rotate(pitch: number, yaw: number) {
    setView({
      pitch: Math.max(-50, Math.min(50, pitch)),
      yaw: Math.max(-80, Math.min(80, yaw)),
    });
  }

  return (
    <section className={styles.viewer} aria-label="Homepage layers">
      <div className={styles.stage} tabIndex={0} role="group" aria-label="Drag or use arrow keys to rotate the homepage"
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, ...view };
        }}
        onPointerMove={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const start = drag.current;
          rotate(start.pitch - (event.clientY - start.y) / 3, start.yaw + (event.clientX - start.x) / 2);
        }}
        onKeyDown={event => {
          if (!event.key.startsWith("Arrow")) return;
          event.preventDefault();
          event.stopPropagation();
          const { pitch, yaw } = view;
          if (event.key === "ArrowLeft") rotate(pitch, yaw - 5);
          if (event.key === "ArrowRight") rotate(pitch, yaw + 5);
          if (event.key === "ArrowUp") rotate(pitch + 5, yaw);
          if (event.key === "ArrowDown") rotate(pitch - 5, yaw);
        }}>
        <div className={styles.stack} aria-hidden="true" style={{
          "--spread": spread,
          transform: `rotateX(${view.pitch * spread}deg) rotateY(${view.yaw * spread}deg) scale(${1 - spread * .32})`,
        } as CSSProperties}>
          {planes.map((plane, index) => (
            <div key={plane.key} className={styles.plane} data-active={selected === layers[index]}
              style={{
                transform: `translateZ(${(index - 2) * 15 * spread}cqw)`,
                opacity: selected && selected !== layers[index] ? .16 : 1,
              }}>
              {plane}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.layers}>
        <button aria-pressed={selected === null} onClick={() => setSelected(null)}>All</button>
        {layers.map(layer => (
          <button key={layer} aria-pressed={selected === layer}
            onClick={() => setSelected(selected === layer ? null : layer)}>
            {layer}
          </button>
        ))}
      </div>
      <label className={styles.spacing}>
        Layer spacing
        <input type="range" min="0" max="100" value={spacing} onChange={event => {
          setSpacing(event.currentTarget.valueAsNumber);
          setSelected(null);
        }} />
      </label>
      <div className={styles.help}>
        Drag to rotate. Select a layer to isolate it.
        <button className="text-link" onClick={() => {
          setSpacing(initialSpacing);
          setView(initialView);
          setSelected(null);
        }}>Reset view</button>
      </div>
    </section>
  );
}
