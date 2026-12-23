import { options, resetOption } from "./settings";
import { about, contacts, menuDescriptions } from "@/content/site";
import { university } from "@/content/university";
import { internships } from "@/content/internships";
import { personal } from "@/content/personal";

export const projectGroups = [university, internships, personal];

export const aboutItems = about.map(item => ({
  ...item,
  description: item.entries.map(({ title, text }) => title ? `${title}. ${text}` : text).join(" "),
}));

export const projectItems = projectGroups.map(({ name, chapter, projects }) => ({
  name,
  chapter,
  entries: projects.map(({ title, summary }) => ({ title, text: summary })),
  description: projects.map(({ title, summary }) => `${title}. ${summary}`).join(" "),
}));

export const sections = [
  {
    name: "Projects",
    description: menuDescriptions.projects,
    items: projectItems,
  },
  {
    name: "About",
    description: menuDescriptions.about,
    items: aboutItems,
  },
  {
    name: "Contact",
    description: menuDescriptions.contact,
    items: contacts,
  },
  {
    name: "Settings",
    description: menuDescriptions.settings,
    items: [...options, resetOption],
  },
];
