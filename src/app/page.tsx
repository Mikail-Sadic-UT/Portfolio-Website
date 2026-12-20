"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowKey, Circuit, Diamond } from "./art";
import { Cracks } from "./cracks";
import { SettingsMenu } from "./settings-menu";
import { sections } from "./sections";
import { GlitchText } from "./glitch-text";
import { Embers } from "./embers";
import { adjust, options, qualityLevels, usePreferences } from "./settings";

const name = "Mikail Sadic";
const touchQuery = "(max-width: 900px), (hover: none), (pointer: coarse)";

function subscribeToTouch(update: () => void) {
  const media = matchMedia(touchQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function readPath(hash: string) {
  const [group, item] = hash.slice(1).split("/");
  const section = sections.find(s => s.name.toLowerCase() === group);
  const settings = section?.name === "Settings";
  const page = settings ? undefined : section?.items.find(entry => entry.name.toLowerCase() === item);
  return { section, page, settings };
}

function subscribeToHash(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
    window.removeEventListener("pageshow", update);
  };
}

function openMenu(path: string) {
  location.hash = path.toLowerCase();
}

export default function Home() {
  // Clear the old section before the hash subscription reads it on hydration.
  useLayoutEffect(() => {
    const [navigation] = performance.getEntriesByType("navigation");
    if (navigation && "type" in navigation && navigation.type === "reload" && location.href.includes("#")) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }, []);

  const hash = useSyncExternalStore(subscribeToHash, () => location.hash, () => "");
  const { section, page, settings } = readPath(hash);
  const prefs = usePreferences();
  const touch = useSyncExternalStore(subscribeToTouch, () => matchMedia(touchQuery).matches, () => false);
  const twoTap = touch || prefs.layout === "Phone";
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = prefs.motion === "Reduced";
  const quality = qualityLevels[prefs.quality];
  const [intro, setIntro] = useState(true);
  const pendingMenu = useRef<string | null>(null);
  const [active, setActive] = useState(0);
  const menu = useRef<HTMLElement>(null);
  const content = useRef<HTMLElement>(null);
  const back = section && page ? section.name.toLowerCase() : "";
  const choices = section?.items ?? sections;
  const preview = choices[active];
  const option = settings ? options[active] : undefined;
  const position = option?.values.findIndex(value => value === prefs[option.key]) ?? -1;

  const [lastHash, setLastHash] = useState(hash);
  if (hash !== lastHash) {
    setLastHash(hash);
    setIntro(false);
    setActive(0);
    setSelected(null);
  }

  useEffect(() => {
    content.current?.focus({ preventScroll: true });
  }, [hash]);

  useEffect(() => {
    if (!intro) return;
    // An already-finished animation or reduced motion needs no waiting.
    const glow = menu.current?.parentElement?.getAnimations({ subtree: true })
      .find(animation => animation instanceof CSSAnimation && animation.animationName === "ignite");
    let cancelled = false;
    function finish() {
      if (cancelled) return;
      setIntro(false);
      if (pendingMenu.current && !location.hash) openMenu(pendingMenu.current);
      pendingMenu.current = null;
    }
    (glow?.finished ?? Promise.resolve()).then(finish, finish);
    return () => { cancelled = true; };
  }, [intro]);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape" && section) {
        openMenu(back);
        return;
      }
      const buttons = menu.current?.querySelectorAll<HTMLElement>("button:not(.step), input[type=checkbox]");
      if (!buttons?.length) return;
      if (option && !("checkbox" in option) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        adjust(option, event.key === "ArrowLeft" ? -1 : 1);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        const next = (active + step + buttons.length) % buttons.length;
        buttons[next].focus();
        if (twoTap && !settings) setSelected(next);
      } else if (event.key === "Enter" && !event.repeat) {
        if (event.target instanceof HTMLElement && event.target.matches(".step")) return;
        event.preventDefault();
        buttons[active]?.click();
      }
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [active, section, back, settings, twoTap, option]);

  const hint = preview && (
    <p className="preview" aria-hidden="true">
      <GlitchText key={preview.name} text={preview.description} />
    </p>
  );

  return (
    <div className="display" data-layout={prefs.layout} data-theme={prefs.theme} data-motion={prefs.motion}>
      <main
        data-view={page ? "detail" : section ? "section" : "home"}
        data-intro={intro && !section && prefs.intro === "On" && !reduced}
        data-settings={settings}
      >
        <div className="stone" aria-hidden="true" />
        <Cracks scale={quality.effects} reducedMotion={reduced} theme={prefs.theme} />
        {prefs.particles === "On" && (
          <Embers selection={page?.name ?? preview?.name ?? "Back"} level={page ? 2 : section ? 1 : 0}
            reducedMotion={reduced} scale={quality.effects} />
        )}
        <header>
          <h1 aria-label={name}>
            {Array.from(name, (letter, index) => (
              <span key={index} style={{ animationDelay: `${Math.abs(index - (name.length - 1) / 2) * 90}ms` }}>
                {letter}
              </span>
            ))}
          </h1>
          <div className="signature" aria-hidden={!!page}>
            <p>Electrical &amp; Computer Engineer</p>
            <div className="divider" aria-hidden="true"><Diamond /></div>
          </div>
          {section && !page && hint}
        </header>

        {section && page ? (
          <>
            <button className="back" onClick={() => openMenu(back)}>
              <Circuit compact />
              <span><span aria-hidden="true">‹</span> {section.name}</span>
            </button>
            <article key={page.name} ref={content} tabIndex={-1} aria-labelledby="page-title">
              <h2 id="page-title">{page.name}</h2>
              <p><GlitchText text={page.description} /></p>
            </article>
          </>
        ) : (
          <nav ref={menu} aria-label={section?.name ?? "Main menu"}>
            <div key={section?.name ?? "home"} className="panel">
              {section && <h2 aria-live="polite">{section.name}</h2>}
              {settings ? (
                <SettingsMenu active={active} onSelect={setActive} />
              ) : choices.map(({ name, description }, index) => (
                <button
                  key={name}
                  className="choice"
                  data-selected={twoTap ? selected === index : active === index}
                  aria-label={name}
                  aria-describedby={name}
                  onPointerEnter={() => { if (!twoTap) setActive(index); }}
                  onFocus={() => setActive(index)}
                  onClick={() => {
                    if (twoTap && selected !== index) {
                      setSelected(index);
                      setActive(index);
                      return;
                    }
                    if (intro) pendingMenu.current = name;
                    else openMenu(section ? section.name + "/" + name : name);
                  }}
                >
                  <span className="label"><Circuit />{name}<Circuit /></span>
                  <span hidden id={name}>{description}</span>
                </button>
              ))}
              {twoTap && !settings && (
                <p className="summary" aria-live="polite">
                  {selected !== null && choices[selected] && (
                    <GlitchText key={selected} text={choices[selected].description} />
                  )}
                </p>
              )}
              {!section && hint}
              {section && (
                <button className="back" onClick={() => openMenu("")}
                  onFocus={() => setActive(choices.length)}
                  onPointerEnter={() => setActive(choices.length)}
                  data-selected={active === choices.length}>
                  <Circuit compact />
                  <span><span aria-hidden="true">‹</span> Back</span>
                  <Circuit compact />
                </button>
              )}
            </div>
          </nav>
        )}
        {!page && (
          <footer>
            <span><ArrowKey direction="up" /><ArrowKey direction="down" /> Navigate</span>
            {option && !("checkbox" in option) ? (
              <span>
                {position > 0 && <ArrowKey direction="left" />}
                {position < option.values.length - 1 && <ArrowKey direction="right" />}
                Change
              </span>
            ) : <span><kbd>Enter</kbd> {option ? "Toggle" : "Select"}</span>}
            {section && <span><kbd>Esc</kbd> Back</span>}
          </footer>
        )}
      </main>
    </div>
  );
}
