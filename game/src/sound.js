// Tiny harbour sounds from oscillators — a bell for a find, a low thud for
// a wrong click, a little arpeggio when a crossing is cleared. No files.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sounds = {
  found(streak = 1) {           // ship's bell, brighter as the streak grows
    const base = 880 + Math.min(streak, 8) * 60;
    tone(base, 0, 0.5, "sine", 0.14);
    tone(base * 1.5, 0.02, 0.35, "sine", 0.06);
  },
  wrong() { tone(140, 0, 0.22, "triangle", 0.14); },
  hint() { tone(660, 0, 0.18, "sine", 0.08); tone(990, 0.12, 0.24, "sine", 0.08); },
  cleared() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.45, "sine", 0.11)); },
  tick() { tone(1200, 0, 0.05, "square", 0.03); },
};
