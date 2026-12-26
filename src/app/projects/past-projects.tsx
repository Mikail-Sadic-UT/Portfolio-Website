import { tracks } from "@/content/music";

// Project descriptions from the previous portfolio.
export function Engineering() {
  return (
    <>
      <h2>Engineering Projects</h2>
      <div>
        <h3>POV Globe | 2026 | 1st Place</h3>
        <p>A persistence-of-vision LED globe built for the TM4C. How it works is basically a blade of SK9822 LEDs spins on a motor, and by clocking out image columns in sync with the motor&apos;s rotation, a stable spherical image fuses in mid-air due to how our eyes integrate light. I worked on both the firmware and hardware for this project.</p>
        <p>The firmware handles motor control with hall-sensor feedback, a double buffered SSI+DMA pipeline @20MHz to drive the LEDs in sync with each rotation, and SD card streaming for both static images and GIF animations. On the hardware side, I designed the PCB in KiCad which involved typical MCU routing, multiple voltage lines, and high density power regulation (up to 6 amps) to power the LEDs (and other hardware).</p>
        <p>The project won 1st place in the embedded lab competition. Check out the video my friend made!! (over 100k views!)</p>
        <p>Youtube:{" "}
          <a href="https://youtu.be/JPuDUcfGZ3w" target="_blank" rel="noopener noreferrer">
            https://youtu.be/JPuDUcfGZ3w
          </a>
        </p>
        <p>Github:{" "}
          <a href="https://github.com/Mikail-Sadic-UT/POV-Globe" target="_blank" rel="noopener noreferrer">
            https://github.com/Mikail-Sadic-UT/POV-Globe
          </a>
        </p>
      </div>
      <div>
        <h3>CM5 Driver Display Board | 2025</h3>
        <p>A CM5 daughter board I built for the Longhorn Racing Solar Team. The board takes 24V input and handles full power protection (reverse polarity, reverse current, over/under voltage, and overcurrent) before stepping down to 5V for the rest of the board.</p>
        <p>It also includes a CAN-SPI transceiver, basic IO, and high-speed IO through HDMI and USB 3.0, which required impedance matching and controlled-impedance routing.</p>
      </div>
      <div>
        <h3>Microcontroller Game | Apr 2024 | 1st Place</h3>
        <p>The final project for my ECE-319K (Intro to Embedded Systems) class, which is a game built on C and running off of the TI-M0+ microcontroller.</p>
        <p>I made a bullet-hell style game, PASS//FAIL, where the objective is to dodge large numbers of bullets shot from the boss while shooting back. The game&apos;s main points are its difficulty, smoothness despite the number of entities on the screen, and the bullet patterns and boss phases themselves. It is entirely written in C, consisting of 1,800+ lines of code, including custom driver implementation. There was also extensive player testing to fine-tune controls, difficulty, and overall user experience.</p>
        <p>This game was the winner of my class competition, and came 5th overall in the combined class competition.</p>
        <p>Youtube:{" "}
          <a href="https://www.youtube.com/watch?v=lAslunfPq5c" target="_blank" rel="noopener noreferrer">
            https://www.youtube.com/watch?v=lAslunfPq5c
          </a>
        </p>
        <p>Github:{" "}
          <a href="https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9" target="_blank" rel="noopener noreferrer">
            https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9
          </a>
        </p>
      </div>
      <div>
        <h3>FPV RC Car | 2024</h3>
        <p>A project that I&apos;ve organized and started up with a group of friends, with the goal of creating an FPV VR RC Car. The plan is to build it from the ground up as much as we can, from CAD, to PCBs, to Controllers, to Software. The idea is to drive the RC car in VR with a virtual wheel and real-time video feedback. This project includes the creation of custom CAD models, Unity C# VR integration, embedded C programming, and real-time video & control transmition.</p>
        <p>The project currently has multiple aspects fully working and/or at a proof of concept stage.</p>
        <p>Github:{" "}
          <a href="https://github.com/Basement-Builders-Club" target="_blank" rel="noopener noreferrer">
            https://github.com/Basement-Builders-Club
          </a>
        </p>
      </div>
      <div>
        <h3>Portfolio Website | Jan 2024</h3>
        <p>My first main engineering project that I&apos;m tackling to use for future projects I plan on doing. Built on Next.js (a React framework), HTML and CSS.</p>
        <p>Github:{" "}
          <a href="https://github.com/Mikail-Sadic-UT/Portfolio-Website" target="_blank" rel="noopener noreferrer">
            https://github.com/Mikail-Sadic-UT/Portfolio-Website
          </a>
        </p>
      </div>
    </>
  );
}

export function Hobby() {
  return (
    <>
      <h2>Hobby Projects</h2>
      <div>
        <h3>Music</h3>
        <p>Music has always been a big part of my life, from being a member of the school band to performing with a chamber ensemble group, and to arranging and composing pieces. It&apos;s something that has become an essential part of me.</p>
      </div>
      <div>
        <h3>Sheet Music</h3>
        <p>These are some arrangements I made of songs I liked in high school to gain a better understanding of how music is written and works. You can listen to them on Musescore.</p>
        <div>
          <iframe title="Sheet music" loading="lazy" src="https://drive.google.com/file/d/1giSplN0qk6hIXWgs7Ko7nNWbwRsKBKDh/preview" />
          <iframe title="Sheet music" loading="lazy" src="https://drive.google.com/file/d/1eiKmMs6nFXgGLW19w0vjJMv4vssDkNWs/preview" />
        </div>
        <p>Musescore:{" "}
          <a href="https://musescore.com/user/31952355" target="_blank" rel="noopener noreferrer">
            https://musescore.com/user/31952355
          </a>
        </p>
      </div>
      <div>
        <h3>Electronic Compositions</h3>
        <p>Here are a few projects of me figuring out how electronic composition works and how to use FL Studio.</p>
        {tracks.map(track => <audio key={track.src} controls preload="none" aria-label={track.title} src={track.src} />)}
        <p>[Return]: This one definitely took me the longest as it&apos;s the most complex piece I&apos;ve made. It&apos;s also the one from which I learned the most. I dived deeper into chord progressions, orchestration, and mixing. Though I have to say looking back at it, still have a lot to learn.</p>
        <p>[Absense]: I made this piece to try to make something slower and more calm, messing around with cool chords I normally wouldn&apos;t use. It takes inspiration from C418&apos;s music.</p>
        <p>[Cut]: This piece is almost entirely created using a &quot;release-cut&quot; piano (it&apos;s what gives it that glitchy cutoff). I really liked how it sounded, so I made a quick little piece chopping lots of notes together.</p>
      </div>
      <div>
        <h3>Extras</h3>
        <p>Here&apos;s a video of a perfomance I participated in at the Western Internation Band Clinic (WIBC) in Seattle! (I&apos;m the Bari sax player on the very right)</p>
        <p>Youtube:{" "}
          <a href="https://youtu.be/qJL3ZRxNpnE?t=450" target="_blank" rel="noopener noreferrer">
            https://youtu.be/qJL3ZRxNpnE?t=450
          </a>
        </p>
        <p>I&apos;m currently a part of the Univeristy Saxophone Ensemble here at UT, so here&apos;s us playing Jupiter - Holst! (This time I&apos;m on the very left)</p>
        <p>Drive:{" "}
          <a href="https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view?usp=sharing" target="_blank" rel="noopener noreferrer">
            https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view?usp=sharing
          </a>
        </p>
      </div>
    </>
  );
}
