import { useEffect, useRef, useState } from "react";
import { palettes, usePreferences } from "../settings";
import type { BoardScene } from "./board-scene";
import styles from "./board-model.module.css";

const moves: Record<string, [number, number, number]> = {
  ArrowLeft: [-.15, 0, 1], ArrowRight: [.15, 0, 1], ArrowUp: [0, -.15, 1], ArrowDown: [0, .15, 1],
  "+": [0, 0, .88], "=": [0, 0, .88], "-": [0, 0, 1.14],
};

// zoom above 1 starts the camera closer.
export type Board = { src: string; zoom?: number; exposure?: number; credit?: string };

export function BoardModel({ title, src, zoom = 1, exposure, credit }: Board & { title: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [board, setBoard] = useState<BoardScene | null>(null);
  const [failed, setFailed] = useState(false);
  const { accent, motion } = usePreferences();
  const { glow } = palettes[accent];

  useEffect(() => {
    const element = canvas.current!;
    const abort = new AbortController();
    // Load three.js and the model shortly before the board scrolls into view.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./board-scene")
        .then(({ createBoardScene }) => createBoardScene(element, src, zoom, abort.signal, exposure))
        .then(setBoard)
        .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    }, { root: element.closest("article"), rootMargin: "200% 0px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
      abort.abort();
    };
  }, [src, zoom, exposure]);

  useEffect(() => { board?.setGlow(glow); }, [board, glow]);
  useEffect(() => { board?.setMotion(motion === "Reduced"); }, [board, motion]);

  return (
    <div className={styles.demo}>
      <div className={styles.screen} data-ready={!!board}>
        <canvas key="board" ref={canvas} tabIndex={board ? 0 : -1} role="img"
          aria-label={`Interactive 3D model of ${title}. Use the arrow keys to rotate it and plus or minus to zoom.`}
          onFocus={() => board?.setZoom(true)} onBlur={() => board?.setZoom(false)}
          onPointerDown={event => {
            // Let a pinch zoom right away. Mouse users opt in by clicking.
            event.currentTarget.focus({ preventScroll: true });
          }}
          onKeyDown={event => {
            const move = moves[event.key];
            if (!move || event.altKey || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            board?.nudge(...move);
          }} />
        {!board && <span role="status">{failed ? "The 3D model couldn’t load." : "Loading model…"}</span>}
      </div>
      <div className={styles.actions}>
        {credit && <span className={styles.credit}>{credit}</span>}
        <span>Drag to rotate. Click, then scroll or pinch to zoom.</span>
        <button className="text-link" type="button" disabled={!board} onClick={() => board?.reset()}>Reset view</button>
      </div>
    </div>
  );
}
