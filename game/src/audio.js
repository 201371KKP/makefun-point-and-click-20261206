// Momo's Light — audio: tiny synthesised sounds, Web Audio only, no files.
// The context is created on the first user gesture; in screenshot mode it simply
// stays silent, so the game never needs a network request for sound.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, when, vol) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.5, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A soft click for hotspot taps. */
export function playClick() {
  ensureAudio();
  tone(620, 0.09, 'triangle', 0, 0.4);
}

/** Two-note chime when Momo picks something up. */
export function playPickup() {
  ensureAudio();
  tone(523, 0.14, 'sine', 0, 0.5);
  tone(784, 0.2, 'sine', 0.09, 0.5);
}

/** A warm little crackle when the lantern catches. */
export function playSpark() {
  ensureAudio();
  tone(880, 0.1, 'triangle', 0, 0.4);
  tone(1174, 0.16, 'sine', 0.07, 0.4);
  tone(1568, 0.22, 'sine', 0.14, 0.35);
}

/** A short major arpeggio when the great lamp lights. */
export function playWin() {
  ensureAudio();
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.5, 'sine', i * 0.13, 0.5));
  tone(262, 1.1, 'triangle', 0, 0.25);
}
