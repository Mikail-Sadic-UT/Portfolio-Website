import type { ProjectGroup } from "@/app/projects/types";
import { music } from "./music";

export const personal: ProjectGroup = {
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
    music,
    {
      title: "Nixie Divergence Meter",
      slug: "nixie-divergence-meter",
      planned: true,
      subtitle: "Planned",
      summary: "Planned.",
      paragraphs: [],
    },
  ],
};
