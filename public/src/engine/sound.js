class SoundEngineImpl {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.master = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.ensureContext();
      this.uiTap();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  tone(freq, duration = 0.06, type = 'sine', vol = 0.35, freqEnd = null, delay = 0) {
    if (!this.enabled) return;
    if (!this.ensureContext() || !this.ctx || !this.master) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  uiTap() {
    this.tone(720, 0.04, 'triangle', 0.25, 980);
  }

  keyClick() {
    const jitter = 680 + Math.random() * 340;
    this.tone(jitter, 0.025, 'square', 0.14, jitter * 0.72);
  }

  windowOpen() {
    this.tone(320, 0.08, 'sine', 0.26, 680, 0);
    this.tone(680, 0.09, 'triangle', 0.2, 920, 0.055);
  }

  windowClose() {
    this.tone(540, 0.08, 'triangle', 0.22, 220);
  }

  targetLock() {
    this.tone(420, 0.11, 'sine', 0.26, 860, 0);
    this.tone(980, 0.07, 'triangle', 0.24, 1320, 0.09);
  }

  traceHop(stepIndex = 0) {
    const base = 460 + stepIndex * 90;
    this.tone(base, 0.07, 'sine', 0.25, base * 1.18);
  }

  decryptTick() {
    const f = 520 + Math.random() * 520;
    this.tone(f, 0.032, 'triangle', 0.18, f * 1.08);
  }

  accessGranted() {
    this.tone(523.25, 0.1, 'triangle', 0.28, null, 0);
    this.tone(659.25, 0.1, 'triangle', 0.28, null, 0.08);
    this.tone(783.99, 0.16, 'sine', 0.34, null, 0.16);
  }

  alertPulse() {
    this.tone(240, 0.16, 'sawtooth', 0.22, 180, 0);
    this.tone(240, 0.16, 'sawtooth', 0.22, 180, 0.22);
  }
}

export const SoundEngine = new SoundEngineImpl();
