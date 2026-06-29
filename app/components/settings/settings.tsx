"use client";
import React, { useState, useRef } from "react";
import styles from "./styles/page.module.css"
import Link from "next/link";
import { useTheme } from "next-themes";

const ANIM_DURATION = 300;

const Settings: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [closingSettings, setClosingSettings] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {theme, setTheme} = useTheme();

  const handleAboutClick = () => {
    if (showSettings) {
      setClosingSettings(true);
      timerRef.current = setTimeout(() => {
        setShowSettings(false);
        setClosingSettings(false);
      }, ANIM_DURATION);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      setClosingSettings(false);
      setShowSettings(true);
    }
  };
  

  return (
    <nav className={styles.setting}>
      <ul className={styles.list}>
        <li className={styles.settings}>
        <button onClick={handleAboutClick}><div className={styles.settings}>Theme</div></button>
          {(showSettings || closingSettings) && (
            <div className={styles.dropdown}>
              <div className={closingSettings ? styles.slideTextOut : styles.slideText}>
                <h4 className={styles.current}>Current: {theme}</h4>
                <h6 className={styles.click}><button className={styles.theme} onClick={() => setTheme("Dark")}>Dark </button> (Default)</h6>
                <p className={styles.subText}><button className={styles.theme} onClick={() => setTheme("Light")}>Light </button> (ew..)</p>
                {/*<h5 className={styles.themeText}>Info</h5>
                <p className={styles.stats}><Link className={styles.stats} href="/User-Stats">User Stats (WIP)</Link></p>*/}
              </div>
            </div>
          )}
        </li>
      </ul>
    </nav>
  );
};

export default Settings;