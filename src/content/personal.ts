import type { ProjectGroup } from "@/app/projects/types";
import { music } from "./music";

export const personal: ProjectGroup = {
  name: "Personal",
  chapter: "Side Quests",
  projects: [
    {
      title: "Portfolio Website",
      slug: "portfolio",
      date: "Jan 2024–Present",
      subtitle: "Next.js",
      summary: "How this site grew from one of my first projects into a place to try the others.",
      paragraphs: [
        "I started this site freshman year so I’d have somewhere to put my projects. At the time, the website itself was one of my first big projects.",
        "The original was built by hand and was pretty rudimentary. Recently I’ve completely overhauled it, so you can view PCBs in 3D, try live demos and play a microcontroller game right in the browser. I also tried to make navigating the site fun.",
      ],
      links: { GitHub: "https://github.com/Mikail-Sadic-UT/Portfolio-Website" },
    },
    {
      title: "FPV RC Car",
      slug: "fpv-rc-car",
      date: "2024",
      subtitle: "Basement Builders Club",
      summary: "An RC car prototype with a live camera feed and a steering wheel in VR.",
      paragraphs: [
        "I got a few friends together freshman year to see if we could drive an RC car in VR. The idea was to put a camera on the car and steer with a virtual wheel while looking out through the windshield.",
        "We wanted to build as much of it ourselves as we could. We prototyped the mechanical parts and PCBs, wrote the firmware in C and worked on the VR controls in Unity with C#.",
        "The project was nearly complete in late 2024, but that was when the tariffs hit, and unfortunately we weren’t able to get PCBs for it. The code and mechanical side are around 95% complete, but the project was never fully finished.",
      ],
      links: { GitHub: "https://github.com/Basement-Builders-Club" },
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
