// WebAudio synth for Twin Lanterns: soft chimes for finds, a low buzz for
// misses, and a gentle plucked arpeggio under the hunt. No audio files.

export class LanternAudio {
  constructor() {
    this.context = null;
    this.muted = false;
    this.ambientTimer = null;
    this.step = 0;
  }

  /** Create/resume the context; must be called from a user gesture. */
  unlock() {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume();
  }

  tone(frequency, { type = 'sine', seconds = 0.25, volume = 0.18, delay = 0, slideTo = null } = {}) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  /** A bright two-note chime, rising with the combo. */
  found(combo = 1) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
    this.tone(base, { type: 'triangle', seconds: 0.3, volume: 0.22 });
    this.tone(base * 1.5, { type: 'sine', seconds: 0.42, volume: 0.18, delay: 0.07 });
    this.tone(base * 2, { type: 'sine', seconds: 0.3, volume: 0.08, delay: 0.14 });
  }

  /** A soft low buzz for a wrong click. */
  miss() {
    this.tone(150, { type: 'sawtooth', seconds: 0.22, volume: 0.07, slideTo: 105 });
  }

  hint() {
    this.tone(880, { type: 'sine', seconds: 0.5, volume: 0.1, slideTo: 1320 });
  }

  click() {
    this.tone(520, { type: 'triangle', seconds: 0.08, volume: 0.08 });
  }

  /** Little fanfare when a scene is cleared. */
  cleared() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.tone(f, { type: 'triangle', seconds: 0.5, volume: 0.18, delay: i * 0.11 }));
    this.tone(1319, { type: 'sine', seconds: 0.8, volume: 0.14, delay: 0.46 });
  }

  timeUp() {
    [392, 330, 262].forEach((f, i) =>
      this.tone(f, { type: 'triangle', seconds: 0.45, volume: 0.16, delay: i * 0.16 }));
  }

  /** Slow pentatonic plucks while playing; call stopAmbient to end them. */
  startAmbient() {
    this.stopAmbient();
    const scale = [262, 294, 330, 392, 440, 523, 587];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 3, 2, 4, 6, 4, 3, 2];
    this.ambientTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      const note = scale[pattern[this.step % pattern.length]];
      this.tone(note, { type: 'triangle', seconds: 1.1, volume: 0.045 });
      if (this.step % 8 === 0) this.tone(note / 2, { type: 'sine', seconds: 2.2, volume: 0.05 });
      this.step++;
    }, 620);
  }

  stopAmbient() {
    if (this.ambientTimer) window.clearInterval(this.ambientTimer);
    this.ambientTimer = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
