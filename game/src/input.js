// The Lighthouse Keeper — mouse and keyboard input. The whole game is
// played by clicking hotspots and pack objects, or with the keyboard: Tab
// cycles the hotspots, Enter uses the focused one, 1/2 picks a pack object,
// H asks for a hint, M toggles sound, R restarts after a win.

import { HOTSPOTS } from './config.js';
import { hint, hotspotAt, packSlotAt, resetState, useOn } from './state.js';

export function attachInput(canvas, state, sfx, onChange) {
  function posOf(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function refreshHover(event) {
    const { x, y } = posOf(event);
    const spot = hotspotAt(x, y);
    if (spot) {
      state.hovered = spot.id;
      state.focused = HOTSPOTS.indexOf(spot);
      canvas.style.cursor = 'pointer';
      return;
    }
    const slot = packSlotAt(x, y);
    if (slot >= 0) {
      state.hovered = `pack-${slot}`;
      canvas.style.cursor = 'pointer';
      return;
    }
    state.hovered = null;
    canvas.style.cursor = 'default';
  }

  canvas.addEventListener('mousemove', refreshHover);

  canvas.addEventListener('click', (event) => {
    sfx.ensure();
    if (state.spyglass) {
      state.spyglass = false;
      onChange();
      return;
    }
    const { x, y } = posOf(event);
    const slot = packSlotAt(x, y);
    if (slot >= 0) {
      state.selected = state.selected === slot ? null : slot;
      sfx.play('talk');
      onChange();
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      state.focused = HOTSPOTS.indexOf(spot);
      sfx.play(useOn(state, spot));
      onChange();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const dir = event.shiftKey ? -1 : 1;
      state.focused = (state.focused + dir + HOTSPOTS.length) % HOTSPOTS.length;
      state.hovered = HOTSPOTS[state.focused].id;
      onChange();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      sfx.ensure();
      if (state.spyglass) {
        state.spyglass = false;
        onChange();
        return;
      }
      sfx.play(useOn(state, HOTSPOTS[state.focused]));
      onChange();
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const slot = Number(event.key) - 1;
      state.selected = state.selected === slot ? null : slot;
      sfx.play('talk');
      onChange();
      return;
    }
    if (event.key === 'Escape') {
      if (state.spyglass) state.spyglass = false;
      else state.selected = null;
      onChange();
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      state.dialogue = { speaker: 'BRAM', text: hint(state) };
      sfx.play('talk');
      onChange();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      sfx.muted = state.muted;
      state.dialogue = {
        speaker: 'BRAM',
        text: state.muted ? 'Sound off. The gulls approve.' : 'Sound on. Hear those waves?',
      };
      onChange();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.won) {
      resetState(state);
      onChange();
    }
  });
}
