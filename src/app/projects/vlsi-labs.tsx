import Image from "next/image";
import { AcceleratorDemo } from "./accelerator-demo";
import { MemoryDemo } from "./memory-demo";
import { labs } from "@/content/university/vlsi";
import styles from "./vlsi-labs.module.css";

export function VlsiLabs() {
  return labs.map(({ title, image, alt, wide, demo, paragraphs }) => (
    <div key={title} className={wide ? `${styles.lab} ${styles.wide}` : styles.lab}>
      <div>
        <h4>{title}</h4>
        {paragraphs.map(text => <p key={text}>{text}</p>)}
      </div>
      <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`View full-size image for ${title}`}>
        <Image src={image} alt={alt} sizes={wide ? "(max-width: 900px) 90vw, 60vw" : "(max-width: 900px) 90vw, 30vw"} />
      </a>
      {demo === "memory" && <MemoryDemo />}
      {demo === "accelerator" && <AcceleratorDemo />}
    </div>
  ));
}
