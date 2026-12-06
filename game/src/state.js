// The Lighthouse Keeper — game state and the point and click puzzle logic.
// The puzzle is a short chain: unlock the sea-chest with the brass key to
// find the matches, pour lamp oil into the great lamp, then light it with a
// match. Every action answers with one dialogue line from Bram.

import { HOTSPOTS, ITEMS, LINES, PACK } from './config.js';

export function createState() {
  return {
    // Puzzle flags.
    chestOpen: false,
    oilInLamp: false,
    lampLit: false,
    won: false,
    // Spyglass overlay open (looking through the telescope).
    spyglass: false,
    // Inventory: exactly two objects, shown in the pack strip.
    pack: ['brass-key', 'lamp-oil'],
    // Index of the selected pack slot, or null when nothing is selected.
    selected: null,
    // Hotspot id under the mouse, or the keyboard-focused one.
    hovered: null,
    focused: 0,
    // Current dialogue line: { speaker, text }.
    dialogue: { speaker: 'BRAM', text: LINES.intro },
    // Count of meaningful clicks, shown on the win banner.
    clicks: 0,
    muted: false,
  };
}

export function packItem(state, slot) {
  const id = state.pack[slot];
  return id ? ITEMS[id] : null;
}

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

export function packSlotAt(x, y) {
  // Pack slots live in the UI band; geometry is fixed in config's PACK box.
  const { x: px, y: py, w, h, gap } = PACK;
  for (let i = 0; i < 2; i += 1) {
    const sx = px + i * (w + gap);
    if (x >= sx && x <= sx + w && y >= py && y <= py + h) return i;
  }
  return -1;
}

function say(state, text) {
  state.dialogue = { speaker: 'BRAM', text };
}

// Use the selected pack object on a hotspot. Returns the sound to play:
// 'use' for a successful step, 'wrong' for a mismatch, 'talk' for a look.
export function useOn(state, spot) {
  const held = state.selected === null ? null : state.pack[state.selected];
  state.clicks += 1;

  if (spot.id === 'chest') {
    if (state.chestOpen) {
      say(state, LINES.chestEmpty);
      return 'talk';
    }
    if (held === 'brass-key') {
      state.chestOpen = true;
      state.pack[0] = 'matches';
      state.selected = null;
      say(state, LINES.chestOpened);
      return 'use';
    }
    if (held === 'lamp-oil') { say(state, LINES.chestOil); return 'wrong'; }
    if (held === 'matches') { say(state, LINES.chestMatch); return 'wrong'; }
    say(state, LINES.chestLocked);
    return 'talk';
  }

  if (spot.id === 'lamp') {
    if (state.lampLit) {
      say(state, LINES.lampLit);
      return 'talk';
    }
    if (held === 'lamp-oil' && !state.oilInLamp) {
      state.oilInLamp = true;
      state.pack[1] = 'empty-flask';
      state.selected = null;
      say(state, LINES.lampOiled);
      return 'use';
    }
    if (held === 'matches' && state.oilInLamp) {
      state.lampLit = true;
      state.won = true;
      state.selected = null;
      say(state, LINES.win);
      return 'win';
    }
    if (held === 'matches') { say(state, LINES.lampMatchDry); return 'wrong'; }
    if (held === 'brass-key') { say(state, LINES.lampKey); return 'wrong'; }
    say(state, state.oilInLamp ? LINES.lampOiled : LINES.lampDark);
    return 'talk';
  }

  // Telescope: looking through it opens the spyglass view.
  if (held) {
    say(state, LINES.scopeItem);
    return 'wrong';
  }
  state.spyglass = true;
  say(state, LINES.scopeLook);
  return 'talk';
}

// The hint line depends on where the player is in the chain.
export function hint(state) {
  if (state.won) return LINES.hintDone;
  if (state.oilInLamp) return LINES.hintOil;
  if (state.chestOpen) return LINES.hintMatches;
  return LINES.hintStart;
}

export function resetState(state) {
  const fresh = createState();
  Object.assign(state, fresh);
}
