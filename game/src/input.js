// Momo's Light — input: mouse hover and clicks, keyboard shortcuts.
// Clicks on a hotspot send Momo walking; the action fires when she arrives.
// Clicks on an inventory slot inspect the item; Space advances dialogue.

import { HOTSPOTS } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, advanceDialogue, beginGame, clickHotspot, dialogueOpen, lookAtItem, restart } from './world.js';

/** Which hotspot (if any) is under point (x, y) in canvas coordinates? */
export function hotspotAt(x, y) {
  for (const key of Object.keys(HOTSPOTS)) {
    const spot = HOTSPOTS[key];
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return key;
  }
  return null;
}

/** Which inventory slot (if any) is under point (x, y)? */
export function inventoryAt(x, y) {
  if (y < 614 || y > 684) return null;
  if (x >= 958 && x <= 1034) return 'oil';
  if (x >= 1062 && x <= 1138) return 'lantern';
  return null;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** Wire mouse + keyboard to the canvas. `sounds` maps event names to audio fns. */
export function bindInput(canvas, world, sounds) {
  let hover = null;

  function updateHover(event) {
    const p = canvasPoint(canvas, event);
    const id = world.screen === SCREEN_PLAY && !world.won ? hotspotAt(p.x, p.y) : null;
    hover = id ? { id, x: p.x, y: p.y } : null;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', updateHover);
  canvas.addEventListener('mouseleave', () => {
    hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    sounds.ensure();
    if (world.screen === SCREEN_TITLE) {
      sounds.click();
      beginGame(world);
      return;
    }
    if (world.screen === SCREEN_END) {
      advanceDialogue(world);
      return;
    }
    const p = canvasPoint(canvas, event);
    if (dialogueOpen(world)) {
      advanceDialogue(world);
      return;
    }
    const item = inventoryAt(p.x, p.y);
    if (item && world.inventory.includes(item)) {
      sounds.click();
      lookAtItem(world, item);
      return;
    }
    const id = hotspotAt(p.x, p.y);
    if (id) {
      sounds.click();
      clickHotspot(world, id);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      if (world.screen === SCREEN_TITLE) {
        sounds.ensure();
        sounds.click();
        beginGame(world);
      } else if (world.screen === SCREEN_PLAY) {
        advanceDialogue(world);
      } else if (world.screen === SCREEN_END) {
        advanceDialogue(world);
      }
    }
    if (event.code === 'KeyR' && world.screen === SCREEN_END) {
      restart(world);
    }
  });

  return {
    hover: () => hover,
  };
}
