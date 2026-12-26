import type { Project } from "@/app/projects/types";
import waveform from "@/app/projects/return.png";

export const music: Project = {
  title: "Music",
  slug: "music",
  subtitle: "Compositions and saxophone",
  summary: "Tracks I made in FL Studio, sheet music and saxophone performances.",
  cover: waveform,
  demo: "music",
  paragraphs: [
    "I grew up playing the saxophone in school band and continue to play in the University Saxophone Ensemble here at UT (playing tenor, bari, and bass).",
    "I’ve also dipped my toes into arranging and composing, though I still have a lot to learn there.",
  ],
};

export const tracks = [
  {
    title: "Return",
    year: "2023",
    src: "/music/return.mp3",
    text: "This one took me the longest. I spent a lot of time trying to put together this piece that was honestly way above my skill level. I still have a long way to go.",
  },
  {
    title: "Absence",
    year: "2024",
    src: "/music/absence.mp3",
    text: "I wanted to try something a bit on the slower side, something like a melancholic menu theme. A lot of the inspiration came from C418 and DM Dokuro.",
  },
  {
    title: "Cut",
    year: "2023",
    src: "/music/cut.mp3",
    text: "Almost everything you hear uses something called release-cut. It completely cuts off the sound when you release a key, and I liked the glitchy sound it gave, so I wrote a short piece around it.",
  },
];

export const scores = [
  { title: "AnimA", id: "1giSplN0qk6hIXWgs7Ko7nNWbwRsKBKDh" },
  { title: "Bad Piggies Sax", id: "1eiKmMs6nFXgGLW19w0vjJMv4vssDkNWs" },
];

export const performances = [
  {
    title: "Western International Band Clinic",
    text: "My high school sax ensemble performing in Seattle. I’m playing bari sax on the far right.",
    src: "https://www.youtube-nocookie.com/embed/qJL3ZRxNpnE?start=450",
    href: "https://youtu.be/qJL3ZRxNpnE?t=450",
  },
  {
    title: "Jupiter · Gustav Holst",
    text: "UT Saxophone Ensemble in Austin. This time I’m on the far left. This is from freshman year, but I’ve been a part of this ensemble every semester.",
    src: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/preview",
    href: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view",
  },
];
