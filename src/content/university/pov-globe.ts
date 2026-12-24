import type { Project } from "@/app/projects/types";
import globe from "@/app/projects/pov-globe.jpg";
import earth from "@/app/projects/earth.png";

export const povGlobe: Project = {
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
  details: {
    title: "How the globe works",
    sections: [
      {
        title: "Keeping the image steady",
        paragraphs: [
          "If the LEDs update at a fixed rate and the motor slows down, each column appears a little too early. Over several turns, the map starts to drift around the globe.",
          "A Hall sensor measures the time it takes the motor to make one turn. The TM4C123 uses the gear ratio to calculate the blade’s rotation time and divides it by 140, the number of columns on the physical globe. Timer4A advances the image by one column every 2.57°. At 10 rev/s, that leaves about 714 µs per update.",
        ],
      },
      {
        title: "Why there are 143 LEDs",
        paragraphs: [
          "The blade originally had 144 SK9822 LEDs, 72 on each side. One near the hub broke the night before the showcase, at like 2 a.m. It was the first LED in the line, so none of them worked, which definitely had us freaking out. We removed it and left the matching LED on the other side off. That left 143 LEDs in the chain and 71 usable positions per side.",
          "The two sides of the blade display opposite sides of the map. When one shows column 12, the other shows column 82. Since the strip doubles back at the tip, the Python conversion script reverses the pixel order on one side to keep the image upright.",
        ],
      },
      {
        title: "Sending data to the LEDs",
        paragraphs: [
          "Each LED takes four bytes, one for brightness and three for blue, green, and red. Even the LED that stays off needs its four bytes. With four start bytes and 16 end bytes, each update takes 592 bytes. Sending that much data at 20 MHz takes about 237 µs.",
          "The firmware uses two buffers so the CPU can prepare the next column while the current one goes out over SSI2. Direct memory access (DMA) handles the transfer. On the next timer tick, the buffers switch roles.",
        ],
      },
      {
        title: "Making room for GIFs",
        paragraphs: [
          "The Earth map uses a palette of 256 colors. Each LED needs just one byte to select a color, which works out to 140 × 143 = 20,020 bytes for one image. Playing a GIF requires room for a second frame so it can load while the first is on display.",
          "For GIFs, we reduced the palette to 16 colors so two pixels fit in a byte. Each column takes 72 bytes, including half a byte of padding. Two frames come to 20,160 bytes, just 140 bytes more than the original map. The firmware reads the next frame from the SD card and swaps frames at the start of a rotation.",
        ],
      },
    ],
    link: { label: "Read the firmware ↗", href: "https://github.com/Mikail-Sadic-UT/POV-Globe/blob/main/Firmware/src/main_sd.c" },
  },
};

export const scan = {
  title: "One column at a time",
  text: "This demo shows the globe’s Earth map laid flat. Pause to see a single column of LEDs, then increase the speed to see how the fading columns overlap.",
};

export const assembly = {
  title: "The full assembly",
  text: "This is the CAD model of the whole globe. Electronics are located inside of the base. Credit to Jett Vanbrocklin for carrying the mechanical side of this project.",
  credit: "CAD by Jett Vanbrocklin",
};
