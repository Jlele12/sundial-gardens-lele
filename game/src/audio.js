// audio.js — the garden's own tiny voice: three-note WebAudio chimes for
// planting, watering and harvest, and a low woodblock for the day turn.
// Synthesised on the fly, so the game ships no audio files and stays offline.
let ctx = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

const NOTES = {
  plant: [523, 659],
  water: [392, 523],
  harvest: [523, 659, 784],
  day: [220, 165],
  dig: [180],
  ui: [660],
};

export function blip(kind) {
  const seq = NOTES[kind] || NOTES.ui;
  const a = ac();
  seq.forEach((freq, i) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const t = a.currentTime + i * 0.09;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  });
}
