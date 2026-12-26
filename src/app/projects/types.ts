import type { StaticImageData } from "next/image";
import type { Board } from "./board-model";

export type ProjectSection = {
  title: string;
  paragraphs?: string[];
  note?: string;
  items?: [name: string, text: string][];
  figure?: { image: StaticImageData; alt: string; caption: string };
  diagram?: "acl" | "localization";
};

export type ProjectPart = ProjectSection & { sections?: ProjectSection[]; defaultSelected?: boolean };

export type BoardDesign = {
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
  status?: string;
  summary: string;
  cover?: StaticImageData;
  demo?: "globe" | "pass-fail" | "ray-tracer" | "vlsi" | "music";
  boards?: BoardDesign[];
  model?: Board;
  title: string;
  context?: string;
  paragraphs: string[];
  image?: StaticImageData;
  // Titled parts shown at full width below the main text.
  sections?: ProjectSection[];
  // Tabs below the main text, for a long writeup. Each can hold its own sections.
  parts?: ProjectPart[];
  details?: {
    title: string;
    image?: { src: StaticImageData; alt: string };
    paragraphs?: string[];
    sections: { title: string; paragraphs: string[] }[];
    note?: string;
    link?: { label: string; href: string };
  };
  video?: { label: string; href: string };
  links?: Record<string, string>;
};

export type ProjectGroup = {
  name: string;
  chapter: string;
  projects: Project[];
};
