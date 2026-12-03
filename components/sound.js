// Sound effects made in the browser with the Web Audio API, so no audio files are needed.
let context;
let noiseData;
export const sound = { muted: false };

// the audio system, or nothing when sound is off
function audio() {
  if (sound.muted || typeof window === "undefined") return null;
  context ||= new AudioContext();
  if (context.state === "suspended") context.resume();
  return context;
}

// a beep that slides from one pitch to another
function tone(from, to, duration, type = "sine", delay = 0, volume = 0.2) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

// a burst of hiss shaped by a filter: wind, crowds, thumps
function noise({ duration, freq, q = 1, volume = 0.2, delay = 0, attack = 0.01 }) {
  const ctx = audio();
  if (!ctx) return;
  if (!noiseData) {
    noiseData = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseData.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const start = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = noiseData;
  source.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
  source.stop(start + duration + 0.05);
}

// The motorbike engine: a "putt-putt" buzz that gets higher as you go faster.
export const engine = {
  parts: null,
  start() {
    const ctx = audio();
    if (!ctx || this.parts) return;
    const osc = ctx.createOscillator(); // the buzz
    const lfo = ctx.createOscillator(); // makes it throb
    const lfoAmount = ctx.createGain();
    const throb = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const volume = ctx.createGain();
    osc.type = "sawtooth";
    lfoAmount.gain.value = 0.5;
    throb.gain.value = 0.5;
    filter.type = "lowpass";
    filter.frequency.value = 400;
    volume.gain.value = 0;
    lfo.connect(lfoAmount).connect(throb.gain);
    osc.connect(filter).connect(throb).connect(volume).connect(ctx.destination);
    osc.start();
    lfo.start();
    // stay quiet until the start-up sound has finished
    this.parts = { ctx, osc, lfo, filter, volume, readyAt: ctx.currentTime + 0.9 };
  },
  // amount: 0 = standing still, 1 = full speed
  speed(amount) {
    const p = this.parts;
    if (!p) return;
    const t = p.ctx.currentTime;
    const pitch = 45 + amount * 110;
    p.osc.frequency.setTargetAtTime(pitch, t, 0.08);
    p.lfo.frequency.setTargetAtTime(pitch / 4, t, 0.08);
    p.filter.frequency.setTargetAtTime(350 + amount * 1500, t, 0.08);
    const on = !sound.muted && t > p.readyAt;
    p.volume.gain.setTargetAtTime(on ? 0.07 + amount * 0.05 : 0, t, 0.1);
  },
  stop() {
    const p = this.parts;
    if (!p) return;
    const t = p.ctx.currentTime;
    p.volume.gain.setTargetAtTime(0, t, 0.08);
    p.osc.stop(t + 0.5);
    p.lfo.stop(t + 0.5);
    this.parts = null;
  },
};

export const play = {
  hello: () => { tone(520, 700, 0.12, "triangle"); tone(700, 980, 0.2, "triangle", 0.13); },
  jump: () => tone(250, 750, 0.25, "square", 0, 0.08),
  flip: () => {
    tone(300, 900, 0.3, "triangle");
    tone(900, 300, 0.3, "triangle", 0.3);
    noise({ duration: 0.5, freq: 1200, volume: 0.08, attack: 0.2 });
  },
  angry: () => { tone(160, 70, 0.3, "sawtooth", 0, 0.15); tone(140, 60, 0.35, "sawtooth", 0.22, 0.15); },
  // leaves rustling and a bird
  tree: () => {
    noise({ duration: 0.45, freq: 3500, q: 0.7, volume: 0.15, attack: 0.08 });
    tone(2600, 3400, 0.08, "sine", 0.15, 0.05);
    tone(2800, 3600, 0.08, "sine", 0.28, 0.05);
  },
  kick: () => { tone(150, 45, 0.16, "sine", 0, 0.6); noise({ duration: 0.06, freq: 1800, volume: 0.25 }); },
  land: () => noise({ duration: 0.25, freq: 120, q: 0.8, volume: 0.5 }),
  // "ring ring" bicycle bell
  bell: () => {
    [0, 0.18].forEach((d) => {
      tone(2100, 2050, 0.4, "sine", d, 0.12);
      tone(2650, 2600, 0.35, "sine", d, 0.06);
    });
  },
  xp: () => tone(880, 1320, 0.12, "triangle", 0, 0.08),
  levelUp: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.25, "triangle", i * 0.09, 0.1)),
  // starter motor cranking, then a rev
  engineStart: () => {
    [0, 0.14, 0.28].forEach((d) => noise({ duration: 0.12, freq: 180, q: 2, volume: 0.5, delay: d }));
    tone(40, 60, 0.45, "sawtooth", 0, 0.08);
    tone(60, 240, 0.3, "sawtooth", 0.45, 0.1);
    tone(240, 80, 0.5, "sawtooth", 0.75, 0.08);
  },
  // goal! fanfare, crowd roar, shouting, whistles and an air horn
  cheer: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, "square", i * 0.12, 0.06));
    noise({ duration: 4.5, freq: 900, q: 0.5, volume: 0.4, attack: 0.5 });
    noise({ duration: 4, freq: 2500, q: 0.8, volume: 0.12, attack: 0.4 });
    for (let i = 0; i < 40; i++) {
      const f = 250 + Math.random() * 700;
      tone(f, f * (1.1 + Math.random() * 0.5), 0.2 + Math.random() * 0.3, "sawtooth", 0.2 + Math.random() * 3, 0.012);
    }
    [0, 0.3, 0.6].forEach((d) => tone(2900, 3000, 0.2, "sine", 0.3 + d, 0.07));
    tone(466, 466, 0.6, "sawtooth", 1.2, 0.05);
    tone(466, 466, 0.8, "sawtooth", 2, 0.05);
  },
};
