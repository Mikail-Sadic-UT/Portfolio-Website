import type { Project } from "@/app/projects/types";
import game from "@/app/projects/mcu.jpg";
import battle from "@/app/projects/battle.png";

export const passFail: Project = {
  title: "PASS//FAIL",
  slug: "pass-fail",
  date: "April 2024",
  subtitle: "Embedded arcade game",
  summary: "A bullet hell game for a microcontroller. Play it here.",
  cover: battle,
  demo: "pass-fail",
  context: "ECE 319K · 1st in class, 5th overall",
  image: game,
  video: { label: "Watch gameplay", href: "https://www.youtube.com/watch?v=lAslunfPq5c" },
  paragraphs: [
    "PASS//FAIL was the game I made with Joshua Koshy for the ECE 319K final project. The premise is that the professor has flown off with the answer key. Getting it means surviving six phases of a bullet hell boss fight.",
    "The game runs on a TI Cortex-M0+ microcontroller. Keeping it smooth with dozens of bullets on screen took some work. The game and its drivers came to over 1,800 lines of C (in the before times), and I used a lot of feedback from playtesting to tune the controls and difficulty.",
    "The demo below was ported to the browser directly from the original C source with help from AI. Give it a try, it’ll save your high score locally.",
  ],
  links: {
    GitHub: "https://github.com/Mikail-Sadic-UT/ECE-319K-Labs/tree/main/Lab9",
  },
  details: {
    title: "How the game works",
    sections: [
      {
        title: "One shot at a time",
        paragraphs: [
          "The ship aims at the boss automatically, but only one shot can be on screen at a time. Getting closer cuts down the travel time, so you can fire faster. The catch is that touching the boss ends the run, even at full health.",
        ],
      },
      {
        title: "Six phases, three attacks",
        paragraphs: [
          "The first few shots go straight toward your position. As the boss loses health, it mixes in three-shot spreads and rings of 16 bullets. Each attack has its own timer. Below roughly 10% health the other attacks stop, and a new ring goes out every 11 ticks.",
          "Warp recharges about every five seconds. You can jump through a ring, but you still have to land somewhere safe. Each hit on the boss earns one point, plus up to three bonus points for unused pauses. A perfect no-hit run scores 100.",
        ],
      },
      {
        title: "Running on the MSPM0G3507",
        paragraphs: [
          "On the original board, a 30 Hz timer interrupt reads both axes of the analog joystick and the buttons, moves the ships and bullets, and checks for collisions. The main loop draws the changes on a 160 × 128 ST7735 LCD. Three LEDs on the board show the last three lives.",
          "The boss reuses a pool of 64 bullets. To aim a shot, the code divides each component of the direction vector by the sum of the absolute horizontal and vertical distances. That keeps the math in integers and gives the expanding rings their diamond shape.",
          "The browser version uses the original LCD font, menus, sprites, and sound samples. It runs the game at 30 Hz and shows the three life LEDs above the display.",
        ],
      },
    ],
  },
};

export const controls = "Click anywhere on the board to use the keyboard. Move with WASD, press the joystick with Space, and use the arrow keys for the four buttons. On touchscreens, drag the stick or tap its center. Esc exits and resets the game.";
