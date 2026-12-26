import Image from "next/image";
import { Fragment } from "react";
import type { Project } from "./types";
import styles from "./globe.module.css";

export function HowItWorks({ title, image, paragraphs, sections, note, link }: NonNullable<Project["details"]>) {
  return (
    <details className={styles.details}>
      <summary>{title}<span className={styles.toggleStroke} aria-hidden="true" /></summary>
      <div>
        {image && <Image className={styles.detailsImage} src={image.src} alt={image.alt}
          sizes="(max-width: 900px) 85vw, 768px" />}
        {paragraphs?.map(text => <p key={text}>{text}</p>)}
        {sections.map(section => (
          <Fragment key={section.title}>
            <h4>{section.title}</h4>
            {section.paragraphs.map(text => <p key={text}>{text}</p>)}
          </Fragment>
        ))}
        {note && <p className={styles.note}>{note}</p>}
        {link && <a className="text-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>}
      </div>
    </details>
  );
}
