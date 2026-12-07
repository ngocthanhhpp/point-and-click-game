// Every sound in the game is synthesised here with Web Audio: no sound files. Waves breathe under a
// slow music-box tune; footsteps, the bell, the gull and the lamp's ignition are built from oscillators
// and filtered noise.

let ctx = null;
let master = null;
let muted = false;

/** Start audio on the first click (browsers only allow sound after a gesture). */
export function startAudio() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ctx.destination);
  startSea();
  startMusicBox();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.05);
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  return buf;
}

function tone(freq, start, dur, { type = 'sine', gain = 0.2, slideTo = null, attack = 0.005 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(start, dur, { filter = 'lowpass', freq = 800, gain = 0.2, q = 1 } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(g).connect(master);
  src.start(start);
  src.stop(start + dur + 0.05);
}

/** The sea: looped noise whose filter swells and sighs like waves on the piles. */
function startSea() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 400;
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.12;
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(f.frequency);
  const g = ctx.createGain();
  g.gain.value = 0.09;
  src.connect(f).connect(g).connect(master);
  src.start();
  lfo.start();
}

/** A slow pentatonic music box, the quay's own tune, looping gently. */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 4, 0, -3, 0, 2, 4, 2, 0, null, 7, 9, 12, 9, 7, 4, 7, 9, 4, 2, 0, 2, -3, 0, null, null];
function startMusicBox() {
  const beat = 0.42;
  let step = 0;
  let next = ctx.currentTime + 0.3;
  function schedule() {
    while (next < ctx.currentTime + 1.2) {
      const n = TUNE[step % TUNE.length];
      if (n !== null) {
        const f = 392 * Math.pow(2, n / 12);
        tone(f, next, 1.6, { type: 'triangle', gain: 0.045 });
        tone(f * 2, next, 0.8, { type: 'sine', gain: 0.015 });
        if (step % 4 === 0) tone(f / 2, next, 2.2, { type: 'sine', gain: 0.03 });
      }
      step++;
      next += beat;
    }
    setTimeout(schedule, 300);
  }
  schedule();
}

const EFFECTS = {
  step() {
    noise(ctx.currentTime, 0.09, { filter: 'bandpass', freq: 420 + Math.random() * 120, gain: 0.12, q: 2 });
  },
  pickup() {
    const t = ctx.currentTime;
    tone(784, t, 0.25, { type: 'triangle', gain: 0.18 });
    tone(1175, t + 0.09, 0.35, { type: 'triangle', gain: 0.16 });
  },
  door() {
    const t = ctx.currentTime;
    tone(220, t, 0.5, { type: 'sawtooth', gain: 0.04, slideTo: 140 });
    noise(t + 0.3, 0.25, { freq: 200, gain: 0.3 });
  },
  unlock() {
    const t = ctx.currentTime;
    noise(t, 0.06, { filter: 'highpass', freq: 3000, gain: 0.2 });
    noise(t + 0.18, 0.08, { filter: 'highpass', freq: 2200, gain: 0.25 });
    tone(140, t + 0.18, 0.2, { type: 'square', gain: 0.06 });
  },
  bell() {
    const t = ctx.currentTime;
    for (const [ratio, g] of [[1, 0.22], [2.76, 0.1], [5.4, 0.06], [0.5, 0.08]]) tone(330 * ratio, t, 3.2, { gain: g });
  },
  gull() {
    const t = ctx.currentTime;
    tone(1400, t, 0.18, { type: 'sawtooth', gain: 0.07, slideTo: 900 });
    tone(1600, t + 0.22, 0.25, { type: 'sawtooth', gain: 0.07, slideTo: 700 });
    noise(t + 0.4, 0.5, { filter: 'bandpass', freq: 1200, gain: 0.08, q: 0.7 });
  },
  cat() {
    const t = ctx.currentTime;
    tone(500, t, 0.5, { type: 'triangle', gain: 0.12, slideTo: 760 });
    tone(760, t + 0.5, 0.4, { type: 'triangle', gain: 0.1, slideTo: 420 });
  },
  pour() {
    const t = ctx.currentTime;
    for (let i = 0; i < 4; i++) tone(180 + i * 30, t + i * 0.22, 0.2, { type: 'sine', gain: 0.12, slideTo: 260 + i * 30 });
    noise(t, 1, { filter: 'bandpass', freq: 600, gain: 0.08, q: 3 });
  },
  ignite() {
    const t = ctx.currentTime;
    noise(t, 0.08, { filter: 'highpass', freq: 4000, gain: 0.3 });
    noise(t + 0.1, 1.4, { filter: 'lowpass', freq: 900, gain: 0.25 });
    for (const [i, n] of [0, 4, 7, 12].entries()) tone(262 * Math.pow(2, n / 12), t + 0.3 + i * 0.12, 2.5, { type: 'triangle', gain: 0.08 });
  },
  horn() {
    const t = ctx.currentTime;
    tone(110, t, 2.6, { type: 'sawtooth', gain: 0.07, attack: 0.3 });
    tone(138.6, t, 2.6, { type: 'sawtooth', gain: 0.05, attack: 0.3 });
  },
  click() {
    tone(900, ctx.currentTime, 0.05, { type: 'square', gain: 0.03 });
  },
};

/** Play a named effect, if sound has started. */
export function playSfx(name) {
  if (!ctx || muted || !EFFECTS[name]) return;
  EFFECTS[name]();
}
