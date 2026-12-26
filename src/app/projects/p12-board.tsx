import { useState } from "react";
import styles from "./p12-board.module.css";

const devices = [
  {
    name: "Boot flash",
    transform: "scale(1 1)",
    description: "I wired up the flash that holds U-Boot and the Linux kernel. Once Linux starts, it loads the main filesystem from UFS.",
  },
  {
    name: "UFS storage",
    transform: "translate(480 0) scale(-1 1)",
    description: "Our filesystem used 512-byte blocks. I made the block size configurable in QEMU and connected the UFS controller to the BMC.",
  },
  {
    name: "Power",
    transform: "translate(0 320) scale(1 -1)",
    description: "I modeled a power sequencer on the I²C bus so the firmware could identify the chip and check the state of all 24 power rails.",
  },
  {
    name: "FSI link",
    transform: "translate(480 320) scale(-1 -1)",
    description: "I connected both FSI controllers to the BMC and modeled the CFAM-S on the processor side, including its mailbox for exchanging data.",
  },
];

export function P12Board() {
  const [selected, setSelected] = useState<number | null>(null);
  const overview = selected === null;
  const highlighted = (index: number) => overview || selected === index;
  return (
    <figure className={styles.board} aria-label="POWER12 BMC hardware emulated in QEMU">
      <div className={styles.layout}>
        <svg viewBox="0 0 480 320" fill="none" stroke="currentColor" aria-hidden="true">
          {devices.map(({ name, transform }, index) => (
            <g key={name} transform={transform}>
              <circle cx="14" cy="14" r="4" opacity=".45" />
              <path opacity=".3" d="M48 76v30l46 46h44m-76-76v28l36 36h18M174 38h25l22 22v42m-47-50h22l15 15v35" />
              <circle cx="138" cy="152" r="2.5" />
              <circle cx="116" cy="140" r="2.5" />
              <g opacity={highlighted(index) ? 1 : .38}>
                <path d="M88 76v26l40 40h60M104 76v20l30 30h54" />
                <path d="M96 76v23l35 35h57" strokeWidth="2" />
                {highlighted(index) && (
                  <path className={styles.signal} pathLength="100" d="M96 76v23l35 35h57" />
                )}
              </g>
            </g>
          ))}
          {[0, 90, 180, 270].map(angle => (
            <path key={angle} transform={`rotate(${angle} 240 160)`} d="M194 104h92" strokeWidth="9" strokeDasharray="4 4" opacity=".75" />
          ))}
          <rect x="188" y="108" width="104" height="104" rx="4" className={styles.chip} />
          <rect x="195" y="115" width="90" height="90" rx="2" opacity=".45" />
          <circle cx="203" cy="123" r="2" fill="currentColor" />
          <g textAnchor="middle" stroke="none" fill="currentColor">
            <text x="240" y="153" fontSize="16">POWER12</text>
            <text x="240" y="179" fontSize="25">BMC</text>
          </g>
        </svg>
        <button className={styles.center} type="button" aria-pressed={overview}
          aria-label="POWER12 BMC – show all connections" onClick={() => setSelected(null)} />
        {devices.map(({ name }, index) => (
          <button key={name} type="button" className={styles.device}
            aria-pressed={selected === index} data-highlighted={highlighted(index)}
            onClick={() => setSelected(index)}>
            {name}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <span aria-hidden={!overview}>
          I connected these four parts in QEMU so the BMC firmware could boot without a physical board. Select a component to see how it works.
        </span>
        {devices.map(({ name, description }, index) => (
          <span key={name} aria-hidden={selected !== index}>{description}</span>
        ))}
      </figcaption>
    </figure>
  );
}
