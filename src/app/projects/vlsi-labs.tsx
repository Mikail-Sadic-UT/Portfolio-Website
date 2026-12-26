import Image from "next/image";
// The memory and accelerator demos are off for now, and left out of the build. To bring one back,
// uncomment its import and its line below, then set demo on its lab in the VLSI content file.
// import { AcceleratorDemo } from "./accelerator-demo";
// import { MemoryDemo } from "./memory-demo";
import { labs } from "@/content/university/vlsi";
import styles from "./vlsi-labs.module.css";

export function VlsiLabs() {
  return labs.map(({ title, image, alt, wide, paragraphs /* , demo */ }) => (
    <div key={title} className={wide ? `${styles.lab} ${styles.wide}` : styles.lab}>
      <div>
        <h4>{title}</h4>
        {paragraphs.map(text => <p key={text}>{text}</p>)}
      </div>
      <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`View full-size image for ${title}`}>
        <Image src={image} alt={alt} sizes={wide ? "(max-width: 900px) 90vw, 60vw" : "(max-width: 900px) 90vw, 30vw"} />
      </a>
      {/* {demo === "memory" && <MemoryDemo />} */}
      {/* {demo === "accelerator" && <AcceleratorDemo />} */}
    </div>
  ));
}
