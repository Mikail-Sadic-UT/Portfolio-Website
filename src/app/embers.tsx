import { useEffect, useLayoutEffect, useRef } from "react";

import type { Palette } from "./settings";

const tau = 2 * Math.PI;

function spark(y = 1) {
  const depth = Math.random();
  return {
    x: Math.random(),
    y,
    speed: 12 + depth * 23,
    phase: Math.random() * tau,
    size: 1 + depth * 1.35 + depth ** 8 * 2.7,
    light: .32 + Math.random() * .4,
    dx: 0,
    dy: 0,
    heat: 0,
  };
}

function center(element: Element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function track(element: Element) {
  const title = element.matches("h1");
  return {
    element, ...center(element), dx: 0, dy: 0,
    radiusX: title ? Math.min(420, element.clientWidth * .65) : 215,
    radiusY: title ? 145 : 230,
  };
}

type EmberProps = {
  selection: string;
  level: number;
  reducedMotion: boolean;
  scale: number;
  spawnRate: number;
  speed: number;
  palette: Palette;
  reactivity: number;
};

export function Embers({ selection, level, reducedMotion, scale, spawnRate, speed, palette, reactivity }: EmberProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const response = useRef(reactivity);
  const drift = useRef(speed);
  useLayoutEffect(() => {
    response.current = reactivity;
    drift.current = speed;
  }, [reactivity, speed]);
  const field = useRef<ReturnType<typeof spark>[]>([]);
  const pulse = useRef({ x: 0, y: 0, strength: 0 });
  const moving = useRef<ReturnType<typeof track>[]>([]);

  useLayoutEffect(() => {
    const root = canvas.current?.parentElement;
    if (!root || reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pulse.current.strength = 0;
    moving.current = Array.from(root.querySelectorAll("h1, .panel"), track);
  }, [level, reducedMotion]);

  useEffect(() => {
    const button = canvas.current?.parentElement?.querySelector('[data-selected="true"]');
    if (!button || moving.current.length) return;
    pulse.current = { ...center(button), strength: 1 };
  }, [selection]);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, strength: 0 };
    const sparks = field.current;
    let left = 0;
    let width = 0, height = 0, frame = 0, last = 0, time = 0;
    let capacity = 0, emission = 0;

    // Cache the soft halo so the frame loop only draws small sprites.
    const glow = document.createElement("canvas");
    glow.width = glow.height = 48;
    const brush = glow.getContext("2d")!;
    const gradient = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
    gradient.addColorStop(0, palette.particle + "a0");
    gradient.addColorStop(.3, palette.glow + "33");
    gradient.addColorStop(1, palette.glow + "00");
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 48, 48);

    function draw(now: number) {
      if (!ctx) return;
      const still = reducedMotion || reduced.matches;
      const dt = still ? 0 : Math.min(.05, (now - last) / 1000);
      last = now;
      const travel = dt * drift.current;
      time += travel;
      ctx.clearRect(0, 0, width, height);
      const wave = pulse.current;
      // Sample actual CSS motion so the wake follows easing and reversals.
      const text = moving.current;
      for (const item of text) {
        const next = center(item.element);
        item.dx = next.x - item.x;
        item.dy = next.y - item.y;
        item.x = next.x;
        item.y = next.y;
      }
      if (text.length && !text.some(({ element }) =>
        element.getAnimations().length || element.parentElement?.getAnimations().length
      )) {
        moving.current = [];
      }
      const ease = 1 - Math.exp(-5 * dt);
      const radius = Math.min(165, width * .28);

      // Release sparks at the bottom over one typical trip up the viewport.
      // Once full, recycling at the top sustains the same density.
      if (sparks.length < capacity && !still) {
        emission += dt * capacity * 22 / height;
        while (emission >= 1 && sparks.length < capacity) {
          sparks.push(spark());
          emission--;
        }
      }

      for (const p of sparks) {
        // Nearby sparks share currents, with independent drift at each depth.
        const sway = Math.sin(p.x * 18 + p.y * 5 + time * .65);
        p.x += (sway * 9 + Math.cos(time * 1.3 + p.phase) * 6) * travel / width;
        p.y -= p.speed * travel / height;
        if (p.y < 0) {
          Object.assign(p, spark());
        }
        if (p.x < 0) p.x++;
        if (p.x > 1) p.x--;

        const x = p.x * width + left, y = p.y * height;
        const rx = x - pointer.x, ry = y - pointer.y;
        const push = response.current * pointer.strength * Math.max(0, 1 - Math.hypot(rx, ry) / radius);
        const lift = response.current * wave.strength * Math.max(0, 1 - Math.hypot(x - wave.x, y - wave.y) / 245);
        p.dx += (push * (rx - ry * .35) - p.dx) * ease;
        p.dy += (push * (ry * .5 - 32) - lift * 44 - p.dy) * ease;
        p.heat += ((push + lift) * 1.5 - p.heat) * ease;

        // Carry nearby sparks a fraction of the distance the text just traveled.
        for (const item of text) {
          const u = (x - item.x + item.dx / 2) / item.radiusX;
          const v = (y - item.y + item.dy / 2) / item.radiusY;
          const weight = response.current * .15 * Math.max(0, 1 - u * u - v * v) ** 2;
          p.dx += item.dx * weight;
          p.dy += item.dy * weight;
        }

        const fade = Math.min(1, p.y * 3, (1 - p.y) * 24);
        const flicker = .8 + .2 * Math.sin(p.phase + time * 2);
        const alpha = Math.min(.9, p.light * flicker * (.55 + .45 * p.y) + p.heat);
        const size = p.size + p.heat * .5;
        const blur = Math.min(1, Math.max(0, (size - 1.7) / 2.3));
        const px = x + p.dx - left, py = y + p.dy;
        const r = size * 4.5;
        ctx.globalAlpha = alpha * fade * (1 - blur * .52);
        ctx.drawImage(glow, px - r, py - r, r * 2, r * 2);
        // The largest embers retain only the diffuse halo.
        if (blur < 1) {
          ctx.globalAlpha *= 1 - blur;
          ctx.fillStyle = p.heat > .25 ? palette.highlight : palette.particle;
          ctx.beginPath();
          ctx.arc(px, py, size / 2, 0, tau);
          ctx.fill();
        }
      }

      pointer.strength *= Math.exp(-3 * dt);
      wave.strength *= Math.exp(-4 * dt);
      if (!still) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!surface || !ctx) return;
      cancelAnimationFrame(frame);
      width = surface.clientWidth;
      height = surface.clientHeight;
      left = surface.getBoundingClientRect().left;
      if (!width || !height || document.hidden) return;
      const ratio = scale === 1 ? Math.min(devicePixelRatio, 1.5) : scale;
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      const baseCount = Math.min(485, Math.max(60, Math.round(width * height / 5180)));
      capacity = Math.round(baseCount * spawnRate);
      sparks.length = Math.min(sparks.length, capacity);
      if (reducedMotion || reduced.matches) {
        while (sparks.length < capacity) sparks.push(spark(Math.random()));
      }
      last = performance.now();
      draw(last);
    }

    function move(event: PointerEvent) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.strength = event.pointerType === "mouse" ? .4 : 1;
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("visibilitychange", resize);
    reduced.addEventListener("change", resize);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("visibilitychange", resize);
      reduced.removeEventListener("change", resize);
    };
  }, [scale, reducedMotion, spawnRate, palette]);

  return <canvas className="embers" style={{ imageRendering: scale < 1 ? "pixelated" : "auto" }} ref={canvas} aria-hidden="true" />;
}
