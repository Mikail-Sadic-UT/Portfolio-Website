// Browser adaptation of Mikail Sadic and Joshua Koshy's ECE 319K Lab 9.
// Like the rotated LCD, internal X increases to the left. Player coordinates
// are offset by (-6,+5) from the firmware's bitmap origin.
export const modes = [
  { name: "Demo", lives: 13, hp: 42 },
  { name: "Easy", lives: 7, hp: 67 },
  { name: "Normal", lives: 5, hp: 77 },
  { name: "Hard", lives: 3, hp: 87 },
  { name: "No hit", lives: 1, hp: 97 },
  { name: "TELANG", lives: 1, hp: 127 },
];

// enemyHandler.c: single, spread and ring timers, then single and spread speeds.
const patterns = [
  [30, 0, 0, 4, 0],
  [25, 90, 0, 5, 2],
  [20, 60, 0, 6, 3],
  [15, 60, 120, 6, 4],
  [30, 10, 60, 8, 3],
  [0, 0, 10, 0, 0],
];

type Shot = { x: number; y: number; dx: number; dy: number };
export type Input = { x: number; y: number; fire: boolean; fast: boolean; warp: boolean };
export type Cue = "Hit" | "Warp" | "Crash" | "explosion";
const outside = ({ x, y }: Shot) => x < 0 || x > 160 || y < 0 || y > 128;

export class Battle {
  x = 122;
  y = 64;
  lives: number;
  hp: number;
  maxHP: number;
  pauses = 3;
  warpReady = false;
  crashed = false;
  special: boolean;
  shot: Shot | null = null;
  bullets: (Shot | null)[] = Array(64).fill(null);
  private cursor = 0;
  private warpTimer = 0;
  private timers = [0, 0, 0];
  private thresholds: number[];

  constructor(mode: number) {
    this.special = mode === 5;
    this.lives = modes[mode].lives;
    const hp = this.maxHP = this.hp = modes[mode].hp;
    const half = Math.floor(hp / 2), quarter = Math.floor(hp / 4), tenth = Math.floor(hp / 10);
    this.thresholds = [hp - tenth, half + quarter, half, quarter, tenth];
  }

  get phase() { return this.thresholds.filter(limit => this.hp < limit).length; }
  get score() { return this.maxHP - this.hp + this.pauses; }

  private spawn(dx: number, dy: number) {
    this.bullets[this.cursor] = { x: 83, y: 61, dx, dy };
    this.cursor = (this.cursor + 1) % this.bullets.length;
  }

  // The MSPM0 uses integer division and the sum of absolute distances.
  private aim(speed: number) {
    const x = this.x - 80, y = this.y - 63;
    const length = Math.abs(x) + Math.abs(y) || 1;
    return [Math.trunc(speed * x / length), Math.trunc(speed * y / length)];
  }

  private attack() {
    const pattern = this.special ? [20, 10, 45, 8, 4] : patterns[this.phase];
    for (let i = 0; i < 3; i++) {
      this.timers[i] = (this.timers[i] + 1) % 256;
      if (!pattern[i] || this.timers[i] <= pattern[i]) continue;
      this.timers[i] = 0;
      if (i === 2) {
        for (let n = 0; n < 4; n++) {
          this.spawn(n, n - 4);
          this.spawn(4 - n, n);
          this.spawn(-n, 4 - n);
          this.spawn(n - 4, -n);
        }
      } else {
        const [dx, dy] = this.aim(pattern[3 + i]);
        for (const offset of i ? [-2, 0, 2] : [0]) this.spawn(dx + offset, dy - offset);
      }
    }
  }

  tick(input: Input, sound: (cue: Cue) => void) {
    const { x, y, fast, fire, warp } = input;
    // SwitchHandler checks right, down, left and up in that order.
    if (warp && !fast && !fire && this.warpReady) {
      this.x += x * 32;
      this.y += y * 32;
      this.warpReady = false;
      sound("Warp");
    }
    const shot = this.shot;
    if (shot) {
      shot.x += shot.dx;
      shot.y += shot.dy;
      if (shot.x > 70 && shot.x < 93 && shot.y > 51 && shot.y < 74) {
        this.shot = null;
        this.hp--;
        if (!this.hp) { sound("explosion"); return; }
      } else if (outside(shot)) this.shot = null;
    }
    this.bullets.forEach((bullet, index) => {
      if (!bullet) return;
      bullet.x += bullet.dx;
      bullet.y += bullet.dy;
      if (Math.abs(this.x + 3 - bullet.x) < 6 && Math.abs(this.y - 2 - bullet.y) < 6) {
        this.lives = Math.max(0, this.lives - 1);
        this.bullets[index] = null;
        sound("Hit");
      } else if (outside(bullet)) this.bullets[index] = null;
    });
    if (fire && !this.shot) {
      const [dx, dy] = this.aim(-10);
      this.shot = { x: this.x + (shot ? 0 : 1), y: this.y + (shot ? 1 : 0), dx, dy };
    }
    const shift = (v: number) => fast && !fire ? v * 2 + Number(v < 0) : v;
    this.x = Math.max(4, Math.min(154, this.x + shift(x)));
    this.y = Math.max(5, Math.min(123, this.y + shift(y)));
    if (++this.warpTimer > 150) {
      this.warpTimer = 0;
      this.warpReady = true;
    }
    this.crashed = this.x > 64 && this.x < 97 && this.y > 46 && this.y < 79;
    if (this.crashed) this.lives = 0;
    if (!this.lives) sound(this.crashed ? "Crash" : "explosion");
    else this.attack();
  }
}

export const buttons = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft", "Space"] as const;
export type Button = typeof buttons[number];
export const movement = ["KeyW", "KeyD", "KeyS", "KeyA"];

export function readInput(keys: Set<string>, stick: { x: number; y: number }): Input {
  // ADC values span -3..3. A keyboard direction is full stick deflection.
  const axis = (pos: string, neg: string) => 3 * (Number(keys.has(pos)) - Number(keys.has(neg)));
  return {
    x: stick.x || axis("KeyA", "KeyD"),
    y: stick.y || axis("KeyS", "KeyW"),
    fire: keys.has("ArrowRight"),
    fast: keys.has("ArrowDown"),
    warp: keys.has("ArrowLeft"),
  };
}
export type Screen = "controls" | "title" | "options" | "lore" | "info" | "telang"
  | "play" | "pause" | "win" | "gameOver" | "answers";

// menuHandler.c uses the five hardware switches directly, with no selection cursor.
export class Lab9 {
  screen: Screen = "title";
  mode = 1;
  battle = new Battle(1);
  elapsed = 0;
  sound: (cue: Cue) => void = () => {};

  reset() {
    this.mode = 1;
    this.title();
  }

  private title() {
    this.screen = "title";
    this.battle = new Battle(this.mode);
    this.elapsed = 0;
  }

  press(button: Button) {
    const stick = button === "Space";
    switch (this.screen) {
      case "controls":
        if (stick) {
          this.sound("Crash");
          this.mode = 5;
          this.screen = "telang";
        } else this.title();
        break;
      case "title":
        this.screen = ({ ArrowRight: "play", ArrowDown: "options", ArrowLeft: "controls",
          ArrowUp: "lore", Space: "info" } as const)[button];
        break;
      case "options":
        this.mode = buttons.indexOf(button);
        this.title();
        break;
      case "play":
        if (button === "ArrowUp" && this.battle.pauses) this.screen = "pause";
        break;
      case "pause":
        if (button === "ArrowUp") {
          this.battle.pauses--;
          this.screen = "play";
        }
        break;
      case "win":
        if (!stick && this.elapsed >= 23) this.screen = "answers";
        break;
      case "gameOver":
        if (!stick && this.elapsed >= 23) this.title();
        break;
      case "info":
        this.title();
        break;
      default:
        if (!stick) this.title();
    }
  }

  tick(input: Input) {
    if (this.screen === "play") {
      this.battle.tick(input, this.sound);
      if (!this.battle.hp) this.screen = "win";
      else if (!this.battle.lives) this.screen = "gameOver";
    } else if (this.screen === "win" || this.screen === "gameOver") {
      this.elapsed = Math.min(23, this.elapsed + 1);
    }
  }
}
