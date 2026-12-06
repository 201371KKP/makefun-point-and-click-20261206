// Momo's Light — world: the game state, Momo's walk, and every puzzle action.
// One screen drives everything: title, play and the ending. Actions fire only when
// Momo has walked up to the hotspot, so the cat and the click answer together.

import { DIALOGUE, GROUND_Y, HOTSPOTS, LOOK_LINES, WALK } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    time: 0,
    momo: { x: 500, y: GROUND_Y, facing: 1, walking: false, targetX: 500, bob: 0 },
    flags: {
      metGull: false,
      hasOil: false,
      hasLantern: false,
      lanternLit: false,
      lampOiled: false,
      lampLit: false,
    },
    inventory: [], // item ids in pickup order: 'oil', 'lantern'
    dialogue: [], // queued { who, line }
    dialogueLine: null, // currently shown { who, line, shown } (typewriter)
    pending: null, // hotspot id Momo is walking to
    won: false,
    beamAngle: 0,
    purrs: 0,
  };
}

/** Start the game from the title screen. */
export function beginGame(world) {
  world.screen = SCREEN_PLAY;
  say(world, { who: 'Momo', line: 'The lamp is dark, the sea is waiting. Time to get to work.' });
}

/** Queue dialogue lines; the first shows at once. */
export function say(world, lines) {
  const list = Array.isArray(lines) ? lines : [lines];
  world.dialogue.push(...list);
  if (!world.dialogueLine) nextDialogue(world);
}

/** Advance the dialogue box; returns true when a line was showing. */
export function advanceDialogue(world) {
  if (!world.dialogueLine) return false;
  if (world.dialogueLine.shown < world.dialogueLine.line.length) {
    world.dialogueLine.shown = world.dialogueLine.line.length;
    return true;
  }
  nextDialogue(world);
  return true;
}

function nextDialogue(world) {
  const line = world.dialogue.shift();
  world.dialogueLine = line ? { who: line.who, line: line.line, shown: 0 } : null;
}

/** Is a dialogue line currently on screen? */
export function dialogueOpen(world) {
  return world.dialogueLine !== null;
}

/**
 * The player clicked a hotspot: Momo walks there, then the action runs.
 * Clicking anywhere while dialogue is open just advances the dialogue.
 */
export function clickHotspot(world, id) {
  if (world.screen !== SCREEN_PLAY || world.won) return;
  if (dialogueOpen(world)) {
    advanceDialogue(world);
    return;
  }
  const spot = HOTSPOTS[id];
  if (!spot) return;
  world.pending = id;
  world.momo.targetX = spot.at;
  world.momo.walking = true;
  world.momo.facing = spot.at >= world.momo.x ? 1 : -1;
}

/** Inspect an inventory item (clicking its slot). */
export function lookAtItem(world, id) {
  if (world.screen !== SCREEN_PLAY || world.won) return;
  if (dialogueOpen(world)) {
    advanceDialogue(world);
    return;
  }
  if (id === 'oil') say(world, { who: 'Momo', line: LOOK_LINES.oil });
  if (id === 'lantern') {
    say(world, { who: 'Momo', line: world.flags.lanternLit ? LOOK_LINES.lanternLit : LOOK_LINES.lanternCold });
  }
}

/** Per-frame update: walk Momo, type the dialogue, sweep the beam. */
export function update(world, dt) {
  world.time += dt;
  const momo = world.momo;
  if (momo.walking) {
    const dx = momo.targetX - momo.x;
    const step = WALK.speed * dt;
    if (Math.abs(dx) <= step) {
      momo.x = momo.targetX;
      momo.walking = false;
      momo.bob = 0;
      if (world.pending) {
        const id = world.pending;
        world.pending = null;
        runAction(world, id);
      }
    } else {
      momo.x += Math.sign(dx) * step;
      momo.facing = Math.sign(dx);
      momo.bob += dt * 14;
    }
  }
  if (world.dialogueLine && world.dialogueLine.shown < world.dialogueLine.line.length) {
    world.dialogueLine.shown = Math.min(
      world.dialogueLine.line.length,
      world.dialogueLine.shown + dt * 55,
    );
  }
  if (world.flags.lampLit) world.beamAngle += dt * 0.45;
}

/** The puzzle itself: what happens when Momo reaches each hotspot. */
function runAction(world, id) {
  const f = world.flags;
  if (id === 'gull') {
    if (!f.metGull) {
      f.metGull = true;
      say(world, DIALOGUE.gullFirst);
    } else {
      say(world, DIALOGUE.gullLater);
    }
    return;
  }
  if (id === 'oil') {
    if (!f.hasOil) {
      f.hasOil = true;
      world.inventory.push('oil');
      say(world, DIALOGUE.oilPickup);
    } else {
      say(world, DIALOGUE.oilHave);
    }
    return;
  }
  if (id === 'lantern') {
    if (!f.hasLantern) {
      f.hasLantern = true;
      world.inventory.push('lantern');
      say(world, DIALOGUE.lanternPickup);
    } else {
      say(world, DIALOGUE.lanternCold);
    }
    return;
  }
  if (id === 'brazier') {
    if (!f.hasLantern) {
      say(world, DIALOGUE.brazierNoLantern);
    } else if (!f.lanternLit) {
      f.lanternLit = true;
      say(world, DIALOGUE.brazierLight);
    } else {
      say(world, DIALOGUE.brazierLit);
    }
    return;
  }
  if (id === 'lamp') {
    if (!f.hasOil) {
      say(world, DIALOGUE.lampDry);
    } else if (!f.lampOiled) {
      f.lampOiled = true;
      say(world, DIALOGUE.lampPour);
    } else if (!f.lanternLit) {
      say(world, DIALOGUE.lampNoFlame);
    } else if (!f.lampLit) {
      f.lampLit = true;
      world.won = true;
      say(world, DIALOGUE.lampLight);
      world.screen = SCREEN_END;
    }
  }
}

/** Restart after the ending. */
export function restart(world) {
  const fresh = createWorld();
  fresh.screen = SCREEN_PLAY;
  Object.assign(world, fresh);
}
