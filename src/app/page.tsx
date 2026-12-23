"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowKey, Circuit, Diamond } from "./art";
import Image from "next/image";
import { projectGroups } from "./projects/data";
import { BoardModel } from "./projects/board-model";
import { GlobeDemo } from "./projects/globe-demo";
import { PassFail } from "./projects/pass-fail";
import { ProjectSections } from "./projects/project-sections";
import { RayTracerDemo } from "./projects/ray-tracer-demo";
import { VlsiLabs } from "./projects/vlsi-labs";
import { Cracks } from "./cracks";
import { SettingsMenu } from "./settings-menu";
import { aboutItems, contacts, sections } from "./sections";
import { ContactPreview } from "./contact-preview";
import { GlitchText } from "./glitch-text";
import { Embers } from "./embers";
import { adjust, options, palettes, qualityLevels, usePreferences } from "./settings";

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
  const contact = section?.name === "Contact";
  const about = section?.name === "About";
  const itemIndex = section?.items.findIndex(entry => entry.name.toLowerCase() === item) ?? -1;
  const page = section?.name === "Projects" ? projectGroups[itemIndex] : undefined;
  const initial = settings ? -1 : itemIndex;
  return { section, page, settings, contact, about, initial };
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
  const { section, page, settings, contact, about, initial } = readPath(hash);
  const prefs = usePreferences();
  const touch = useSyncExternalStore(subscribeToTouch, () => matchMedia(touchQuery).matches, () => false);
  const twoTap = touch || prefs.layout === "Phone";
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = prefs.motion === "Reduced";
  const quality = qualityLevels[prefs.quality];
  const palette = palettes[prefs.accent];
  const accent = palette[prefs.theme];
  const [intro, setIntro] = useState(true);
  const pendingMenu = useRef<string | null>(null);
  const [active, setActive] = useState(0);
  const [menuSelections, setMenuSelections] = useState<Record<string, number>>({});
  const menu = useRef<HTMLElement>(null);
  const biography = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLElement | null>(null);
  const [actionFocused, setActionFocused] = useState(false);
  const content = useRef<HTMLElement>(null);
  const back = section && page ? section.name.toLowerCase() : "";
  const choices = section?.items ?? sections;
  const preview = choices[active];
  const option = settings ? options[active] : undefined;
  const position = option?.values.findIndex(value => value === prefs[option.key]) ?? -1;
  const menuKey = section?.name ?? "";

  function leaveMenu() {
    setMenuSelections(current => ({ ...current, [menuKey]: 0 }));
    openMenu("");
  }

  function selectItem(index: number) {
    setActive(index);
    if (index < choices.length && menuSelections[menuKey] !== index) {
      setMenuSelections(current => ({ ...current, [menuKey]: index }));
    }
  }

  const [lastHash, setLastHash] = useState(hash);
  if (hash !== lastHash) {
    const next = initial >= 0 ? initial : menuSelections[menuKey];
    if (initial >= 0 && menuSelections[menuKey] !== initial) {
      setMenuSelections({ ...menuSelections, [menuKey]: initial });
    }
    setLastHash(hash);
    setIntro(false);
    setActive(next ?? 0);
    setSelected(next ?? (about ? 0 : null));
    setActionFocused(false);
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
      const key = event.key;
      if (event.target === biography.current) {
        if (key === "Escape") menu.current?.querySelectorAll<HTMLButtonElement>(".choice")[active]?.focus();
        return;
      }
      if (key === "Enter" && event.target instanceof HTMLElement && event.target.matches(".theme-toggle")) return;
      if (contact && key === "ArrowLeft") {
        event.preventDefault();
        if (event.repeat || !contacts[active]) return;
        if (twoTap && selected !== active) {
          setSelected(active);
        } else {
          action.current?.focus();
        }
        return;
      }
      if (contact && key === "ArrowRight") {
        event.preventDefault();
        if (!event.repeat && event.target === action.current) {
          menu.current?.querySelectorAll<HTMLButtonElement>(".choice")[active]?.focus();
        }
        return;
      }
      if (event.target === action.current) {
        if (key === "Enter") return;
        if (key === "Escape") {
          menu.current?.querySelectorAll<HTMLButtonElement>(".choice")[active]?.focus();
          return;
        }
      }
      if (key === "Escape" && section && !event.repeat) {
        openMenu(back);
        return;
      }
      const buttons = menu.current?.querySelectorAll<HTMLElement>(".choice, .setting-value, .setting input, .reset, .back");
      if (!buttons?.length) return;
      if (option && !("checkbox" in option) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        adjust(option, event.key === "ArrowLeft" ? -1 : 1);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        let next = (active + step + buttons.length) % buttons.length;
        while (buttons[next].matches(":disabled")) {
          next = (next + step + buttons.length) % buttons.length;
        }
        buttons[next].focus();
        if (twoTap && !settings) setSelected(next);
      } else if (key === "Enter" && !event.repeat) {
        if (event.target instanceof HTMLElement && event.target.matches(".step")) return;
        event.preventDefault();
        buttons[active]?.click();
      }
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [active, selected, section, back, contact, settings, twoTap, option]);

  const enterLabel = actionFocused ? (contacts[active]?.href ? "Open" : "Copy") : option ? "Toggle" : "Select";
  const nextTheme = prefs.theme === "Dark" ? "Light" : "Dark";
  const contactPreview = contact && contacts[active] && (
    <div className="contact-preview" onFocus={() => setActionFocused(true)} onBlur={() => setActionFocused(false)}>
      <ContactPreview key={active} item={contacts[active]} selected={actionFocused || twoTap}
        actionRef={node => { action.current = node; }} />
    </div>
  );
  const aboutItem = aboutItems[twoTap ? selected ?? active : active];
  const inlinePreview = about && aboutItem ? (
    <div className="about-copy" key={aboutItem.name} ref={biography} tabIndex={0} role="region" aria-label={aboutItem.name}>
      {aboutItem.entries.map(({ title, text }) => (
        <div key={title || text}>
          {title && <h3><GlitchText text={title} /></h3>}
          <p>{text}</p>
        </div>
      ))}
    </div>
  ) : contactPreview;
  const hint = contact || about ? (
    !twoTap && <div className="preview">{inlinePreview}</div>
  ) : preview && (
    <p className="preview" aria-hidden="true">
      <GlitchText key={preview.name} text={preview.description} />
    </p>
  );

  return (
    <div className="display" data-layout={prefs.layout} data-theme={prefs.theme} data-motion={prefs.motion}
      style={{ "--accent": accent, "--glow": palette.glow, "--highlight": palette.highlight } as React.CSSProperties}>
      <main
        data-view={page ? "detail" : section ? "section" : "home"}
        data-intro={intro && !section && prefs.intro === "On" && !reduced}
        data-settings={settings}
        data-contact={contact}
        data-about={about}
      >
        <button className="theme-toggle" type="button" aria-label={`Switch to ${nextTheme.toLowerCase()} mode`}
          title={`Switch to ${nextTheme.toLowerCase()} mode`} onClick={() => adjust(options[0])}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
            strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {nextTheme === "Light" ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
              </>
            ) : <path d="M20.6 14.2A8.8 8.8 0 0 1 9.8 3.4a8.8 8.8 0 1 0 10.8 10.8Z" />}
          </svg>
        </button>
        <div className="stone" aria-hidden="true" />
        <Cracks scale={quality} reducedMotion={reduced} accent={accent} />
        {prefs.particles === "On" && (
          <Embers selection={page?.name ?? preview?.name ?? "Back"} level={page ? 2 : section ? 1 : 0}
            reducedMotion={reduced} scale={quality} palette={palette} speed={prefs.speed / 100}
            spawnRate={prefs.spawnRate / 100} reactivity={.75 * (prefs.reactivity / 100)} />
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
              {page.projects.map(({ title, context, paragraphs, image, video, links, demo, board, short, intro, sections: parts }) => (
                <Fragment key={title}>
                {intro && <p className="projects-intro">{intro}</p>}
                <section className={short ? "short-project" : undefined}>
                  <div className="project" data-demo={demo} data-board={board ? "" : undefined} data-sections={parts ? "" : undefined}>
                    <div>
                      <h3>{title}</h3>
                      {context && <p className="project-context">{context}</p>}
                      {paragraphs.map(text => <p key={text}>{text}</p>)}
                      {(video || links) && <div className="project-links">
                        {video && (
                          <a href={video.href} target="_blank" rel="noopener noreferrer">
                            {video.label} <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        {Object.entries(links ?? {}).map(([label, href]) => (
                          <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                            {label} <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </div>}
                    </div>
                    {board && <BoardModel title={title} {...board} />}
                    {image && (
                      <a className={video ? "project-video" : undefined} href={video?.href ?? image.src}
                        target="_blank" rel="noopener noreferrer"
                        aria-label={video ? `${video.label} for ${title} on YouTube` : `View full-size image of ${title}`}>
                        <Image src={image} alt={title}
                          sizes={video ? "(max-width: 540px) 90vw, (max-width: 900px) 480px, 35vw" : "(max-width: 900px) 85vw, 30vw"} />
                        {video && <span className="project-play" aria-hidden="true">▶</span>}
                      </a>
                    )}
                  </div>
                  {parts && <ProjectSections sections={parts} />}
                  {demo === "globe" && <GlobeDemo />}
                  {demo === "pass-fail" && <PassFail />}
                  {demo === "ray-tracer" && <RayTracerDemo />}
                  {demo === "vlsi" && <VlsiLabs />}
                </section>
                </Fragment>
              ))}
            </article>
          </>
        ) : (
          <nav ref={menu} aria-label={section?.name ?? "Main menu"}>
            <div key={section?.name ?? "home"} className="panel">
              {section && <h2 aria-live="polite">{section.name}</h2>}
              {settings ? (
                <SettingsMenu active={active} onSelect={selectItem} />
              ) : choices.map(({ name, description }, index) => (
                <button
                  key={name}
                  className="choice"
                  data-selected={twoTap && !about ? selected === index : active === index && !actionFocused}
                  aria-label={name}
                  aria-describedby={name}
                  onPointerDown={event => {
                    if (actionFocused && active === index) event.preventDefault();
                  }}
                  onPointerEnter={() => {
                    if (twoTap || actionFocused) return;
                    selectItem(index);
                  }}
                  onFocus={() => {
                    selectItem(index);
                    if (twoTap && about) setSelected(index);
                  }}
                  onClick={() => {
                    if (about) {
                      const copy = biography.current;
                      if (active === index && copy && copy.scrollHeight > copy.clientHeight) copy.focus();
                      selectItem(index);
                      setSelected(index);
                      return;
                    }
                    if (twoTap && selected !== index) {
                      setSelected(index);
                      selectItem(index);
                      return;
                    }
                    if (contact) {
                      if (twoTap || (actionFocused && active === index)) action.current?.click();
                      else action.current?.focus();
                    } else if (intro) pendingMenu.current = name;
                    else openMenu(section ? section.name + "/" + name : name);
                  }}
                >
                  <span className="label"><Circuit />{name}<Circuit /></span>
                  <span hidden id={name}>{description}</span>
                </button>
              ))}
              {twoTap && !settings && (
                <div className="summary" aria-live="polite">
                  {about ? inlinePreview : selected !== null && choices[selected] && (contact ? contactPreview : (
                    <GlitchText key={selected} text={choices[selected].description} />
                  ))}
                </div>
              )}
              {!section && hint}
              {section && (
                <button className="back" onClick={leaveMenu}
                  onFocus={() => setActive(choices.length)}
                  onPointerEnter={() => {
                    action.current?.blur();
                    setActive(choices.length);
                  }}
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
            <span>
              <ArrowKey direction="up" /><ArrowKey direction="down" />
              {contact && <><ArrowKey direction="left" /><ArrowKey direction="right" /></>}
              Navigate
            </span>
            {option && !("checkbox" in option) ? (
              <span>
                {("loop" in option || position > 0) && <ArrowKey direction="left" />}
                {("loop" in option || position < option.values.length - 1) && <ArrowKey direction="right" />}
                Change
              </span>
            ) : <span><kbd>Enter</kbd> {enterLabel}</span>}
            {section && <span><kbd>Esc</kbd> Back</span>}
          </footer>
        )}
      </main>
    </div>
  );
}
