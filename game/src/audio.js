// The Lighthouse Keeper — tiny WebAudio sound effects, synthesised live.
// No audio files are shipped and nothing is fetched: every sound is a few
// oscillator notes. Audio starts only after the player's first gesture.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, start, dur, type = 'sine', gain = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A soft wooden click for examining things.
  talk() {
    this.ensure();
    this.tone(420, 0, 0.09, 'triangle', 0.08);
  }

  // A low thunk for a wrong combination.
  wrong() {
    this.ensure();
    this.tone(160, 0, 0.16, 'square', 0.05);
    this.tone(120, 0.08, 0.18, 'square', 0.05);
  }

  // A two-note chime for a puzzle step solved.
  use() {
    this.ensure();
    this.tone(523.25, 0, 0.14, 'sine', 0.12);
    this.tone(783.99, 0.1, 0.22, 'sine', 0.12);
  }

  // A rising arpeggio for lighting the lamp.
  win() {
    this.ensure();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, i * 0.12, 0.3, 'sine', 0.12);
    });
  }

  play(kind) {
    if (kind === 'talk') this.talk();
    else if (kind === 'wrong') this.wrong();
    else if (kind === 'use') this.use();
    else if (kind === 'win') this.win();
  }
}
