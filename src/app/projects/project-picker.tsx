import Image from "next/image";
import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { Diamond } from "../art";
import type { Project, ProjectGroup } from "./data";
import styles from "./project-picker.module.css";

function Cover({ project }: { project: Project }) {
  const image = project.cover ?? project.image;
  return (
    <span className={styles.art} data-art={project.slug} aria-hidden="true">
      {image && <Image src={image} alt="" fill sizes="(max-width: 620px) 90vw, 45vw" />}
      {project.boards?.map(board => (
        <span key={board.slug} className={styles.board}>
          <Image src={board.cover} alt="" fill sizes="(max-width: 620px) 36vw, 18vw" />
        </span>
      ))}
      {project.slug === "emg-arm" && <span>EMG</span>}
      {project.slug === "p12-bmc" && <span>POWER12</span>}
      {project.slug === "portfolio" && <span>Mikail Sadic</span>}
    </span>
  );
}

function navigate(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const grid = event.currentTarget;
  const cards = Array.from(grid.querySelectorAll("a"));
  const index = cards.indexOf(event.target as HTMLAnchorElement);
  if (index < 0) return;
  const last = cards.length - 1;
  const columns = cards.filter(card => card.offsetTop === cards[0].offsetTop).length;
  let next: number;
  switch (event.key) {
    case "ArrowRight": next = index === last ? 0 : index + 1; break;
    case "ArrowLeft": next = index === 0 ? last : index - 1; break;
    case "ArrowDown":
      next = cards[index].offsetTop === cards[last].offsetTop ? index : Math.min(index + columns, last);
      break;
    case "ArrowUp": next = index >= columns ? index - columns : index; break;
    case "Home": next = 0; break;
    case "End": next = last; break;
    default: return;
  }
  event.preventDefault();
  cards[next].focus();
}

type PickerProps = { group: ProjectGroup; path: string; initialSlug?: string };

export function ProjectPicker({ group, path, initialSlug }: PickerProps) {
  const initialCard = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const card = initialCard.current;
    card?.focus({ preventScroll: true });
    if (initialSlug) card?.scrollIntoView({ block: "nearest" });
  }, [initialSlug]);

  return (
    <div className={styles.picker}>
      <span className="chapter">{group.chapter}</span>
      <h2 id="page-title">{group.name}</h2>
      <div className={styles.grid} onKeyDown={navigate}>
        {group.projects.map((project, index) => (
          <a key={project.slug} href={project.planned ? undefined : `#${path}/${project.slug}`}
            aria-disabled={project.planned} tabIndex={project.planned ? 0 : undefined}
            ref={project.slug === (initialSlug ?? group.projects[0].slug) ? initialCard : null}
            className={styles.card} style={{ animationDelay: `${index * 55}ms` }}
            onPointerMove={event => {
              if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
                event.currentTarget.focus({ preventScroll: true });
              }
            }}>
            {!project.planned && <Cover project={project} />}
            {project.date && <span className={styles.date}>{project.date}</span>}
            <span className={styles.marker} aria-hidden="true"><Diamond /></span>
            <span className={styles.subtitle}>{project.subtitle}</span>
            <span className={styles.title}>{project.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
