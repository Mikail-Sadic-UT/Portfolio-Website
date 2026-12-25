import { useEffect, useState } from "react";
import styles from "./lab-demo.module.css";

type Row = { a: number[]; w: number[] };
const rowCount = 12;
const queueSize = 4;
const slowdown = 3;
const shownCycles = 24;

const firstRows: Row[] = Array.from({ length: rowCount }, (_, row) => ({
  a: [0, 1, 2, 3].map(i => (row * 5 + i * 3 + 2) % 9 + 1),
  w: [0, 1, 2, 3].map(i => (row * 7 + i * 4 + 3) % 9 + 1),
}));
const digit = () => 1 + Math.floor(Math.random() * 9);
const randomRows = () => firstRows.map(() => ({ a: [0, 0, 0, 0].map(digit), w: [0, 0, 0, 0].map(digit) }));
const dot = ({ a, w }: Row) => a.reduce((sum, value, i) => sum + value * w[i], 0);

type State = {
  rows: Row[];
  sent: number;
  queue: number[];
  // The row being multiplied, and how many more cycles it holds up the next one.
  current: number | null;
  wait: number;
  total: number;
  done: boolean;
  // Whether the ARM's clock ticked on each cycle so far.
  clock: boolean[];
};
const start = (rows: Row[]): State => ({ rows, sent: 0, queue: [], current: null, wait: 0, total: 0, done: false, clock: [] });

function tick(state: State, slow: boolean): State {
  const { rows } = state;
  const queue = [...state.queue];
  let { sent, current, wait, total } = state;
  if (wait > 0) {
    wait--;
  } else if (queue.length) {
    current = queue.shift()!;
    total += dot(rows[current]);
    wait = slow ? slowdown - 1 : 0;
  } else {
    current = null;
  }
  // The clock unit checks for room before letting the ARM send anything.
  const paused = sent < rows.length && queue.length >= queueSize;
  const done = sent === rows.length && !queue.length && wait === 0;
  if (sent < rows.length && !paused) queue.push(sent++);
  return { rows, sent, queue, current, wait, total, done, clock: [...state.clock, !paused] };
}

function Clock({ name, ticks }: { name: string; ticks: boolean[] }) {
  const recent = ticks.slice(-shownCycles);
  const d = recent.map((on, i) => on ? `M${i * 20} 18V4H${i * 20 + 10}V18H${i * 20 + 20}` : `M${i * 20} 18H${i * 20 + 20}`).join("");
  return (
    <div className={styles.clock}>
      <span>{name}</span>
      <svg viewBox={`0 0 ${shownCycles * 20} 22`} preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
        <path opacity=".15" d={`M0 18H${shownCycles * 20}`} />
        <path strokeWidth="1.6" d={d} />
      </svg>
    </div>
  );
}

export function AcceleratorDemo() {
  const [state, setState] = useState(() => start(firstRows));
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { rows, sent, queue, current, total, done, clock } = state;
  const running = playing && !done;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setState(tick(state, slow)), 650);
    return () => clearTimeout(timer);
  }, [running, state, slow]);

  const paused = clock.length > 0 && !clock[clock.length - 1] && !done;
  const arm = done ? `Read back ${total}` : paused ? "Clock paused" : !clock.length ? "Ready" : sent < rows.length ? "Sending" : "Waiting";
  const row = current === null ? undefined : rows[current];

  function play() {
    if (done) setState(start(rows));
    setPlaying(done || !playing);
  }

  return (
    <figure className={styles.demo} aria-label="Interactive TinyML accelerator">
      <div className={styles.frame}><div className={styles.chipGrid}>
        <div className={styles.arm} data-paused={paused}>
          <strong>ARM</strong>
          <span>{arm}</span>
          <span>{sent}/{rows.length} sent</span>
        </div>
        <div className={styles.queues}>
          {(["a", "w"] as const).map(name => (
            <div key={name}>
              <span>{name === "a" ? "Inputs" : "Weights"}</span>
              <div className={styles.slots} data-full={queue.length >= queueSize}>
                {/* The oldest row sits on the right, next to the multipliers. */}
                {Array.from({ length: queueSize }, (_, slot) => queue[queueSize - 1 - slot]).map((entry, slot) => (
                  <span key={entry ?? `empty ${slot}`} data-filled={entry !== undefined}>
                    {entry !== undefined && rows[entry][name].map((value, i) => <i key={i}>{value}</i>)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.multiply}>
          <strong>Accelerator</strong>
          {[0, 1, 2, 3].map(i => (
            <span key={i} data-on={!!row}>{row ? `${row.a[i]} × ${row.w[i]} = ${row.a[i] * row.w[i]}` : "–"}</span>
          ))}
          <b>Total {total}</b>
        </div>
        <div className={styles.clocks}>
          <Clock name="ARM clock" ticks={clock} />
          <Clock name="Main clock" ticks={clock.map(() => true)} />
        </div>
      </div></div>
      <div className={styles.panel}>
        <div className={styles.controls}>
          <button className="control" type="button" onClick={play}>{running ? "Pause" : done ? "Run again" : "Run"}</button>
          <button className="control" type="button" disabled={running || done} onClick={() => setState(tick(state, slow))}>Step</button>
          <button className="control" type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}>Slow accelerator</button>
          <button className="control" type="button" onClick={() => setState(start(randomRows()))}>New numbers</button>
        </div>
        <output>
          {done ? `Done in ${clock.length} cycles, ${clock.filter(on => !on).length} of them with the ARM paused.`
            : paused ? "The queues are full, so the ARM’s clock stops until there’s room."
            : `Cycle ${clock.length}`}
        </output>
        <figcaption>
          A simplified version of the accelerator. It takes four pairs of numbers from the queues every clock cycle, multiplies them and adds them to the total. At full speed it keeps up with the ARM. Slow it down and the queues fill up, which makes the clock unit pause the ARM so nothing gets lost.
        </figcaption>
      </div>
    </figure>
  );
}
