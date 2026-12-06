// The Lighthouse Keeper — bootstrap. Reads ?shot= for the screenshot
// presets (which freeze the animation clock so a shot is reproducible),
// wires input and sound, and runs the paint loop.

import { VIEW_H, VIEW_W } from './config.js';
import { SoundFX } from './audio.js';
import { attachInput } from './input.js';
import { paintScene } from './paint.js';
import { applyShot } from './shots.js';
import { createState } from './state.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const state = createState();
const sfx = new SoundFX();

const params = new URLSearchParams(window.location.search);
// A screenshot preset freezes the clock at a fixed moment, so the same
// shot always renders the same frame.
const frozen = params.has('shot') && applyShot(state, params.get('shot'));
const FROZEN_T = 1400;

attachInput(canvas, state, sfx, () => {});

function frame(now) {
  const t = frozen ? FROZEN_T : now;
  paintScene(ctx, state, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Exposed for play-testing from the console.
window.__keeper = { state, sfx };
