"use client";
import Link from "next/link";
import React, { useState, useRef } from "react";
import styles from "../styles/page.module.css";

const ANIM_DURATION = 300;

const Navbar: React.FC = () => {
  const [showAboutText, setShowAboutText] = useState(false);
  const [closingAbout, setClosingAbout] = useState(false);
  const [showProjectsText, setShowProjectsText] = useState(false);
  const [closingProjects, setClosingProjects] = useState(false);
  const [showContactText, setShowContactText] = useState(false);
  const [closingContact, setClosingContact] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const aboutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const projectsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contactTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyToClipboard = () => {
    const email = "mikail.sadic@utexas.edu";
    navigator.clipboard.writeText(email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    });
  };

  const handleAboutClick = () => {
    if (showAboutText) {
      setClosingAbout(true);
      aboutTimer.current = setTimeout(() => {
        setShowAboutText(false);
        setClosingAbout(false);
      }, ANIM_DURATION);
    } else {
      if (aboutTimer.current) clearTimeout(aboutTimer.current);
      setClosingAbout(false);
      setShowAboutText(true);
    }
  };

  const handleProjectsClick = () => {
    if (showProjectsText) {
      setClosingProjects(true);
      projectsTimer.current = setTimeout(() => {
        setShowProjectsText(false);
        setClosingProjects(false);
      }, ANIM_DURATION);
    } else {
      if (projectsTimer.current) clearTimeout(projectsTimer.current);
      setClosingProjects(false);
      setShowProjectsText(true);
    }
  };

  const handleContactClick = () => {
    if (showContactText) {
      setClosingContact(true);
      contactTimer.current = setTimeout(() => {
        setShowContactText(false);
        setClosingContact(false);
      }, ANIM_DURATION);
    } else {
      if (contactTimer.current) clearTimeout(contactTimer.current);
      setClosingContact(false);
      setShowContactText(true);
    }
  };

  return (
    <nav className={styles.main}>
      <ul className={styles.main}>
        <li className={styles.list}>
          <button onClick={handleAboutClick}><div className={styles.ex}>About</div></button>
          {(showAboutText || closingAbout) && (
            <div className={closingAbout ? styles.slideDivAOut : styles.slideDivA}>
              <div className={closingAbout ? styles.slideTextOut : styles.slideText}>
                <p className={styles.aboutText}>
                Current Senior at The University of Texas at Austin studying Electrical
                and Computer Engineering. I was born in 2005 in Cedar Park, Texas, and I have an interest and passion in engineering and programming.
                </p>
              </div>
            </div>
          )}
        </li>
        <li className={styles.list}>
          <button onClick={handleProjectsClick}><div className={styles.ex}>Projects</div></button>
          {(showProjectsText || closingProjects) && (
            <div className={closingProjects ? styles.slideDivBOut : styles.slideDivB}>
              <div className={closingProjects ? styles.slideTextOut : styles.slideText}>
                <p className={styles.projectsText}>
                  <Link className={styles.projectsText} href="../pages/Engineering-Projects">Engineering Projects</Link>
                </p>
                <p className={styles.projectsText}>
                  <Link className={styles.projectsText} href="../pages/Hobby-Projects">Hobby Projects</Link>
                </p>
              </div>
            </div>
          )}
        </li>
        <li className={styles.list}>
          <button onClick={handleContactClick}><div className={styles.ex}>Extra</div></button>
          {(showContactText || closingContact) && (
            <div className={closingContact ? styles.slideTextOut : styles.slideText}>
              <p className={styles.projectsText}>
                  <Link className={styles.projectsText} href="https://drive.google.com/file/d/1tyvibBXBPmK1svmw-fmEd6FkxRr-DcEv/view?usp=sharing" target="_blank" rel="noopener noreferrer">Resume</Link>
                </p>
              <p className={styles.contactText}>
                Email:&nbsp;
                <span className={styles.email}>
                  <span className={styles.email} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onClick={copyToClipboard}>
                    {copied ? "________Copied!________" : hovered ? "_____Click to Copy_____" : "mikail.sadic@utexas.edu"}
                  </span>
                </span>
              </p>
                <p className={styles.ghub}>Github:{" "}
                  <Link className={styles.ghub} href="https://github.com/Mikail-Sadic-UT" target="_blank" rel="noopener noreferrer">
                    https://github.com/Mikail-Sadic-UT
                  </Link>
              </p>
              <p className={styles.ghub}>LinkedIn:{" "}
                  <Link className={styles.ghub} href="https://www.linkedin.com/in/mikail-sadic/" target="_blank" rel="noopener noreferrer">
                    https://www.linkedin.com/in/mikail-sadic/
                  </Link>
              </p>
            </div>
          )}
        </li>
      </ul>
    </nav>
  );
};
//poopu

export default Navbar;
