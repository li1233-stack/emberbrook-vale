// Tiny synthesized sound: no audio files, everything is a
// WebAudio oscillator shaped by hand. Starts on first input,
// as browsers require; N mutes.

let ctx = null;
let muted = false;

export function wakeAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// A soft pluck for picking things up.
export function chime(step = 0) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  tone(scale[step % scale.length], 0.5, 'sine', 0.12);
  tone(scale[step % scale.length] * 2, 0.3, 'sine', 0.04);
}

// The great bell at Frostbell, and smaller bells elsewhere.
export function bell(big = false) {
  const base = big ? 196 : 392;
  tone(base, big ? 2.6 : 1.2, 'sine', 0.16);
  tone(base * 2.02, big ? 1.8 : 0.8, 'sine', 0.07);
  tone(base * 2.94, 0.9, 'sine', 0.03);
}

// Hooves, oars and footsteps share one short noise-less thump.
export function thump(pitch = 90) {
  tone(pitch, 0.12, 'triangle', 0.05, 0, -30);
}

// A little rising figure when a quest stage completes.
export function fanfare() {
  [392, 523.25, 659.25, 783.99].forEach((f, i) =>
    tone(f, 0.55, 'triangle', 0.1, i * 0.13));
}
