// The Lighthouse Keeper — shared constants for the point and click game.
// Canvas is 1280x480: a painted scene on top (y 0..400) and a UI band at the
// bottom (y 400..480) holding the dialogue line and the inventory strip.

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const SCENE_H = 392;
export const UI_Y = 392;

// The three hotspots the player can click. Each one is a labelled, visible
// part of the painted scene; the game is won by using the pack's objects on
// the lamp, in the right order.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'The Great Lamp',
    // Lamp room at the top of the lighthouse tower. Its label sits to the
    // right of the lamp room so it never covers the painted title.
    x: 178, y: 48, w: 84, h: 64,
    labelSide: 'right',
  },
  {
    id: 'telescope',
    label: "Bram's Telescope",
    // Brass telescope on its tripod, right of the keeper.
    x: 812, y: 286, w: 96, h: 92,
  },
  {
    id: 'chest',
    label: 'The Locked Sea-Chest',
    // Weathered sea-chest on the cliff path, left of the keeper.
    x: 512, y: 334, w: 96, h: 48,
  },
];

// The two objects the keeper carries in his pack. The pack always shows two
// slots; using an object swaps it for what is left behind (an empty flask,
// a box of matches), so the strip never has a hole in it.
export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Heavy, salt-stained, anchor-shaped.' },
  'lamp-oil': { name: 'Lamp Oil', blurb: 'A flask of clear lamp oil.' },
  matches: { name: 'Matches', blurb: 'A box of matches, dry as a bone. One spark is all it takes.' },
  'empty-flask': { name: 'Empty Flask', blurb: 'The oil is in the lamp now.' },
};

// Inventory slots inside the UI band (right-hand side).
export const PACK = { x: 884, y: 420, w: 72, h: 58, gap: 12 };

export const PALETTE = {
  skyTop: '#141c3d',
  skyMid: '#463a6e',
  skyLow: '#c97a4e',
  horizon: '#e8a35c',
  seaDeep: '#0e2a3d',
  seaLight: '#1d4d63',
  cliff: '#2c2118',
  cliffTop: '#4a3826',
  towerWhite: '#e8ddc8',
  towerRed: '#a03a2c',
  lampDark: '#20242e',
  lampGlow: '#ffd98a',
  wood: '#5a3d24',
  woodDark: '#3c2716',
  brass: '#c9a24a',
  brassDark: '#8a6d2f',
  cream: '#f2e8d0',
  ink: '#1a1410',
  uiPanel: '#241a12',
  uiEdge: '#6b4f2a',
  dialogueName: '#e8b45c',
};

// Every line of dialogue the game can show. The speaker is always Bram,
// the lighthouse keeper, talking to the player.
export const LINES = {
  intro: "Three nights dark, and the ships are out there waiting. The lamp needs oil — and one dry match.",
  lampDark: 'The great lamp sits cold and dark. Its tank is dry as dust — oil first, then a spark.',
  lampOiled: 'Oil glugs into the tank. One dry match, and the dark is done for.',
  lampLit: 'There she burns! The ships can find their way home tonight.',
  lampKey: "The key is for the chest, not the lamp. The lamp wants oil, then fire.",
  lampMatchDry: "A match alone won't light a dry lamp. Pour the oil in first.",
  chestLocked: 'A sea-chest, locked tight. The keyhole is shaped like an anchor.',
  chestOpened: 'The lock clicks open. Inside: a box of matches, dry as a bone.',
  chestEmpty: 'Empty now, save for salt and old rope. The matches are in your pack.',
  chestOil: 'Oil on a locked chest? The chest wants the key.',
  chestMatch: 'No need to burn the chest. The key opens it.',
  scopeLook: 'Three ships riding at anchor, waiting for the light. They are counting on us.',
  scopeItem: 'The telescope is for looking, not for that.',
  hintStart: 'Hint: the sea-chest is locked, and your pack holds a brass key.',
  hintMatches: 'Hint: the lamp tank is dry. Pour in the lamp oil.',
  hintOil: 'Hint: one dry match will do it now. Use the matches on the great lamp.',
  hintDone: 'Hint: the light is back. Press R to play it again.',
  win: 'The light is back! Gull Rock shines again — the ships can find their way home.',
};
