import { ThemeManager } from '../engine/themeManager.js';

const HEADER_PROFILES = [
  ['THRU', 'ENT', 'LAT'],
  ['FLUX', 'SNR', 'DRIFT'],
  ['OPTIC', 'SYNC', 'JIT'],
];

export function createTelemetryGraphsWindow(container) {
  const hdr = HEADER_PROFILES[Math.floor(Math.random() * HEADER_PROFILES.length)];
  const harmA = 14 + Math.random() * 10;
  const harmB = 34 + Math.random() * 14;
  const barCount = 20 + Math.floor(Math.random() * 15);

  container.innerHTML = `
    <div class="win-subbar">
      <div class="win-chip-group">
        <span>${hdr[0]} <strong class="tok-kw val-thru">8.4 Gbps</strong></span>
        <span>${hdr[1]} <strong class="tok-num val-ent">0.994</strong></span>
        <span>${hdr[2]} <strong class="tok-str val-lat">3.2 ms</strong></span>
      </div>
      <button class="win-chip warn btn-spike">SPIKE</button>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');
  const thruEl = container.querySelector('.val-thru');
  const entEl = container.querySelector('.val-ent');
  const latEl = container.querySelector('.val-lat');

  let width = 300;
  let height = 200;
  let elapsed = Math.random() * 10;
  let surgeBoost = 0;
  let touchPulse = null;
  let statTimer = 0;

  const fftBars = Array.from({ length: barCount }, (_, i) => ({
    val: 0.25 + 0.35 * Math.sin(i * 0.4),
    peak: 0.5,
  }));

  const splineA = Array.from({ length: 42 }, () => 0.5);
  const splineB = Array.from({ length: 42 }, () => 0.4);
  let splineTimer = 0;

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

  function injectSpike(normX = 0.5, power = 1.0) {
    surgeBoost = Math.max(surgeBoost, 1.8 * power);
    const centerBar = Math.floor(normX * fftBars.length);
    for (let i = 0; i < fftBars.length; i++) {
      const dist = Math.abs(i - centerBar);
      if (dist < 6) {
        fftBars[i].val = Math.min(1, fftBars[i].val + (1 - dist / 6) * 0.7);
        fftBars[i].peak = Math.max(fftBars[i].peak, fftBars[i].val);
      }
    }
    touchPulse = { x: normX * width, age: 0 };
  }

  container.querySelector('.btn-spike').addEventListener('click', (e) => {
    e.stopPropagation();
    injectSpike(Math.random(), 1.3);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    injectSpike((e.clientX - rect.left) / Math.max(1, rect.width), 1.1);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons > 0) {
      const rect = canvas.getBoundingClientRect();
      injectSpike((e.clientX - rect.left) / Math.max(1, rect.width), 0.7);
    }
  });

  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'surge:start' || eventName === 'breach:start') {
        injectSpike(0.5, 1.5);
      }
    },
    update(dt) {
      elapsed += dt;
      surgeBoost = Math.max(0, surgeBoost - dt * 0.9);
      const ampMult = 1 + surgeBoost * 0.65;

      // Update FFT bars
      for (let i = 0; i < fftBars.length; i++) {
        const target =
          0.18 +
          0.32 * Math.abs(Math.sin(elapsed * 3.4 + i * 0.45)) +
          0.26 * Math.abs(Math.cos(elapsed * 6.2 - i * 0.27)) +
          (surgeBoost > 0 ? Math.random() * 0.35 : 0);
        fftBars[i].val += (Math.min(1, target) - fftBars[i].val) * Math.min(1, dt * 10);
        if (fftBars[i].val > fftBars[i].peak) {
          fftBars[i].peak = fftBars[i].val;
        } else {
          fftBars[i].peak = Math.max(fftBars[i].val, fftBars[i].peak - dt * 0.28);
        }
      }

      // Update scrolling splines
      splineTimer += dt;
      if (splineTimer >= 0.08) {
        splineTimer = 0;
        splineA.shift();
        splineB.shift();
        const nextA = 0.5 + Math.sin(elapsed * 2.5) * 0.28 + (Math.random() - 0.5) * 0.16 * ampMult;
        const nextB = 0.48 + Math.cos(elapsed * 1.9) * 0.25 + (Math.random() - 0.5) * 0.14 * ampMult;
        splineA.push(Math.max(0.08, Math.min(0.92, nextA)));
        splineB.push(Math.max(0.08, Math.min(0.92, nextB)));
      }

      statTimer += dt;
      if (statTimer >= 0.35) {
        statTimer = 0;
        thruEl.textContent = `${(7.8 + surgeBoost * 4.2 + Math.random() * 1.8).toFixed(1)} Gbps`;
        entEl.textContent = (0.985 + Math.random() * 0.014).toFixed(3);
        latEl.textContent = `${(2.4 + Math.random() * 1.8).toFixed(1)} ms`;
      }

      if (touchPulse) {
        touchPulse.age += dt;
        if (touchPulse.age > 0.7) touchPulse = null;
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const pad = 8;
      const h1 = height * 0.36;
      const h2 = height * 0.31;
      const h3 = height - h1 - h2 - 8;

      // Subtle background grid
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 1. Dual-phase vector oscilloscope
      const oscMid = h1 * 0.52;
      const oscAmp = h1 * 0.34 * (1 + surgeBoost * 0.4);
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.7;
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let x = pad; x <= width - pad; x += 3) {
        const nx = (x - pad) / Math.max(1, width - pad * 2);
        const env = Math.sin(nx * Math.PI);
        const y =
          oscMid +
          Math.sin(nx * harmA - elapsed * 6.5) * oscAmp * env * 0.7 +
          Math.sin(nx * harmB + elapsed * 11) * oscAmp * env * 0.3;
        if (x === pad) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let x = pad; x <= width - pad; x += 4) {
        const nx = (x - pad) / Math.max(1, width - pad * 2);
        const env = Math.sin(nx * Math.PI);
        const y = oscMid + Math.cos(nx * 14 + elapsed * 4.8) * oscAmp * env * 0.55;
        if (x === pad) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 2. FFT Frequency Spectrum
      const fftTop = h1 + 4;
      const barAreaW = width - pad * 2;
      const barGap = 2;
      const barW = Math.max(3, (barAreaW - barGap * (fftBars.length - 1)) / fftBars.length);

      for (let i = 0; i < fftBars.length; i++) {
        const x = pad + i * (barW + barGap);
        const bh = fftBars[i].val * (h2 - 6);
        const by = fftTop + h2 - 3 - bh;
        ctx.fillStyle = fftBars[i].val > 0.78 ? theme.accent2 : theme.accent;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(x, by, barW, bh);

        const py = fftTop + h2 - 3 - fftBars[i].peak * (h2 - 6);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = theme.text;
        ctx.fillRect(x, py - 1.5, barW, 1.5);
      }
      ctx.globalAlpha = 1;

      // 3. Dual scrolling splines
      const spTop = h1 + h2 + 8;
      const drawSpline = (arr, color, fill) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < arr.length; i++) {
          const x = pad + (i / (arr.length - 1)) * (width - pad * 2);
          const y = spTop + (1 - arr[i]) * (h3 - 6);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        if (fill) {
          ctx.lineTo(width - pad, spTop + h3 - 4);
          ctx.lineTo(pad, spTop + h3 - 4);
          ctx.closePath();
          ctx.fillStyle = theme.grid;
          ctx.fill();
        }
        ctx.restore();
      };

      drawSpline(splineB, theme.accent2, false);
      drawSpline(splineA, theme.ok, true);

      if (touchPulse) {
        ctx.save();
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = Math.max(0, 1 - touchPulse.age / 0.7);
        ctx.beginPath();
        ctx.moveTo(touchPulse.x, 0);
        ctx.lineTo(touchPulse.x, height);
        ctx.stroke();
        ctx.restore();
      }
    },
    destroy() {},
  };
}
