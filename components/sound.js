// Tiny sound effects made in the browser, so no audio files are needed.
let context;
export const sound = { muted: false };

// one beep that slides from one pitch to another
function tone(from, to, duration, type = "sine", delay = 0, volume = 0.2) {
  if (sound.muted || typeof window === "undefined") return;
  context ||= new AudioContext();
  context.resume();
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export const play = {
  hello: () => { tone(500, 700, 0.12, "triangle"); tone(700, 950, 0.18, "triangle", 0.13); },
  jump: () => tone(250, 700, 0.25, "square", 0, 0.1),
  flip: () => { tone(300, 900, 0.3, "triangle"); tone(900, 300, 0.3, "triangle", 0.3); },
  angry: () => { tone(160, 70, 0.3, "sawtooth"); tone(140, 60, 0.35, "sawtooth", 0.22); },
  tree: () => tone(900, 500, 0.1, "triangle", 0, 0.12),
  kick: () => tone(180, 50, 0.15, "sine", 0, 0.5),
  goal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, "square", i * 0.12, 0.1)),
  bike: () => { tone(60, 180, 0.4, "sawtooth"); tone(180, 90, 0.3, "sawtooth", 0.4); },
};
