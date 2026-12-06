// The Lighthouse Keeper — screenshot presets. A ?shot= name in the URL sets
// the game to a fixed moment of the story and freezes the animation clock,
// so each screenshot is a stable, reproducible render of the real game.

import { LINES } from './config.js';

export const SHOTS = ['start', 'chest', 'oil', 'lit'];

export function applyShot(state, name) {
  if (name === 'start') {
    state.dialogue = { speaker: 'BRAM', text: LINES.intro };
    return true;
  }
  if (name === 'chest') {
    state.chestOpen = true;
    state.pack = ['matches', 'lamp-oil'];
    state.clicks = 3;
    state.dialogue = { speaker: 'BRAM', text: LINES.chestOpened };
    return true;
  }
  if (name === 'oil') {
    state.chestOpen = true;
    state.oilInLamp = true;
    state.pack = ['matches', 'empty-flask'];
    state.clicks = 6;
    state.dialogue = { speaker: 'BRAM', text: LINES.lampOiled };
    return true;
  }
  if (name === 'lit') {
    state.chestOpen = true;
    state.oilInLamp = true;
    state.lampLit = true;
    state.won = true;
    state.pack = ['matches', 'empty-flask'];
    state.clicks = 9;
    state.dialogue = { speaker: 'BRAM', text: LINES.win };
    return true;
  }
  return false;
}
