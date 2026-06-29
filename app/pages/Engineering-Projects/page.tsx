import Link from 'next/link';
import React from "react";
import styles from "./styles/page.module.css";
import Settings from "../../components/settings/settings"

export default function Page() {
  return (
    <main>
      <div className={styles.settings}><Settings/></div>
      <div className={styles.backButton}>
        <Link className={styles.backButton} href="/">
          <div className={styles.backArrow}>
          <span><div className={styles.backArrow}>&lt;</div></span>
          </div>
        </Link>
      </div>
      <div className={styles.title}>
        <h1 className={styles.mainTitle}>Engineering Projects</h1>
        <div>
        <h2 className={styles.projName}>POV Globe | 2026 | 1st Place</h2>
        <p className={styles.projText}>A persistence-of-vision LED globe built for the TM4C. How it works is basically a blade of SK9822 LEDs spins on a motor, and by clocking out image columns in sync with the motor's rotation, a stable spherical image fuses in mid-air due to how our eyes integrate light. I worked on both the firmware and hardware for this project.</p>
        <p className={styles.projText}>The firmware handles motor control with hall-sensor feedback, a double buffered SSI+DMA pipeline @20MHz to drive the LEDs in sync with each rotation, and SD card streaming for both static images and GIF animations. On the hardware side, I designed the PCB in KiCad which involved typical MCU routing, multiple voltage lines, and high density power regulation (up to 6 amps) to power the LEDs (and other hardware).</p>
        <p className={styles.projText}>The project won 1st place in the embedded lab competition. Check out the video my friend made!! (over 100k views!)</p>
        <p className={styles.ghubText}>Youtube:{" "}
          <Link className={styles.projLink} href="https://youtu.be/JPuDUcfGZ3w" target="_blank" rel="noopener noreferrer">
          https://youtu.be/JPuDUcfGZ3w
          </Link>
        </p>
        <p className={styles.ghubText}>Github:{" "}
          <Link className={styles.projLink} href="https://github.com/Mikail-Sadic-UT/POV-Globe" target="_blank" rel="noopener noreferrer">
          https://github.com/Mikail-Sadic-UT/POV-Globe
          </Link>
        </p>
        </div>
        <div>
        <h2 className={styles.projName}>CM5 Driver Display Board | 2025</h2>
        <p className={styles.projText}>A CM5 daughter board I built for the Longhorn Racing Solar Team. The board takes 24V input and handles full power protection (reverse polarity, reverse current, over/under voltage, and overcurrent) before stepping down to 5V for the rest of the board.</p>
        <p className={styles.projText}>It also includes a CAN-SPI transceiver, basic IO, and high-speed IO through HDMI and USB 3.0, which required impedance matching and controlled-impedance routing.</p>
        </div>
        <div>
       <h2 className={styles.projName}>Microcontroller Game | Apr 2024 | 1st Place</h2>
        <p className={styles.projText}>The final project for my ECE-319K (Intro to Embedded Systems) class, which is a game built on C and running off of the TI-M0+ microcontroller.</p>
        <p className={styles.projText}>I made a bullet-hell style game, PASS//FAIL, where the objective is to dodge large numbers of bullets shot from the boss while shooting back.
        The game's main points are its difficulty, smoothness despite the number of entities on the screen, and the bullet patterns and boss phases themselves.
        It is entirely written in C, consisting of 1,800+ lines of code, including custom driver implementation. There was also extensive player testing to fine-tune
        controls, difficulty, and overall user experience.</p>
        <p className={styles.projText}>This game was the winner of my class competition, and came 5th overall in the combined class competition.</p>
        <p className={styles.ghubText}>Youtube:{" "}
          <Link className={styles.projLink} href="https://www.youtube.com/watch?v=lAslunfPq5c" target="_blank" rel="noopener noreferrer">
          https://www.youtube.com/watch?v=lAslunfPq5c
          </Link>
        </p>
        <p className={styles.ghubText}>Github:{" "}
          <Link className={styles.projLink} href="https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9" target="_blank" rel="noopener noreferrer">
          https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9
          </Link>
        </p>
        </div>
        <div>
        <h2 className={styles.projName}>FPV RC Car | 2024</h2>
        <p className={styles.projText}>A project that I've organized and started up with a group of friends, with the goal of creating an FPV VR RC Car.
           The plan is to build it from the ground up as much as we can, from CAD, to PCBs, to Controllers, to Software.
            The idea is to drive the RC car in VR with a virtual wheel and real-time video feedback.
             This project includes the creation of custom CAD models, Unity C# VR integration, embedded C programming, and real-time video & control transmition.</p>
        <p className={styles.projText}>The project currently has multiple aspects fully working and/or at a proof of concept stage.</p>
        <p className={styles.ghubText}>Github:{" "}
          <Link className={styles.projLink} href="https://github.com/Basement-Builders-Club" target="_blank" rel="noopener noreferrer">
          https://github.com/Basement-Builders-Club
          </Link>
        </p>
        </div>
        <div>
        <h2 className={styles.projName}>Portfolio Website | Jan 2024</h2>
        <p className={styles.projText}>My first main engineering project that I'm tackling to use for future projects I plan on doing. Built on Next.js (a React framework), HTML and CSS.</p>
        <p className={styles.ghubText}>Github:{" "}
          <Link className={styles.projLink} href="https://github.com/Mikail-Sadic-UT/Portfolio-Website" target="_blank" rel="noopener noreferrer">
          https://github.com/Mikail-Sadic-UT/Portfolio-Website
          </Link>
        </p>
        </div>
      </div>
    </main>
  )
}