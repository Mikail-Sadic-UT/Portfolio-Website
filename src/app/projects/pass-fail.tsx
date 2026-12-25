import { controls } from "@/content/university/pass-fail";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Lab9, buttons, movement, readInput, type Button, type Cue, type Screen } from "./pass-fail-engine";
import { gameOverDelayTicks, renderLCD } from "./pass-fail-display";
import styles from "./pass-fail.module.css";

const directions = ["↑", "→", "↓", "←"];
const actions = ["Pause", "Fire", "Speed", "Warp"];
const scoreKey = "portfolio.pass-fail.high-score";
const scanDuration = 420;

function savedScore() {
  if (typeof window === "undefined") return 0;
  try {
    const value = Number(localStorage.getItem(scoreKey));
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}

const hints: Record<Screen, string> = {
  controls: "Press an arrow to continue",
  title: "→ Start · ↓ Options · ← Controls · ↑ Lore · Space Info",
  lore: "Press an arrow to return",
  info: "Press a button to return",
  options: "↑ Demo · → Easy · ↓ Normal · ← Hard · Space No-Hit",
  play: "Hold → to fire · Esc to exit and reset",
  pause: "↑ Resume",
  gameOver: "Press an arrow to return to the menu",
  win: "Press an arrow for the answer sheet",
  answers: "Press an arrow to return to the menu",
  telang: "Press an arrow to continue",
};

export function PassFail() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const runtime = useRef<Lab9 | null>(null);
  const held = useRef(new Set<string>());
  const taps = useRef(new Set<string>());
  const pointerKeys = useRef(new Map<number, string>());
  const stick = useRef({ x: 0, y: 0, id: -1 });
  const clips = useRef<Partial<Record<Cue, HTMLAudioElement>>>({});
  const [sound, setSound] = useState(false);
  const [powered, setPowered] = useState(false);
  const [ready, setReady] = useState(false);
  const [highScore, setHighScore] = useState(savedScore);
  const recordScore = useEffectEvent((score: number) => {
    const best = Math.max(score, highScore, savedScore());
    setHighScore(best);
    if (best === score) {
      try {
        localStorage.setItem(scoreKey, String(best));
      } catch {
        // The in-memory score still works when browser storage is disabled.
      }
    }
  });
  const [panel, setPanel] = useState({ screen: "title" as Screen, lives: 7 });
  const stickPress = useRef<{ x: number; y: number } | null>(null);
  const [pressed, setPressed] = useState<string[]>([]);

  function powerOff() {
    setPowered(false);
    setReady(false);
    setPanel({ screen: "title", lives: 7 });
    held.current.clear();
    taps.current.clear();
    pointerKeys.current.clear();
    stick.current = { x: 0, y: 0, id: -1 };
    stickPress.current = null;
    setPressed([]);
    Object.values(clips.current).forEach(clip => {
      clip.pause();
      clip.currentTime = 0;
    });
  }

  function changeKey(code: string, down: boolean) {
    if (down === held.current.has(code)) return;
    if (down) {
      held.current.add(code);
      if (runtime.current?.screen === "play") taps.current.add(code);
      const button = buttons.find(b => b === code);
      if (button) runtime.current?.press(button);
    } else held.current.delete(code);
    setPressed([...held.current]);
  }

  useEffect(() => {
    if (!powered) return;
    const screen = canvas.current!;
    const ctx = screen.getContext("2d");
    if (!ctx) return;
    const atlas = new Image();
    const game = new Lab9();
    runtime.current = game;
    game.sound = cue => {
      const clip = clips.current[cue];
      if (!clip) return;
      clip.currentTime = 0;
      void clip.play().catch(() => {});
    };

    let visible = false;
    let frame = 0;
    let previous = 0;
    let lastScreen: Screen | undefined;
    let lastLives = -1;
    let revealStarted = 0;
    let lastRevealRows = 128;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const display = screen.closest(".display");
    const step = 1000 / 30;
    function loop(now: number) {
      if (!ctx || !visible) return;
      previous = previous ? Math.max(previous, now - 100) : now - step;
      const ticking = now - previous >= step;
      const previousElapsed = game.elapsed;
      const wasMoving = game.screen === "play" || ((game.screen === "win" || game.screen === "gameOver") && game.elapsed < 23);
      if (ticking) {
        while (now - previous >= step) {
          // Even a short tap between two 30 Hz ticks must reach the hardware switch.
          const keys = taps.current.size ? new Set([...held.current, ...taps.current]) : held.current;
          game.tick(readInput(keys, stick.current));
          taps.current.clear();
          previous += step;
        }
      }
      const screenChanged = lastScreen !== game.screen;
      const ending = game.screen === "win" || game.screen === "gameOver";
      if (screenChanged) {
        revealStarted = game.screen !== "play" && !ending ? now : 0;
      }
      if (game.screen === "gameOver" && previousElapsed < gameOverDelayTicks && game.elapsed >= gameOverDelayTicks) {
        revealStarted = now;
      }
      const revealRows = revealStarted && !reducedMotion.matches && display?.getAttribute("data-motion") !== "Reduced"
        ? Math.min(screen.height, Math.floor((now - revealStarted) * screen.height / scanDuration))
        : 128;
      if (revealRows === 128) revealStarted = 0;
      if (screenChanged || lastLives !== game.battle.lives || (ticking && wasMoving) || revealRows !== lastRevealRows) {
        renderLCD(ctx, atlas, game, revealRows);
        lastRevealRows = revealRows;
      }
      if (lastScreen === undefined) setReady(true);
      if (screenChanged && ending) recordScore(game.battle.score);
      if (screenChanged || lastLives !== game.battle.lives) {
        lastScreen = game.screen;
        lastLives = game.battle.lives;
        setPanel({ screen: lastScreen, lives: lastLives });
      }
      frame = requestAnimationFrame(loop);
    }

    function release() {
      held.current.clear();
      taps.current.clear();
      pointerKeys.current.clear();
      stick.current = { id: -1, x: 0, y: 0 };
      setPressed([]);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && atlas.naturalWidth && !document.hidden) frame = requestAnimationFrame(loop);
      else release();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(screen);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", refresh);
    atlas.onload = refresh;
    atlas.src = "/pass-fail/sprites.png";
    return () => {
      cancelAnimationFrame(frame);
      atlas.onload = null;
      observer.disconnect();
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", refresh);
      ctx.clearRect(0, 0, screen.width, screen.height);
      runtime.current = null;
    };
  }, [powered]);

  function handleKey(event: React.KeyboardEvent, down: boolean) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { code } = event;
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      if (down && !event.repeat) {
        powerOff();
        event.currentTarget.closest("article")?.focus({ preventScroll: true });
      }
      return;
    }
    if (!powered) return;
    if (!movement.includes(code) && !buttons.some(key => key === code)) return;
    if (event.target instanceof HTMLButtonElement && code === "Space") return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) changeKey(code, down);
  }

  function press(code: Button, event: React.PointerEvent<HTMLButtonElement>) {
    if (!powered) return;
    event.preventDefault();
    canvas.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerKeys.current.set(event.pointerId, code);
    changeKey(code, true);
  }

  function releaseButton(event: React.PointerEvent<HTMLButtonElement>) {
    const code = pointerKeys.current.get(event.pointerId);
    if (code) changeKey(code, false);
    pointerKeys.current.delete(event.pointerId);
  }

  function steer(event: React.PointerEvent<HTMLDivElement>) {
    if (stick.current.id !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const axis = (v: number) => Math.max(-3, Math.min(3, Math.round(v * 7)));
    stick.current.x = axis(0.5 - (event.clientX - rect.left) / rect.width);
    stick.current.y = axis((event.clientY - rect.top) / rect.height - 0.5);
    const start = stickPress.current;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) stickPress.current = null;
    event.currentTarget.style.setProperty("--x", -stick.current.x * 13 + "%");
    event.currentTarget.style.setProperty("--y", stick.current.y * 13 + "%");
  }

  function control(code: Button, label: string, name: string) {
    return <button key={code} type="button" aria-label={`${code.slice(5)} – ${name}`} data-pressed={pressed.includes(code)}
      onPointerDown={event => press(code, event)} onLostPointerCapture={releaseButton}
      onClick={event => {
        if (event.detail === 0) {
          runtime.current?.press(code);
          canvas.current?.focus({ preventScroll: true });
        }
      }}>{label}<span>{name}</span></button>;
  }

  return (
    <div className={styles.game} onKeyDown={event => handleKey(event, true)} onKeyUp={event => handleKey(event, false)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          held.current.clear();
          taps.current.clear();
          setPressed([]);
        }
      }}>
      <div className={styles.board} data-powered={powered} onContextMenu={e => e.preventDefault()}
        onClick={() => canvas.current?.focus({ preventScroll: true })}>
        <div className={styles.toolbar}>
          <button type="button" role="switch" aria-label="Power" aria-checked={powered}
            onClick={() => powered ? powerOff() : setPowered(true)}>
            Power <span className={styles.switchTrack} aria-hidden="true"><span>{powered ? "On" : "Off"}</span></span>
          </button>
          <button type="button" role="switch" aria-label="Sound" aria-checked={sound} onClick={() => {
            if (sound) {
              Object.values(clips.current).forEach(clip => clip.pause());
              clips.current = {};
            } else {
              for (const cue of ["Hit", "Crash", "Warp", "explosion"] as const) {
                const clip = new Audio(`/pass-fail/${cue}.wav`);
                clip.volume = 0.4;
                clips.current[cue] = clip;
              }
            }
            setSound(!sound);
          }}>Sound <span className={styles.switchTrack} aria-hidden="true"><span>{sound ? "On" : "Off"}</span></span></button>
          <span className={styles.score} aria-live="polite">
            High score <strong>{String(highScore).padStart(3, "0")}</strong>
          </span>
          <span className={styles.leds} aria-label={powered ? `${panel.lives} lives` : "Power off"} role="img">
            HP
            {[1, 2, 3].map(n => <i key={n} data-on={powered && panel.lives >= n} />)}
          </span>
        </div>
        <div className={styles.lcd} data-ready={ready}>
          <canvas ref={canvas} width={160} height={128} tabIndex={0} aria-label="PASS//FAIL LCD"
            aria-describedby="pass-controls pass-hint" />
        </div>
        <div className={styles.stick} style={{
          "--x": (Number(pressed.includes("KeyD")) - Number(pressed.includes("KeyA"))) * 39 + "%",
          "--y": (Number(pressed.includes("KeyS")) - Number(pressed.includes("KeyW"))) * 39 + "%",
        } as React.CSSProperties} onPointerDown={event => {
          canvas.current?.focus({ preventScroll: true });
          if (!powered) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          stick.current.id = event.pointerId;
          stickPress.current = event.target !== event.currentTarget
            ? { x: event.clientX, y: event.clientY } : null;
          steer(event);
        }} onPointerMove={steer} onPointerUp={event => {
          if (event.pointerId === stick.current.id && stickPress.current) runtime.current?.press("Space");
        }} onLostPointerCapture={event => {
          stick.current = { x: 0, y: 0, id: -1 };
          event.currentTarget.style.removeProperty("--x");
          event.currentTarget.style.removeProperty("--y");
        }}>
          <button type="button" aria-label="Press joystick (Space)" data-pressed={pressed.includes("Space")}
            onClick={event => {
              if (event.detail === 0) runtime.current?.press("Space");
              canvas.current?.focus({ preventScroll: true });
            }}>
            WASD<span>Space</span>
          </button>
        </div>
        <div className={styles.arrows}>
          {directions.map((label, i) => control(buttons[i], label, i === 0 && panel.screen === "pause" ? "Resume" : actions[i]))}
        </div>
      </div>
      <div id="pass-hint" className={styles.hint} role="status">{powered ? hints[panel.screen] : "Switch on Power to play"}</div>
      <p id="pass-controls">{controls}</p>
    </div>
  );
}
