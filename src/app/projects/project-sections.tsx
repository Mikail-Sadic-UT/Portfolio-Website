import Image from "next/image";
import { AclPipeline } from "./acl-pipeline";
import { LocalizationDemo } from "./localization-demo";
import type { ProjectSection } from "./types";
import styles from "./project-sections.module.css";

export function SectionBody({ title, paragraphs, note, items, figure, diagram }: ProjectSection) {
  return (
    <>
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
      {note && <p className={styles.sectionNote}>{note}</p>}
    </>
  );
}

export function ProjectSections({ sections }: { sections: ProjectSection[] }) {
  return sections.map(section => (
    <div key={section.title} className={styles.section}>
      <h4>{section.title}</h4>
      <SectionBody {...section} />
    </div>
  ));
}
