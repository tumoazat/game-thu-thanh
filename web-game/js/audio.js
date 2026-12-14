// Lightweight Procedural Web Audio Synthesizer (zero external audio files needed)

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, endFreq, duration, type = 'triangle', volume = 0.12) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playShoot(towerType) {
    if (towerType === 'archer') this.tone(620, 260, 0.08, 'triangle', 0.08);
    else if (towerType === 'cannon') this.tone(150, 42, 0.18, 'sawtooth', 0.14);
    else if (towerType === 'ice') this.tone(920, 1280, 0.11, 'sine', 0.08);
    else if (towerType === 'poison') this.tone(360, 210, 0.12, 'square', 0.06);
  }

  playHit(isExplosion = false) {
    if (isExplosion) this.tone(110, 32, 0.24, 'sawtooth', 0.15);
    else this.tone(280, 140, 0.06, 'triangle', 0.06);
  }

  playCombo() {
    this.tone(520, 1040, 0.16, 'sine', 0.12);
    setTimeout(() => this.tone(780, 1320, 0.14, 'triangle', 0.1), 60);
  }

  playCoin() {
    this.tone(880, 1320, 0.09, 'sine', 0.09);
  }

  playBuild() {
    this.tone(320, 560, 0.12, 'triangle', 0.12);
  }

  playWave() {
    this.tone(220, 330, 0.22, 'sawtooth', 0.09);
    setTimeout(() => this.tone(330, 440, 0.28, 'sawtooth', 0.09), 140);
  }

  playBossRoar() {
    this.tone(130, 52, 0.42, 'sawtooth', 0.16);
    setTimeout(() => this.tone(95, 38, 0.36, 'square', 0.12), 120);
  }

  playWin() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.tone(f, f * 1.02, 0.22, 'triangle', 0.12), i * 110);
    });
  }

  playLose() {
    [340, 290, 220, 160].forEach((f, i) => {
      setTimeout(() => this.tone(f, f * 0.9, 0.25, 'sawtooth', 0.1), i * 130);
    });
  }
}

export const SFX = new SoundSystem();
