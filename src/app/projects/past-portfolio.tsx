import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { contacts, name } from "@/content/site";
import { Engineering, Hobby } from "./past-projects";
import background from "./background.jpg";
import styles from "./past-portfolio.module.css";

const resume = contacts.find(contact => contact.name === "Resume")!;
const email = contacts.find(contact => contact.name === "Email")!.description;
const profiles = contacts.filter(contact => contact.name === "GitHub" || contact.name === "LinkedIn");

function Dropdown({ label, children }: { label: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className={styles.dropdown}>
      <button className={styles.trigger} aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(value => !value)}>
        <span>{label}</span>
      </button>
      <div id={id} className={styles.panel} inert={!expanded}>
        <div>{children}</div>
      </div>
    </div>
  );
}

function OriginalSite() {
  const [light, setLight] = useState(false);
  const [page, setPage] = useState<"home" | "engineering" | "hobby">("home");
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);
  const site = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    site.current?.scrollTo(0, 0);
  }, [page]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch {
      window.location.href = "mailto:" + email;
    }
  }

  return (
    <div className={styles.site} data-light={light} ref={site}>
      <div className={styles.theme}>
        <Dropdown label="Theme">
          <small>Current: {light ? "Light" : "Dark"}</small>
          <div><button onClick={() => setLight(false)}>Dark</button> (Default)</div>
          <div><button onClick={() => setLight(true)}>Light</button> (ew..)</div>
        </Dropdown>
      </div>
      {page === "home" ? (
        <div className={styles.home}>
          <h2>{name}</h2>
          <p>Student</p>
          <Dropdown label="About">
            <p>Current Senior at The University of Texas at Austin studying Electrical and Computer Engineering. I was born in 2005 in Cedar Park, Texas, and I have an interest and passion in engineering and programming.</p>
          </Dropdown>
          <Dropdown label="Projects">
            <button onClick={() => setPage("engineering")}>Engineering Projects</button>
            <button onClick={() => setPage("hobby")}>Hobby Projects</button>
          </Dropdown>
          <Dropdown label="Extra">
            <div className={styles.extra}>
              <p><a href={resume.href} target="_blank" rel="noopener noreferrer">Resume</a></p>
              <p>
                Email: <button onClick={copyEmail} aria-label={copied ? "Copied!" : `Copy ${email}`}
                  onPointerEnter={event => setHovered(event.pointerType === "mouse")}
                  onPointerLeave={() => setHovered(false)}>
                  {copied ? "________Copied!________" : hovered ? "_____Click to Copy_____" : email}
                </button>
              </p>
              {profiles.map(contact => (
                <p key={contact.name}>
                  {contact.name === "GitHub" ? "Github" : contact.name}:{" "}
                  <a href={contact.href} target="_blank" rel="noopener noreferrer">{contact.href}</a>
                </p>
              ))}
            </div>
          </Dropdown>
        </div>
      ) : (
        <div className={styles.projects} key={page}>
          <button onClick={() => setPage("home")} aria-label="Back to original homepage">&lt;</button>
          {page === "engineering" ? <Engineering /> : <Hobby />}
        </div>
      )}
    </div>
  );
}

export function PastPortfolio() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={styles.travel} aria-haspopup="dialog" onClick={() => {
        setOpen(true);
        dialog.current?.showModal();
      }}>
        <span className={styles.thumbnail} aria-hidden="true">
          <Image src={background} alt="" fill sizes="12rem" />
          <span>{name}<small>Student</small></span>
        </span>
        <span className={styles.caption}>
          <span>Go to the past</span>
          <small>See the original site</small>
        </span>
      </button>
      <dialog className={styles.archive} ref={dialog} aria-label="Original portfolio"
        onClose={() => setOpen(false)} onKeyDown={event => event.stopPropagation()}>
        <button className={styles.present} onClick={() => dialog.current?.close()}>Return to the present</button>
        {open && <OriginalSite />}
      </dialog>
    </>
  );
}
