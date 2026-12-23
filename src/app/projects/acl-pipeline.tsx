import styles from "./project-sections.module.css";

type Point = [x: number, y: number];
type Layout = {
  name: string;
  size: Point;
  box: Point;
  // Title position and anchor keep clear of the lines in each layout.
  panels: { title: string; at: Point; size: Point; label: Point; end?: boolean; stacked?: boolean }[];
  boxes: Record<string, Point>;
  wires: string[];
  // Dotted lines go over the network.
  links: string[];
  notes: { text: string; at: Point }[];
  satellite: Point;
  satelliteLabel: Point;
  water: string;
};

const wide: Layout = {
  name: "wide",
  size: [922, 418],
  box: [110, 40],
  panels: [
    { title: "Recorder × 2", at: [1, 110], size: [412, 215], label: [20, 138], stacked: true },
    { title: "Cloud server", at: [500, 10], size: [420, 200], label: [520, 40] },
    { title: "Our end", at: [500, 290], size: [420, 115], label: [900, 320], end: true },
  ],
  boxes: {
    "Solar panels": [20, 160], Battery: [152, 160], Starlink: [284, 160],
    "GPS clock": [20, 260], "Audio capture": [152, 260], "Mini PC": [284, 260],
    Hydrophones: [152, 370],
    Server: [520, 60], "Pre-processor": [655, 60], "WAV files": [790, 60],
    Website: [655, 150], "Live view": [790, 150],
    Terminal: [520, 340], Download: [655, 340], Analysis: [790, 340],
  },
  wires: [
    "M130 180H152", "M262 180H284", "M207 200V230H310V260", "M130 280H152", "M262 280H284", "M355 260V200",
    "M207 370V300", "M630 80H655", "M765 80H790", "M845 100V150", "M815 100V125H725V150", "M585 100V170H655", "M765 360H790",
  ],
  links: ["M339 160V80H427", "M483 80H520", "M550 340V100", "M690 190V340", "M845 190V240H730V340"],
  notes: [{ text: "commands", at: [558, 255] }, { text: "recordings", at: [740, 262] }],
  satellite: [455, 80],
  satelliteLabel: [455, 112],
  water: "M20 346q12 -9 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0",
};

const tall: Layout = {
  name: "tall",
  size: [360, 682],
  box: [100, 36],
  panels: [
    { title: "Our end", at: [1, 1], size: [350, 92], label: [12, 25] },
    { title: "Cloud server", at: [1, 135], size: [350, 186], label: [12, 160] },
    { title: "Recorder × 2", at: [1, 410], size: [350, 180], label: [338, 437], end: true, stacked: true },
  ],
  boxes: {
    Terminal: [12, 42], Download: [125, 42], Analysis: [238, 42],
    Website: [125, 175], "Live view": [238, 175],
    Server: [12, 265], "Pre-processor": [125, 265], "WAV files": [238, 265],
    Starlink: [12, 450], Battery: [125, 450], "Solar panels": [238, 450],
    "Mini PC": [12, 535], "Audio capture": [125, 535], "GPS clock": [238, 535],
    Hydrophones: [125, 640],
  },
  wires: [
    "M225 60H238", "M112 283H125", "M225 283H238", "M288 265V211", "M258 265V238H195V211", "M62 265V193H125",
    "M238 468H225", "M125 468H112", "M155 486V511H90V535", "M45 535V486", "M125 553H112", "M238 553H225", "M175 640V571",
  ],
  links: ["M62 450V379", "M62 351V301", "M107 78V265", "M165 175V78", "M288 175V114H200V78"],
  notes: [{ text: "commands", at: [38, 118] }, { text: "recordings", at: [208, 106] }],
  satellite: [62, 365],
  satelliteLabel: [130, 369],
  water: "M12 616q12 -9 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0",
};

function Diagram({ name, size, box: [w, h], panels, boxes, wires, links, notes, satellite: [sx, sy], satelliteLabel, water }: Layout) {
  const arrow = `acl-arrow-${name}`;
  return (
    <svg className={styles[name]} viewBox={`0 0 ${size.join(" ")}`} role="img"
      aria-label="Pipeline diagram. Hydrophones feed the audio capture, timed by a GPS clock. A mini PC sends the audio over Starlink to a cloud server, which turns it into WAV files for a website and live view. From there we download and analyze it, and we can send commands back to the server.">
      <defs>
        <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 8 4 0 8Z" />
        </marker>
      </defs>
      {panels.map(({ title, at: [x, y], size: [pw, ph], label, end, stacked }) => (
        <g key={title}>
          {stacked && <rect className={styles.behind} x={x + 7} y={y + 7} width={pw} height={ph} rx="6" />}
          <rect className={styles.panel} x={x} y={y} width={pw} height={ph} rx="6" />
          <text className={styles.title} x={label[0]} y={label[1]} textAnchor={end ? "end" : undefined}>{title}</text>
        </g>
      ))}
      <path className={styles.water} d={water} />
      {wires.map(d => <path key={d} className={styles.wire} d={d} markerEnd={`url(#${arrow})`} />)}
      {links.map(d => <path key={d} className={styles.link} d={d} markerEnd={`url(#${arrow})`} />)}
      {Object.entries(boxes).map(([label, [x, y]]) => (
        <g key={label}>
          <rect className={styles.box} x={x} y={y} width={w} height={h} rx="4" />
          <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">{label}</text>
        </g>
      ))}
      <g className={styles.satellite}>
        <path d={`M${sx - 28} ${sy - 7}h16v14h-16zM${sx + 12} ${sy - 7}h16v14h-16z`} />
        <circle cx={sx} cy={sy} r="12" />
      </g>
      <text className={styles.note} x={satelliteLabel[0]} y={satelliteLabel[1]} textAnchor="middle">Satellite</text>
      {notes.map(({ text, at }) => <text key={text} className={styles.note} x={at[0]} y={at[1]}>{text}</text>)}
    </svg>
  );
}

export function AclPipeline() {
  return <div className={styles.pipeline}><Diagram {...wide} /><Diagram {...tall} /></div>;
}
