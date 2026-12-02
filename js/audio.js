// NetRift 3D — Procedural Late-1990s Bryce Ambient Synth & Combat SFX (WebAudio)

class BryceAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.playingAmbient = false;
    this.timer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      this.playingAmbient = false;
    }
    return this.muted;
  }

  startAmbient() {
    if (this.muted || this.playingAmbient) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.playingAmbient = true;
    // Ethereal late-90s Dorian/Lydian crystalline arpeggio notes (Hz)
    const scale = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25];
    const pattern = [0, 2, 4, 6, 5, 4, 3, 1];
    this.timer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const freq = scale[pattern[this.step % pattern.length]];
      this.step++;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    }, 680);
  }

  playTone(freq, dur = 0.16, type = "sine", vol = 0.08, endFreq = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  sfxScan() {
    this.playTone(340, 0.12, "sine", 0.06, 680);
    setTimeout(() => this.playTone(680, 0.16, "triangle", 0.05, 1020), 80);
  }

  sfxCapture() {
    [440, 554.37, 659.25, 880].forEach((f, i) =>
      setTimeout(() => this.playTone(f, 0.22, "triangle", 0.07), i * 85)
    );
  }

  sfxHit() {
    this.playTone(180, 0.18, "sawtooth", 0.09, 55);
  }

  sfxBurst() {
    this.playTone(520, 0.26, "sawtooth", 0.07, 160);
    setTimeout(() => this.playTone(780, 0.22, "triangle", 0.06, 320), 60);
  }

  sfxHeal() {
    this.playTone(480, 0.18, "sine", 0.06, 720);
    setTimeout(() => this.playTone(720, 0.24, "sine", 0.06, 960), 90);
  }
}

export const bryceAudio = new BryceAudio();
