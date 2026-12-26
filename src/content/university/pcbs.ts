import type { BoardDesign, Project } from "@/app/projects/types";
import cm5 from "@/app/projects/cm5-cover.webp";
import v1 from "@/app/projects/v1-cover.webp";
import mika from "@/app/projects/mika-cover.webp";
import teamPhoto from "@/app/projects/lhr-team.jpg";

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
    board: { src: "/v1-board.glb", zoom: 1.35, credit: "Board by Anish Agarwal and Aidan Gonzales" },
    paragraphs: [
      "V1 is a flight computer built around an STM32F446. It carries an IMU, barometer, magnetometer, GPS and LoRa radio, with flash and a microSD card for storage.",
      "Credit goes to Anish Agarwal and Aidan Gonzales of the Longhorn Rocketry Association (LRA). Aidan’s a friend from back home and Anish is my roommate, so I work pretty closely with their team as a hardware reviewer, and I helped out with this board along with a few others.",
    ],
    links: { "Anish’s website": "https://anishagar.github.io/" },
  },
  {
    title: "MIKA",
    slug: "mika",
    cover: mika,
    context: "In progress · Longhorn Racing Solar",
    board: { src: "/mika-board.glb", credit: "Board by Sathvik Yechuri" },
    paragraphs: [
      "Yep, that's my nickname: MIKA apparently stands for Main Informatics and Kontrol Apparatus (not my idea I promise). It’s the direct successor to the CM5 driver display board, and adds Ethernet, an XBee radio and an M.2 PCIe modem.",
      "Sathvik Yechuri, the VCAT lead after me, is running it, building on the original board and his own earlier designs. It’s still in progress and will go in our next-generation car. I’ve mostly been a reviewer and an extra pair of hands.",
    ],
    links: { "Sathvik’s website": "https://www.sathvikyechuri.com/" },
  },
];

export const pcbs: Project = {
  title: "PCB Design",
  slug: "pcbs",
  date: "2025–2026",
  subtitle: "CM5 · V1 · MIKA",
  summary: "Three boards for a solar car and a rocket, all in 3D.",
  boards,
  paragraphs: [],
  details: {
    title: "More LHR",
    image: { src: teamPhoto, alt: "The Longhorn Racing Solar team posing with their solar car at the racetrack." },
    paragraphs: [
      "I’ve been part of Longhorn Racing for about three years, and it’s been one of the best parts of my time at UT. I’ve learned a ton about engineering, working with people, and life in general. I’ve made some really good friends on the team and spent countless hours with them getting this car to run.",
      "From spending over 24 hours straight at Pickle, to rebuilding the car’s lighting system in under 24 hours locked in the trailer with only a box of scraps, to driving more laps than we had in years, it’s an experience I’ll always be grateful for.",
    ],
    sections: [],
  },
};
