import type { StaticImageData } from "next/image";
import type { Board } from "./board-model";
import aclLocalization from "./acl-localization.webp";
import aclNode from "./acl-node.webp";
import globe from "./pov-globe.jpg";
import game from "./mcu.jpg";
import rayTracer from "./ray-tracer.jpg";
import earth from "./earth.png";
import cm5 from "./cm5-cover.webp";
import v1 from "./v1-cover.webp";
import mika from "./mika-cover.webp";
import layout from "./vlsi-lab3-tinyml.webp";
import battle from "./battle.png";
import waveform from "./return.png";

export type ProjectSection = {
  title: string;
  paragraphs?: string[];
  items?: [name: string, text: string][];
  figure?: { image: StaticImageData; alt: string; caption: string };
  diagram?: "acl";
};

type BoardDesign = {
  title: string;
  slug: string;
  cover: StaticImageData;
  board: Board;
  context: string;
  paragraphs: string[];
  links?: Record<string, string>;
};

export type Project = {
  slug: string;
  date?: string;
  planned?: boolean;
  subtitle: string;
  summary: string;
  cover?: StaticImageData;
  demo?: "globe" | "pass-fail" | "ray-tracer" | "vlsi" | "music";
  boards?: BoardDesign[];
  title: string;
  context?: string;
  paragraphs: string[];
  image?: StaticImageData;
  // Titled parts shown at full width below the main text.
  sections?: ProjectSection[];
  video?: { label: string; href: string };
  links?: Record<string, string>;
};

export type ProjectGroup = {
  name: string;
  chapter: string;
  projects: Project[];
};

const boards: BoardDesign[] = [
  {
    title: "CM5 Driver Display Board",
    slug: "cm5",
    cover: cm5,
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
    title: "V1 Flight Computer",
    slug: "v1",
    cover: v1,
    context: "Longhorn Rocketry Association",
    board: { src: "/v1-board.glb", zoom: 1.35 },
    paragraphs: [
      "V1 is a flight computer built around an STM32F446. It carries an IMU, barometer, magnetometer, GPS and LoRa radio, with flash and a microSD card for storage.",
      "Credit goes to Anish Agarwal and Aidan Gonzales of the Longhorn Rocketry Association (LRA). Aidan’s a friend from back home and Anish is my roommate, so I work pretty closely with their team as a hardware reviewer, and I helped out with this board along with a few others.",
    ],
  },
  {
    title: "MIKA",
    slug: "mika",
    cover: mika,
    context: "In progress · Longhorn Racing Solar",
    board: { src: "/mika-board.glb" },
    paragraphs: [
      "Yep, that's my nickname: MIKA apparently stands for Main Informatics and Kontrol Apparatus (not my idea I promise). It’s the direct successor to the CM5 driver display board, and adds Ethernet, an XBee radio and an M.2 PCIe modem.",
      "Sathvik Yechuri, the VCAT lead after me, is running it, building on the original board and his own earlier designs. It’s still in progress and will go in our next-generation car. I’ve mostly been a reviewer and an extra pair of hands.",
    ],
    links: { "Sathvik’s website": "https://www.sathvikyechuri.com/" },
  },
];

export const projectGroups: ProjectGroup[] = [
  {
    name: "University",
    chapter: "Main Story",
    projects: [
      {
        title: "POV Globe",
        slug: "pov-globe",
        date: "Spring 2026",
        subtitle: "Spinning LED display",
        summary: "A spinning strip of LEDs draws a globe one column at a time.",
        cover: earth,
        demo: "globe",
        context: "1st place in the embedded lab competition",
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
        slug: "ray-tracer",
        date: "Fall 2026",
        subtitle: "C++ and CUDA",
        summary: "A renderer that splits the work between the CPU and GPU.",
        demo: "ray-tracer",
        context: "ECE 379K",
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
        title: "PCB Design",
        slug: "pcbs",
        date: "2025–2026",
        subtitle: "CM5 · V1 · MIKA",
        summary: "Three boards for a solar car and a rocket, all in 3D.",
        boards,
        paragraphs: [],
      },
      {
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
      },
      {
        title: "PASS//FAIL",
        slug: "pass-fail",
        date: "April 2024",
        subtitle: "Embedded arcade game",
        summary: "A bullet hell game for a microcontroller. Play it here.",
        cover: battle,
        demo: "pass-fail",
        context: "ECE 319K · 1st in class, 5th overall",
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
      {
        title: "EMG Robotic Arm",
        slug: "emg-arm",
        planned: true,
        date: "2026–Present",
        subtitle: "Coming soon",
        summary: "An arm controlled by muscle signals. Coming soon.",
        paragraphs: [
          "My team is working on a robotic arm controlled by electrical signals from our muscles. We’re using electromyography (EMG) to pick up those signals and turn them into movement.",
        ],
      },
    ],
  },
  {
    name: "Internships",
    chapter: "DLC",
    projects: [
      {
        title: "P12 BMC Board Emulation",
        slug: "p12-bmc",
        date: "Summer 2026",
        subtitle: "IBM · Firmware",
        summary: "Booting and debugging IBM’s POWER12 firmware in QEMU.",
        paragraphs: [
          "The BMC is a small computer inside a server that looks after the rest of it. It handles things like power, temperatures and starting up the main processors. At IBM I got the one for POWER12 running in QEMU, which pretends to be the hardware in software, so the firmware can be booted and debugged without a real board.",
          "The team already had a simulator for this, but booting and debugging in QEMU turned out a lot faster. A lot of the job was building the firmware with Yocto, booting it, seeing where it got stuck, and working out whether the problem was in the firmware, the kernel or the emulated hardware.",
          "I added the pieces that were missing, like the storage controller, the power sequencer and the link to the main processors, until it booted all the way to a login prompt.",
        ],
        links: {
          "Patch series": "https://lore.kernel.org/qemu-devel/20260813193040.669533-1-mikail.sadic@ibm.com/",
          "I2C fix": "https://gitlab.com/qemu-project/qemu/-/commit/1a3f10bf9720ff5f902af848ef598385bcfd731a",
        },
        sections: [
          {
            title: "Getting it to boot",
            paragraphs: [
              "The bug that got me early on was just getting the thing to boot. The kernel would start up fine, but right around when it handed off to user space, where you’d normally see all the [ OK ] messages scroll by, everything slowed to a crawl and it never reached a login prompt.",
              "I had a feeling it was an interrupt problem, but no proof. Then I noticed that each console message was taking almost exactly 10.24 seconds. A number that consistent looked like a timeout, as if the console was waiting on an interrupt that never came and only moved on once it gave up.",
              "That led me to a bug in the kernel’s interrupt driver for the BMC chip. The chip has two kinds of interrupt controller. One gives each device its own line, and the other shares a single line between up to 32 of them. The driver only really handled the shared kind, and used that same code for both.",
              "It was already fixed in the 6.18 kernel, which handles the two separately. The move to that was in the works anyway, so I did the update myself and built everything else on top of it.",
            ],
          },
          {
            title: "The patches",
            paragraphs: ["Once it was booting, I sent the work to QEMU as seven patches. Here’s roughly what each one does."],
            items: [
              ["1. Shared processor link code", "IBM’s BMCs talk to the main processors over a link called FSI. QEMU already had a model of the part on the other end, called a CFAM, but only an older kind. I pulled the common parts out into a base that any version can build on, where each one just fills in its own layout and features. The old one still works exactly the same."],
              ["2. The P12 version", "This adds the kind P12 uses, the CFAM-S, on top of that base. It has its own table that tells the firmware what’s inside it, and a mailbox, which is a small set of registers both sides can use to pass data. It also shows up at four different addresses, so the firmware reaches the same registers whether it’s still scanning the link or already using it."],
              ["3. Hooking up the link", "The BMC’s chip has two FSI controllers, but QEMU’s version of the chip didn’t include them. This one is only 18 lines. It creates both and puts them in the memory map, which is what lets the firmware reach everything from the first two patches."],
              ["4. Power sequencer", "The real board has a chip that turns on 24 power rails in the right order, and the firmware checks it to see what state the power is in. I wrote a model of it from scratch. It covers all 24 rails, plus the commands specific to that chip that Linux uses to work out what it’s talking to. This is also the one that turned up the I2C bug below."],
              ["5. Storage fixes", "The board keeps its main filesystem on UFS, the same kind of flash storage phones use. QEMU only supported 4096-byte blocks, but our image was laid out for 512, so I made that a setting. I also fixed what happens when Linux checks for a drive that isn’t there. It used to get an error, and now it gets a proper “nothing here” answer, so it can tell a missing drive from a broken one."],
              ["6. Storage controller", "This adds the BMC chip’s own UFS controller. QEMU already had most of the logic, so this mainly connects it to the chip’s memory and interrupts and attaches the drive. It also reports the right version. QEMU’s default says 4.1, but the real one is 2.0, and the mismatch made U-Boot and Linux try startup steps that didn’t apply."],
              ["7. The board itself", "This one ties it all together into a machine you can start in QEMU. It sets up the flash that holds U-Boot and the kernel, the UFS drive, three Ethernet ports, and all the smaller parts on the I2C buses, like EEPROMs, temperature sensors, LEDs and the power sequencer. The main EEPROMs come filled in with the info the firmware uses to work out which system it’s on. I also wrote up how to boot it in QEMU’s docs."],
            ],
          },
          {
            title: "The I2C bug",
            paragraphs: [
              "While I was working on the power sequencer, its Linux driver kept failing to recognize it. The driver asks the chip for its name, and the first byte of the reply says how long the name is. Linux was reading that length from a register QEMU never updated, so it always got the wrong number.",
              "I tracked it down and sent in a fix. Jamin Lin from ASPEED, who make the BMC chip, checked it against the datasheet and pointed out that mine updated the register in a mode where the real chip wouldn’t. That matters, since a driver could then work in QEMU and fail on a real board.",
              "Jamin wrote a new version that matched the hardware. I tested it with the power sequencer and spotted that one of the transfer modes was still being missed, which went into the next version. That one is now part of QEMU.",
            ],
          },
        ],
      },
      {
        title: "Underwater Acoustic Livestream",
        slug: "acoustic-livestream",
        date: "2025–2026",
        subtitle: "Applied Research Labs",
        summary: "A pair of wireless recorders that helped us locate sounds in Lake Travis.",
        image: aclNode,
        paragraphs: [
          "Underwater recorders usually get dropped off and picked up months later, and nobody hears anything until then. We built ones that stream live from anywhere with a view of the sky. Each one has four underwater microphones, runs on solar and battery power, and sends its audio to a cloud server over Starlink.",
          "I mainly worked on the whole recording system, so everything on the recorders and the server. I set up the architecture, put the parts together, wrote the code and got it all running.",
          "Rob Taylor was my manager and mentor, and did most of the data and analysis side. Chandana Dubakula was my apprentice and helped a lot with the scripts, code and ideas. Mike Lee wrote the basics of the recording code, which gave me a good foundation to work from. Thomas Jerome helped Rob with the data and pitched in wherever we needed it.",
          "We’ve written it up as a paper and are working on publishing it in the IEEE Journal of Oceanic Engineering.",
        ],
        sections: [
          {
            title: "The pipeline",
            paragraphs: [
              "On each recorder, a mini PC runs Python code that collects the audio, timestamps it and queues it up to send. Every five seconds, another 2 MB chunk goes out over Starlink. The server turns those into WAV files and puts them on a website, where we can check on the recorders and grab the audio.",
              "It’s all on a private network, so we can start and stop recordings or push new code without driving out to the recorder.",
              "Power was the other big thing to plan around. Each recorder uses about 30 W, and roughly 25 W of that is just the Starlink dish. On a sunny day, two solar panels about break even.",
            ],
            diagram: "acl",
          },
          {
            title: "Keeping the clocks together",
            paragraphs: [
              "To work out where a sound came from, you compare when it reached each recorder. Sound covers about 15 m of water in 10 ms, so even a small clock error throws the answer off, and normal computer clocks can drift by over a second a day.",
              "We fixed that with GPS. The Starlink dish gives each mini PC the time to within about 10 ms, and a GPS clock drives the audio sampling directly and starts each recording right on the second. That keeps the two recorders within 20 µs of each other, which is a single audio sample.",
              "To check it, we put a microphone from each recorder side by side on the pavement and clanked a piece of metal next to them. The sound showed up at the same moment in both streams.",
            ],
          },
          {
            title: "Lake Travis test",
            paragraphs: [
              "For the real test, we put the recorders on two barges on Lake Travis, about 170 m apart, and played a sound underwater. Using only the streamed audio, we located it to within about 2 m.",
            ],
            figure: {
              image: aclLocalization,
              alt: "Three heat maps of the test area. The direction map times the arrival time map gives a combined map that peaks at the source.",
              caption: "Finding the sound. The direction it came from at each recorder (left) and the difference in arrival time (middle) combine into one location (right). The red X is where it really was.",
            },
          },
          {
            title: "Starbase launch",
            paragraphs: [
              "After my internship, I got called back to help use the system to record a SpaceX launch. The idea was to get time-aligned recordings of how the sound travels through the ground, water and air, and what effect it has on the environment.",
              "I spent Fridays in spring 2026 getting it ready. We added another recorder, and went from just hydrophones to also using a microphone for the air and a geophone, which picks up vibrations in the ground. I also made the code more robust, added features, and added cameras that could record and livestream alongside the audio.",
              "The launch was in the middle of the fall semester. The team went down to South Padre to set everything up, and I joined for the last couple of days to fix some last-minute bugs before liftoff. It all came together pretty well.",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Personal",
    chapter: "Side Quests",
    projects: [
      {
        title: "FPV RC Car",
        slug: "fpv-rc-car",
        date: "2024",
        subtitle: "Basement Builders Club",
        summary: "An RC car prototype with a live camera feed and a steering wheel in VR.",
        paragraphs: [
          "I got a few friends together to see if we could drive an RC car in VR. The idea was to put a camera on the car and steer with a virtual wheel while looking out through the windshield.",
          "We wanted to build as much of it ourselves as we could. We prototyped the mechanical parts and PCBs, wrote the firmware in C and worked on the VR controls in Unity with C#.",
        ],
        links: { GitHub: "https://github.com/Basement-Builders-Club" },
      },
      {
        title: "Portfolio Website",
        slug: "portfolio",
        date: "Jan 2024–Present",
        subtitle: "Next.js and React",
        summary: "How this site grew from one of my first projects into a place to try the others.",
        paragraphs: [
          "I started this site so I’d have somewhere to put my projects. At the time, the website itself was one of my first big projects.",
          "The original was built with Next.js and React. This version still uses both, but now you can do things like flip a PCB over to see the routing or play PASS//FAIL right here in the browser.",
        ],
        links: { GitHub: "https://github.com/Mikail-Sadic-UT/Portfolio-Website" },
      },
      {
        title: "Music",
        slug: "music",
        subtitle: "Compositions and saxophone",
        summary: "Tracks I made in FL Studio, sheet music and saxophone performances.",
        cover: waveform,
        demo: "music",
        paragraphs: [
          "I grew up playing sax in school band. In high school I started arranging songs I liked to figure out how the parts fit together. Eventually I tried writing some of my own in FL Studio.",
        ],
      },
      {
        title: "Nixie Divergence Meter",
        slug: "nixie-divergence-meter",
        planned: true,
        subtitle: "Planned",
        summary: "Planned.",
        paragraphs: [],
      },
    ],
  },
];
