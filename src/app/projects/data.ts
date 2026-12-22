import type { StaticImageData } from "next/image";
import globe from "./pov-globe.jpg";
import board from "./CM5.png";
import game from "./mcu.jpg";

type Project = {
  demo?: "globe" | "pass-fail";
  title: string;
  context: string;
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
    description: "Embedded systems projects at UT Austin and a driver display board for Longhorn Racing Solar.",
    projects: [
      {
        title: "POV Globe",
        demo: "globe",
        context: "2026 · 1st place in the embedded lab competition",
        image: globe,
        video: { label: "Watch the build", href: "https://youtu.be/JPuDUcfGZ3w" },
        paragraphs: [
          "This globe uses a spinning strip of LEDs to display images and GIFs. The LEDs flash one column of the image at a time as the blade turns. At higher speeds, the columns blend together into a sphere through persistence of vision.",
          "I worked on the firmware and designed the PCB in KiCad, including the circuitry that supplies up to 6 A to the LEDs and the rest of the board. A friend filmed the build and put together the video below.",
        ],
        links: {
          GitHub: "https://github.com/Mikail-Sadic-UT/POV-Globe",
        },
      },
      {
        title: "CM5 Driver Display Board",
        context: "2025 · Longhorn Racing Solar",
        image: board,
        paragraphs: [
          "The driver display in Longhorn Racing’s solar car runs on a Raspberry Pi Compute Module 5. I designed a daughterboard that steps the car’s 24 V supply down to 5 V and protects against reverse polarity, reverse current, overcurrent, and high or low input voltage.",
          "The CM5 connects to the car’s CAN bus over SPI. Routing HDMI and USB 3.0 on the same board meant choosing trace widths and spacing to match the impedance requirements of each interface.",
        ],
      },
      {
        title: "PASS//FAIL",
        demo: "pass-fail",
        context: "April 2024 · ECE 319K · 1st in class, 5th overall",
        image: game,
        video: { label: "Watch gameplay", href: "https://www.youtube.com/watch?v=lAslunfPq5c" },
        paragraphs: [
          "Joshua Koshy and I built PASS//FAIL for our ECE 319K final. The premise is that the professor has flown off with the answer key. Getting it back means surviving six phases of a bullet hell boss fight.",
          "The game runs on a TI Cortex-M0+ microcontroller. Keeping it smooth with dozens of bullets on screen took some work. The game and its drivers came to over 1,800 lines of C, and we used feedback from playtesting to tune the controls and difficulty.",
          "The demo below was ported to the browser directly from the original C source with help from AI. It plays almost exactly like it did on the board, down to the boss patterns, menus, and sound effects. Flip the power switch below to try it.",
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
