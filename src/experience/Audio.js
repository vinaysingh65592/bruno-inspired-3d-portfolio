/**
 * Lightweight procedural Web Audio soundscape — no external MP3s needed.
 * Unlocks cleanly on the first user click/keypress and respects mute toggle.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.unlocked = false;
    this.engineOsc = null;
    this.engineSubOsc = null;
    this.engineGain = null;
    this.boostNoiseGain = null;
    this.lastImpactTime = 0;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.28 : 0;
    this.masterGain.connect(this.ctx.destination);

    // Subtle playful RC buggy motor purr
    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 280;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 62;

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'triangle';
    this.engineSubOsc.frequency.value = 31;

    this.engineOsc.connect(engineFilter);
    this.engineSubOsc.connect(engineFilter);
    engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);
    this.engineFilter = engineFilter;

    this.engineOsc.start();
    this.engineSubOsc.start();

    // Soft filtered noise for turbo boost whoosh
    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 650;
    noiseFilter.Q.value = 0.9;

    this.boostNoiseGain = this.ctx.createGain();
    this.boostNoiseGain.gain.value = 0;

    noise.connect(noiseFilter);
    noiseFilter.connect(this.boostNoiseGain);
    this.boostNoiseGain.connect(this.masterGain);
    noise.start();

    this.unlocked = true;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(enabled ? 0.28 : 0, this.ctx.currentTime, 0.05);
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  updateEngine(speed, throttle, boosting) {
    if (!this.unlocked || !this.ctx || !this.engineOsc) return;
    const now = this.ctx.currentTime;
    const clampedSpeed = Math.min(speed, 28);
    const baseFreq = 52 + clampedSpeed * 4.6 + Math.abs(throttle) * 14 + (boosting ? 26 : 0);

    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
    this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
    this.engineFilter.frequency.setTargetAtTime(220 + clampedSpeed * 22 + (boosting ? 220 : 0), now, 0.06);

    const targetGain = Math.min(0.08 + clampedSpeed * 0.006 + Math.abs(throttle) * 0.04, 0.22);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.08);
    this.boostNoiseGain.gain.setTargetAtTime(boosting && clampedSpeed > 2 ? 0.09 : 0, now, 0.08);
  }

  playImpact(strength = 1) {
    if (!this.unlocked || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastImpactTime < 0.055) return;
    this.lastImpactTime = now;

    const clamped = Math.min(Math.max(strength, 0.15), 1.5);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const startFreq = 160 + Math.random() * 90 + clamped * 40;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);

    gain.gain.setValueAtTime(0.18 * clamped, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playHorn() {
    if (!this.unlocked || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.15].forEach((offset) => {
      [392, 493.88].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    });
  }

  playChime(pitchShift = 1) {
    if (!this.unlocked || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n * pitchShift, now + idx * 0.06);
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.38);
    });
  }

  playCelebration() {
    if (!this.unlocked || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  playReset() {
    if (!this.unlocked || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
    }
  }
}
