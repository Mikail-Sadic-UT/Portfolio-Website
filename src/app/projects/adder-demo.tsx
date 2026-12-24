import { useState, type KeyboardEvent } from "react";
import styles from "./adder-demo.module.css";

const width = 16;
const bits = Array.from({ length: width }, (_, i) => width - 1 - i);
const spans = [1, 2, 4, 8];
const column = (bit: number) => 30 * (width - bit) + 15;
const row = (level: number) => 14 + 40 * level;
const bitOf = (value: number, bit: number) => (value >> bit) & 1;

// Each level doubles how many lower bits a column has checked for a carry.
function addCarries(a: number, b: number) {
  let generate = bits.map((_, i) => !!(bitOf(a, i) & bitOf(b, i)));
  let propagate = bits.map((_, i) => !!(bitOf(a, i) ^ bitOf(b, i)));
  const levels = [{ generate, propagate }];
  for (const span of spans) {
    const g = generate, p = propagate;
    generate = g.map((own, i) => own || (i >= span && p[i] && g[i - span]));
    propagate = p.map((own, i) => i >= span && own && p[i - span]);
    levels.push({ generate, propagate });
  }
  return levels;
}

function Row({ name, value, onChange }: { name: string; value: number; onChange: (value: number) => void }) {
  const [current, setCurrent] = useState(width - 1);
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(width - 1, current + step));
    setCurrent(next);
    event.currentTarget.querySelectorAll("button")[width - 1 - next].focus();
  }
  return (
    <div className={styles.row} role="group" aria-label={`Bits of ${name}. Use the left and right arrow keys to move.`} onKeyDown={move}>
      <span aria-hidden="true">{name}</span>
      {bits.map(bit => (
        <button key={bit} type="button" aria-label={`${name} bit ${bit}`} aria-pressed={!!bitOf(value, bit)}
          tabIndex={bit === current ? 0 : -1} onFocus={() => setCurrent(bit)} onClick={() => onChange(value ^ (1 << bit))}>
          {bitOf(value, bit)}
        </button>
      ))}
    </div>
  );
}

export function AdderDemo() {
  const [[a, b], setInputs] = useState([23283, 11341]);
  const levels = addCarries(a, b);
  const carries = levels[spans.length].generate;
  const sum = a + b;
  const wires: { path: string; level: number; lit: boolean }[] = [];
  spans.forEach((span, index) => {
    const { generate, propagate } = levels[index];
    for (let i = 0; i < width; i++) {
      const end = `${column(i)} ${row(index + 1)}`;
      wires.push({ path: `M${column(i)} ${row(index)}L${end}`, level: index + 1, lit: generate[i] });
      if (i >= span) {
        wires.push({ path: `M${column(i - span)} ${row(index)}L${end}`, level: index + 1, lit: propagate[i] && generate[i - span] });
      }
    }
  });
  carries.forEach((lit, i) => wires.push({ path: `M${column(i)} ${row(4)}L${column(i + 1)} 204`, level: 5, lit }));

  return (
    <figure className={styles.adder} aria-label="Interactive 16-bit Kogge-Stone adder">
      <div className={styles.frame}>
        <Row name="A" value={a} onChange={value => setInputs([value, b])} />
        <Row name="B" value={b} onChange={value => setInputs([a, value])} />
        <svg viewBox="0 0 510 204" fill="none" stroke="currentColor" aria-hidden="true">
          <path opacity=".2" d={wires.map(wire => wire.path).join("")} />
          {/* A new key replays the carries from the top. */}
          <g key={`${a} ${b}`}>
            {wires.filter(wire => wire.lit).map(({ path, level }) => (
              <path key={path} className={styles.lit} d={path} style={{ animationDelay: `${level * .13}s` }} />
            ))}
            {levels.map(({ generate }, level) => generate.map((lit, i) => (
              <g key={`${level} ${i}`}>
                <circle className={styles.node} cx={column(i)} cy={row(level)} r="3.5" />
                {lit && <circle className={`${styles.lit} ${styles.carry}`} cx={column(i)} cy={row(level)} r="4.5"
                  style={{ animationDelay: `${level * .13 + .06}s` }} />}
              </g>
            )))}
          </g>
        </svg>
        <div className={`${styles.row} ${styles.partial}`} aria-hidden="true">
          {[width, ...bits].map(bit => <span key={bit}>{bitOf(a ^ b, bit)}</span>)}
        </div>
        <div className={`${styles.row} ${styles.sum}`} aria-hidden="true">
          {[width, ...bits].map(bit => <span key={bit} data-on={!!bitOf(sum, bit)}>{bitOf(sum, bit)}</span>)}
        </div>
      </div>
      <div className={styles.actions}>
        <output>{a.toLocaleString("en-US")} + {b.toLocaleString("en-US")} = {sum.toLocaleString("en-US")}</output>
        <button className="control" type="button" onClick={() => setInputs([65535, 1])}>Longest carry</button>
        <button className="control" type="button"
          onClick={() => setInputs([Math.floor(Math.random() * 65536), Math.floor(Math.random() * 65536)])}>Random</button>
      </div>
      <figcaption>
        A Kogge-Stone adder like the one in Lab 2. Click the bits to change the numbers. The faint row is A + B before any carries. Each gold line is a carry that flips the digit it lands on, and they’re all ready after four steps.
      </figcaption>
    </figure>
  );
}
