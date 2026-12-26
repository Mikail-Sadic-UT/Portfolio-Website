import Image from "next/image";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Circuit, Diamond, Saxophone } from "../art";
import { GlitchText } from "../glitch-text";
import type { Project, ProjectGroup } from "./types";
import { projectItems } from "../sections";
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
      {project.slug === "p12-bmc" && <span>POWER12</span>}
      {project.slug === "portfolio" && <span>Mikail Sadic</span>}
      {project.slug === "music" && <Saxophone />}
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

type Card = {
  key: string;
  href?: string;
  date?: string;
  status?: string;
  subtitle: string;
  title: string;
  art?: ReactNode;
  footnote?: ReactNode;
  description?: string;
};

type PickerProps = {
  title: string;
  chapter?: string;
  cards: Card[];
  portrait?: boolean;
  initial?: string;
  onSelect?: (index: number) => void;
};

function Picker({ title, chapter, cards, portrait, initial, onSelect }: PickerProps) {
  // Selecting a card must not move the starting point while the page is open.
  const [initialKey] = useState(initial);
  const startKey = initialKey ?? (portrait ? undefined : cards[0].key);
  const picker = useRef<HTMLDivElement>(null);
  const initialCard = useRef<HTMLAnchorElement>(null);
  const lastCard = useRef<HTMLAnchorElement | null>(null);
  useLayoutEffect(() => {
    const card = initialCard.current;
    (card ?? picker.current?.closest("article"))?.focus({ preventScroll: true });
    if (initialKey) card?.scrollIntoView({ block: "nearest" });

    function restoreSelection(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const card = lastCard.current ?? picker.current?.querySelector("a");
      if (!event.key.startsWith("Arrow") || !card) return;
      const article = card.closest("article");
      if (event.target !== document.body && event.target !== article) return;
      event.preventDefault();
      card.focus();
    }
    window.addEventListener("keydown", restoreSelection);
    return () => window.removeEventListener("keydown", restoreSelection);
  }, [initialKey]);

  return (
    <div ref={picker} className={styles.picker} data-portrait={portrait}>
      {chapter && <span className="chapter"><Circuit compact /><span>{chapter}</span><Circuit compact /></span>}
      <h2 id="page-title">{title}</h2>
      <div className={styles.grid}
        onKeyDown={event => {
          if (portrait && event.key === "Escape" && event.target instanceof HTMLElement) {
            // The first Escape clears the selection. The next one reaches the page and goes back.
            event.stopPropagation();
            event.target.blur();
          } else navigate(event);
        }}
        onPointerLeave={event => {
          const focused = document.activeElement;
          if (portrait && event.pointerType === "mouse" && focused instanceof HTMLElement
            && event.currentTarget.contains(focused)) focused.blur();
        }}>
        {cards.map((card, index) => (
          <a key={card.key} href={card.href} aria-disabled={!card.href} tabIndex={card.href ? undefined : 0}
            aria-describedby={card.description && `${card.key}-description`}
            ref={card.key === startKey ? initialCard : null}
            className={styles.card} style={{ animationDelay: `${index * 55}ms` }}
            onFocus={event => {
              lastCard.current = event.currentTarget;
              onSelect?.(index);
            }}
            onPointerMove={event => {
              if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
                event.currentTarget.focus({ preventScroll: true });
              }
            }}>
            {card.art && <span className={styles.frame}>{card.art}</span>}
            {(card.date || card.status) && (
              <span className={styles.date}>
                {card.date}
                {card.status && <span className={styles.status}>{card.status}</span>}
              </span>
            )}
            <span className={styles.marker} aria-hidden="true"><Diamond /></span>
            <span className={styles.subtitle}>{card.subtitle}</span>
            <span className={styles.title}>{card.title}</span>
            {card.footnote}
            {card.description && <span hidden id={`${card.key}-description`}>{card.description}</span>}
          </a>
        ))}
      </div>
    </div>
  );
}

type ProjectPickerProps = { group: ProjectGroup; path: string; initialSlug?: string };

export function ProjectPicker({ group, path, initialSlug }: ProjectPickerProps) {
  return (
    <Picker title={group.name} chapter={group.chapter} initial={initialSlug}
      cards={group.projects.map(project => ({
        key: project.slug,
        href: project.planned ? undefined : `#${path}/${project.slug}`,
        date: project.date,
        status: project.status,
        subtitle: project.subtitle,
        title: project.title,
        art: !project.planned && <Cover project={project} />,
      }))} />
  );
}

type CategoryPickerProps = { groups: ProjectGroup[]; initial?: string; onSelect: (index: number) => void };

export function CategoryPicker({ groups, initial, onSelect }: CategoryPickerProps) {
  return (
    <Picker portrait title="Projects" onSelect={onSelect} initial={initial}
      cards={groups.map(({ name, chapter, projects }, index) => ({
        key: name,
        href: `#projects/${name.toLowerCase()}`,
        subtitle: chapter,
        title: name,
        description: projectItems[index].description,
        art: (
          <span className={styles.slices}>
            {projects.filter(project => !project.planned).map(project => (
              <span key={project.slug} className={styles.slice}>
                <span><Cover project={project} /></span>
              </span>
            ))}
          </span>
        ),
        footnote: (
          <span className={styles.contents} aria-hidden="true">
            {projects.map(project => (
              <span key={project.slug} data-planned={project.planned}><GlitchText text={project.title} /></span>
            ))}
          </span>
        ),
      }))} />
  );
}
