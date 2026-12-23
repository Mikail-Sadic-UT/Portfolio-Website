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
    "I grew up playing sax in school band. In high school I started arranging songs I liked to figure out how the parts fit together. Eventually I tried writing some of my own in FL Studio.",
  ],
};

export const tracks = [
  {
    title: "Return",
    src: "/music/return.mp3",
    text: "This one took me the longest. I spent a lot of time on the chord progressions, figuring out which instruments should play each part and getting the mix right.",
  },
  {
    title: "Absense",
    src: "/music/absense.mp3",
    text: "I wanted to try something slower and play around with chords I wouldn’t normally use. A lot of the inspiration came from C418.",
  },
  {
    title: "Cut",
    src: "/music/cut.mp3",
    text: "Almost everything you hear is a release-cut piano. I liked the glitchy sound it made when I let go of a key, so I wrote a short piece around it.",
  },
];

export const scores = [
  { title: "AnimA", id: "1giSplN0qk6hIXWgs7Ko7nNWbwRsKBKDh" },
  { title: "Bad Piggies Sax", id: "1eiKmMs6nFXgGLW19w0vjJMv4vssDkNWs" },
];

export const performances = [
  {
    title: "Western International Band Clinic",
    text: "Seattle. I’m playing bari sax on the far right.",
    src: "https://www.youtube-nocookie.com/embed/qJL3ZRxNpnE?start=450",
    href: "https://youtu.be/qJL3ZRxNpnE?t=450",
  },
  {
    title: "Jupiter · Gustav Holst",
    text: "UT Saxophone Ensemble in Austin. This time I’m on the far left.",
    src: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/preview",
    href: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view",
  },
];
