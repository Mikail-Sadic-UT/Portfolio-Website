import { options, resetOption } from "./settings";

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
      { title: "Background", text: "I'm from Cedar Park, Texas, and I'm a senior studying electrical and computer engineering at UT Austin. My focus is computer architecture and embedded systems." },
      { title: "What I like to build", text: "What I enjoy most is building a project from the ground up, from the first sketch to getting the hardware and software working together. One of my favorites is a spinning LED globe that draws images as it turns. Currently, my team and I are building a robotic arm controlled through EMG." },
      { title: "Music", text: "I love making music, playing sax with UT's Saxophone Ensemble, and finding new stuff to listen to. I like bringing the same creativity to the things I build as I do to my hobbies." },
    ],
  },
  {
    name: "Experience",
    entries: [
      { title: "IBM", text: "I interned on IBM's firmware team the summer before my senior year. I brought up the P12 BMC board in QEMU, where I debugged how the Linux kernel interacted with the emulated hardware. I contributed seven upstream patches, including hardware models and bug fixes. I'll be returning to the firmware team full-time." },
      { title: "Applied Research Labs", text: "I built a real-time wireless audio and data acquisition system with identical recording nodes. Each node ran on solar and battery power and used Starlink for connectivity and GPS for timing. The timing error between nodes was under 20 µs, which helps locate sound sources by comparing when the sound reached each node." },
      { title: "Longhorn Racing Solar", text: "I led the vehicle controls and telemetry team for our solar car. I designed multilayer PCBs, wrote STM32 firmware for systems that communicate over CAN, and helped teammates bring up, test, and integrate their boards into the car." },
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

export const sections = [
  {
    name: "Projects",
    description: "Explore my work.",
    items: [
      { name: "Hardware", description: "Circuit designs, PCB layouts, and board testing." },
      { name: "Robotics", description: "Robots, sensors, and the systems that control them." },
      { name: "CAD", description: "3D models, assemblies, and mechanical drawings." },
      { name: "Software", description: "Applications, tools, and embedded firmware." },
    ],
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
