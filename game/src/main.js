// Momo's Light — main: the game loop and wiring.
// Boots the world, binds input, and steps the simulation; ?shot=start|play|
// puzzle|end stages a screenshot scene through the real rules instead.

import { VIEW } from './config.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, update } from './world.js';
import { ensureAudio, playClick, playPickup, playSpark, playWin } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const world = createWorld();
const input = bindInput(canvas, world, {
  ensure: ensureAudio,
  click: playClick,
});

// Sound cues follow the world: pickups chime, the lantern crackles, the lamp sings.
let lastInventory = 0;
let lastLanternLit = false;
let lastLampLit = false;

function soundCues() {
  if (world.inventory.length > lastInventory) {
    lastInventory = world.inventory.length;
    playPickup();
  }
  if (world.flags.lanternLit && !lastLanternLit) {
    lastLanternLit = true;
    playSpark();
  }
  if (world.flags.lampLit && !lastLampLit) {
    lastLampLit = true;
    playWin();
  }
}

// Screenshot staging: ?shot= picks a scene; without it the game starts on title.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shot, world);
  soundCues();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(world, dt);
  soundCues();
  render(ctx, world, input.hover());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for automated play-testing (headless Chromium, CDP).
window.__momo = { world, stageShot };
