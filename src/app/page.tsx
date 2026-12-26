"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowKey, Circuit, Diamond } from "./art";
import { contacts, name, tagline } from "@/content/site";
import { ProjectDetail } from "./projects/project-detail";
import { CategoryPicker, ProjectPicker } from "./projects/project-picker";
import { Cracks } from "./cracks";
import { SettingsMenu } from "./settings-menu";
import { aboutItems, projectGroups, sections } from "./sections";
import { ContactPreview } from "./contact-preview";
import { GlitchText } from "./glitch-text";
import { Embers } from "./embers";
import { adjust, options, palettes, qualityLevels, restoreLayout, useDesktopScale, usePreferences } from "./settings";

const touchQuery = "(max-width: 900px), (hover: none), (pointer: coarse)";

function subscribeToTouch(update: () => void) {
  const media = matchMedia(touchQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function readPath(hash: string) {
  const [group, item, slug] = hash.slice(1).split("/");
  const section = sections.find(s => s.name.toLowerCase() === group);
  const settings = section?.name === "Settings";
  const contact = section?.name === "Contact";
  const about = section?.name === "About";
  const itemIndex = section?.items.findIndex(entry => entry.name.toLowerCase() === item) ?? -1;
  const page = section?.name === "Projects" ? projectGroups[itemIndex] : undefined;
  const project = page?.projects.find(entry => !entry.planned &&
    (entry.slug === slug || entry.boards?.some(board => board.slug === slug)));
  const initial = settings ? -1 : itemIndex;
  return { section, page, project, slug, settings, contact, about, initial };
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
  const { section, page, project, slug, settings, contact, about, initial } = readPath(hash);
  const prefs = usePreferences();
  const touch = useSyncExternalStore(subscribeToTouch, () => matchMedia(touchQuery).matches, () => false);
  const twoTap = touch || prefs.layout === "Phone";
  const desktopScale = useDesktopScale();
  const previewDesktop = prefs.layout === "Desktop" && desktopScale < 1;
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = prefs.motion === "Reduced";
  const quality = qualityLevels[prefs.quality];
  const palette = palettes[prefs.accent];
  const accent = palette[prefs.theme];
  const [intro, setIntro] = useState(true);
  const [preparing, setPreparing] = useState(true);
  const pendingMenu = useRef<string | null>(null);
  const [active, setActive] = useState(0);
  const [menuSelections, setMenuSelections] = useState<Record<string, number>>({});
  const menu = useRef<HTMLElement>(null);
  const previewRegion = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLElement | null>(null);
  const [actionFocused, setActionFocused] = useState(false);
  const content = useRef<HTMLElement>(null);
  const projects = section?.name === "Projects";
  const categoryPath = page ? `projects/${page.name.toLowerCase()}` : "";
  const back = project ? categoryPath : page ? "projects" : "";
  const [lastProject, setLastProject] = useState<Record<string, string>>({});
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
  // Returning from a category selects its card. Opening Projects from the menu selects nothing.
  const [origin, setOrigin] = useState<string>();
  if (hash !== lastHash) {
    if (project && lastProject[categoryPath] !== project.slug) {
      setLastProject({ ...lastProject, [categoryPath]: project.slug });
    }
    const next = initial >= 0 ? initial : menuSelections[menuKey];
    if (initial >= 0 && menuSelections[menuKey] !== initial) {
      setMenuSelections({ ...menuSelections, [menuKey]: initial });
    }
    setOrigin(readPath(lastHash).page?.name);
    setLastHash(hash);
    setIntro(false);
    setActive(next ?? 0);
    setSelected(next ?? (about ? 0 : null));
    setActionFocused(false);
  }

  useEffect(() => {
    if (!project) return;
    content.current?.focus({ preventScroll: true });
    if (slug !== project.slug) document.getElementById(`board-${slug}`)?.scrollIntoView({ block: "start" });
  }, [project, slug]);

  useEffect(() => {
    if (!intro) return;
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
    if (!glow) return () => { cancelled = true; };

    // Give the background canvases a paint before starting the desktop entrance.
    const stone = new Image();
    stone.src = "/stone.webp";
    const codeFont = getComputedStyle(document.documentElement).getPropertyValue("--font-code");
    let frame = 0;
    const timeout = window.setTimeout(() => setPreparing(false), 1200);
    Promise.allSettled([stone.decode(), document.fonts.load(`1rem ${codeFont}`)]).then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          clearTimeout(timeout);
          setPreparing(false);
        });
      });
    });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [intro]);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      if (event.target === previewRegion.current) {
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
    <div className="contact-preview" key={active} onFocus={() => setActionFocused(true)} onBlur={() => setActionFocused(false)}>
      <ContactPreview item={contacts[active]} selected={actionFocused || twoTap}
        actionRef={node => { action.current = node; }} />
    </div>
  );
  const item = about ? aboutItems[twoTap ? selected ?? active : active] : undefined;
  const inlinePreview = item ? (
    <div className="menu-copy" key={item.name} ref={previewRegion} tabIndex={0} role="region" aria-label={item.name}>
      {item.entries.map(({ title, text }) => (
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

  const showingIntro = intro && !section && prefs.intro === "On" && !reduced;
  const highlighted = twoTap && !about ? selected : actionFocused ? null : active;
  const visibleSelection = showingIntro ? null : highlighted;

  const themeToggle = (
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
  );
  const pageBottom = (
    <div className="page-bottom">
      <small>© {new Date().getFullYear()} {name}</small>
      {themeToggle}
    </div>
  );

  return (
    <div className="display" data-layout={prefs.layout} data-theme={prefs.theme} data-motion={prefs.motion}
      style={{ "--accent": accent, "--glow": palette.glow, "--highlight": palette.highlight } as React.CSSProperties}>
      {previewDesktop && (
        <button className="return-phone" onClick={restoreLayout}>Back to phone view</button>
      )}
      <main style={previewDesktop ? { transform: `scale(${desktopScale})` } : undefined}
        data-view={projects ? "detail" : section ? "section" : "home"}
        data-intro={showingIntro}
        data-preparing={preparing}
        data-settings={settings}
        data-contact={contact}
        data-long-preview={about}
      >
        {project ? themeToggle : pageBottom}
        <div className="stone" aria-hidden="true" />
        <Cracks scale={quality} reducedMotion={reduced} accent={accent} />
        {prefs.particles === "On" && (
          <Embers selection={project?.title ?? page?.name ?? preview?.name ?? "Back"} level={page ? 2 : section ? 1 : 0}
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
          {showingIntro && <p className="intro-note">Best experienced on desktop</p>}
          <div className="signature" aria-hidden={projects}>
            <p>{tagline}</p>
            <div className="divider"><Diamond /></div>
          </div>
          {section && !projects && hint}
        </header>

        {section && projects ? (
          <>
            <button className="back" onClick={() => openMenu(back)}>
              <Circuit compact />
              <span><span aria-hidden="true">‹</span> {project ? page?.name : page ? section.name : "Menu"}</span>
            </button>
            <article key={slug ?? page?.name ?? section.name} ref={content} tabIndex={-1} aria-labelledby="page-title" data-picker={!project}>
              {project ? (
                <>
                  <ProjectDetail project={project} />
                  {pageBottom}
                </>
              ) : page ? (
                <ProjectPicker group={page} path={categoryPath} initialSlug={lastProject[categoryPath]} />
              ) : (
                <CategoryPicker groups={projectGroups} initial={origin} onSelect={selectItem} />
              )}
            </article>
          </>
        ) : (
          <nav ref={menu} aria-label={section?.name ?? "Main menu"}>
            <div key={section?.name ?? "home"} className={section ? "panel section-menu" : "panel"}>
              {section && <h2 aria-live="polite">{section.name}</h2>}
              {settings ? (
                <SettingsMenu active={active} onSelect={selectItem} />
              ) : choices.map(({ name, description }, index) => (
                <button
                  key={name}
                  className="choice"
                  data-selected={visibleSelection === index}
                  aria-label={name}
                  aria-describedby={name}
                  onPointerDown={event => {
                    if (actionFocused && active === index) event.preventDefault();
                  }}
                  onPointerEnter={() => {
                    if (twoTap) return;
                    action.current?.blur();
                    selectItem(index);
                  }}
                  onFocus={() => {
                    selectItem(index);
                    if (twoTap && about) setSelected(index);
                  }}
                  onClick={() => {
                    if (about) {
                      const copy = previewRegion.current;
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
                    if (contact) action.current?.focus();
                    else if (intro) pendingMenu.current = name;
                    else openMenu(section ? section.name + "/" + name : name);
                  }}
                >
                  <span className="label"><Circuit />{name}<Circuit /></span>
                  <span hidden id={name}>{description}</span>
                </button>
              ))}
              {twoTap && !settings && (
                <div className="summary" aria-live="polite">
                  {about ? inlinePreview : visibleSelection !== null && choices[visibleSelection] && (contact ? inlinePreview : (
                    <GlitchText key={visibleSelection} text={choices[visibleSelection].description} />
                  ))}
                </div>
              )}
              {!section && visibleSelection !== null && hint}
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
        {!project && (
          <footer>
            <span>
              <ArrowKey direction="up" /><ArrowKey direction="down" />
              {(contact || projects) && <><ArrowKey direction="left" /><ArrowKey direction="right" /></>}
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
