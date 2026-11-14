const MASTER_VOLUME = 0.5;
const STORAGE_KEY = 'blackout.muted';

function readMuted() {
  try {
    return globalThis.localStorage?.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

class SfxEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.ambience = null;
    this.isMuted = readMuted();
  }

  attach(context) {
    if (this.context || !context) return;
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = this.isMuted ? 0 : MASTER_VOLUME;
    this.master.connect(context.destination);
    this.noiseBuffer = this.createNoise(1.5);
  }

  get isReady() {
    return this.context !== null && this.context.state === 'running';
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.master) this.master.gain.value = this.isMuted ? 0 : MASTER_VOLUME;
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, this.isMuted ? '1' : '0');
    } catch {
      return this.isMuted;
    }
    return this.isMuted;
  }

  createNoise(seconds) {
    const length = Math.floor(this.context.sampleRate * seconds);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  tone({ type = 'square', from, to = from, duration, volume = 0.2, delay = 0 }) {
    if (!this.isReady) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  noise({ duration, volume = 0.2, filter = 'lowpass', frequency = 1200, delay = 0 }) {
    if (!this.isReady) return;
    const start = this.context.currentTime + delay;
    const source = this.context.createBufferSource();
    source.buffer = this.noiseBuffer;
    const biquad = this.context.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(biquad).connect(gain).connect(this.master);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  step() {
    this.noise({ duration: 0.05, volume: 0.06, frequency: 500 + Math.random() * 300 });
  }

  click() {
    this.tone({ type: 'square', from: 1800, to: 900, duration: 0.04, volume: 0.08 });
    this.noise({ duration: 0.03, volume: 0.08, filter: 'highpass', frequency: 3000 });
  }

  pickup() {
    this.tone({ type: 'triangle', from: 520, to: 880, duration: 0.12, volume: 0.18 });
    this.tone({ type: 'triangle', from: 880, to: 1320, duration: 0.12, volume: 0.14, delay: 0.08 });
  }

  battery() {
    [440, 660, 990].forEach((f, i) => this.tone({ type: 'square', from: f, duration: 0.09, volume: 0.1, delay: i * 0.06 }));
  }

  panelFixed() {
    this.tone({ type: 'sawtooth', from: 55, to: 110, duration: 0.9, volume: 0.18 });
    this.tone({ type: 'sine', from: 220, to: 440, duration: 0.6, volume: 0.12, delay: 0.1 });
    this.noise({ duration: 0.25, volume: 0.15, filter: 'bandpass', frequency: 2400 });
  }

  door() {
    this.noise({ duration: 0.35, volume: 0.18, filter: 'lowpass', frequency: 400 });
    this.tone({ type: 'square', from: 180, to: 90, duration: 0.15, volume: 0.08 });
  }

  denied() {
    this.tone({ type: 'square', from: 160, to: 120, duration: 0.14, volume: 0.1 });
  }

  squeak() {
    this.tone({ type: 'square', from: 2200, to: 3400, duration: 0.08, volume: 0.08 });
    this.tone({ type: 'square', from: 2600, to: 1800, duration: 0.1, volume: 0.07, delay: 0.09 });
  }

  zap() {
    this.noise({ duration: 0.3, volume: 0.25, filter: 'highpass', frequency: 1500 });
    this.tone({ type: 'sawtooth', from: 900, to: 60, duration: 0.3, volume: 0.15 });
  }

  lowBattery() {
    this.tone({ type: 'square', from: 1046, duration: 0.07, volume: 0.09 });
    this.tone({ type: 'square', from: 784, duration: 0.09, volume: 0.09, delay: 0.1 });
  }

  exitOpen() {
    [392, 523, 659, 784].forEach((f, i) => this.tone({ type: 'triangle', from: f, duration: 0.2, volume: 0.12, delay: i * 0.1 }));
  }

  win() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone({ type: 'square', from: f, duration: 0.18, volume: 0.1, delay: i * 0.12 }));
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone({ type: 'triangle', from: f, duration: 0.3, volume: 0.13, delay: i * 0.18 }));
  }

  startAmbience() {
    if (!this.isReady || this.ambience) return;
    const source = this.context.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    const gain = this.context.createGain();
    gain.gain.value = 0.05;
    const hum = this.context.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 50;
    const humGain = this.context.createGain();
    humGain.gain.value = 0.012;
    source.connect(filter).connect(gain).connect(this.master);
    hum.connect(humGain).connect(this.master);
    source.start();
    hum.start();
    this.ambience = { source, hum };
  }

  stopAmbience() {
    if (!this.ambience) return;
    this.ambience.source.stop();
    this.ambience.hum.stop();
    this.ambience = null;
  }
}

export const sfx = new SfxEngine();
