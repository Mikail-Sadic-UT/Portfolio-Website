import type { StaticImageData } from "next/image";
import type { Board } from "./board-model";
import globe from "./pov-globe.jpg";
import game from "./mcu.jpg";
import rayTracer from "./ray-tracer.jpg";

type Project = {
  demo?: "globe" | "pass-fail" | "ray-tracer" | "vlsi";
  board?: Board;
  // Short projects sit side by side in pairs.
  short?: boolean;
  // A line shown above this project.
  intro?: string;
  title: string;
  context?: string;
  paragraphs: string[];
  image?: StaticImageData;
  video?: { label: string; href: string };
  links?: Record<string, string>;
};

type ProjectGroup = {
  name: string;
  description: string;
  projects: Project[];
};

export const projectGroups: ProjectGroup[] = [
  {
    name: "University",
    description: "Projects I've made for classes and student organizations.",
    projects: [
      {
        title: "POV Globe",
        demo: "globe",
        context: "2026 · 1st place in the embedded lab competition",
        image: globe,
        video: { label: "Watch the build", href: "https://youtu.be/JPuDUcfGZ3w" },
        paragraphs: [
          "This globe uses a spinning strip of LEDs to display images and GIFs. The LEDs flash one column of the image at a time as the blade turns. At higher speeds, the columns blend together into a sphere through persistence of vision.",
          "I worked on this together with Jett Vanbrocklin, Matias Sosa, and Anish Agarwal.",
          "I worked primarily on the firmware, hardware, and part selection. Check out Jett's video on the project.",
        ],
        links: {
          GitHub: "https://github.com/Mikail-Sadic-UT/POV-Globe",
        },
      },
      {
        title: "Hybrid Ray Tracer",
        demo: "ray-tracer",
        context: "Fall 2026 · ECE 379K",
        image: rayTracer,
        paragraphs: [
          "This is a ray tracer written in C++ and CUDA that splits the work between the CPU and GPU. The CPU gets the scene ready across all of its cores, then the GPU traces every pixel at once.",
          "I worked on this together with Jett Vanbrocklin, Arek Plate, and Po Han Ai. I mainly did the CUDA renderer, the code that finds what each ray hits, and the benchmarking on TACC’s Vista supercomputer.",
          "With a million spheres and triangles at 1080p, one CPU core took 2.3 seconds. All 72 cores took 41 ms, and adding the GPU brought it down to 15 ms.",
        ],
        links: {
          GitHub: "https://github.com/Mikail-Sadic-UT/Ray-Tracer",
          "Final report": "https://github.com/Mikail-Sadic-UT/Ray-Tracer/blob/main/docs/report/final-report.pdf",
        },
      },
      {
        title: "CM5 Driver Display Board",
        board: { src: "/cm5-board.glb" },
        context: "2025 · Longhorn Racing Solar",
        paragraphs: [
          "The driver display in Longhorn Racing’s solar car runs on a Raspberry Pi Compute Module 5, and I designed the board it plugs into. It has a 5A buck to get the car’s 24V down to 5V, plus power protection for reverse polarity, reverse current, overvoltage, undervoltage and overcurrent.",
          "It uses CAN-to-SPI translation to talk to the car, USB 3.0 for the cameras and HDMI for the display.",
          "It runs a custom Yocto build for our car’s dashboard, which shows the speedometer, car info, faults, cameras and so on.",
          "Shoutout to Frank and Akshay for helping out with this one.",
        ],
      },
      {
        title: "V1",
        intro: "These are some other boards I’ve had a hand in.",
        short: true,
        context: "Flight computer · Longhorn Rocketry Association",
        board: { src: "/v1-board.glb", zoom: 1.35 },
        paragraphs: [
          "V1 is a flight computer built around an STM32F446. It carries an IMU, barometer, magnetometer, GPS and LoRa radio, with flash and a microSD card for storage.",
          "Credit goes to Anish Agarwal and Aidan Gonzales of the Longhorn Rocketry Association (LRA). Aidan’s a friend from back home and Anish is my roommate, so I work pretty closely with their team as a hardware reviewer, and I helped out with this board along with a few others.",
        ],
      },
      {
        title: "MIKA",
        short: true,
        context: "In progress · Longhorn Racing Solar",
        board: { src: "/mika-board.glb" },
        paragraphs: [
          "Yep, that's my nickname: MIKA apparently stands for Main Informatics and Kontrol Apparatus (not my idea I promise). It’s the direct successor to the CM5 board above, and adds Ethernet, an XBee radio and an M.2 PCIe modem.",
          "Sathvik Yechuri, the VCAT lead after me, is running it, building on the original board and his own earlier designs. It’s still in progress and will go in our next-generation car. I’ve mostly been a reviewer and an extra pair of hands.",
        ],
        links: { "Sathvik’s website": "https://www.sathvikyechuri.com/" },
      },
      {
        title: "VLSI",
        demo: "vlsi",
        context: "Fall 2026 · ECE 460R",
        paragraphs: [
          "These are the three labs from my VLSI class, all in a 45 nm process. They went from drawing individual transistors, to building an ALU out of gates, to connecting an accelerator to a processor.",
        ],
      },
      {
        title: "PASS//FAIL",
        demo: "pass-fail",
        context: "April 2024 · ECE 319K · 1st in class, 5th overall",
        image: game,
        video: { label: "Watch gameplay", href: "https://www.youtube.com/watch?v=lAslunfPq5c" },
        paragraphs: [
          "PASS//FAIL was the game I made with Joshua Koshy for the ECE 319K final project. The premise is that the professor has flown off with the answer key. Getting it means surviving six phases of a bullet hell boss fight.",
          "The game runs on a TI Cortex-M0+ microcontroller. Keeping it smooth with dozens of bullets on screen took some work. The game and its drivers came to over 1,800 lines of C, and we used feedback from playtesting to tune the controls and difficulty.",
          "The demo below was ported to the browser directly from the original C source with help from AI. Try it below, it'll save your highscore locally.",
        ],
        links: {
          GitHub: "https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9",
        },
      },
    ],
  },
  {
    name: "Internships",
    description: "Board emulation at IBM and wireless audio recording at Applied Research Labs.",
    projects: [
      {
        title: "P12 BMC Board Emulation",
        context: "IBM · Firmware",
        paragraphs: [
          "At IBM, I brought up the P12 BMC board in QEMU. Much of the work involved tracing where the emulated hardware behaved differently from what the Linux kernel expected. I contributed seven patches upstream, including hardware models and bug fixes.",
        ],
      },
      {
        title: "Wireless Audio Recording Network",
        context: "Applied Research Labs",
        paragraphs: [
          "Comparing when a sound reaches several microphones can help pinpoint where it came from. The challenge was keeping the clocks on separate wireless recorders closely synchronized.",
          "I built a set of wireless recording nodes that used GPS to keep the timing error between nodes under 20 µs. Each ran on solar and battery power and sent audio and data over Starlink in real time.",
        ],
      },
    ],
  },
  {
    name: "Personal",
    description: "A VR-controlled RC car, this website, and a collection of arrangements, recordings, and original music.",
    projects: [
      {
        title: "FPV RC Car",
        context: "2024 · Basement Builders Club",
        paragraphs: [
          "A few friends and I started prototyping an RC car you could drive in VR. The idea was to steer with a virtual wheel while watching live video from the car’s camera. The project involved custom CAD models and PCBs, embedded C firmware, and VR controls in Unity and C#.",
        ],
        links: { GitHub: "https://github.com/Basement-Builders-Club" },
      },
      {
        title: "Portfolio Website",
        context: "Started January 2024",
        paragraphs: ["The first version of this portfolio was one of my earliest engineering projects. I built it with Next.js, React, HTML, and CSS."],
        links: { GitHub: "https://github.com/Mikail-Sadic-UT/Portfolio-Website" },
      },
      {
        title: "Sheet Music",
        context: "Arrangements",
        paragraphs: ["These arrangements started as a way to study how the different parts of songs I liked fit together. Both scores are linked below, with recordings on MuseScore."],
        links: {
          "Score 1": "https://drive.google.com/file/d/1giSplN0qk6hIXWgs7Ko7nNWbwRsKBKDh/preview",
          "Score 2": "https://drive.google.com/file/d/1eiKmMs6nFXgGLW19w0vjJMv4vssDkNWs/preview",
          MuseScore: "https://musescore.com/user/31952355",
        },
      },
      {
        title: "Electronic Compositions",
        context: "FL Studio",
        paragraphs: [
          "Return was the most involved of the three pieces. I spent most of the time working out the chord progressions, orchestration, and mix in FL Studio.",
          "Absense takes some inspiration from C418’s music. The slower tempo gave me room to try chords I wouldn’t normally use.",
          "Cut uses a release-cut piano for almost the entire piece. The way each note cuts off gives it that glitchy sound.",
        ],
        links: {
          "Play Return": "https://drive.google.com/file/d/10Uh9OkBTE4xvArhpdp3FbxecaT_pfBig/preview",
          "Play Absense": "https://drive.google.com/file/d/15NPBj_4fa6odwIqPd7iHiJlNhhI3cBBg/preview",
          "Play Cut": "https://drive.google.com/file/d/1ID8F2l48sW5xD2XyrmN4VZ-HOhsQjcDa/preview",
        },
      },
      {
        title: "Saxophone Performances",
        context: "Seattle and Austin",
        paragraphs: ["Two performances from the Western International Band Clinic in Seattle and the UT Saxophone Ensemble in Austin. I’m playing bari sax on the far right in the first video and on the far left for Holst’s Jupiter."],
        links: {
          "Watch WIBC": "https://youtu.be/qJL3ZRxNpnE?t=450",
          "Watch Jupiter": "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view?usp=sharing",
        },
      },
    ],
  },
];
