// audio.js — tiny synthesized sound effects (WebAudio, no audio files).
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type, gainPeak, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export const sfx = {
  playCard() { tone(520, 880, 0.14, 'triangle', 0.12); },
  hit() { tone(180, 60, 0.18, 'square', 0.16); tone(900, 300, 0.08, 'sawtooth', 0.05); },
  block() { tone(320, 240, 0.14, 'triangle', 0.14); },
  poison() { tone(700, 180, 0.35, 'sine', 0.16); tone(1050, 260, 0.3, 'sine', 0.08, 0.06); },
  bite() { tone(240, 70, 0.22, 'square', 0.18); },
  stuffed() { tone(160, 55, 0.55, 'sawtooth', 0.14); tone(90, 45, 0.6, 'sine', 0.2, 0.05); },
  coin() { tone(1180, 1560, 0.12, 'sine', 0.1); tone(1560, 1980, 0.16, 'sine', 0.09, 0.07); },
  heal() { tone(523, 784, 0.3, 'sine', 0.1); },
  turn() { tone(392, 392, 0.1, 'triangle', 0.08); tone(587, 587, 0.14, 'triangle', 0.08, 0.09); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.34, 'triangle', 0.13, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.4, 'triangle', 0.12, i * 0.17)); },
  click() { tone(660, 660, 0.05, 'triangle', 0.05); },
};
