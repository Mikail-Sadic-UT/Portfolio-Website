import { useSyncExternalStore } from "react";

const percentages = Array.from({ length: 41 }, (_, i) => i * 5);

export const options = [
  { key: "theme", name: "Theme", values: ["Dark", "Light"], description: "Switch between dark mode and light mode." },
  { key: "accent", name: "Accent", loop: true, values: ["Crimson", "Rose", "Copper", "Gold", "Emerald", "Jade", "Ice", "Silver", "Lilac"], description: "Pick a color for the highlights, glow, and particles." },
  { key: "quality", name: "Quality", values: ["Cinematic", "High", "Medium", "Low"], description: "Adjust the level of detail in the background." },
  { key: "motion", name: "Motion", values: ["Full", "Reduced"], description: "Turn off animations with reduced motion." },
  { key: "layout", name: "Display", values: ["Desktop", "Phone"], description: "Switch between the desktop and phone layouts." },
  { key: "particles", name: "Particles", checkbox: true, values: ["On", "Off"], description: "Show or hide the background particles." },
  { key: "spawnRate", name: "Spawn rate", slider: true, values: percentages, description: "Change how often new particles appear." },
  { key: "speed", name: "Speed", slider: true, values: percentages, description: "Adjust how fast the particles drift and rise." },
  { key: "reactivity", name: "Reactivity", slider: true, values: percentages, description: "Change how much particles react to your pointer and the menu." },
  { key: "intro", name: "Intro", checkbox: true, values: ["On", "Off"], description: "Play the intro animation when the homepage loads." },
] as const;

export const resetOption = {
  name: "Restore defaults",
  description: "Put your settings back to their defaults.",
};

type Preferences = { [O in typeof options[number] as O["key"]]: O["values"][number] };

export type Palette = { Dark: string; Light: string; glow: string; particle: string; highlight: string };
export const palettes = {
  Gold:  { Dark: "#e9c783", Light: "#734609", glow: "#efab41", particle: "#edb85f", highlight: "#ffe7a4" },
  Jade:  { Dark: "#88debf", Light: "#175942", glow: "#38c99a", particle: "#62dab0", highlight: "#c1ffdf" },
  Ice:   { Dark: "#99cff4", Light: "#24547b", glow: "#55adf4", particle: "#73c4fa", highlight: "#d6f3ff" },
  Lilac: { Dark: "#ceaff8", Light: "#624188", glow: "#ac7cec", particle: "#c196fc", highlight: "#efdfff" },
  Rose:  { Dark: "#f1a8ad", Light: "#863442", glow: "#ed687d", particle: "#fa8492", highlight: "#ffdbd9" },
  Copper: { Dark: "#f3ab7c", Light: "#853c18", glow: "#ee743b", particle: "#fa9458", highlight: "#ffdbc0" },
  Emerald: { Dark: "#65dc89", Light: "#11602f", glow: "#14b956", particle: "#36d875", highlight: "#bcffcf" },
  Crimson: { Dark: "#ff6577", Light: "#981331", glow: "#e3133d", particle: "#ff3857", highlight: "#ffb4ba" },
  Silver: { Dark: "#d1d6df", Light: "#454e5a", glow: "#a5afc0", particle: "#ccd3df", highlight: "#f6f9ff" },
} satisfies Record<Preferences["accent"], Palette>;

export const qualityLevels = {
  Cinematic: 1, High: .75, Medium: .5, Low: .25,
} as const satisfies Record<Preferences["quality"], number>;

const legacyQuality: Record<string, Preferences["quality"]> = {
  "25%": "Low", "50%": "Medium", "75%": "High", Native: "Cinematic",
};
const key = "portfolio.display.v1";
type SavedPreferences = Omit<Preferences, "layout"> & { layout: Preferences["layout"] | "Auto" };
const defaults: SavedPreferences = {
  theme: "Dark", quality: "Cinematic", motion: "Full", layout: "Auto", particles: "On", intro: "On",
  accent: "Gold", spawnRate: 100, speed: 100, reactivity: 100,
};

function read(): SavedPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (saved?.accent === "Cyan") saved.accent = "Jade";
    if (saved?.accent === "Lime") saved.accent = "Emerald";
    if (!saved?.quality && saved?.resolution) saved.quality = legacyQuality[saved.resolution];
    return Object.fromEntries(options.map(option => [
      option.key, option.values.some(value => value === saved?.[option.key])
        ? saved[option.key] : defaults[option.key],
    ])) as SavedPreferences;
  } catch {
    return defaults;
  }
}

let current = typeof window === "undefined" ? defaults : read();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function subscribeToViewport(update: () => void) {
  window.addEventListener("resize", update);
  return () => window.removeEventListener("resize", update);
}

function detectedLayout(width: number) {
  return width <= 900 ? "Phone" : "Desktop";
}

function desktopScale() {
  if (detectedLayout(window.innerWidth) === "Desktop") return 1;
  return Math.min(window.innerWidth / 1120, Math.max(1, window.innerHeight - 48) / 680);
}

export function useDesktopScale() {
  return useSyncExternalStore(subscribeToViewport, desktopScale, () => 1);
}

export function usePreferences() {
  const saved = useSyncExternalStore(subscribe, () => current, () => defaults);
  const detected = useSyncExternalStore(subscribeToViewport, () => detectedLayout(window.innerWidth), () => "Desktop" as const);
  const layout = saved.layout === "Auto" ? detected : saved.layout;
  return { ...saved, layout };
}

export type Option = typeof options[number];

export function setParticleLevel(key: "spawnRate" | "speed" | "reactivity", value: number) {
  if (current.particles === "On" && percentages.includes(value)) save({ ...current, [key]: value });
}

export function adjust(option: Option, direction?: -1 | 1) {
  if ("slider" in option && current.particles === "Off") return;
  const values: readonly (string | number)[] = option.values;
  const value = current[option.key];
  const position = values.indexOf(value === "Auto" ? detectedLayout(window.innerWidth) : value);
  const step = direction ?? 1;
  const wraps = "loop" in option || (direction === undefined && values.length === 2);
  const next = wraps ? (position + step + values.length) % values.length : position + step;
  if (next < 0 || next >= values.length) return;
  const useDefault = option.key === "layout" && values[next] === detectedLayout(window.innerWidth);
  save({ ...current, [option.key]: useDefault ? "Auto" : values[next] });
}

export function restoreDefaults() {
  save(defaults);
}

export function restoreLayout() {
  save({ ...current, layout: "Auto" });
}

function save(preferences: SavedPreferences) {
  current = preferences;
  try {
    localStorage.setItem(key, JSON.stringify(current));
  } catch {
    // Browsers with storage disabled can still change the current session.
  }
  listeners.forEach(listener => listener());
}
