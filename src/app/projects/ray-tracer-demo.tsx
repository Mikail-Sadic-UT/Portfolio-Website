import { scenes } from "@/content/university/ray-tracer";
import Image from "next/image";
import { useState } from "react";
import shared from "./globe.module.css";
import styles from "./ray-tracer.module.css";

export function RayTracerDemo() {
  const [index, setIndex] = useState(0);
  const { name, file, still, size, cpu, gpu, text, credit } = scenes[index];

  return (
    <div className={shared.demo}>
      <h4>Some of our renders</h4>
      <div className={styles.tabs} role="group" aria-label="Scene">
        <span aria-hidden="true" style={{ transform: `translateX(${index * 100}%)` }} />
        {scenes.map((scene, i) => (
          <button key={scene.file} type="button" aria-pressed={i === index} data-selected={i === index} onClick={() => setIndex(i)}>
            {scene.name}
          </button>
        ))}
      </div>
      {still ? (
        <Image key={file} className={styles.media} src={`/ray-tracer/${file}.webp`} width={1600} height={900} unoptimized
          alt={`${name} scene rendered by the ray tracer`} />
      ) : <video key={file} className={styles.media} src={`/ray-tracer/${file}.mp4`} poster={`/ray-tracer/${file}.webp`}
        width={1280} height={720} controls loop muted playsInline preload="none" aria-label={`${name} scene rendered by the ray tracer`} />}
      {credit && <p className={styles.credit}>{credit}</p>}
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
