import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import {
  CellScene, GateScene, Hotspot, LayoutScene, TransistorScene, cellFocus, cellName, gateFocus, gateLabels, gateOutput, isGrey, kindOf, solveCell,
  spanOf, transistorFocus, type Cell, type Gate, type Layer, type Point,
} from "./adder-zoom";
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

// Where a cell sits in the frame, as percentages. The two input rows and the padding sit above the wires.
const topFocus = ({ level, bit }: Cell): Point => ({ x: 2 + 96 * column(bit) / 510, y: 20 + 60 * row(level) / 204 });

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

const cells: Cell[] = spans.flatMap((span, index) => bits.filter(bit => bit >= span).map(bit => ({ level: index + 1, bit })));
const defaultBlack = { level: 3, bit: 11 };
const defaultGrey = { level: 3, bit: 7 };
const steps = ["Adder", "Cell", "Gates", "Transistors", "Layout"];
const sameCell = (a: Cell, b: Cell) => a.level === b.level && a.bit === b.bit;

// Up and down skip to the nearest row that has a cell in this column.
function nextCell({ level, bit }: Cell, key: string) {
  const [dLevel, dBit] = { ArrowLeft: [0, 1], ArrowRight: [0, -1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[key] ?? [];
  if (dLevel === undefined || dBit === undefined) return;
  return cells.find(cell => sameCell(cell, { level: level + dLevel, bit: bit + dBit })) ?? { level, bit };
}

// Scenes above the current one have flown past the camera. Scenes below wait inside the spot they zoom out of.
function Scene({ index, depth, focus, from, children }: {
  index: number; depth: number; focus?: Point; from?: Point; children: ReactNode;
}) {
  const place = index < depth ? "past" : index > depth ? "ahead" : "current";
  const camera = {
    "--focus-x": `${focus?.x ?? 50}%`, "--focus-y": `${focus?.y ?? 50}%`,
    "--from-x": `${(from?.x ?? 50) - 50}%`, "--from-y": `${(from?.y ?? 50) - 50}%`,
  } as CSSProperties;
  return <div className={styles.scene} data-place={place} inert={place !== "current"} style={camera}>{children}</div>;
}

const captions = {
  adder: "A Kogge-Stone style adder similar to what I implemented in Lab 2. Click the bits to change the numbers or randomize. Each line is a carry that flips the digit it lands on, all processed in parallel. Click a black or grey cell to zoom in.",
  black: "A black cell joins two neighboring groups of bits. G means a group makes a carry, and P means it passes along one from below. Together they make a carry if the upper group does, or if the lower group does and the upper one passes it on. Click an input to flip it, or the cell to look inside.",
  grey: "A grey cell is a black cell without the P output. Its group already reaches bit 0, so there’s nothing below left to pass along and G is the final carry. Click an input to flip it, or the cell to look inside.",
  gates: "The basic version of this cell from my Lab 2 adder. The first gate is an and-or-invert, which does the whole carry calculation in one step. It comes out inverted, so an inverter flips it back. Click a gate to see its transistors.",
  aoi: "The top transistors turn on when their input is 0 and connect the output to 1. The bottom ones turn on when their input is 1 and pull it down to 0. A and B are in a line, so it takes both of them, or C by itself, to reach 0. The dots show what’s driving the output. Click the schematic to see its layout.",
  nand: "The top transistors turn on when their input is 0 and connect the output to 1. The bottom ones turn on when their input is 1. They’re in a line, so both have to be on to pull the output down to 0. The dots show what’s driving the output. Click the schematic to see its layout.",
  inverter: "The top transistor turns on when the input is 0 and connects the output to 1. The bottom one turns on when the input is 1 and pulls the output down to 0. Only one is ever on, and the dots show which is driving the output. Click the schematic to see its layout.",
  layout: "A simplified version of how the gate looks on the chip, from above. Every place the poly crosses the diffusion is a transistor, lit up when it’s on. The top ones are P+ diffusion in an N-well, and the bottom ones are N+ in a P-well. Metal connects them to power, ground and the output. Click an input to flip it, or a layer to hide it.",
};

export function AdderDemo() {
  const [[a, b], setInputs] = useState([23283, 11341]);
  const [depth, setDepth] = useState(0);
  const [cell, setCell] = useState<Cell>(defaultBlack);
  const [gate, setGate] = useState<Gate>("merge");
  // Inputs flipped while zoomed in. They reset on the way back out so the adder stays correct.
  const [cellFlips, setCellFlips] = useState<number[]>([]);
  const [gateFlips, setGateFlips] = useState<number[]>([]);
  const [hiddenLayers, setHiddenLayers] = useState<Layer[]>([]);
  const figure = useRef<HTMLElement>(null);
  const refocus = useRef(false);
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

  const { generate, propagate } = levels[cell.level - 1];
  const below = cell.bit - spanOf(cell);
  const cellInputs = [generate[cell.bit], propagate[cell.bit], generate[below], propagate[below]]
    .map((value, i) => value !== cellFlips.includes(i));
  const solved = solveCell(cellInputs);
  const gateInputs = solved[gate].inputs.map((value, i) => value !== gateFlips.includes(i));
  const grey = isGrey(cell);
  const kind = kindOf(gate);
  const [g, p, lowG, lowP] = cellInputs.map(Number);
  const [inA, inB, inC] = gateInputs.map(Number);
  const logic = { inverter: `not ${inA}`, nand: `not (${inA} and ${inB})`, aoi: `not ((${inA} and ${inB}) or ${inC})` }[kind];
  const readout = depth >= 3
    ? `${logic} = ${+gateOutput(kind, gateInputs)}`
    : `G = ${g} or (${p} and ${lowG}) = ${+solved.carry.out}${grey ? "" : `\nP = ${p} and ${lowP} = ${+solved.keep.out}`}`;
  const caption = (["adder", grey ? "grey" : "black", "gates", kind, "layout"] as const)[depth];

  function pickCell(next: Cell) {
    if (sameCell(next, cell)) return;
    setCell(next);
    setCellFlips([]);
    setGate("merge");
  }
  function zoom(next: number) {
    if (next === depth) return;
    // The control that was used is about to go inert, so its focus moves to the breadcrumb.
    refocus.current = !!figure.current?.contains(document.activeElement);
    setDepth(next);
    if (next === 0) setCellFlips([]);
    if (next < 3) setGateFlips([]);
  }
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    figure.current?.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true });
  }, [depth, cell]);

  function stepButton(index: number, target?: Cell) {
    const selected = !target || isGrey(target) === grey;
    return (
      <button type="button" data-path={selected && index <= depth}
        aria-current={selected && index === depth ? "step" : undefined}
        onClick={() => {
          if (target && !selected) pickCell(target);
          zoom(index);
        }}>
        {target ? cellName(target) : steps[index]}
      </button>
    );
  }

  const flip = <T,>(entry: T) => (entries: T[]) => entries.includes(entry) ? entries.filter(other => other !== entry) : [...entries, entry];
  function moveCell(event: KeyboardEvent<SVGSVGElement>) {
    const next = nextCell(cell, event.key);
    if (!next) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll<SVGGElement>("[role=button]")[cells.findIndex(entry => sameCell(entry, next))]?.focus();
  }

  return (
    <figure ref={figure} tabIndex={-1} className={styles.adder} aria-label="Interactive 16-bit Kogge-Stone adder"
      onKeyDown={event => {
        if (event.key !== "Escape" || depth === 0) return;
        // Escape would otherwise leave the project.
        event.stopPropagation();
        if (!event.repeat) zoom(depth - 1);
      }}>
      <nav className={styles.steps} aria-label="Zoom level">
        {steps.map((step, index) => (
          <span key={step} data-reached={index <= depth}>
            {step === "Cell" ? <>{stepButton(index, defaultBlack)}{stepButton(index, defaultGrey)}</> : stepButton(index)}
          </span>
        ))}
      </nav>
      <div className={styles.frame}>
        <Scene index={0} depth={depth} focus={topFocus(cell)}>
          <Row name="A" value={a} onChange={value => setInputs([value, b])} />
          <Row name="B" value={b} onChange={value => setInputs([a, value])} />
          <svg viewBox="0 0 510 204" fill="none" stroke="currentColor" role="group" onKeyDown={moveCell}
            aria-label="Black and grey cells. Use the arrow keys to move and Enter to zoom in.">
            <path opacity=".2" d={wires.map(wire => wire.path).join("")} />
            {/* A new key replays the carries from the top. */}
            <g key={`${a} ${b}`}>
              {wires.filter(wire => wire.lit).map(({ path, level }) => (
                <path key={path} className={styles.lit} d={path} style={{ animationDelay: `${level * .13}s` }} />
              ))}
              {levels.map(({ generate }, level) => generate.map((lit, i) => {
                const node = { level, bit: i };
                const joins = cells.some(entry => sameCell(entry, node));
                const kind = !joins ? styles.node : isGrey(node) ? styles.grey : styles.black;
                const delay = { animationDelay: `${level * .13 + .06}s` };
                return (
                  <g key={`${level} ${i}`}>
                    {/* The ring sits under its cell so the glow doesn't tint the black or grey. */}
                    {lit && joins && <circle className={`${styles.lit} ${styles.ring}`} cx={column(i)} cy={row(level)} r="7" style={delay} />}
                    <circle className={kind} cx={column(i)} cy={row(level)} r={joins ? 6 : 3.5} />
                    {lit && !joins && <circle className={`${styles.lit} ${styles.carry}`} cx={column(i)} cy={row(level)} r="4.5" style={delay} />}
                  </g>
                );
              }))}
            </g>
            {cells.map(entry => {
              const { level, bit } = entry;
              return (
                <Hotspot key={`${level} ${bit}`} className={styles.pick} label={`${cellName(entry)}, row ${level}, bit ${bit}`}
                  tabIndex={sameCell(entry, cell) ? 0 : -1} onFocus={() => pickCell(entry)}
                  onPress={() => { pickCell(entry); zoom(1); }}>
                  <rect x={column(bit) - 15} y={row(level) - 18} width="30" height="36" />
                  <circle cx={column(bit)} cy={row(level)} r="11" />
                </Hotspot>
              );
            })}
          </svg>
          <div className={`${styles.row} ${styles.partial}`} aria-hidden="true">
            {[width, ...bits].map(bit => <span key={bit}>{bitOf(a ^ b, bit)}</span>)}
          </div>
          <div className={`${styles.row} ${styles.sum}`} aria-hidden="true">
            {[width, ...bits].map(bit => <span key={bit} data-on={!!bitOf(sum, bit)}>{bitOf(sum, bit)}</span>)}
          </div>
        </Scene>
        <Scene key={`cell ${cell.level} ${cell.bit}`} index={1} depth={depth} from={topFocus(cell)} focus={cellFocus}>
          <CellScene cell={cell} inputs={cellInputs} onFlip={input => setCellFlips(flip(input))} onZoom={() => zoom(2)} />
        </Scene>
        <Scene key={`gates ${cell.level} ${cell.bit}`} index={2} depth={depth} from={cellFocus} focus={gateFocus(cell, gate)}>
          <GateScene cell={cell} inputs={cellInputs} onFlip={input => setCellFlips(flip(input))}
            onZoom={next => { setGate(next); zoom(3); }} />
        </Scene>
        <Scene key={`transistors ${cell.level} ${cell.bit} ${gate}`} index={3} depth={depth} from={gateFocus(cell, gate)} focus={transistorFocus}>
          <TransistorScene kind={kind} inputs={gateInputs} onFlip={input => setGateFlips(flip(input))} onZoom={() => zoom(4)} />
        </Scene>
        <Scene index={4} depth={depth} from={transistorFocus}>
          <LayoutScene kind={kind} inputs={gateInputs} hidden={hiddenLayers} onFlip={input => setGateFlips(flip(input))}
            onLayer={layer => setHiddenLayers(flip(layer))} />
        </Scene>
        {depth >= 3 && <span className={styles.gateLabel}>{gateLabels[gate]}</span>}
      </div>
      <div className={styles.actions}>
        <div inert={depth !== 0}>
          <output>{a.toLocaleString("en-US")} + {b.toLocaleString("en-US")} = {sum.toLocaleString("en-US")}</output>
          <div className={styles.buttons}>
            <button className="control" type="button" onClick={() => setInputs([65535, 1])}>Longest carry</button>
            <button className="control" type="button"
              onClick={() => setInputs([Math.floor(Math.random() * 65536), Math.floor(Math.random() * 65536)])}>Random</button>
            <button className="control" type="button" onClick={() => zoom(1)}>Zoom in</button>
          </div>
        </div>
        <div inert={depth === 0}>
          <output>{readout}</output>
          <div className={styles.buttons}>
            <button className="control" type="button" onClick={() => zoom(depth - 1)}>Zoom out</button>
            {depth < steps.length - 1 && <button className="control" type="button" onClick={() => zoom(depth + 1)}>Zoom in</button>}
          </div>
        </div>
      </div>
      <figcaption>
        {Object.entries(captions).map(([key, text]) => (
          <span key={key} inert={key !== caption}>{text}</span>
        ))}
      </figcaption>
    </figure>
  );
}
