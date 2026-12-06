// Momo's Light — screenshot staging behind ?shot=start|play|puzzle|end.
// Each scene plays the real rules forward from a fresh world, steered by the same
// clickHotspot/update path a player uses, so every frame is what a short game
// really looks like — and the same scene always gives the same frame.

import { SCREEN_END, SCREEN_PLAY, beginGame, clickHotspot, update } from './world.js';

const STEP = 1 / 60;

/** Drive Momo to her hotspot and let the action fire, fast-forwarding the walk. */
function walkTo(world, id) {
  clickHotspot(world, id);
  let guard = 0;
  while (world.momo.walking && guard < 600) {
    update(world, STEP);
    guard += 1;
  }
}

/** Finish the current dialogue line at once (type it out, then close it). */
function clearDialogue(world) {
  let guard = 0;
  while (world.dialogueLine && guard < 400) {
    world.dialogueLine.shown = world.dialogueLine.line.length;
    // Advance to the next queued line, or close the box.
    const next = world.dialogue.shift();
    world.dialogueLine = next ? { who: next.who, line: next.line, shown: next.line.length } : null;
    guard += 1;
  }
}

/**
 * Set `world` to the named scene (start, play, puzzle, end; any other name is
 * start) and freeze a moment of the game for the screenshot.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    beginGame(world);
    clearDialogue(world);
    walkTo(world, 'gull');
    clearDialogue(world);
    walkTo(world, 'oil');
    clearDialogue(world);
    walkTo(world, 'lantern');
    // Leave the lantern pickup line on screen, Momo walking to the brazier.
    world.momo.targetX = 640;
    world.momo.walking = true;
    world.momo.facing = -1;
    for (let i = 0; i < 40; i += 1) update(world, STEP);
    world.time = 6.5;
    return;
  }
  if (name === 'puzzle') {
    beginGame(world);
    clearDialogue(world);
    walkTo(world, 'gull');
    clearDialogue(world);
    walkTo(world, 'oil');
    clearDialogue(world);
    walkTo(world, 'lantern');
    clearDialogue(world);
    walkTo(world, 'brazier');
    // The lantern-catching line stays on screen; the flame is lit.
    world.time = 9.2;
    return;
  }
  if (name === 'end') {
    beginGame(world);
    clearDialogue(world);
    walkTo(world, 'gull');
    clearDialogue(world);
    walkTo(world, 'oil');
    clearDialogue(world);
    walkTo(world, 'lantern');
    clearDialogue(world);
    walkTo(world, 'brazier');
    clearDialogue(world);
    walkTo(world, 'lamp');
    clearDialogue(world);
    walkTo(world, 'lamp');
    clearDialogue(world);
    world.screen = SCREEN_END;
    world.time = 14.0;
    world.beamAngle = 0.7;
    return;
  }
  // start (default): fresh world on the title screen, a few seconds in.
  world.screen = 'title';
  for (let i = 0; i < 180; i += 1) update(world, STEP);
  world.time = 3.0;
}
