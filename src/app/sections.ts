import { options, resetOption } from "./settings";
import { projectGroups } from "./projects/data";

export const contacts = [
  { name: "Email", description: "mikail.sadic@utexas.edu" },
  { name: "GitHub", description: "github.com/Mikail-Sadic-UT", href: "https://github.com/Mikail-Sadic-UT" },
  { name: "LinkedIn", description: "linkedin.com/in/mikail-sadic", href: "https://www.linkedin.com/in/mikail-sadic/" },
  { name: "Resume", description: "Mikail Sadic · Google Drive", href: "https://drive.google.com/file/d/1tyvibBXBPmK1svmw-fmEd6FkxRr-DcEv/view?usp=sharing" },
];

export const aboutItems = [
  {
    name: "Profile",
    entries: [
      { title: "Background", text: "I’m from Cedar Park, Texas, and I’m a senior studying electrical and computer engineering at UT Austin. My focus is computer architecture and embedded systems." },
      { title: "What I like to build", text: "Most of my projects involve both circuit design and embedded software. A recent example is the spinning LED globe we built for our embedded systems lab. My team is currently working on a robotic arm controlled by electrical signals from muscles (EMG)." },
      { title: "Music", text: "I play sax with UT’s Saxophone Ensemble and write music in FL Studio. The Personal section includes a few arrangements, compositions, and performances." },
    ],
  },
  {
    name: "Experience",
    entries: [
      { title: "IBM", text: "I interned on IBM’s firmware team the summer before my senior year, working on P12 BMC board emulation in QEMU. I sent seven patches to QEMU and will be returning to the team full-time." },
      { title: "Applied Research Labs", text: "I built a wireless recording system for comparing when a sound reached different microphones. Each recorder ran on solar and battery power, used GPS for timing, and sent audio and data over Starlink." },
      { title: "Longhorn Racing Solar", text: "As lead of the vehicle controls and telemetry team, I designed multilayer PCBs and wrote STM32 firmware for our solar car. I also helped teammates test their boards and get them communicating over CAN." },
    ],
  },
  {
    name: "Skills",
    entries: [
      { title: "Software", text: "C/C++, Python, ARM assembly, Java, Verilog, CUDA, and Linux" },
      { title: "PCB design", text: "Multilayer PCB design in KiCad, board bring-up, and high-speed routing" },
      { title: "IC design and verification", text: "Cadence tools for schematic capture, layout, DRC/LVS, waveform simulation and analysis, Verilog synthesis, and automated place and route" },
      { title: "Embedded systems", text: "STM32, ESP32, TI MCUs, FreeRTOS, embedded Linux, Yocto, and hardware emulation in QEMU" },
      { title: "Communication protocols", text: "CAN, SPI, I2C, UART, Ethernet, PCIe, HDMI, and USB" },
    ],
  },
].map(item => ({
  ...item,
  description: item.entries.map(({ title, text }) => title ? `${title}. ${text}` : text).join(" "),
}));

export const projectItems = projectGroups.map(({ name, chapter, projects }) => ({
  name,
  chapter,
  entries: projects.map(({ title, summary }) => ({ title, text: summary })),
  description: projects.map(({ title, summary }) => `${title}. ${summary}`).join(" "),
}));

export const sections = [
  {
    name: "Projects",
    description: "A few things I’ve made for school, work, and fun.",
    items: projectItems,
  },
  {
    name: "About",
    description: "A bit about me.",
    items: aboutItems,
  },
  {
    name: "Contact",
    description: "Get in touch.",
    items: contacts,
  },
  {
    name: "Settings",
    description: "Change the theme and customize the effects.",
    items: [...options, resetOption],
  },
];
