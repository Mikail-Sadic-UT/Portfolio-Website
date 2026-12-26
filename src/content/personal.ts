import type { ProjectGroup } from "@/app/projects/types";
import carCover from "@/app/projects/fpv-rc-car-cover.webp";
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
      title: "FPV VR RC Car",
      slug: "fpv-rc-car",
      cover: carCover,
      model: { src: "/fpv-rc-car.glb", exposure: .33, credit: "Model by Austin Jia" },
      date: "2024–2025",
      subtitle: "Basement Builders Club",
      summary: "An RC car prototype with a live camera feed and a steering wheel in VR.",
      paragraphs: [
        "I got a few friends together freshman year to see if we could drive an RC car in VR. The idea was to put a camera on the car and steer with a virtual wheel while looking out through the windshield.",
        "We wanted to build as much of it ourselves as we could. We prototyped the mechanical parts and PCBs, wrote the firmware in C and worked on the VR controls in Unity with C#.",
        "By early 2025, we had pretty much everything working on the prototype. Then the tariffs hit and we couldn’t get the PCBs we needed to finish the car.",
        "Credit to Austin Jia for the model and for working on the code with me.",
      ],
      links: {
        GitHub: "https://github.com/Basement-Builders-Club",
        "Austin Jia": "https://austinjia.com/",
      },
      details: {
        title: "How it works",
        sections: [
          {
            title: "Behind the wheel",
            paragraphs: [
              "In VR, you grab a virtual steering wheel and use the right trigger for forward and the left for reverse. Every frame, Unity sends the wheel angle and trigger state over TCP to the Radxa, a small computer on the car that hosts its own Wi-Fi network.",
            ],
          },
          {
            title: "From the headset to the wheels",
            paragraphs: [
              "On the Radxa, we wrote a C program that controls the steering servo and drive motor on separate threads. The servo gets a pulse every 20 milliseconds. A 1.5 ms pulse centers the wheels, and shorter or longer pulses turn them to either side.",
              "We wanted the car to pick up speed gradually as you held the trigger and coast to a stop when you let go. The code adjusts the motor’s PWM duty cycle to control speed and uses a separate pin for reverse.",
            ],
          },
          {
            title: "The virtual windshield",
            paragraphs: [
              "The video takes the opposite path. On the car, FFmpeg uses the Radxa’s hardware encoder to compress the camera feed and stream it over Wi-Fi at 30 frames per second.",
              "Even a small delay between turning the wheel and seeing the car turn makes it hard to steer. To keep that delay down, we opened the stream directly in FFplay on the PC with minimal buffering and passed the video through to Unity for the virtual windshield.",
            ],
          },
        ],
      },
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
