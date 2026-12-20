import { options, resetOption } from "./settings";

export const sections = [
  {
    name: "Projects",
    description: "Explore my work in hardware, robotics, CAD, and software.",
    items: [
      { name: "Hardware", description: "Circuit designs, PCB layouts, and board testing." },
      { name: "Robotics", description: "Robots, sensors, and the systems that control them." },
      { name: "CAD", description: "3D models, assemblies, and mechanical drawings." },
      { name: "Software", description: "Applications, tools, and embedded firmware." },
    ],
  },
  {
    name: "About",
    description: "Get to know my background and engineering interests.",
    items: [
      { name: "Profile", description: "A little about me and what I like to build." },
      { name: "Experience", description: "My education, past roles, and collaborations." },
      { name: "Skills", description: "The tools and techniques I use in my work." },
    ],
  },
  {
    name: "Contact",
    description: "Send me a message or find me online.",
    items: [
      { name: "Email", description: "Get in touch about a project or opportunity." },
      { name: "Links", description: "Find my other profiles and code repositories." },
    ],
  },
  {
    name: "Settings",
    description: "Change the theme and customize the effects.",
    items: [...options, resetOption],
  },
];
