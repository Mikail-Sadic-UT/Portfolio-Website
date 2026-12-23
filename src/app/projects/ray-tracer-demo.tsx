import Image from "next/image";
import { useState } from "react";
import { ProjectDetails } from "./project-details";
import shared from "./globe.module.css";
import styles from "./ray-tracer.module.css";

// Prepared-frame times at 3840 × 2160 on a Vista GH200 node, from docs/RESULTS.md
// in Mikail-Sadic-UT/Ray-Tracer. The house times are medians over its 240 frames.
type Render = { name: string; file: string; still?: boolean; size: string; cpu?: number; gpu?: number; text: string };

const scenes: Render[] = [
  { name: "House", file: "house", size: "2.1 million triangles", cpu: 231.8, gpu: 25.2,
    text: "A walk through an imported house model. The scene only gets prepared once, then each frame just moves the camera." },
  { name: "Materials", file: "materials", size: "6 balls on a checkered floor", cpu: 61.2, gpu: 7.1,
    text: "Mirrors, colored glass, highlights and tinted shadows. Rays can bounce up to four times here, so it takes a while to render even though the scene is tiny." },
  { name: "Among Us", file: "crew", still: true, size: "3 million triangles", cpu: 106.2, gpu: 13.1,
    text: "Our biggest scene, an Among Us map with a full crew. The visors are mirrors, so you can see the room in them." },
  { name: "Fortnite", file: "bus", still: true, size: "946 thousand triangles",
    text: "The Battle Bus. Our renderer only does flat colors, so we baked the texture into small triangles that each get their own color." },
];

function Scenes() {
  const [index, setIndex] = useState(0);
  const { name, file, still, size, cpu, gpu, text } = scenes[index];

  return (
    <div className={shared.demo}>
      <h4>Some of our renders</h4>
      <div className={styles.tabs} role="group" aria-label="Scene">
        {scenes.map((scene, i) => (
          <button key={scene.file} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{scene.name}</button>
        ))}
      </div>
      {still ? (
        <Image key={file} className={styles.media} src={`/ray-tracer/${file}.webp`} width={1600} height={900} unoptimized
          alt={`${name} scene rendered by the ray tracer`} />
      ) : <video key={file} className={styles.media} src={`/ray-tracer/${file}.mp4`} poster={`/ray-tracer/${file}.webp`}
        width={1280} height={720} controls loop muted playsInline preload="none" aria-label={`${name} scene rendered by the ray tracer`} />}
      <p>{text}</p>
      <dl className={styles.times}>
        <div><dt>Scene</dt><dd>{size}</dd></div>
        {cpu && gpu && <>
          <div><dt>CPU, 72 threads</dt><dd>{cpu} ms</dd></div>
          <div><dt>GPU</dt><dd>{gpu} ms</dd></div>
          <div><dt>Speedup</dt><dd>{(cpu / gpu).toFixed(1)}×</dd></div>
        </>}
      </dl>
      {cpu && <p className={shared.note}>Time per 4K frame on a TACC Vista GH200 node, after the scene is prepared</p>}
    </div>
  );
}

export function RayTracerDemo() {
  return (
    <>
      <Scenes />
      <ProjectDetails title="How the ray tracer works">
        <h4>Skipping most of the scene</h4>
        <p>Every pixel sends a ray into the scene and keeps the closest thing it hits. Checking a million objects for every ray would take forever, so we group nearby objects into boxes inside bigger boxes, called a bounding volume hierarchy (BVH). If a ray misses a box, it skips everything inside.</p>
        <p>The CPU builds the BVH in parallel with OpenMP. It sorts the objects along a curve that keeps neighbors close together, then builds the tree from that order.</p>
        <h4>One GPU thread per pixel</h4>
        <p>On the GPU, one CUDA thread handles everything for its pixel: the camera ray, the closest hit, shadows, reflections and the final color. The CPU version runs the same code, but splits the image into 16 × 16 tiles that threads grab as they free up.</p>
        <h4>Getting the same image twice</h4>
        <p>The CPU and GPU images match byte for byte in all of our benchmarks. They didn’t at first, because compilers can merge a multiply and an add into one step that rounds differently. Turning that off everywhere fixed it.</p>
        <h4>Where the time goes</h4>
        <p>For the million-object scene, the GPU draws a frame 7.7× faster than 72 CPU threads. Count the time to build the BVH and copy it over, and the lead drops to 2.8×. Rendering is only 3.9 ms of the 14.8 ms total, so most of what’s left is preparation on the CPU.</p>
        <p>Profiling with Nsight showed the GPU was mostly waiting around. Capping each thread at 64 registers and using smaller 8 × 16 blocks let more threads stay loaded at once, which cut the render time by about a third.</p>
        <p className={shared.note}>House: “interior (20)” by dasy444 on Sketchfab. Map: “Among Us Map 3D Free” by marcos.driguez on Sketchfab, CC BY 4.0.</p>
      </ProjectDetails>
    </>
  );
}
