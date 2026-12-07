// Small synthesised sounds, made with the Web Audio API and nothing else:
// no audio files are shipped, so the game loads nothing over the network.
// The context is created on the first pointer gesture; every call before that is a no-op.

let context = null;

export function unlockAudio() {
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
  } catch {
    context = null;
  }
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  if (!context) return;
  try {
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, context.currentTime + start);
    amp.gain.linearRampToValueAtTime(gain, context.currentTime + start + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + dur);
    osc.connect(amp).connect(context.destination);
    osc.start(context.currentTime + start);
    osc.stop(context.currentTime + start + dur + 0.05);
  } catch {
    // Sound is garnish; a silent game is still a complete game.
  }
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.05); },
  pickup() { tone(523, 0, 0.12); tone(784, 0.09, 0.16); },
  locked() { tone(140, 0, 0.18, 'square', 0.05); tone(110, 0.12, 0.2, 'square', 0.05); },
  success() { tone(523, 0, 0.14); tone(659, 0.1, 0.14); tone(784, 0.2, 0.22); },
  talk() { tone(392, 0, 0.09, 'triangle', 0.04); tone(440, 0.08, 0.09, 'triangle', 0.04); },
  step() { tone(90, 0, 0.05, 'sine', 0.03); },
  win() {
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.14, 0.3));
    tone(1319, 0.6, 0.5, 'sine', 0.06);
  },
};
