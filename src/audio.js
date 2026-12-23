/**
 * Minimal ambient WebAudio synthesizer for studio soundscape toggle.
 */
class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.oscillators = [];
    this.isPlaying = false;
  }

  toggle() {
    if (!this.isPlaying) {
      this.start();
    } else {
      this.stop();
    }
    return this.isPlaying;
  }

  start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, this.ctx.currentTime);

      this.master.connect(filter);
      filter.connect(this.ctx.destination);

      // Warm lush fifth/ninth chord frequencies
      const freqs = [110, 164.81, 220, 246.94, 329.63];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, this.ctx.currentTime);
        osc.detune.setValueAtTime((idx - 2) * 4, this.ctx.currentTime);

        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(0.045 / (idx + 1), this.ctx.currentTime);

        osc.connect(oscGain);
        oscGain.connect(this.master);
        osc.start();
        this.oscillators.push(osc);
      });
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.55, this.ctx.currentTime + 0.8);
    this.isPlaying = true;
  }

  stop() {
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.45);
    }
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientAudio();
