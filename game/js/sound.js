// sound.js — small WebAudio chimes for The Glasshouse Hour.
//
// No audio files: every sound is a few oscillators shaped by an envelope.
// The context is created lazily on the first user gesture (browsers insist),
// and everything is silent until then, so screenshots and autoplay policies
// never hear a peep.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// Call from any click/key handler so the context unlocks on a real gesture.
export function unlockAudio() { if (!muted) ensureContext(); }

// One soft bell-like tone: fundamental plus a quiet octave, quick decay.
function tone(freq, { at = 0, dur = 0.35, gain = 0.16, type = "sine" } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const oct = ac.createOscillator();
  const env = ac.createGain();
  env.gain.setValueAtTime(0, t0);
  osc.type = type; osc.frequency.value = freq;
  oct.type = "sine"; oct.frequency.value = freq * 2;
  const octGain = ac.createGain(); octGain.gain.value = 0.35;
  const shimmer = ac.createOscillator();
  shimmer.type = "sine"; shimmer.frequency.value = freq * 3.01;
  const shimmerGain = ac.createGain(); shimmerGain.gain.value = 0.08;
  shimmer.connect(shimmerGain); shimmerGain.connect(env);
  shimmer.start(t0); shimmer.stop(t0 + dur + 0.05);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env); oct.connect(octGain); octGain.connect(env);
  env.connect(ac.destination);
  osc.start(t0); oct.start(t0);
  osc.stop(t0 + dur + 0.05); oct.stop(t0 + dur + 0.05);
}

const NOTE = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G4: 392, A4: 440 };

// A found difference: a rising two-note chime, brighter as the streak grows.
export function playFound(streak = 1) {
  const lift = Math.min(streak - 1, 5);
  tone(NOTE.E5 * Math.pow(2, lift / 12), { dur: 0.3 });
  tone(NOTE.A5 * Math.pow(2, lift / 12), { at: 0.09, dur: 0.42 });
}

// A wrong click: a low, dull thud — unmistakable, never harsh.
export function playWrong() {
  tone(146.83, { dur: 0.28, gain: 0.2, type: "triangle" });
  tone(110, { at: 0.05, dur: 0.34, gain: 0.16, type: "triangle" });
}

// A hint: a gentle harp-like arpeggio pointing the way.
export function playHint() {
  tone(NOTE.C5, { dur: 0.4, gain: 0.12 });
  tone(NOTE.E5, { at: 0.1, dur: 0.4, gain: 0.12 });
  tone(NOTE.G5, { at: 0.2, dur: 0.55, gain: 0.12 });
}

// Room complete: a small fanfare arpeggio.
export function playWin() {
  [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6].forEach((f, i) =>
    tone(f, { at: i * 0.13, dur: 0.65, gain: 0.15 }));
}

// UI clicks and the tick of the last ten seconds.
export function playClick() { tone(NOTE.A4, { dur: 0.12, gain: 0.07 }); }
export function playTick() { tone(NOTE.G4, { dur: 0.08, gain: 0.05 }); }
