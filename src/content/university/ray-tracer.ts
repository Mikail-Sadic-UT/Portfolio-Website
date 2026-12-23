import type { Project } from "@/app/projects/types";
import renderImage from "@/app/projects/ray-tracer.jpg";

export const rayTracer: Project = {
  title: "Hybrid Ray Tracer",
  slug: "ray-tracer",
  date: "Fall 2026",
  subtitle: "C++ and CUDA",
  summary: "A renderer that splits the work between the CPU and GPU.",
  demo: "ray-tracer",
  context: "ECE 379K",
  image: renderImage,
  paragraphs: [
    "This is a ray tracer written in C++ and CUDA that splits the work between the CPU and GPU. The CPU gets the scene ready across all of its cores, then the GPU traces every pixel at once.",
    "I worked on this together with Jett Vanbrocklin, Arek Plate, and Po Han Ai. I mainly did the CUDA renderer, the code that finds what each ray hits, and the benchmarking on TACC’s Vista supercomputer.",
    "With a million spheres and triangles at 1080p, one CPU core took 2.3 seconds. All 72 cores took 41 ms, and adding the GPU brought it down to 15 ms.",
  ],
  links: {
    GitHub: "https://github.com/Mikail-Sadic-UT/Ray-Tracer",
    "Final report": "https://github.com/Mikail-Sadic-UT/Ray-Tracer/blob/main/docs/report/final-report.pdf",
  },
  details: {
    title: "How the ray tracer works",
    sections: [
      {
        title: "Skipping most of the scene",
        paragraphs: [
          "Every pixel sends a ray into the scene and keeps the closest thing it hits. Checking a million objects for every ray would take forever, so we group nearby objects into boxes inside bigger boxes, called a bounding volume hierarchy (BVH). If a ray misses a box, it skips everything inside.",
          "The CPU builds the BVH in parallel with OpenMP. It sorts the objects along a curve that keeps neighbors close together, then builds the tree from that order.",
        ],
      },
      {
        title: "One GPU thread per pixel",
        paragraphs: [
          "On the GPU, one CUDA thread handles everything for its pixel: the camera ray, the closest hit, shadows, reflections and the final color. The CPU version runs the same code, but splits the image into 16 × 16 tiles that threads grab as they free up.",
        ],
      },
      {
        title: "Getting the same image twice",
        paragraphs: [
          "The CPU and GPU images match byte for byte in all of our benchmarks. They didn’t at first, because compilers can merge a multiply and an add into one step that rounds differently. Turning that off everywhere fixed it.",
        ],
      },
      {
        title: "Where the time goes",
        paragraphs: [
          "For the million-object scene, the GPU draws a frame 7.7× faster than 72 CPU threads. Count the time to build the BVH and copy it over, and the lead drops to 2.8×. Rendering is only 3.9 ms of the 14.8 ms total, so most of what’s left is preparation on the CPU.",
          "Profiling with Nsight showed the GPU was mostly waiting around. Capping each thread at 64 registers and using smaller 8 × 16 blocks let more threads stay loaded at once, which cut the render time by about a third.",
        ],
      },
    ],
    note: "House: “interior (20)” by dasy444 on Sketchfab. Map: “Among Us Map 3D Free” by marcos.driguez on Sketchfab, CC BY 4.0.",
  },
};

// Prepared-frame times at 3840 × 2160 on a Vista GH200 node, from docs/RESULTS.md
// in Mikail-Sadic-UT/Ray-Tracer. The house times are medians over its 240 frames.
type Render = { name: string; file: string; still?: boolean; size: string; cpu?: number; gpu?: number; text: string };

export const scenes: Render[] = [
  { name: "House", file: "house", size: "2.1 million triangles", cpu: 231.8, gpu: 25.2,
    text: "A walk through an imported house model. The scene only gets prepared once, then each frame just moves the camera." },
  { name: "Materials", file: "materials", size: "6 balls on a checkered floor", cpu: 61.2, gpu: 7.1,
    text: "Mirrors, colored glass, highlights and tinted shadows. Rays can bounce up to four times here, so it takes a while to render even though the scene is tiny." },
  { name: "Among Us", file: "crew", still: true, size: "3 million triangles", cpu: 106.2, gpu: 13.1,
    text: "Our biggest scene, an Among Us map with a full crew. The visors are mirrors, so you can see the room in them." },
  { name: "Fortnite", file: "bus", still: true, size: "946 thousand triangles",
    text: "The Battle Bus. Our renderer only does flat colors, so we baked the texture into small triangles that each get their own color." },
];
