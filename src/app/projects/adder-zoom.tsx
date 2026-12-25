import type { KeyboardEvent, ReactNode } from "react";
import styles from "./adder-zoom.module.css";

// The zoomed-in levels of the adder demo. Every scene draws on the same 510 × 320 canvas.
const size = { width: 510, height: 320 };

export type Point = { x: number; y: number };
export type Cell = { level: number; bit: number };
// The gates of the Lab 2 cells: an AOI and an inverter make G, a NAND and an inverter make P.
export type Gate = "merge" | "carry" | "both" | "keep";
export type GateKind = "aoi" | "nand" | "inverter";
type Pin = { label: string; value: boolean };

export const spanOf = ({ level }: Cell) => 2 ** (level - 1);
// A grey cell's group already reaches bit 0, so it has no use for P.
export const isGrey = (cell: Cell) => cell.bit < 2 * spanOf(cell);
export const cellName = (cell: Cell) => isGrey(cell) ? "Grey cell" : "Black cell";

const rangeName = (high: number, low: number) => high === low ? `${high}` : `${high}:${low}`;

function rangesOf(cell: Cell) {
  const span = spanOf(cell);
  const upper = { high: cell.bit, low: cell.bit - span + 1 };
  const lower = { high: cell.bit - span, low: Math.max(0, cell.bit - 2 * span + 1) };
  return { upper, lower };
}

// Inputs are G and P of the upper group, then G and P of the lower group.
export function solveCell(inputs: boolean[]) {
  const [g, p, lowG, lowP] = inputs;
  const merged = !(g || (p && lowG));
  const kept = !(p && lowP);
  const gates: Record<Gate, { inputs: boolean[]; out: boolean }> = {
    merge: { inputs: [p, lowG, g], out: merged },
    carry: { inputs: [merged], out: !merged },
    both: { inputs: [p, lowP], out: kept },
    keep: { inputs: [kept], out: !kept },
  };
  return gates;
}

export function gateOutput(kind: GateKind, [a, b, c]: boolean[]) {
  return kind === "aoi" ? !((a && b) || c) : kind === "nand" ? !(a && b) : !a;
}

function pinsOf(cell: Cell, inputs: boolean[]) {
  const { upper, lower } = rangesOf(cell);
  const [u, l, all] = [rangeName(upper.high, upper.low), rangeName(lower.high, lower.low), rangeName(upper.high, lower.low)];
  const names = [`G ${u}`, `P ${u}`, `G ${l}`, `P ${l}`];
  const { carry, keep } = solveCell(inputs);
  return {
    inputs: names.slice(0, isGrey(cell) ? 3 : 4).map((label, i) => ({ label, value: inputs[i] })),
    outputs: [{ label: `G ${all}`, value: carry.out }, { label: `P ${all}`, value: keep.out }].slice(0, isGrey(cell) ? 1 : 2),
  };
}

// Percentages of the frame, for the camera.
const toFocus = ({ x, y }: Point): Point => ({ x: 100 * x / size.width, y: 100 * y / size.height });
export const cellFocus = toFocus({ x: 255, y: 200 });
export const transistorFocus = toFocus({ x: 285, y: 150 });
export const gateFocus = (cell: Cell, gate: Gate) => {
  const { x, y } = gateSpots[gate];
  return toFocus({ x, y: y + gateShift(cell) });
};

export function Hotspot({ label, pressed, tabIndex = 0, className, onPress, children, ...rest }: {
  label: string; pressed?: boolean; tabIndex?: number; className?: string; onPress: () => void; onFocus?: () => void; children: ReactNode;
}) {
  function press(event: KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) onPress();
  }
  return (
    <g role="button" aria-label={label} aria-pressed={pressed} tabIndex={tabIndex} onClick={onPress} onKeyDown={press}
      className={`${styles.hotspot} ${className ?? ""}`} {...rest}>
      {children}
    </g>
  );
}

function Canvas({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className={styles.canvas} viewBox={`0 0 ${size.width} ${size.height}`} role="group" aria-label={label}
      fill="none" stroke="currentColor">
      {children}
    </svg>
  );
}

const Wire = ({ d, on }: { d: string; on: boolean }) => <path className={styles.wire} data-on={on} d={d} />;
const Joint = ({ x, y, on }: Point & { on: boolean }) => <circle className={styles.joint} data-on={on} cx={x} cy={y} r="3" />;

function PinBox({ x, y, label, value, align = "middle", onPress }: Point & Pin & {
  align?: "start" | "middle" | "end"; onPress?: () => void;
}) {
  const textX = align === "start" ? x - 15 : align === "end" ? x + 15 : x;
  const box = (
    <>
      <rect className={styles.pin} data-on={value} data-fixed={!onPress} x={x - 15} y={y - 13} width="30" height="26" />
      <text className={styles.value} data-on={value} x={x} y={y}>{+value}</text>
      <text className={styles.label} x={textX} y={y - 22} style={{ textAnchor: align }}>{label}</text>
    </>
  );
  if (!onPress) return <g>{box}</g>;
  return (
    <Hotspot label={`${label} input`} pressed={value} onPress={onPress}>
      <rect className={styles.target} x={x - 26} y={y - 32} width="52" height="50" />
      {box}
    </Hotspot>
  );
}

export function CellScene({ cell, inputs, onFlip, onZoom }: {
  cell: Cell; inputs: boolean[]; onFlip: (input: number) => void; onZoom: () => void;
}) {
  const grey = isGrey(cell);
  const { upper, lower } = rangesOf(cell);
  const pins = pinsOf(cell, inputs);
  const bitX = (bit: number) => 40 + 27 * (15 - bit);
  const inputX = grey ? [90, 185, 372] : [90, 185, 325, 420];
  const outputX = grey ? [255] : [215, 295];
  return (
    <Canvas label={cellName(cell)}>
      <text className={styles.label} x="32" y="24" style={{ textAnchor: "end" }}>15</text>
      <text className={styles.label} x="478" y="24" style={{ textAnchor: "start" }}>0</text>
      {Array.from({ length: 16 }, (_, bit) => (
        <rect key={bit} className={styles.bit} x={bitX(bit)} y="14" width="23" height="20"
          data-group={bit <= upper.high && bit >= upper.low ? "upper" : bit <= lower.high && bit >= lower.low ? "lower" : undefined} />
      ))}
      {[{ ...upper, x: 137.5 }, { ...lower, x: 372.5 }].map(({ high, low, x }) => (
        <path key={x} className={styles.bracket}
          d={`M${bitX(high)} 40H${bitX(low) + 23}M${(bitX(high) + bitX(low) + 23) / 2} 40L${x} 72M${x - 68} 78V72H${x + 68}V78`} />
      ))}
      {pins.inputs.map(({ label, value }, i) => (
        <Wire key={label} on={value} d={`M${inputX[i]} 131L255 200`} />
      ))}
      {pins.outputs.map(({ label, value }, i) => (
        <Wire key={label} on={value} d={`M255 200L${outputX[i]} 281`} />
      ))}
      <Hotspot label={`Look inside the ${cellName(cell).toLowerCase()}`} onPress={onZoom}>
        <circle className={styles.cell} data-grey={grey} cx="255" cy="200" r="40" />
        <text className={styles.cellName} data-grey={grey} x="255" y="200">{grey ? "Grey" : "Black"}</text>
      </Hotspot>
      {pins.inputs.map((pin, i) => <PinBox key={pin.label} {...pin} x={inputX[i]} y={118} onPress={() => onFlip(i)} />)}
      {pins.outputs.map(({ label, value }, i) => (
        <g key={label}>
          <PinBox label="" value={value} x={outputX[i]} y={294} />
          <text className={styles.label} x={outputX[i] + (i || grey ? 23 : -23)} y="294"
            style={{ textAnchor: i || grey ? "start" : "end" }}>{label}</text>
        </g>
      ))}
    </Canvas>
  );
}

export const gateLabels: Record<Gate, string> = {
  merge: "AOI21",
  carry: "INV",
  both: "NAND2",
  keep: "INV",
};
const gateSpots: Record<Gate, Point & { kind: GateKind; name: string }> = {
  merge: { x: 215, y: 110, kind: "aoi", name: "And-or-invert gate that merges the carries" },
  carry: { x: 350, y: 110, kind: "inverter", name: "Inverter that makes the group G" },
  both: { x: 200, y: 255, kind: "nand", name: "NAND of both P inputs" },
  keep: { x: 350, y: 255, kind: "inverter", name: "Inverter that makes the group P" },
};
const gateShift = (cell: Cell) => isGrey(cell) ? 40 : 0;
export const kindOf = (gate: Gate) => gateSpots[gate].kind;

function GateSymbol({ kind, x, y }: Point & { kind: GateKind }) {
  const body = {
    aoi: `M${x - 40} ${y - 4}H${x - 28}A14 14 0 0 1 ${x - 28} ${y + 24}H${x - 40}Z`
      + `M${x - 20} ${y - 24}Q${x - 8} ${y} ${x - 20} ${y + 24}Q${x + 14} ${y + 24} ${x + 28} ${y}Q${x + 14} ${y - 24} ${x - 20} ${y - 24}Z`,
    nand: `M${x - 22} ${y - 22}H${x}A22 22 0 0 1 ${x} ${y + 22}H${x - 22}Z`,
    inverter: `M${x - 18} ${y - 18}L${x + 14} ${y}L${x - 18} ${y + 18}Z`,
  }[kind];
  return (
    <>
      <path className={styles.gate} d={body} />
      <circle className={styles.gate} cx={x + { aoi: 33, nand: 27, inverter: 19 }[kind]} cy={y} r="5" />
    </>
  );
}

export function GateScene({ cell, inputs, onFlip, onZoom }: {
  cell: Cell; inputs: boolean[]; onFlip: (input: number) => void; onZoom: (gate: Gate) => void;
}) {
  const grey = isGrey(cell);
  const pins = pinsOf(cell, inputs);
  const gates = solveCell(inputs);
  const [g, p, lowG, lowP] = inputs;
  const pinY = [60, 125, 195, 267];
  const names: Gate[] = grey ? ["merge", "carry"] : ["merge", "carry", "both", "keep"];
  return (
    <Canvas label={`Gates in the ${cellName(cell).toLowerCase()}`}>
      <g transform={`translate(0 ${gateShift(cell)})`}>
        <Wire on={g} d="M55 60H150V94H198" />
        <Wire on={p} d={`M55 125H130V112H175${grey ? "" : "M100 125V243H178"}`} />
        {!grey && <Joint x={100} y={125} on={p} />}
        <Wire on={lowG} d="M55 195H150V128H175" />
        <Wire on={gates.merge.out} d="M253 110H332" />
        <Wire on={gates.carry.out} d="M374 110H455" />
        {!grey && (
          <>
            <Wire on={lowP} d="M55 267H178" />
            <Wire on={gates.both.out} d="M232 255H332" />
            <Wire on={gates.keep.out} d="M374 255H455" />
          </>
        )}
        {names.map(gate => {
          const { x, y, kind, name } = gateSpots[gate];
          return (
            <Hotspot key={gate} label={`${name}, output ${+gates[gate].out}. Show its transistors`} onPress={() => onZoom(gate)}>
              <rect className={styles.target} x={x - (kind === "aoi" ? 46 : 28)} y={y - 30} width={kind === "aoi" ? 90 : 66} height="60" />
              <GateSymbol kind={kind} x={x} y={y} />
              <text className={styles.label} x={x} y={y - 40}>{gateLabels[gate]}</text>
            </Hotspot>
          );
        })}
        {pins.inputs.map((pin, i) => <PinBox key={pin.label} {...pin} x={40} y={pinY[i]} align="start" onPress={() => onFlip(i)} />)}
        {pins.outputs.map((pin, i) => <PinBox key={pin.label} {...pin} x={470} y={[110, 255][i]} align="end" />)}
      </g>
    </Canvas>
  );
}

function Transistor({ x, y, pmos, input, value }: Point & { pmos?: boolean; input: string; value: boolean }) {
  const on = pmos ? !value : value;
  return (
    <g className={styles.transistor} data-on={on}>
      <path className={styles.contact} d={`M${x} ${y - 30}V${y - 14}H${x - 10}M${x} ${y + 30}V${y + 14}H${x - 10}`} />
      <path className={styles.channel} d={`M${x - 10} ${y - 17}V${y + 17}`} />
      <path className={styles.contact} d={`M${x - 17} ${y - 12}V${y + 12}`} />
      {pmos && <circle className={styles.contact} cx={x - 22} cy={y} r="4" />}
      <Wire on={value} d={`M${x - (pmos ? 26 : 17)} ${y}H${x - 44}`} />
      <text className={styles.value} data-on={value} x={x - 53} y={y}>{input}</text>
      <text className={styles.state} x={x + 9} y={y}>{on ? "on" : "off"}</text>
    </g>
  );
}

const gateNames: Record<GateKind, string> = { aoi: "an and-or-invert gate", nand: "a NAND gate", inverter: "an inverter" };
const inputNames: Record<GateKind, string[]> = { aoi: ["A", "B", "C"], nand: ["A", "B"], inverter: ["A"] };

// The conducting paths, each drawn from a rail to the output.
function conducting(kind: GateKind, [a, b, c]: boolean[], paths: Record<string, string>) {
  const on = kind === "inverter" ? { upA: !a, downA: a }
    : kind === "nand" ? { upA: !a, upB: !b, downAB: a && b }
    : { upA: !a && !c, upB: !b && !c, downAB: a && b, downC: c };
  return Object.entries(on).filter(([, lit]) => lit).map(([name]) => paths[name]);
}

const schematicPaths: Record<GateKind, Record<string, string>> = {
  inverter: { upA: "M290 35V150H440", downA: "M290 290V150H440" },
  nand: { upA: "M220 35V150H440", upB: "M350 35V150H440", downAB: "M285 290V150H440" },
  aoi: { upA: "M220 22V84H275V150H440", upB: "M330 22V84H275V150H440", downAB: "M240 285V150H440", downC: "M350 285V150H440" },
};

export function TransistorScene({ kind, inputs, onFlip, onZoom }: {
  kind: GateKind; inputs: boolean[]; onFlip: (input: number) => void; onZoom: () => void;
}) {
  const [a, b, c] = inputs;
  const out = gateOutput(kind, inputs);
  const [top, bottom] = kind === "aoi" ? [22, 285] : [35, 290];
  // The wire between A or B and C floats high unless C alone connects it to a low output.
  const middle = !a || !b || out;
  return (
    <Canvas label={`Transistors in ${gateNames[kind]}`}>
      <Hotspot label="Show its layout" className={styles.schematic} onPress={onZoom}>
      <rect className={styles.target} x="104" y="6" width="394" height="308" />
      <Wire on d={`M150 ${top}H420`} />
      <Wire on={false} d={`M150 ${bottom}H420`} />
      <text className={styles.label} x="428" y={top} style={{ textAnchor: "start" }}>1 (VDD)</text>
      <text className={styles.label} x="428" y={bottom} style={{ textAnchor: "start" }}>0 (GND)</text>
      {kind === "inverter" && (
        <>
          <Wire on d="M290 35V62" />
          <Wire on={out} d="M290 122V190M290 150H455" />
          <Wire on={false} d="M290 250V290" />
          <Joint x={290} y={150} on={out} />
          <Transistor x={290} y={92} pmos input="A" value={a} />
          <Transistor x={290} y={220} input="A" value={a} />
        </>
      )}
      {kind === "nand" && (
        <>
          <Wire on d="M220 35V62M350 35V62" />
          <Wire on={out} d="M220 122V150H455M350 122V150M285 150V155" />
          <Wire on={false} d="M285 275V290" />
          <Joint x={285} y={150} on={out} />
          <Joint x={350} y={150} on={out} />
          <Transistor x={220} y={92} pmos input="A" value={a} />
          <Transistor x={350} y={92} pmos input="B" value={b} />
          <Transistor x={285} y={185} input="A" value={a} />
          <Transistor x={285} y={245} input="B" value={b} />
        </>
      )}
      {kind === "aoi" && (
        <>
          <Wire on={middle} d="M220 82V84H330V82" />
          <Wire on={out} d="M275 144V150M240 150H455M350 150V180" />
          <Wire on={false} d="M240 270V285M350 240V285" />
          <Joint x={275} y={84} on={middle} />
          <Joint x={275} y={150} on={out} />
          <Joint x={350} y={150} on={out} />
          <Transistor x={220} y={52} pmos input="A" value={a} />
          <Transistor x={330} y={52} pmos input="B" value={b} />
          <Transistor x={275} y={114} pmos input="C" value={c} />
          <Transistor x={240} y={180} input="A" value={a} />
          <Transistor x={240} y={240} input="B" value={b} />
          <Transistor x={350} y={210} input="C" value={c} />
        </>
      )}
      {conducting(kind, inputs, schematicPaths[kind]).map(path => <path key={path} className={styles.flow} d={path} />)}
      <PinBox label="Out" value={out} x={470} y={150} align="end" />
      </Hotspot>
      {inputNames[kind].map((label, i) => (
        <PinBox key={label} label={label} value={inputs[i]} x={55} y={{ inverter: [156], nand: [122, 210], aoi: [82, 160, 238] }[kind][i]}
          onPress={() => onFlip(i)} />
      ))}
    </Canvas>
  );
}

// Layouts drawn on a grid of diffusion contacts, with a poly gate halfway between each pair.
export type Layer = "nwell" | "pwell" | "diffusion" | "poly" | "contact" | "metal";
const layers: [Layer, string][] = [
  ["metal", "Metal"], ["contact", "Contacts"], ["poly", "Poly"], ["diffusion", "Diffusion"], ["nwell", "N-well"], ["pwell", "P-well"],
];
const pitch = 80;
const p = { top: 72, height: 62, middle: 103 };
const n = { top: 208, height: 36, middle: 226 };
const outY = 184;

type Layout = {
  start: number;
  // Contacts in each strip of diffusion, by column. A gap is diffusion shared by two transistors.
  up: number[];
  down: number[];
  metal: (x: (column: number) => number) => string;
  paths: (x: (column: number) => number) => Record<string, string>;
};
const layouts: Record<GateKind, Layout> = {
  inverter: {
    start: 270, up: [0, 1], down: [0, 1],
    metal: x => `M${x(0)} 37V${p.middle}M${x(0)} 283V${n.middle}M${x(1)} ${p.middle}V${n.middle}M${x(1)} ${outY}H462`,
    paths: x => ({
      upA: `M${x(0)} 37V${p.middle}H${x(1)}V${outY}H450`,
      downA: `M${x(0)} 283V${n.middle}H${x(1)}V${outY}H450`,
    }),
  },
  nand: {
    start: 230, up: [0, 1, 2], down: [0, 2],
    metal: x => `M${x(0)} 37V${p.middle}M${x(2)} 37V${p.middle}M${x(0)} 283V${n.middle}M${x(1)} ${p.middle}V${outY}H462M${x(2)} ${outY}V${n.middle}`,
    paths: x => ({
      upA: `M${x(0)} 37V${p.middle}H${x(1)}V${outY}H450`,
      upB: `M${x(2)} 37V${p.middle}H${x(1)}V${outY}H450`,
      downAB: `M${x(0)} 283V${n.middle}H${x(2)}V${outY}H450`,
    }),
  },
  aoi: {
    start: 190, up: [0, 1, 2, 3], down: [0, 2, 3],
    metal: x => `M${x(1)} 37V${p.middle - 12}M${x(0)} ${p.middle + 12}H${x(2)}M${x(3)} ${p.middle}V${outY}M${x(2)} ${n.middle}V${outY}H462`
      + `M${x(0)} 283V${n.middle}M${x(3)} 283V${n.middle}`,
    paths: x => ({
      upA: `M${x(1)} 37V${p.middle - 12}H${x(0)}V${p.middle + 12}H${x(2)}V${p.middle}H${x(3)}V${outY}H450`,
      upB: `M${x(1)} 37V${p.middle - 12}H${x(2)}V${p.middle}H${x(3)}V${outY}H450`,
      downAB: `M${x(0)} 283V${n.middle}H${x(2)}V${outY}H450`,
      downC: `M${x(3)} 283V${n.middle}H${x(2)}V${outY}H450`,
    }),
  },
};

export function LayoutScene({ kind, inputs, hidden, onFlip, onLayer }: {
  kind: GateKind; inputs: boolean[]; hidden: Layer[]; onFlip: (input: number) => void; onLayer: (layer: Layer) => void;
}) {
  const { start, up, down, metal, paths } = layouts[kind];
  const names = inputNames[kind];
  const x = (column: number) => start + pitch * column;
  const gateX = (input: number) => x(input) + pitch / 2;
  const left = start - 20, width = pitch * names.length + 40;
  const show = (layer: Layer) => !hidden.includes(layer);
  // The AOI's upper contacts step up and down so its two metal wires can pass each other.
  const contactY = (column: number) => kind !== "aoi" || column === 3 ? p.middle : column === 1 ? p.middle - 12 : p.middle + 12;
  const contacts = [
    ...up.map(column => ({ x: x(column), y: contactY(column) })),
    ...down.map(column => ({ x: x(column), y: n.middle })),
  ];
  return (
    <Canvas label={`Layout of ${gateNames[kind]}`}>
      {show("nwell") && <rect className={styles.nwell} x={left - 10} y="56" width={width + 20} height="92" />}
      {show("pwell") && <rect className={styles.pwell} x={left - 10} y="196" width={width + 20} height="62" />}
      {show("diffusion") && [{ ...p, name: "P+", kind: styles.pdiff }, { ...n, name: "N+", kind: styles.ndiff }].map(({ top, height, name, kind }) => (
        <g key={name}>
          <rect className={kind} x={left} y={top} width={width} height={height} />
          <text className={styles.label} x={left + width + 24} y={top + height / 2}>{name}</text>
        </g>
      ))}
      {show("poly") && names.map((name, i) => <path key={name} className={styles.poly} d={`M${gateX(i)} 60V256`} />)}
      {show("poly") && show("diffusion") && names.map((name, i) => [p, n].map(strip => {
        const on = strip === p ? !inputs[i] : inputs[i];
        return <rect key={name + strip.top} className={styles.crossing} data-on={on} x={gateX(i) - 7} y={strip.top} width="14" height={strip.height} />;
      }))}
      {show("metal") && (
        <>
          <g className={styles.metal}>
            <path d={metal(x)} />
            <path className={styles.rail} d="M165 37H455M165 283H455" />
          </g>
          <text className={styles.rails} x="310" y="37">VDD</text>
          <text className={styles.rails} x="310" y="283">GND</text>
        </>
      )}
      {show("contact") && contacts.map(({ x, y }) => (
        <path key={`${x} ${y}`} className={styles.contactCut} d={`M${x - 5} ${y - 5}h10v10h-10zl10 10m0 -10l-10 10`} />
      ))}
      {conducting(kind, inputs, paths(x)).map(path => <path key={path} className={`${styles.flow} ${styles.layoutFlow}`} d={path} />)}
      {names.map((name, i) => (
        <Hotspot key={name} label={`${name} input`} pressed={inputs[i]} onPress={() => onFlip(i)}>
          <rect className={styles.target} x={gateX(i) - 30} y="142" width="46" height="34" />
          <rect className={styles.pin} data-on={inputs[i]} x={gateX(i) - 12} y="147" width="24" height="24" />
          <text className={styles.value} data-on={inputs[i]} x={gateX(i)} y="159">{+inputs[i]}</text>
          <text className={styles.label} x={gateX(i) - 21} y="159">{name}</text>
        </Hotspot>
      ))}
      <PinBox label="Out" value={gateOutput(kind, inputs)} x={478} y={outY} align="end" />
      {layers.map(([layer, name], i) => (
        <Hotspot key={layer} label={`${name} layer`} pressed={show(layer)} className={styles.layer} onPress={() => onLayer(layer)}>
          <rect className={styles.target} x="10" y={58 + 36 * i} width="128" height="32" />
          {layer === "diffusion" ? (
            // Half of each color, since this toggles both.
            <>
              <path className={styles.pdiff} d={`M18 ${66 + 36 * i}h16l-16 16Z`} />
              <path className={styles.ndiff} d={`M34 ${66 + 36 * i}v16h-16Z`} />
            </>
          ) : (
            <rect className={styles[layer === "contact" ? "contactCut" : `${layer}Swatch`]} x="18" y={66 + 36 * i} width="16" height="16" />
          )}
          <text className={styles.label} x="42" y={74 + 36 * i} style={{ textAnchor: "start" }}>{name}</text>
        </Hotspot>
      ))}
    </Canvas>
  );
}
