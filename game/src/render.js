// Momo's Light — render: the whole painted scene on one canvas.
// Dusk sky, sea and ship, the lighthouse tower, the deck with its hotspots,
// Momo the cat, Captain Gull, and the dialogue + inventory band at the bottom.
// Nothing is loaded from the network; every shape is drawn here.

import { COLORS, ENDING, GROUND_Y, HOTSPOTS, TITLE, VIEW } from './config.js';
import { SCREEN_END, SCREEN_TITLE } from './world.js';

const STARS = [
  [70, 60], [150, 130], [260, 50], [340, 110], [430, 70], [520, 40], [610, 120],
  [700, 60], [790, 100], [880, 55], [950, 130], [1200, 70], [1240, 150], [60, 200],
  [400, 160], [560, 190], [760, 180], [1120, 200], [240, 180], [980, 60],
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The full frame: scene, cat, gull, UI band, overlays. `hover` is {id,x,y} or null. */
export function render(ctx, world, hover) {
  const t = world.time;
  drawSky(ctx, t);
  drawSea(ctx, t, world);
  drawTower(ctx, world, t);
  drawDeck(ctx, world, t);
  drawGull(ctx, world, t);
  drawMomo(ctx, world, t);
  if (world.flags.lampLit) drawBeam(ctx, world, t);
  drawHotspotHints(ctx, world, t, hover);
  drawUiBand(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, t);
  if (world.screen === SCREEN_END) drawEnding(ctx, world);
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 420);
  ctx.fillStyle = '#fff';
  for (const [x, y] of STARS) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 0.8 + x);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Crescent moon.
  ctx.fillStyle = '#f2e6b8';
  ctx.beginPath();
  ctx.arc(180, 92, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.skyMid;
  ctx.beginPath();
  ctx.arc(192, 84, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, t, world) {
  const g = ctx.createLinearGradient(0, 400, 0, 525);
  g.addColorStop(0, COLORS.sea);
  g.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, VIEW.width, 125);
  // Horizon glow.
  ctx.fillStyle = COLORS.horizon;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 398, VIEW.width, 4);
  ctx.globalAlpha = 1;
  // Waves.
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 425 + row * 24;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The waiting ship, bobbing, one warm light aboard.
  const shipX = 230;
  const shipY = 452 + Math.sin(t * 0.9) * 3;
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.moveTo(shipX - 55, shipY);
  ctx.lineTo(shipX + 55, shipY);
  ctx.lineTo(shipX + 38, shipY + 16);
  ctx.lineTo(shipX - 38, shipY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 34, 7, 36);
  ctx.fillStyle = '#ffd27a';
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2.2);
  ctx.beginPath();
  ctx.arc(shipX + 18, shipY - 8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Answering light once the lamp is lit.
  if (world.flags.lampLit) {
    ctx.fillStyle = '#ffe9a8';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(shipX + 18, shipY - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Distant headland on the left.
  ctx.fillStyle = '#232030';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 430);
  ctx.lineTo(90, 452);
  ctx.lineTo(150, 520);
  ctx.closePath();
  ctx.fill();
}

function drawTower(ctx, world, t) {
  // Rock the tower stands on.
  ctx.fillStyle = COLORS.cliff;
  ctx.beginPath();
  ctx.moveTo(940, 560);
  ctx.lineTo(980, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.cliffEdge;
  ctx.beginPath();
  ctx.moveTo(980, 470);
  ctx.lineTo(1020, 478);
  ctx.lineTo(1280, 478);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  // Tower body, slightly tapered, two red bands.
  ctx.fillStyle = COLORS.towerWhite;
  ctx.beginPath();
  ctx.moveTo(1000, 560);
  ctx.lineTo(1018, 200);
  ctx.lineTo(1142, 200);
  ctx.lineTo(1160, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.towerShade;
  ctx.beginPath();
  ctx.moveTo(1130, 200);
  ctx.lineTo(1142, 200);
  ctx.lineTo(1160, 560);
  ctx.lineTo(1130, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.towerRed;
  ctx.fillRect(1006, 330, 148, 42);
  ctx.fillRect(1012, 470, 136, 42);
  // Lamp room: dark frame, glass, lens.
  ctx.fillStyle = '#2a2430';
  roundRect(ctx, 988, 92, 184, 112, 8);
  ctx.fill();
  ctx.fillStyle = '#3d3550';
  roundRect(ctx, 996, 100, 168, 96, 6);
  ctx.fill();
  // Dome roof and finial.
  ctx.fillStyle = COLORS.towerRed;
  ctx.beginPath();
  ctx.moveTo(982, 94);
  ctx.quadraticCurveTo(1080, 30, 1178, 94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(1080, 34, 6, 0, Math.PI * 2);
  ctx.fill();
  // The lens: dark until lit.
  const lit = world.flags.lampLit;
  const cx = 1080;
  const cy = 148;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
    glow.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
    glow.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffedb0' : '#14101c';
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#fff3c4' : '#6b5f7a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = lit ? '#ffe9a8' : '#4a4258';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 18, cy - 38);
    ctx.lineTo(cx + i * 18, cy + 38);
    ctx.stroke();
  }
  // Gallery railing around the lamp room.
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(982, 204);
  ctx.lineTo(1178, 204);
  ctx.stroke();
  // Door at the tower base.
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 1024, 468, 58, 92, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1072, 516, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawDeck(ctx, world, t) {
  // Wooden deck strip.
  ctx.fillStyle = COLORS.deck;
  ctx.fillRect(0, 520, VIEW.width, 40);
  ctx.fillStyle = COLORS.deckDark;
  for (let x = 0; x < VIEW.width; x += 90) ctx.fillRect(x, 520, 3, 40);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 556, VIEW.width, 4);
  // Railing on the left where the gull sits.
  ctx.strokeStyle = '#6b4c2c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(100, 498);
  ctx.lineTo(520, 498);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (const x of [120, 260, 400, 500]) {
    ctx.beginPath();
    ctx.moveTo(x, 498);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  // Crate with the oil can.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(300, 508, 96, 52);
  ctx.strokeStyle = '#5f4526';
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 508, 96, 52);
  ctx.beginPath();
  ctx.moveTo(300, 508);
  ctx.lineTo(396, 560);
  ctx.moveTo(396, 508);
  ctx.lineTo(300, 560);
  ctx.stroke();
  if (!world.flags.hasOil) drawOilCan(ctx, 348, 478, 1);
  // Brazier with banked embers.
  const flick = 0.75 + 0.25 * Math.sin(t * 5) * Math.sin(t * 3.1);
  const glow = ctx.createRadialGradient(640, 478, 4, 640, 478, 70);
  glow.addColorStop(0, `rgba(255, 122, 47, ${0.55 * flick})`);
  glow.addColorStop(1, 'rgba(255, 122, 47, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(640, 478, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2c20';
  ctx.lineWidth = 5;
  for (const [x1, y1, x2, y2] of [[612, 500, 596, 560], [668, 500, 684, 560], [640, 502, 640, 560]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.ellipse(640, 478, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ember;
  ctx.globalAlpha = flick;
  ctx.beginPath();
  ctx.ellipse(640, 472, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.ellipse(640, 470, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lantern hook on the tower wall (empty once taken).
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(905, 392);
  ctx.quadraticCurveTo(918, 404, 905, 414);
  ctx.stroke();
  if (!world.flags.hasLantern) drawLanternIcon(ctx, 905, 446, 1, false);
}

/** The red oil can, drawn at (x, y) centre, scaled by s. */
export function drawOilCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b83a26';
  roundRect(ctx, -26, -16, 52, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#8e2a1a';
  ctx.beginPath();
  ctx.moveTo(20, -10);
  ctx.lineTo(34, -24);
  ctx.lineTo(40, -18);
  ctx.lineTo(26, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e2013';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The copper lantern: brass frame, glass, warm light when lit. */
export function drawLanternIcon(ctx, x, y, s, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.8)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a5a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, -20);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : '#cfe0e8';
  roundRect(ctx, -14, -20, 28, 38, 6);
  ctx.fill();
  ctx.strokeStyle = '#a87c2a';
  ctx.lineWidth = 3;
  ctx.strokeRect(-14, -20, 28, 38);
  ctx.beginPath();
  ctx.moveTo(-18, -20);
  ctx.lineTo(18, -20);
  ctx.moveTo(-18, 18);
  ctx.lineTo(18, 18);
  ctx.stroke();
  ctx.fillStyle = '#a87c2a';
  ctx.beginPath();
  ctx.moveTo(-16, 18);
  ctx.lineTo(16, 18);
  ctx.lineTo(10, 26);
  ctx.lineTo(-10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGull(ctx, world, t) {
  const bob = Math.sin(t * 1.4) * 2;
  const x = 180;
  const y = 482 + bob;
  ctx.save();
  ctx.translate(x, y);
  // Tail, body, wing, head, beak.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-18, 4);
  ctx.lineTo(-38, -6);
  ctx.lineTo(-34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9c0cc';
  ctx.beginPath();
  ctx.ellipse(-2, -4, 20, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(20, -16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f08c1e';
  ctx.beginPath();
  ctx.moveTo(30, -18);
  ctx.lineTo(42, -14);
  ctx.lineTo(30, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(23, -18, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f08c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-6, 24);
  ctx.moveTo(6, 16);
  ctx.lineTo(6, 24);
  ctx.stroke();
  ctx.restore();
}

function drawMomo(ctx, world, t) {
  const momo = world.momo;
  const bob = momo.walking ? Math.abs(Math.sin(momo.bob)) * 5 : Math.sin(t * 1.8) * 1.5;
  const x = momo.x;
  const y = GROUND_Y - bob;
  const f = momo.facing;
  const tailSway = Math.sin(t * 2.2) * 8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // Tail.
  ctx.strokeStyle = '#d97b2f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -34);
  ctx.quadraticCurveTo(-58, -52, -52 + tailSway, -78);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#e8913a';
  ctx.beginPath();
  ctx.ellipse(0, -38, 42, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes on the body.
  ctx.strokeStyle = '#c96f1e';
  ctx.lineWidth = 4;
  for (const sx of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.moveTo(sx, -62);
    ctx.quadraticCurveTo(sx + 4, -46, sx, -30);
    ctx.stroke();
  }
  // Legs.
  ctx.fillStyle = '#d97b2f';
  roundRect(ctx, -26, -16, 14, 16, 5);
  ctx.fill();
  roundRect(ctx, 12, -16, 14, 16, 5);
  ctx.fill();
  // Head, ears, face.
  ctx.fillStyle = '#eda14f';
  ctx.beginPath();
  ctx.moveTo(18, -72);
  ctx.lineTo(26, -92);
  ctx.lineTo(36, -70);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(40, -72);
  ctx.lineTo(48, -92);
  ctx.lineTo(56, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2b27a';
  ctx.beginPath();
  ctx.moveTo(23, -74);
  ctx.lineTo(27, -86);
  ctx.lineTo(33, -72);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(38, -62, 24, 0, Math.PI * 2);
  ctx.fill();
  // Closed happy eyes and nose.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(30, -64, 5, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(48, -64, 5, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c96f6f';
  ctx.beginPath();
  ctx.moveTo(36, -54);
  ctx.lineTo(42, -54);
  ctx.lineTo(39, -49);
  ctx.closePath();
  ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  for (const wy of [-56, -50]) {
    ctx.beginPath();
    ctx.moveTo(52, wy);
    ctx.lineTo(70, wy - 3);
    ctx.stroke();
  }
  ctx.restore();
  // Warm glow around Momo when carrying the lit lantern.
  if (world.flags.lanternLit && !world.flags.lampLit) {
    const glow = ctx.createRadialGradient(x, y - 40, 6, x, y - 40, 90);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.35)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 40, 90, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBeam(ctx, world) {
  const cx = 1080;
  const cy = 148;
  const a = world.beamAngle;
  for (const dir of [a, a + Math.PI]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(dir);
    const g = ctx.createLinearGradient(0, 0, 950, 0);
    g.addColorStop(0, 'rgba(255, 240, 170, 0.5)');
    g.addColorStop(1, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(950, -150);
    ctx.lineTo(950, 150);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawHotspotHints(ctx, world, t, hover) {
  if (world.screen !== 'play' || world.won) return;
  const pulse = 0.45 + 0.25 * Math.sin(t * 3);
  const done = {
    gull: world.flags.metGull,
    oil: world.flags.hasOil,
    lantern: world.flags.hasLantern,
    brazier: world.flags.lanternLit,
    lamp: world.flags.lampLit,
  };
  for (const key of Object.keys(HOTSPOTS)) {
    const spot = HOTSPOTS[key];
    const isHover = hover && hover.id === key;
    const alpha = done[key] ? 0.12 : isHover ? 0.9 : pulse;
    ctx.strokeStyle = `rgba(255, 200, 87, ${alpha})`;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * (isHover ? 1.05 : 1), 0, Math.PI * 2);
    ctx.stroke();
    if (isHover) {
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(spot.label).width + 22;
      const lx = Math.min(Math.max(hover.x + 14, 10), VIEW.width - w - 10);
      const ly = Math.max(hover.y - 34, 10);
      ctx.fillStyle = 'rgba(16, 14, 26, 0.92)';
      roundRect(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffc857';
      ctx.fillText(spot.label, lx + 11, ly + 18);
    }
  }
}

function drawUiBand(ctx, world) {
  // Wood band.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, 560, VIEW.width, 5);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = '#100e1a';
  ctx.globalAlpha = 0.88;
  roundRect(ctx, 30, 578, 890, 122, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 2;
  roundRect(ctx, 30, 578, 890, 122, 10);
  ctx.stroke();
  const line = world.dialogueLine;
  if (!line) {
    ctx.fillStyle = COLORS.textDim;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Click a glowing hotspot — the gull, the oil can, the lantern, the brazier, the great lamp.', 52, 622);
    ctx.fillText('Momo walks over and gets to work. Space advances a line; R restarts after the ending.', 52, 652);
    return;
  }
  const text = line.line.slice(0, Math.floor(line.shown));
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(line.who, 52, 610);
  ctx.fillStyle = COLORS.text;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, text, 846);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, 52, 640 + i * 24));
  if (world.dialogue.length > 0 || line.shown < line.line.length) {
    ctx.fillStyle = COLORS.textDim;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('▼', 890, 688);
  }
}

function drawInventory(ctx, world) {
  ctx.fillStyle = '#100e1a';
  ctx.globalAlpha = 0.88;
  roundRect(ctx, 940, 578, 310, 122, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 2;
  roundRect(ctx, 940, 578, 310, 122, 10);
  ctx.stroke();
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Paws — what Momo carries', 958, 602);
  const slots = [
    { id: 'oil', x: 958, label: 'Oil can' },
    { id: 'lantern', x: 1062, label: 'Lantern' },
  ];
  for (const slot of slots) {
    const has = world.inventory.includes(slot.id);
    ctx.fillStyle = has ? '#2a2118' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, slot.x, 614, 76, 70, 8);
    ctx.fill();
    ctx.strokeStyle = has ? '#8a6f4d' : 'rgba(255,255,255,0.18)';
    ctx.setLineDash(has ? [] : [5, 4]);
    ctx.lineWidth = 2;
    roundRect(ctx, slot.x, 614, 76, 70, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    if (slot.id === 'oil' && has) drawOilCan(ctx, slot.x + 38, 649, 0.62);
    if (slot.id === 'lantern' && has) {
      drawLanternIcon(ctx, slot.x + 38, 649, 0.62, world.flags.lanternLit);
    }
  }
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffedb0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(TITLE.name, 640, 260);
  ctx.fillStyle = '#f5ead2';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(TITLE.sub, 640, 306);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#d8c9a8';
  const lines = wrapText(ctx, TITLE.hint, 640);
  lines.forEach((l, i) => ctx.fillText(l, 640, 356 + i * 26));
  ctx.fillStyle = '#ffc857';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2.5);
  ctx.fillText(TITLE.begin, 640, 452);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnding(ctx, world) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, 560);
  ctx.fillStyle = 'rgba(16, 14, 26, 0.92)';
  roundRect(ctx, 290, 150, 700, 230, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffc857';
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 150, 700, 230, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffedb0';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(ENDING.head, 640, 210);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, ENDING.body, 620);
  lines.forEach((l, i) => ctx.fillText(l, 640, 252 + i * 26));
  ctx.fillStyle = '#c9b48f';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(ENDING.tail, 640, 252 + lines.length * 26 + 18);
  ctx.textAlign = 'left';
}
