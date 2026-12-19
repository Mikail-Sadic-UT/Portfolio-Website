import { useEffect, useRef } from "react";

// Draw from the edges inward so each pulse dies out before reaching the menu.
const cracks = [
  {
    anchor: [0, 638],
    seam: "M-4 638 47 617 63 595 96 586 101 574 141 562 174 527 188 525 197 506 241 480 249 461 284 451 299 433 342 410",
    forks: "M96 586 108 608 148 623 164 647 185 658 M174 527 167 496 178 469 173 447 M241 480 278 482 299 470 330 472",
  },
  {
    anchor: [1600, 0],
    seam: "M1334 -3 1326 46 1343 64 1340 98 1369 128 1372 149 1410 172 1418 190 1451 202 1480 239 1519 250 1540 272 1604 289",
    forks: "M1340 98 1319 114 1312 138 1275 166 1266 193 1238 211 M1410 172 1456 165 1472 150 M1480 239 1475 270 1491 290 1488 320 1502 338",
  },
  {
    anchor: [0, 104],
    seam: "M-4 104 43 117 67 143 122 151 146 177 174 186 193 218 222 231 236 251 276 259 288 275 334 295 356 322",
    forks: "M122 151 144 139 180 136 214 113 M193 218 182 246 189 264 176 299 180 316 M276 259 310 246 337 250 354 241",
  },
  {
    anchor: [512, 419],
    seam: "M440 476 462 457 471 436 505 425 522 403 549 396 563 376 588 368",
    forks: "M505 425 511 447 528 459 M549 396 546 378 555 361",
    small: true,
  },
  {
    anchor: [1080, 520],
    seam: "M1158 579 1131 568 1121 545 1088 528 1079 502 1054 491 1042 467 1012 452",
    forks: "M1088 528 1067 535 1046 529 1017 541 M1079 502 1090 486 1087 465",
    small: true,
  },
  {
    anchor: [930, 192],
    seam: "M997 141 970 153 953 178 925 187 917 206 887 221 878 235",
    forks: "M953 178 951 161 935 141 M917 206 931 213 945 234",
    small: true,
  },
];

// Break each long segment into uneven, tapering banks. Keep the geometry
// deterministic so the server and browser draw the same fissures.
function fissure(line: string, width: number) {
  const points = line.trim().split(/\s+/).map(Number);
  const near: string[] = [], far: string[] = [];
  let seed = 37;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < points.length - 2; i += 2) {
    const x = points[i], y = points[i + 1];
    const dx = points[i + 2] - x, dy = points[i + 3] - y;
    const length = Math.hypot(dx, dy);
    const steps = Math.ceil(length / 4);
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const taper = 1 - (i + 2 * t) / (points.length - 2);
      const shift = j ? (random() - .5) * 5 : 0;
      const radius = width * Math.sqrt(taper) * (.2 + random());
      const bank = (offset: number) =>
        `${(x + dx * t - dy * offset / length).toFixed(1)} ${(y + dy * t + dx * offset / length).toFixed(1)}`;
      near.push(bank(shift + radius));
      far.push(bank(shift - radius));
    }
  }
  return `M${near.join(" ")} ${points.slice(-2).join(" ")} ${far.reverse().join(" ")}Z`;
}

type CrackProps = { scale: number; reducedMotion: boolean; theme: string };

export function Cracks({ scale, reducedMotion, theme }: CrackProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx) return;

    const base = document.createElement("canvas");
    const rock = base.getContext("2d")!;
    const gold = getComputedStyle(surface).getPropertyValue("--gold").trim();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fractures = cracks.map(({ anchor, seam, forks, small }) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", seam);
      const shape = new Path2D(fissure(seam.slice(1), small ? 2.3 : 3.6));
      for (const fork of forks.slice(1).split("M")) {
        shape.addPath(new Path2D(fissure(fork, small ? 1 : 1.7)));
      }
      return { anchor, shape, path, length: path.getTotalLength(), small, transform: new DOMMatrix() };
    });
    let frame = 0;
    let ratio = 1;

    function draw(now: number) {
      if (!ctx) return;
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      if (reducedMotion || reduced.matches) return;

      const cycle = fractures.length * 8000;
      fractures.forEach(({ path, shape, length, transform, small }, index) => {
        const progress = ((now + cycle - index * 8000) % cycle) / 10240;
        if (progress >= 1) return;
        const { x, y } = path.getPointAtLength(length * progress);
        ctx.save();
        ctx.setTransform(transform);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, small ? 62 : 104);
        glow.addColorStop(0, gold);
        glow.addColorStop(.42, gold + "7a");
        glow.addColorStop(1, gold + "00");
        ctx.fillStyle = glow;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * (small ? .09 : .17);
        ctx.filter = `blur(${ratio}px) drop-shadow(0 0 ${5 * ratio}px ${gold})`;
        ctx.fill(shape);
        ctx.restore();
      });
      frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!surface) return;
      cancelAnimationFrame(frame);
      const width = surface.clientWidth, height = surface.clientHeight;
      if (!width || !height) return;
      ratio = scale === 1 ? Math.min(devicePixelRatio, 1.5) : scale;
      surface.width = base.width = Math.round(width * ratio);
      surface.height = base.height = Math.round(height * ratio);
      // Position anchors proportionally, but scale both axes of the rock equally.
      const size = Math.min(width / 1000, height / 900);
      rock.fillStyle = gold;
      rock.filter = `blur(${.75 * size * ratio}px)`;
      for (const crack of fractures) {
        const [x, y] = crack.anchor;
        crack.transform = new DOMMatrix().scale(ratio)
          .translate(width * x / 1600, height * y / 900).scale(size).translate(-x, -y);
        rock.setTransform(crack.transform);
        rock.globalAlpha = crack.small ? .033 : .048;
        rock.fill(crack.shape);
      }
      draw(performance.now());
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    reduced.addEventListener("change", resize);
    resize();
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", resize);
      cancelAnimationFrame(frame);
    };
  }, [scale, reducedMotion, theme]);

  return <canvas className="cracks" aria-hidden="true" ref={canvas}
    style={{ imageRendering: scale < 1 ? "pixelated" : "auto" }} />;
}

