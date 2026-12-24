import Image from "next/image";
import { AclPipeline } from "./acl-pipeline";
import { LocalizationDemo } from "./localization-demo";
import type { ProjectSection } from "./types";
import styles from "./project-sections.module.css";

export function ProjectSections({ sections }: { sections: ProjectSection[] }) {
  return sections.map(({ title, paragraphs, items, figure, diagram }) => (
    <div key={title} className={styles.section}>
      <h4>{title}</h4>
      {paragraphs?.map(text => <p key={text}>{text}</p>)}
      {items && (
        <dl>
          {items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
      )}
      {diagram === "acl" && <AclPipeline />}
      {diagram === "localization" && <LocalizationDemo />}
      {figure && (
        <figure>
          <a href={figure.image.src} target="_blank" rel="noopener noreferrer" aria-label={`View full-size figure for ${title}`}>
            <Image src={figure.image} alt={figure.alt} sizes="(max-width: 900px) 90vw, 65vw" />
          </a>
          <figcaption>{figure.caption}</figcaption>
        </figure>
      )}
    </div>
  ));
}
