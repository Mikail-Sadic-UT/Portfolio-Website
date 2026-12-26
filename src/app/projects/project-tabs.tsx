import { useEffect, useId, useRef, useState } from "react";
import { ProjectSections, SectionBody } from "./project-sections";
import type { ProjectPart } from "./types";
import sectionStyles from "./project-sections.module.css";
import styles from "./project-tabs.module.css";

export function ProjectTabs({ label, parts }: { label: string; parts: ProjectPart[] }) {
  const [active, setActive] = useState(() => Math.max(0, parts.findIndex(part => part.defaultSelected)));
  const tabs = useRef<HTMLDivElement>(null);
  const switched = useRef(false);
  const id = useId();

  // Left and right work from a focused tab, or straight away while the page itself has focus.
  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      const target = event.target as Node;
      const onTab = tabs.current?.contains(target);
      if (!step || !(onTab || target === tabs.current?.closest("article"))) return;
      event.preventDefault();
      const next = (active + step + parts.length) % parts.length;
      switched.current = true;
      setActive(next);
      if (onTab) (tabs.current?.children[next] as HTMLElement).focus({ preventScroll: true });
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [active, parts.length]);

  // Bring the tabs back when a switch happens while they are out of view.
  useEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    const list = tabs.current!;
    const view = list.closest("article")!.getBoundingClientRect();
    const { top, bottom } = list.getBoundingClientRect();
    if (top < view.top || bottom > view.bottom) list.scrollIntoView({ block: "start" });
  }, [active]);

  return (
    <div className={styles.parts}>
      <div className={styles.tabs} role="tablist" aria-label={label} ref={tabs}>
        {parts.map(({ title }, index) => (
          <button key={title} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
            aria-selected={active === index} data-selected={active === index} tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}>
            {title}
          </button>
        ))}
      </div>
      {parts.map(({ sections, ...part }, index) => (
        <div key={part.title} className={`${sectionStyles.section} ${styles.panel}`} role="tabpanel" id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`} hidden={active !== index}>
          <SectionBody {...part} />
          {sections && <ProjectSections sections={sections} />}
        </div>
      ))}
    </div>
  );
}
