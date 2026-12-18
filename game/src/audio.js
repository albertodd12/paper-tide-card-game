// Paper Tide — sound. One job: tiny WebAudio paper-and-ink noises, no assets.
// Browsers require a user gesture first, so the context opens lazily.

let ctx = null;

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sounds = {
  select: () => tone(660, 0.07, 'triangle', 0.06),
  play: () => { tone(320, 0.16, 'triangle', 0.14, 520); },
  strike: () => { tone(180, 0.22, 'sawtooth', 0.12, 70); tone(90, 0.25, 'sine', 0.16, 50); },
  guard: () => tone(240, 0.18, 'square', 0.07, 300),
  mend: () => { tone(523, 0.16, 'sine', 0.1); setTimeout(() => tone(784, 0.2, 'sine', 0.1), 90); },
  fold: () => tone(900, 0.14, 'triangle', 0.09, 1400),
  chain: () => { tone(880, 0.12, 'triangle', 0.11); setTimeout(() => tone(1320, 0.16, 'triangle', 0.11), 80); },
  hurt: () => tone(140, 0.3, 'sawtooth', 0.13, 60),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.13), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.12), i * 160)),
};
