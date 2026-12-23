import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BoardModel } from "./board-model";
import { ProjectDetails } from "./project-details";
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
      <h4>One column at a time</h4>
      <p>This demo shows the globe’s Earth map laid flat. Pause to see a single column of LEDs, then increase the speed to see how the fading columns overlap.</p>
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
        <button disabled={original} onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
      </div>
      <p className={styles.note}>144 columns × 72 LEDs · Simulated afterglow</p>
    </div>
  );
}

export function GlobeDemo() {
  return (
    <>
      <div className={styles.pair}>
        <Scan />
        <div className={styles.demo}>
          <h4>The full assembly</h4>
          <p>This is the CAD model of the whole globe. Electronics are located inside of the base. Credit to Jett Vanbrocklin for carrying the mechanical side of this project.</p>
          <div className={styles.model}>
            <BoardModel title="the POV Globe assembly" src="/pov-globe.glb" zoom={.92} />
          </div>
        </div>
      </div>
      <ProjectDetails title="How the globe works">
        <h4>Keeping the image steady</h4>
        <p>If the LEDs update at a fixed rate and the motor slows down, each column appears a little too early. Over several turns, the map starts to drift around the globe.</p>
        <p>A Hall sensor measures the time it takes the motor to make one turn. The TM4C123 uses the gear ratio to calculate the blade’s rotation time and divides it by 140, the number of columns on the physical globe. Timer4A advances the image by one column every 2.57°. At 10 rev/s, that leaves about 714 µs per update.</p>
        <h4>Why there are 143 LEDs</h4>
        <p>The blade originally had 144 SK9822 LEDs, 72 on each side. One near the hub broke, so we removed it and left the matching LED on the other side off. That left 143 LEDs in the chain and 71 usable positions per side.</p>
        <p>The two sides of the blade display opposite sides of the map. When one shows column 12, the other shows column 82. Since the strip doubles back at the tip, the Python conversion script reverses the pixel order on one side to keep the image upright.</p>
        <h4>Sending data to the LEDs</h4>
        <p>Each LED takes four bytes, one for brightness and three for blue, green, and red. Even the LED that stays off needs its four bytes. With four start bytes and 16 end bytes, each update takes 592 bytes. Sending that much data at 20 MHz takes about 237 µs.</p>
        <p>The firmware uses two buffers so the CPU can prepare the next column while the current one goes out over SSI2. Direct memory access (DMA) handles the transfer. On the next timer tick, the buffers switch roles.</p>
        <h4>Making room for GIFs</h4>
        <p>The Earth map uses a palette of 256 colors. Each LED needs just one byte to select a color, which works out to 140 × 143 = 20,020 bytes for one image. Playing a GIF requires room for a second frame so it can load while the first is on display.</p>
        <p>For GIFs, we reduced the palette to 16 colors so two pixels fit in a byte. Each column takes 72 bytes, including half a byte of padding. Two frames come to 20,160 bytes, just 140 bytes more than the original map. The firmware reads the next frame from the SD card and swaps frames at the start of a rotation.</p>
        <a href="https://github.com/Mikail-Sadic-UT/POV-Globe/blob/main/Firmware/src/main_sd.c" target="_blank" rel="noopener noreferrer">Read the firmware ↗</a>
      </ProjectDetails>
    </>
  );
}
