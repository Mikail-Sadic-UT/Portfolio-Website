import { useEffect, useState } from "react";
import circuit from "./adder-zoom.module.css";
import styles from "./lab-demo.module.css";

const bits = [3, 2, 1, 0];
const maxSamples = 14;

type Controls = { data: boolean[]; write: boolean; readA: boolean; readB: boolean };
type Sample = Controls & { stored: boolean[]; portA: boolean[]; portB: boolean[] };

const word = (value: number) => [0, 1, 2, 3].map(bit => !!((value >> bit) & 1));
const zeros = word(0);
const blank: Sample = { data: word(0b0011), write: false, readA: false, readB: false, stored: zeros, portA: zeros, portB: zeros };

// While write is on, the inputs pass straight in. A port that isn't being read holds its last value.
function settle(previous: Sample, controls: Controls): Sample {
  const stored = controls.write ? controls.data : previous.stored;
  return {
    ...controls, stored,
    portA: controls.readA ? stored : previous.portA,
    portB: controls.readB ? stored : previous.portB,
  };
}

// The test from Lab 1 in 5 ns steps: write 0011, read it on both ports, then the same for 0101.
// The inputs change to 1000 in between to check that the cell ignores them.
const labTest: Controls[] = Array.from({ length: maxSamples }, (_, step) => ({
  data: word(step < 4 ? 0b0011 : step < 7 ? 0b1000 : 0b0101),
  write: step === 1 || step === 7,
  readA: step === 3 || step === 9,
  readB: step === 5 || step === 11,
}));

const Wire = ({ d, on }: { d: string; on: boolean }) => <path className={circuit.wire} data-on={on} d={d} />;

function Switch({ x, y, name, on, pmos, value }: { x: number; y: number; name: string; on: boolean; pmos?: boolean; value: boolean }) {
  return (
    <g className={circuit.transistor} data-on={on}>
      <path className={circuit.contact} d={`M${x - 28} ${y}H${x - 13}V${y - 9}M${x + 28} ${y}H${x + 13}V${y - 9}`} />
      <path className={circuit.channel} d={`M${x - 16} ${y - 9}H${x + 16}`} />
      <path className={circuit.contact} d={`M${x - 11} ${y - 16}H${x + 11}`} />
      {pmos && <circle className={circuit.contact} cx={x} cy={y - 21} r="4" />}
      <Wire on={value} d={`M${x} ${y - (pmos ? 25 : 16)}V${y - 36}`} />
      <text className={circuit.value} data-on={value} x={x} y={y - 47}>{name}</text>
    </g>
  );
}

function Inverter({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}>
      <path className={circuit.gate} d="M-20 -19L14 0L-20 19Z" />
      <circle className={circuit.gate} cx="19" cy="0" r="5" />
    </g>
  );
}

function CellCircuit({ bit, sample }: { bit: number; sample: Sample }) {
  const { write, readA, readB } = sample;
  const [input, stored, portA, portB] = [sample.data, sample.stored, sample.portA, sample.portB].map(values => values[bit]);
  const ends = [
    { x: 24, y: 150, label: "In", value: input },
    { x: 616, y: 90, label: "A", value: portA },
    { x: 616, y: 230, label: "B", value: portB },
  ];
  const flows = [
    write ? "M42 150H170" : "M170 150H335V245H170V150",
    readA && "M400 150H460V90H596",
    readB && "M400 150H460V230H596",
  ].filter(path => path !== false);
  return (
    <svg className={styles.circuit} viewBox="0 0 640 290" fill="none" stroke="currentColor" role="img"
      aria-label={`Bit ${bit} is ${write ? "being written" : "holding"} ${+stored}`}>
      <Wire on={input} d="M40 150H72" />
      <Wire on={stored} d="M128 150H220M170 150V245H182" />
      <Wire on={!stored} d="M264 150H380M335 150V245H310" />
      <Wire on={stored} d="M266 245H238M424 150H460M460 90V230M460 90H502M460 230H502" />
      <Wire on={portA} d="M558 90H600" />
      <Wire on={portB} d="M558 230H600" />
      <Switch x={100} y={150} name="Write" on={write} value={write} />
      <Switch x={210} y={245} name="Write" on={!write} value={write} pmos />
      <Switch x={530} y={90} name="Read A" on={readA} value={readA} />
      <Switch x={530} y={230} name="Read B" on={readB} value={readB} />
      <Inverter x={240} y={150} />
      <Inverter x={290} y={245} flip />
      <Inverter x={400} y={150} />
      {[[170, 150, stored], [335, 150, !stored], [460, 150, stored]].map(([x, y, on]) => (
        <circle key={+x} className={circuit.joint} data-on={!!on} cx={+x} cy={+y} r="3.5" />
      ))}
      {flows.map(path => <path key={path} className={circuit.flow} d={path} />)}
      {ends.map(({ x, y, label, value }) => (
        <g key={label}>
          <rect className={circuit.pin} data-on={value} data-fixed="true" x={x - 17} y={y - 14} width="34" height="28" />
          <text className={circuit.value} data-on={value} x={x} y={y}>{+value}</text>
          <text className={circuit.label} x={x} y={y - 27}>{label}</text>
        </g>
      ))}
    </svg>
  );
}

function Waveforms({ bit, samples }: { bit: number; samples: Sample[] }) {
  const traces: [string, (sample: Sample) => boolean][] = [
    ["In", sample => sample.data[bit]], ["Write", sample => sample.write], ["Stored", sample => sample.stored[bit]],
    ["Read A", sample => sample.readA], ["A", sample => sample.portA[bit]],
    ["Read B", sample => sample.readB], ["B", sample => sample.portB[bit]],
  ];
  const step = 40, height = 26;
  return (
    <svg className={styles.waves} viewBox={`0 0 640 ${traces.length * height + 4}`} fill="none" stroke="currentColor" aria-hidden="true">
      {traces.map(([name, read], row) => {
        const y = (sample: Sample) => row * height + (read(sample) ? 6 : 22);
        return (
          <g key={name}>
            <text className={circuit.label} x="68" y={row * height + 14}>{name}</text>
            <path opacity=".15" d={`M78 ${row * height + 22}H638`} />
            <path strokeWidth="1.8" d={samples.map((sample, i) => `${i ? "V" : "M78 "}${y(sample)}H${78 + (i + 1) * step}`).join("")} />
          </g>
        );
      })}
    </svg>
  );
}

export function MemoryDemo() {
  const [samples, setSamples] = useState([blank]);
  const [bit, setBit] = useState(0);
  // The next step of the lab test while it plays.
  const [testStep, setTestStep] = useState<number | null>(null);
  const now = samples[samples.length - 1];
  const { data, write, readA, readB } = now;

  useEffect(() => {
    if (testStep === null) return;
    const timer = setTimeout(() => {
      setSamples(current => [...current, settle(current[current.length - 1], labTest[testStep])]);
      setTestStep(testStep + 1 < labTest.length ? testStep + 1 : null);
    }, 750);
    return () => clearTimeout(timer);
  }, [testStep]);

  function change(controls: Partial<Controls>) {
    setTestStep(null);
    setSamples(current => {
      const last = current[current.length - 1];
      return [...current, settle(last, { data: last.data, write: last.write, readA: last.readA, readB: last.readB, ...controls })].slice(-maxSamples);
    });
  }
  function startTest() {
    setSamples([settle(blank, labTest[0])]);
    setTestStep(1);
  }

  const status = write
    ? "Writing. The loop is open, so the input goes straight in."
    : "Holding. The two inverters keep each other in place.";
  const rows: [string, boolean[]][] = [["Stored", now.stored], ["Port A", now.portA], ["Port B", now.portB]];

  return (
    <figure className={styles.demo} aria-label="Interactive 4-bit memory cell">
      <div className={styles.frame}>
        <CellCircuit bit={bit} sample={now} />
        <Waveforms bit={bit} samples={samples} />
      </div>
      <div className={styles.panel}>
        <div className={styles.bits}>
          <div role="group" aria-label="Bit shown in the circuit">
            <span>Bit</span>
            {bits.map(entry => (
              <button key={entry} type="button" aria-pressed={bit === entry} aria-label={`Show bit ${entry}`} onClick={() => setBit(entry)}>{entry}</button>
            ))}
          </div>
          <div role="group" aria-label="Input bits">
            <span>In</span>
            {bits.map(entry => (
              <button key={entry} type="button" className={styles.box} aria-pressed={data[entry]} aria-label={`Input bit ${entry}`}
                onClick={() => change({ data: data.map((value, i) => i === entry ? !value : value) })}>{+data[entry]}</button>
            ))}
          </div>
          {rows.map(([name, values]) => (
            <div key={name}>
              <span>{name}</span>
              {bits.map(entry => <b key={entry} data-on={values[entry]}>{+values[entry]}</b>)}
            </div>
          ))}
        </div>
        <div className={styles.controls}>
          <button className="control" type="button" aria-pressed={write} onClick={() => change({ write: !write })}>Write</button>
          <button className="control" type="button" aria-pressed={readA} onClick={() => change({ readA: !readA })}>Read A</button>
          <button className="control" type="button" aria-pressed={readB} onClick={() => change({ readB: !readB })}>Read B</button>
          <button className="control" type="button" onClick={startTest}>{testStep === null ? "Run lab test" : "Restart test"}</button>
        </div>
        <output>{status}</output>
        <figcaption>
          The circuit for one of the four bits in the cell above, made of 10 transistors. Two inverters in a loop hold the value, and a third one drives the two read ports. Set the input bits and turn Write on and off to store them, or run the same test I used in the lab.
        </figcaption>
      </div>
    </figure>
  );
}
