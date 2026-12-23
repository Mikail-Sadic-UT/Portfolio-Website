import type { ReactNode } from "react";
import styles from "./globe.module.css";

export function ProjectDetails({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.details}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}
