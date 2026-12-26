type Point = { x: number; y: number };
type Circle = Point & { r: number };
export const defaultAngle = -8;
export const camera = { x: 32, y: 108 };
export const light = { x: 325, y: 82 };
export const materials = [
  { x: 125, y: 108, r: 34, name: "Glass" },
  { x: 242, y: 138, r: 40, name: "Mirror" },
  { x: 224, y: 37, r: 23, name: "Matte" },
];

function direction(angle: number) {
  const a = angle * Math.PI / 180;
  return { x: Math.cos(a), y: -Math.sin(a) };
}

function along(p: Point, d: Point, t: number) {
  return { x: p.x + t * d.x, y: p.y + t * d.y };
}

function dot(a: Point, b: Point) {
  return a.x * b.x + a.y * b.y;
}

// Directions have unit length. Ignore the surface the ray just left.
function distance(p: Point, d: Point, c: Circle) {
  const offset = along(c, p, -1);
  const projection = dot(offset, d);
  const square = c.r ** 2 - dot(offset, offset) + projection ** 2;
  if (square < 0) return Infinity;
  const half = Math.sqrt(square);
  if (projection - half > 1e-6) return projection - half;
  return projection + half > 1e-6 ? projection + half : Infinity;
}

type Segment = { from: Point; to: Point; label: string; shadow?: boolean };

export function trace(angle: number) {
  let p = camera;
  let d = direction(angle);
  const path: Segment[] = [];
  for (let i = 0; i < 12; i++) {
    const times = materials.map(c => distance(p, d, c));
    const t = Math.min(...times);
    if (!Number.isFinite(t)) {
      const edge = Math.min(
        d.x ? ((d.x > 0 ? 384 : 0) - p.x) / d.x : Infinity,
        d.y ? ((d.y > 0 ? 216 : 0) - p.y) / d.y : Infinity,
      );
      path.push({ from: p, to: along(p, d, edge), label: "Sky" });
      break;
    }
    const hit = materials[times.indexOf(t)];
    const q = along(p, d, t);
    const outward = { x: (q.x - hit.x) / hit.r, y: (q.y - hit.y) / hit.r };
    const inside = dot(d, outward) > 0;
    const n = inside ? { x: -outward.x, y: -outward.y } : outward;
    const cosine = -dot(d, n);
    if (hit.name === "Matte") {
      path.push({ from: p, to: q, label: "Matte" });
      const length = Math.hypot(light.x - q.x, light.y - q.y);
      const toward = { x: (light.x - q.x) / length, y: (light.y - q.y) / length };
      if (dot(n, toward) <= 0) {
        path[path.length - 1].label = "Matte (unlit)";
        break;
      }
      const stop = Math.min(length, distance(q, toward, materials[1]));
      path.push({ from: q, to: along(q, toward, stop), label: stop < length ? "Blocked" : "Light", shadow: true });
      break;
    }
    // Snell's law for air and glass. Reflect on total internal reflection.
    const ratio = inside ? 1.5 : 1 / 1.5;
    const k = 1 - ratio ** 2 * (1 - cosine ** 2);
    if (hit.name === "Glass" && k >= 0) {
      d = along({ x: d.x * ratio, y: d.y * ratio }, n, ratio * cosine - Math.sqrt(k));
      path.push({ from: p, to: q, label: inside ? "Exit glass" : "Enter glass" });
    } else {
      d = along(d, n, 2 * cosine);
      path.push({ from: p, to: q, label: hit.name });
    }
    p = q;
  }
  return path;
}

// A repeatable, jittered field with up to four circles per leaf.
export const objects = Array.from({ length: 96 }, (_, i) => ({
  x: 64 + (i % 12) * 26 + 4 * Math.sin(i * 11),
  y: 28 + Math.floor(i / 12) * 24 + 5 * Math.cos(i * 7),
  r: 4 + i * 13 % 4,
}));

type Box = { x: number; y: number; right: number; bottom: number; children: Box[]; items: Circle[] };

function build(items: Circle[]): Box {
  const x = Math.min(...items.map(c => c.x - c.r));
  const y = Math.min(...items.map(c => c.y - c.r));
  const right = Math.max(...items.map(c => c.x + c.r));
  const bottom = Math.max(...items.map(c => c.y + c.r));
  const axis = right - x > bottom - y ? "x" : "y";
  const sorted = [...items].sort((a, b) => a[axis] - b[axis]);
  const mid = sorted.length / 2;
  const children = items.length <= 4 ? [] : [build(sorted.slice(0, mid)), build(sorted.slice(mid))];
  return { x, y, right, bottom, children, items };
}

const root = build(objects);

// The camera always points right. A horizontal ray needs only a vertical containment check.
function entry(box: Box, d: Point) {
  const left = (box.x - camera.x) / d.x;
  const right = (box.right - camera.x) / d.x;
  if (!d.y) return camera.y >= box.y && camera.y <= box.bottom ? left : Infinity;
  const a = (box.y - camera.y) / d.y;
  const b = (box.bottom - camera.y) / d.y;
  const start = Math.max(left, Math.min(a, b));
  return start <= Math.min(right, Math.max(a, b)) ? start : Infinity;
}

export function search(angle: number, useTree: boolean) {
  const d = direction(angle);
  const tested = new Set<Circle>();
  const boxes: Box[] = [];
  const opened = new Set<Box>();
  let closest = Infinity;
  let hit: Circle | undefined;
  function check(items: Circle[]) {
    for (const c of items) {
      tested.add(c);
      const t = distance(camera, d, c);
      if (t < closest) {
        closest = t;
        hit = c;
      }
    }
  }
  function visit(box: Box) {
    opened.add(box);
    if (!box.children.length) check(box.items);
    const children = box.children.map(child => {
      boxes.push(child);
      return { child, t: entry(child, d) };
    }).sort((a, b) => a.t - b.t);
    for (const { child, t } of children) if (t < closest) visit(child);
  }
  if (useTree) {
    boxes.push(root);
    if (entry(root, d) < Infinity) visit(root);
  } else check(objects);
  const end = along(camera, d, Math.min(closest, 352 / d.x, 108 / Math.abs(d.y)));
  return { boxes, opened, tested, hit, end };
}
