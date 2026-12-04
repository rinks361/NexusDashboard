import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

const IDENTITIES = [
  { rank: 'OMEGA-7', tag: 'DIRECTOR // OPS' },
  { rank: 'ARCHITECT-9', tag: 'RING-0 // ROOT' },
  { rank: 'SENTINEL-2', tag: 'SEC // ENCLAVE' },
  { rank: 'VECTOR-4', tag: 'ORBITAL // NAV' },
];

export function createBioAuthWindow(container, api) {
  let idIdx = Math.floor(Math.random() * IDENTITIES.length);
  let scanPhase = 0; // < 1 while scanning
  let matchPct = 99.4;

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-ok bio-status">SCANNING...</span>
      <button class="win-chip warn btn-rescan">RESCAN</button>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const statusEl = container.querySelector('.bio-status');
  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');

  let width = 300;
  let height = 210;
  let elapsed = 0;
  let seedOffset = Math.random() * 10;

  function startScan(randomize = true) {
    if (randomize) {
      idIdx = (idIdx + 1 + Math.floor(Math.random() * (IDENTITIES.length - 1))) % IDENTITIES.length;
      seedOffset = Math.random() * 10;
    }
    scanPhase = 0;
    matchPct = (97.8 + Math.random() * 2.1).toFixed(1);
    statusEl.textContent = `SCANNING // ${IDENTITIES[idIdx].rank}`;
    statusEl.className = 'tok-warn bio-status';
    SoundEngine.targetLock();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  container.querySelector('.btn-rescan').addEventListener('click', (e) => {
    e.stopPropagation();
    startScan(true);
  });

  canvas.addEventListener('pointerdown', () => {
    startScan(true);
  });

  startScan(false);
  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'graphic:cycle') {
        startScan(true);
      }
    },
    update(dt) {
      elapsed += dt;
      if (scanPhase < 1) {
        scanPhase = Math.min(1, scanPhase + dt / 1.4);
        if (scanPhase >= 1) {
          statusEl.textContent = `${IDENTITIES[idIdx].rank} // MATCH ${matchPct}%`;
          statusEl.className = 'tok-ok bio-status';
          SoundEngine.accessGranted();
          api.emit('bio:verified', { identity: IDENTITIES[idIdx], matchPct });
        }
      }
      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.42;
      const cy = height * 0.5;
      const rMax = Math.min(width * 0.34, height * 0.4);
      const locked = scanPhase >= 1;

      // Outer counter-rotating calibration arcs
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = locked ? theme.ok : theme.accent;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const a0 = elapsed * 0.6 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, rMax, a0, a0 + 0.9);
        ctx.stroke();
      }
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) {
        const a0 = -elapsed * 0.9 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, rMax * 0.78, a0, a0 + 1.1);
        ctx.stroke();
      }

      // Radial iris fibers
      const fibers = 36;
      for (let i = 0; i < fibers; i++) {
        const a = (i / fibers) * Math.PI * 2;
        const inner = rMax * 0.24;
        const outer = rMax * (0.58 + 0.14 * Math.sin(i * 2.1 + seedOffset));
        ctx.strokeStyle = i % 5 === 0 ? theme.accent2 : theme.wireFront;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Pupil ring
      ctx.strokeStyle = locked ? theme.ok : theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rMax * 0.24, 0, Math.PI * 2);
      ctx.stroke();

      // Vertical laser scanline during sweep
      if (!locked) {
        const lx = -rMax + scanPhase * rMax * 2;
        ctx.strokeStyle = theme.accent2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, -rMax);
        ctx.lineTo(lx, rMax);
        ctx.stroke();
      }
      ctx.restore();

      // Right-hand biometric waveform bars & identity tag
      const bx = width * 0.72;
      const bw = Math.max(40, width - bx - 12);
      ctx.font = 'bold 9.5px monospace';
      ctx.fillStyle = locked ? theme.ok : theme.accent2;
      ctx.fillText(IDENTITIES[idIdx].rank, bx, 24);
      ctx.font = '8.5px monospace';
      ctx.fillStyle = theme.textDim;
      ctx.fillText(IDENTITIES[idIdx].tag, bx, 38);

      const barCount = 12;
      for (let i = 0; i < barCount; i++) {
        const by = 52 + i * Math.max(8, (height - 64) / barCount);
        const wNorm = 0.25 + 0.72 * Math.abs(Math.sin(elapsed * 3.2 + i * 0.7 + seedOffset));
        ctx.fillStyle = locked ? theme.ok : theme.accent;
        ctx.globalAlpha = 0.75;
        ctx.fillRect(bx, by, bw * wNorm, 4);
      }
      ctx.globalAlpha = 1;
    },
    destroy() {},
  };
}
