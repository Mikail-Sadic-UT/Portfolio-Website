import assert from "node:assert/strict";
import test from "node:test";
import { Battle, Lab9, buttons, modes, readInput } from "../src/app/projects/pass-fail-engine.ts";

const idle = { x: 0, y: 0, fast: false, fire: false, warp: false };
const mute = () => {};

test("WASD drives the stick, and arrow keys operate the switches", () => {
  const input = (...codes) => readInput(new Set(codes), { x: 0, y: 0 });
  assert.deepEqual(input("KeyW", "KeyD", "ArrowRight"), { ...idle, x: -3, y: -3, fire: true });
  assert.deepEqual(input("KeyA", "KeyS", "ArrowDown"), { ...idle, x: 3, y: 3, fast: true });
  assert.deepEqual(input("ArrowLeft"), { ...idle, warp: true });
  assert.deepEqual(input("Space"), idle);
  assert.deepEqual(input("KeyA", "KeyD", "KeyW", "KeyS"), idle);
});

test("normal mode can be won by steering and firing through all six phases", () => {
  const lab = new Lab9();
  for (const key of ["ArrowDown", "ArrowDown", "ArrowRight"]) lab.press(key);
  const game = lab.battle;
  assert.equal(game.hp, 77);
  const phases = new Set();
  const speed = v => Math.max(-3, Math.min(3, Math.round(v)));
  for (let tick = 1; tick <= 500 && game.hp && game.lives; tick++) {
    const radius = 45;
    const angle = tick * 3 / radius;
    phases.add(game.phase);
    lab.tick({
      ...idle, fire: true,
      x: speed(80 + radius * Math.cos(angle) - game.x),
      y: speed(64 + radius * Math.sin(angle) - game.y),
    });
    assert.equal(game.bullets.length, 64);
  }
  assert.equal(phases.size, 6);
  assert.equal(game.hp, 0);
  assert.ok(game.lives > 0);
  assert.equal(game.score, 80);
  assert.equal(lab.screen, "win");
  for (let i = 0; i < 23; i++) lab.tick(idle);
  lab.press("ArrowDown");
  assert.equal(lab.screen, "answers");
  lab.press("ArrowRight");
  assert.equal(lab.screen, "title");
  assert.equal(lab.mode, 2);
});

test("warp skips the boss and consumes its charge", () => {
  const game = new Battle(1);
  for (let i = 0; i < 150; i++) game.tick(idle, mute);
  assert.equal(game.warpReady, false);
  game.tick(idle, mute);
  assert.equal(game.warpReady, true);
  game.tick({ ...idle, x: -3, warp: true }, mute);
  assert.equal(game.x, 23);
  assert.ok(game.lives > 0);
  assert.equal(game.warpReady, false);
  game.tick({ ...idle, x: 3, warp: true }, mute);
  assert.equal(game.x, 26);
});

test("a collision ends the run on every difficulty", () => {
  modes.forEach((_, i) => {
    const game = new Battle(i);
    for (let t = 0; t < 10 && game.lives; t++) game.tick({ ...idle, x: -3 }, mute);
    assert.equal(game.lives, 0);
  });
});

test("a single bullet ends No hit mode", () => {
  const game = new Battle(4);
  for (let t = 0; t < 60 && game.lives; t++) game.tick(idle, mute);
  assert.equal(game.lives, 0);
  assert.equal(game.score, 3);
});

test("boot and reset go straight to the title, with all options available", () => {
  const game = new Lab9();
  assert.equal(game.screen, "title");
  for (const [key, screen] of [["ArrowUp", "lore"], ["Space", "info"], ["ArrowLeft", "controls"]]) {
    game.press(key);
    assert.equal(game.screen, screen);
    game.press("ArrowRight");
    assert.equal(game.screen, "title");
  }
  buttons.forEach((key, mode) => {
    game.press("ArrowDown");
    assert.equal(game.screen, "options");
    game.press(key);
    assert.equal(game.mode, mode);
    assert.equal(game.battle.hp, modes[mode].hp);
    assert.equal(game.screen, "title");
  });
  game.reset();
  assert.equal(game.screen, "title");
  assert.equal(game.mode, 1);
});

test("joystick press on Controls unlocks the alternate boss", () => {
  const game = new Lab9();
  game.press("ArrowLeft");
  game.press("Space");
  assert.equal(game.screen, "telang");
  game.press("ArrowRight");
  assert.equal(game.battle.special, true);
  assert.equal(game.battle.hp, 127);
  assert.equal(game.battle.lives, 1);
});

test("three pauses, crash, and return to title reset the run", () => {
  const game = new Lab9();
  game.press("ArrowRight");
  for (let count = 3; count > 0; count--) {
    game.press("ArrowUp");
    assert.equal(game.screen, "pause");
    game.tick({ ...idle, x: -3 });
    assert.equal(game.battle.x, 122);
    assert.equal(game.battle.pauses, count);
    game.press("ArrowUp");
  }
  game.press("ArrowUp");
  assert.equal(game.screen, "play");
  for (let i = 0; i < 10; i++) game.tick({ ...idle, x: -3 });
  assert.equal(game.battle.crashed, true);
  assert.equal(game.screen, "gameOver");
  for (let i = 0; i < 23; i++) game.tick(idle);
  game.press("ArrowLeft");
  assert.equal(game.screen, "title");
  assert.equal(game.battle.pauses, 3);
});
