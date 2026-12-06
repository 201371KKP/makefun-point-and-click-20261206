// Momo's Light — configuration: sizes, colours, hotspot layout, dialogue lines.
// A single painted scene: the lighthouse gallery at dusk. The play area is the top
// 560 px of a 1280x720 canvas; the bottom band holds the dialogue panel and the
// inventory strip. All text is original, written for this game.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 560; // deck floor line; Momo's feet stand here
export const WALK = { minX: 110, maxX: 950, speed: 260 }; // px per second

export const COLORS = {
  skyTop: '#1b2a52',
  skyMid: '#4a4a7a',
  skyLow: '#c96f3f',
  horizon: '#e8a35c',
  sea: '#1e3a5c',
  seaDeep: '#122640',
  cliff: '#3a3340',
  cliffEdge: '#574a55',
  towerWhite: '#e8ddc9',
  towerRed: '#a8442f',
  towerShade: '#8f7d68',
  deck: '#5a4230',
  deckDark: '#3e2c1f',
  wood: '#7a5a38',
  panel: 'rgba(16, 14, 26, 0.88)',
  panelEdge: '#8a6f4d',
  text: '#f5ead2',
  textDim: '#c9b48f',
  accent: '#ffc857',
  ember: '#ff7a2f',
  beam: 'rgba(255, 225, 140, 0.35)',
};

// Hotspots the player can click. `at` is the walk target Momo moves to; `reach`
// is how close Momo must get before the action fires.
export const HOTSPOTS = {
  gull:    { id: 'gull',    label: 'Captain Gull',   x: 180, y: 480, r: 70, at: 250, reach: 90 },
  oil:     { id: 'oil',     label: 'Oil can',        x: 350, y: 478, r: 58, at: 350, reach: 70 },
  lantern: { id: 'lantern', label: 'Copper lantern', x: 905, y: 428, r: 58, at: 860, reach: 80 },
  brazier: { id: 'brazier', label: 'Brazier',        x: 640, y: 500, r: 70, at: 640, reach: 80 },
  lamp:    { id: 'lamp',    label: 'The great lamp', x: 1080, y: 140, r: 75, at: 900, reach: 110 },
};

export const DIALOGUE = {
  gullFirst: [
    { who: 'Captain Gull', line: "Mrrp! Storm's coming, Momo. The great lamp is dark, and a ship is waiting out there." },
    { who: 'Momo', line: 'Then I had better light it. What do I need?' },
    { who: 'Captain Gull', line: "Oil for the lamp — the red can's by the door. And a flame. The brazier still holds an ember — carry it in the copper lantern, there, on its hook." },
  ],
  gullLater: [
    { who: 'Captain Gull', line: 'Oil, then flame, then the lamp. You have got this, keeper.' },
  ],
  oilPickup: [
    { who: 'Momo', line: 'Momo picks up the oil can. It sloshes, half full. Smells like lamp-light.' },
  ],
  oilHave: [
    { who: 'Momo', line: 'The oil can is already in paw. Half a can of bottled sunset.' },
  ],
  lanternPickup: [
    { who: 'Momo', line: 'Momo lifts the copper lantern off its hook. Cold and empty — for now.' },
  ],
  lanternCold: [
    { who: 'Momo', line: 'The lantern is cold. It needs a flame.' },
  ],
  brazierNoLantern: [
    { who: 'Momo', line: 'The brazier glows with a banked ember. You need something to carry the flame in.' },
  ],
  brazierLight: [
    { who: 'Momo', line: 'Momo dips the lantern into the embers. It catches — a small, brave flame.' },
  ],
  brazierLit: [
    { who: 'Momo', line: 'The embers crackle softly, keeping warm.' },
  ],
  lampDry: [
    { who: 'Momo', line: 'The great lamp is dry as bone. It needs oil first.' },
  ],
  lampPour: [
    { who: 'Momo', line: 'Momo pours the oil in. The wick drinks it up, dark and ready.' },
  ],
  lampNoFlame: [
    { who: 'Momo', line: 'The lamp is full of oil — but you carry no flame.' },
  ],
  lampLight: [
    { who: 'Momo', line: 'Momo lifts the lantern high… the great lamp catches! Light spills across the sea!' },
  ],
};

export const LOOK_LINES = {
  oil: 'Lamp oil. Half a can of bottled sunset.',
  lanternCold: 'A copper lantern, cold and empty.',
  lanternLit: 'A copper lantern, burning steady and warm.',
};

export const TITLE = {
  name: "MOMO'S LIGHT",
  sub: 'a tiny lighthouse tale',
  hint: 'Momo the cat keeps the lighthouse. Tonight the lamp is dark — and a ship is waiting.',
  begin: 'Click anywhere to begin',
};

export const ENDING = {
  head: 'THE LIGHT IS LIT',
  body: 'The beam sweeps the dark water. Out at sea, the little ship turns toward home and sounds its horn. Momo sits on the warm step, purring — keeper of the light.',
  tail: '— The End —  ·  press R to play again',
};
