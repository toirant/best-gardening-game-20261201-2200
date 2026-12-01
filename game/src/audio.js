// Mossgrove — every sound the garden makes, synthesized live with the
// Web Audio API. No audio files: a pluck for planting, a splash for water,
// a chime for harvest, a coin ring for the market, and a soft pentatonic
// melody that wanders over the beds while you work.

export function createSoundBank() {
  const bank = {
    ctx: null,
    musicOn: true,
    musicTimer: null,
    melodyStep: 0,

    // The first user gesture wakes the audio context; browsers keep it
    // suspended until then, so nothing here plays before a click or key.
    ensure() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return false;
        this.ctx = new AudioContext();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    },

    // One short oscillator note with a quick fade, the building block for
    // every effect in the game.
    tone(freq, seconds, type, gainValue, when = 0) {
      if (!this.ctx || !this.musicOn && type === 'sine') return;
      const start = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(gainValue, 0.0002), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + seconds + 0.05);
    },

    // A burst of filtered noise, used for water hitting the soil.
    splash() {
      if (!this.ensure()) return;
      const length = Math.floor(this.ctx.sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.25;
      source.connect(filter).connect(gain).connect(this.ctx.destination);
      source.start();
    },

    plant() {
      if (!this.ensure()) return;
      this.tone(392, 0.12, 'triangle', 0.18);
      this.tone(523, 0.16, 'triangle', 0.14, 0.07);
    },

    water() {
      this.splash();
      if (!this.ctx) return;
      this.tone(660, 0.2, 'sine', 0.05, 0.05);
    },

    harvest() {
      if (!this.ensure()) return;
      this.tone(523, 0.12, 'triangle', 0.18);
      this.tone(659, 0.12, 'triangle', 0.18, 0.08);
      this.tone(784, 0.2, 'triangle', 0.18, 0.16);
    },

    coin() {
      if (!this.ensure()) return;
      this.tone(988, 0.1, 'sine', 0.16);
      this.tone(1319, 0.22, 'sine', 0.16, 0.08);
    },

    error() {
      if (!this.ensure()) return;
      this.tone(180, 0.18, 'square', 0.07);
    },

    weed() {
      if (!this.ensure()) return;
      this.tone(300, 0.1, 'triangle', 0.12);
      this.tone(220, 0.14, 'triangle', 0.1, 0.06);
    },

    daybreak() {
      if (!this.ensure()) return;
      this.tone(523, 0.25, 'sine', 0.1);
      this.tone(659, 0.25, 'sine', 0.1, 0.12);
      this.tone(784, 0.35, 'sine', 0.1, 0.24);
    },

    win() {
      if (!this.ensure()) return;
      [523, 659, 784, 1047, 1319].forEach((freq, i) => {
        this.tone(freq, 0.3, 'triangle', 0.16, i * 0.13);
      });
    },

    // The wandering melody: a pentatonic line over a soft root note,
    // one quiet bar every two seconds while music is on.
    startMusic() {
      if (!this.ctx || this.musicTimer) return;
      const scale = [262, 294, 330, 392, 440, 523, 587];
      this.musicTimer = window.setInterval(() => {
        if (!this.musicOn || !this.ctx) return;
        const step = this.melodyStep;
        this.melodyStep += 1;
        const note = scale[(step * 2 + 1) % scale.length];
        this.tone(note, 0.9, 'sine', 0.035);
        if (step % 4 === 0) this.tone(131, 1.6, 'sine', 0.03);
        if (step % 8 === 3) this.tone(note * 2, 0.5, 'sine', 0.02, 0.4);
      }, 1000);
    },

    toggleMusic() {
      this.musicOn = !this.musicOn;
      return this.musicOn;
    },

    stop() {
      if (this.musicTimer) window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    },
  };
  return bank;
}
