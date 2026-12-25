import type { StaticImageData } from "next/image";
import memory from "@/app/projects/vlsi-lab1-memory.webp";
import alu from "@/app/projects/vlsi-lab2-alu.webp";
import type { Project } from "@/app/projects/types";
import layout from "@/app/projects/vlsi-lab3-tinyml.webp";

export const vlsi: Project = {
  title: "VLSI",
  slug: "vlsi",
  date: "Fall 2026",
  subtitle: "45 nm chip design",
  summary: "Three chip design labs, from transistors to a TinyML accelerator.",
  cover: layout,
  demo: "vlsi",
  context: "ECE 460R",
  paragraphs: [
    "These are the three labs from my VLSI class, all in a 45 nm process. They went from drawing individual transistors, to building an ALU out of gates, to connecting an accelerator to a processor.",
  ],
};

// The memory and accelerator demos are hidden for now. Add demo: "memory" or demo: "accelerator" to a lab to show one.
type Lab = { title: string; image: StaticImageData; alt: string; wide?: boolean; demo?: "memory" | "accelerator"; paragraphs: string[] };

export const labs: Lab[] = [
  {
    title: "Lab 1: Memory cell layout",
    image: memory,
    alt: "Layout of the 4-bit memory cell with rulers, 6.98 µm long and 0.965 µm tall",
    wide: true,
    paragraphs: [
      "For the first lab I drew a 4-bit memory cell by hand, transistor by transistor. The goal was to make it as small as possible without breaking any of the spacing rules. I laid out two bits so they could share as much as possible, then mirrored them to get all four. It ended up at 6.98 × 0.965 µm (top 5% of the class in a competition for the smallest area).",
      "After that I simulated the slowest path through a 1K memory, with the wire delays included. That read took 0.389 ns.",
    ],
  },
  {
    title: "Lab 2: 16-bit ALU",
    image: alu,
    alt: "Top-level schematic of the 16-bit ALU, with the adder, shifter, logic and comparison units feeding a result mux",
    paragraphs: [
      "This one does adding, subtracting, logic, comparisons and shifts. We only got five basic cells to build with, and I placed and wired all the gates by hand. The adder is a Kogge-Stone, which works out the carries in parallel instead of waiting for them to ripple through.",
      "Most of the work was making it faster. I got the slowest path from 1.20 ns down to 0.47 ns, mostly by splitting up heavily loaded signals and working out the shifter’s error flag separately from the shift itself. With the real wiring added in, it came out to 0.88 ns. It passed all 110 tests.",
    ],
  },
  {
    title: "Lab 3: Putting it all together",
    image: layout,
    alt: "Routed layout of the TinyML accelerator, bus and clock unit",
    paragraphs: [
      "The last lab was a small machine learning accelerator hooked up to an ARM processor. The accelerator does dot products, multiplying four pairs of numbers every clock cycle and keeping a running total.",
      "We were given the ARM core, and I wrote the accelerator, the Wishbone bus between them and the clock unit in Verilog. If the ARM sends data faster than the accelerator can take it, the clock unit pauses the ARM until there’s room.",
      "In simulation, the ARM ran a program that loaded the numbers, started the accelerator and read back the right answer. The layout here is everything except the ARM and its memory, at around 4,400 cells.",
    ],
  },
];
