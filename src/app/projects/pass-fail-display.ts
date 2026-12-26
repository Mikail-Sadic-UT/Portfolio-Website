import type { Lab9 } from "./pass-fail-engine";
import { font, screens, sprites, type ScreenOp } from "./pass-fail-lcd";

const colors: Record<string, string> = {
  WHITE: "#fff", RED: "#f00", GREEN: "#0f0", YELLOW: "#ff0", ORANGE: "#ff6600", PURPLE: "#6a0dad",
};
const names = ["Demo", "Easy", "Normal", "Hard", "No-Hit", "TELANG"];
export const gameOverDelayTicks = 3;
const winDelayTicks = 8;

export function renderLCD(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, game: Lab9, revealRows = 128) {
  const { screen, mode, battle, elapsed } = game;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 160, 128);

  function sprite(id: keyof typeof sprites, x: number, y: number) {
    const [sx, sy, w, h] = sprites[id];
    ctx.drawImage(atlas, sx, sy, w, h, x, y, w, h);
  }

  // ST7735_SetCursor uses 6 × 10 cells. Glyphs are five columns of eight bits.
  function text(x: number, y: number, value: string, size = 1, color = "WHITE") {
    const left = x * 6 - size;
    ctx.fillStyle = "#000";
    ctx.fillRect(left, y * 10, value.length * 6 * size, 8 * size);
    ctx.fillStyle = colors[color];
    for (let i = 0; i < value.length; i++) {
      for (let col = 0; col < 5; col++) {
        const bits = font[value.charCodeAt(i) * 5 + col];
        for (let row = 0; row < 8; row++) {
          if (bits & (1 << row)) ctx.fillRect(left + (i * 6 + col) * size, y * 10 + row * size, size, size);
        }
      }
    }
  }
  function draw(ops: ScreenOp[]) {
    for (const op of ops) {
      if (op.length === 3) sprite(op[2], op[0], op[1]);
      else text(...op);
    }
  }

  function reveal(drawContent: () => void) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 160, revealRows);
    ctx.clip();
    drawContent();
    ctx.restore();
  }

  switch (screen) {
    case "telang": return reveal(() => sprite("telang", -1, 0));
    case "options": return reveal(() => draw(screens.drawEngOpt));
    case "controls": case "info": case "lore": case "answers":
      return reveal(() => draw(screens[`${screen}Eng`]));
    case "title": return reveal(() => {
      draw(screens.drawTitleEng);
      const label = names[mode];
      text(20 - label.length, 12, "Mode: ");
      text(26 - label.length, 12, label, 1, ["WHITE", "GREEN", "YELLOW", "ORANGE", "RED", "PURPLE"][mode]);
    });
  }

  sprite(battle.lives ? "player" : "explosionsmall", 153 - battle.x, battle.y - 5);
  sprite(!battle.hp ? "explosionbig" : battle.special ? "telangMan" : "enemy", 66, 51);
  if (battle.shot) sprite("player_Bullet", 159 - battle.shot.x, battle.shot.y);
  battle.bullets.forEach((b, i) => {
    if (b) sprite(i % 2 ? "red_Bullet" : "blue_Bullet", 159 - b.x, b.y);
  });
  text(1, 0, String(battle.hp).padStart(3, "0"));
  sprite(battle.warpReady ? "indicatorgreen" : "indicator", 153, 1);

  if (screen === "pause") {
    reveal(() => {
      text(8, 2, "PAUSED", 2);
      text(7, 9, "Pauses left: ", 1, "ORANGE");
      text(20, 9, String(battle.pauses));
    });
  }
  if (screen === "gameOver" && battle.crashed) text(8, 9, "You crashed!", 1, "ORANGE");
  if (screen === "win" && elapsed >= winDelayTicks) {
    draw(screens.winEng);
    text(15, 7, String(battle.score));
  }
  if (screen === "gameOver" && elapsed >= gameOverDelayTicks) {
    reveal(() => {
      draw(screens.gameOverEng);
      text(16, 7, String(battle.score));
      text(1, 11, "Press any button to reset");
    });
  }
}
