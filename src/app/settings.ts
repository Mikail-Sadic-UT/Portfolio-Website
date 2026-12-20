import { useSyncExternalStore } from "react";

export const options = [
  { key: "theme", name: "Theme", values: ["Dark", "Light"], description: "Switch between dark mode and light mode." },
  { key: "quality", name: "Quality", values: ["Cinematic", "High", "Medium", "Low"], description: "Adjust the graphics and level of detail." },
  { key: "motion", name: "Motion", values: ["Full", "Reduced"], description: "Turn off animations with reduced motion." },
  { key: "layout", name: "Display", values: ["Auto", "Phone"], description: "Preview the site in a phone layout." },
  { key: "particles", name: "Particles", checkbox: true, values: ["On", "Off"], description: "Show or hide the background particles." },
  { key: "intro", name: "Intro", checkbox: true, values: ["On", "Off"], description: "Play the intro animation when the homepage loads." },
] as const;

export const resetOption = {
  name: "Restore defaults",
  description: "Put your settings back to their defaults.",
};

type Preferences = { [O in typeof options[number] as O["key"]]: O["values"][number] };

// Embers, cracks and the title diamond share a scale. Menu artwork has a 75% floor.
export const qualityLevels = {
  Cinematic: { effects: 1,   graphics: 1 },
  High:      { effects: .75, graphics: 1 },
  Medium:    { effects: .50, graphics: .75 },
  Low:       { effects: .25, graphics: .75 },
} as const satisfies Record<Preferences["quality"], { effects: number; graphics: number }>;

const legacyQuality: Record<string, Preferences["quality"]> = {
  "25%": "Low", "50%": "Medium", "75%": "High", Native: "Cinematic",
};
const key = "portfolio.display.v1";
const defaults: Preferences = {
  theme: "Dark", quality: "Cinematic", motion: "Full", layout: "Auto", particles: "On", intro: "On",
};

function read(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (!saved?.quality && saved?.resolution) saved.quality = legacyQuality[saved.resolution];
    return Object.fromEntries(options.map(option => [
      option.key, option.values.some(value => value === saved?.[option.key])
        ? saved[option.key] : defaults[option.key],
    ])) as Preferences;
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

export function usePreferences() {
  return useSyncExternalStore(subscribe, () => current, () => defaults);
}

export type Option = typeof options[number];

export function adjust(option: Option, direction?: -1 | 1) {
  const values: readonly string[] = option.values;
  const position = values.indexOf(current[option.key]);
  const next = position + (direction ?? (position === values.length - 1 ? -1 : 1));
  if (next < 0 || next >= values.length) return;
  save({ ...current, [option.key]: values[next] });
}

export function restoreDefaults() {
  save(defaults);
}

function save(preferences: Preferences) {
  current = preferences;
  try {
    localStorage.setItem(key, JSON.stringify(current));
  } catch {
    // Browsers with storage disabled can still change the current session.
  }
  listeners.forEach(listener => listener());
}
