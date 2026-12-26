import { scenes } from "@/content/university/ray-tracer";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import shared from "./globe.module.css";
import styles from "./ray-tracer.module.css";
import { RayExplorer } from "./ray-explorer";

export function RayTracerDemo() {
  return (
    <div className={shared.pair}>
      <RenderGallery />
      <RayExplorer />
    </div>
  );
}

function RenderGallery() {
  const [index, setIndex] = useState(0);
  const selector = useRef<HTMLDivElement>(null);
  const { name, file, still, size, cpu, gpu, text, credit } = scenes[index];

  useEffect(() => {
    const list = selector.current;
    const article = list?.closest("article");
    if (!list || !article) return;

    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      const onSelector = event.target instanceof Node && list.contains(event.target);
      if (!step || !(onSelector || event.target === article)) return;

      event.preventDefault();
      const next = (index + step + scenes.length) % scenes.length;
      setIndex(next);
      if (onSelector) list.querySelectorAll("button")[next].focus({ preventScroll: true });
      else list.scrollIntoView({ block: "nearest" });
    };

    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [index]);

  return (
    <div className={shared.demo}>
      <h4>Some of our renders</h4>
      <div className={styles.tabs} ref={selector} role="group" aria-label="Scene">
        <span aria-hidden="true" style={{ transform: `translateX(${index * 100}%)` }} />
        {scenes.map((scene, i) => (
          <button key={scene.file} type="button" aria-pressed={i === index} data-selected={i === index}
            tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)}>
            {scene.name}
          </button>
        ))}
      </div>
      {still ? (
        <Image key={file} className={styles.media} src={`/ray-tracer/${file}.webp`} width={1600} height={900} unoptimized
          alt={`${name} scene rendered by the ray tracer`} />
      ) : <video key={file} className={styles.media} src={`/ray-tracer/${file}.mp4`} poster={`/ray-tracer/${file}.webp`}
        width={1280} height={720} controls loop muted playsInline preload="none" aria-label={`${name} scene rendered by the ray tracer`} />}
      <div>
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
    </div>
  );
}
