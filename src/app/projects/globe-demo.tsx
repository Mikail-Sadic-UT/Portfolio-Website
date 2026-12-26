import { scan, assembly } from "@/content/university/pov-globe";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BoardModel } from "./board-model";
import earth from "./earth.png";
import styles from "./globe.module.css";

// Firmware/src/Data/map_data.c and map_palette.c in Mikail-Sadic-UT/POV-Globe.
// earth.png stores palette[map_data[x][70 - y]] for the front face.
const columns = 144;
const rows = 72;
const idleBrightness = 0.012;
const pitch = 10;

function Scan() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(30);
  const original = speed === 100;
  // Step 99 is 30 rev/s. Reserve step 100 for the still image.
  const rate = 0.2 * 150 ** (speed / 99);
  const wake = useRef<(() => void) | null>(null);
  const controls = useEffectEvent(() => ({ playing, original, rate }));

  useEffect(() => {
    const display = canvas.current!;
    const ctx = display.getContext("2d");
    if (!ctx) return;
    const image = new Image();
    const map = document.createElement("canvas");
    map.width = columns;
    map.height = rows;
    const source = map.getContext("2d");
    if (!source) return;
    let ready = false;
    let visible = false;
    let frame = 0;
    let last = 0;
    let position = 0;
    const ages = new Float32Array(columns).fill(Infinity);
    const lifetimes = new Float32Array(columns).fill(0.16);

    function draw(now: number) {
      if (!ctx) return;
      const { playing, original, rate } = controls();
      ctx.imageSmoothingEnabled = false;
      if (original) {
        ctx.drawImage(map, 0, 0, display.width, display.height);
        last = 0;
        return;
      }
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      const persistence = 0.085 + 0.075 * Math.min(rate / 6, 1);
      const next = position + (playing ? dt * rate * columns : 0);
      const crossed = Math.floor(next) - Math.floor(position);
      position = next % columns;
      let glowing = false;
      ctx.fillStyle = "#060b12";
      ctx.fillRect(0, 0, display.width, display.height);
      // Only refresh LEDs the blade passed. All others keep aging through a pause.
      for (let x = 0; x < columns; x++) {
        const distance = (Math.floor(position) - x + columns) % columns;
        if (distance <= crossed) {
          ages[x] = distance / (columns * rate);
          lifetimes[x] = persistence;
        } else {
          ages[x] += dt;
        }
        const brightness = Math.exp(-((ages[x] / lifetimes[x]) ** 2));
        if (distance && brightness > 0.001) glowing = true;
        ctx.globalAlpha = playing ? idleBrightness + (1 - idleBrightness) * brightness : brightness;
        ctx.drawImage(map, x, 0, 1, rows, x * pitch, 0, pitch, display.height);
      }
      ctx.globalAlpha = 1;
      if (playing || glowing) frame = requestAnimationFrame(draw);
      else last = 0;
    }

    function refresh() {
      cancelAnimationFrame(frame);
      if (!visible) last = 0;
      if (visible && ready) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(display);
    wake.current = refresh;
    image.onload = () => {
      // Resample the firmware's 140 × 71 map before scanning individual columns.
      source.drawImage(image, 0, 0, columns, rows);
      ready = true;
      refresh();
    };
    image.src = earth.src;
    return () => {
      wake.current = null;
      observer.disconnect();
      image.onload = null;
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    wake.current?.();
  }, [playing, original]);

  return (
    <div className={styles.demo}>
      <h4>{scan.title}</h4>
      <p>{scan.text}</p>
      <div className={styles.screen}>
        <canvas ref={canvas} width={columns * pitch} height={rows * pitch} role="img"
          aria-label="Earth on a 144 by 72 LED grid. Each column fades after the scan passes. The final slider position shows the full map." />
      </div>
      <div className={styles.controls}>
        <label htmlFor="globe-speed">Spin speed</label>
        <output htmlFor="globe-speed">{original ? "Original image" : `${rate.toFixed(1)} rev/s`}</output>
        <input id="globe-speed" type="range" value={speed} min="0" max="100"
          aria-valuetext={original ? "Original image" : `${rate.toFixed(1)} revolutions per second`}
          onChange={event => setSpeed(event.target.valueAsNumber)} />
        <button className="control" disabled={original} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 0 11.5 6 2 12z"} /></svg>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <p className={styles.note}>144 columns × 72 LEDs · Simulated afterglow</p>
    </div>
  );
}

export function GlobeDemo() {
  return (
    <div className={styles.pair}>
      <Scan />
      <div className={styles.demo}>
        <h4>{assembly.title}</h4>
        <p>{assembly.text}</p>
        <div className={styles.model}>
          <BoardModel title="the POV Globe assembly" src="/pov-globe.glb" zoom={.92} credit={assembly.credit} />
        </div>
      </div>
    </div>
  );
}
