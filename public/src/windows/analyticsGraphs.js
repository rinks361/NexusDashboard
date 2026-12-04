import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

const MODES = ['flux', 'heatmap', 'radar', 'cluster'];
const RADAR_POOL = [
  'ENTROPY', 'COHERENCE', 'BANDWIDTH', 'PARITY', 'SHIELD', 'SYNC',
  'THROUGHPUT', 'RESILIENCE', 'CIPHER_Q', 'OPTIC_SNR', 'JITTER', 'QUORUM',
  'ATTITUDE', 'LATENCY', 'FLUX_SIG', 'XDP_RATE', 'ENCLAVE', 'DOPPLER',
];

export function createAnalyticsGraphsWindow(container) {
  let mode = MODES[Math.floor(Math.random() * MODES.length)];

  container.innerHTML = `
    <div class="win-subbar">
      <div class="win-chip-group">
        <button class="win-chip" data-gmode="flux">FLUX</button>
        <button class="win-chip" data-gmode="heatmap">HEATMAP</button>
        <button class="win-chip" data-gmode="radar">RADAR</button>
        <button class="win-chip" data-gmode="cluster">CLUSTER</button>
      </div>
      <button class="win-chip warn btn-anomaly">ANOMALY</button>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const modeBtns = container.querySelectorAll('[data-gmode]');
  modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.gmode === mode));
  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');

  let width = 320;
  let height = 220;
  let elapsed = Math.random() * 10;
  let transitionT = 1;
  let anomalyEnergy = 0;
  let autoCycleTimer = 0;
  let lastTouch = 0;

  const fluxBars = Array.from({ length: 20 + Math.floor(Math.random() * 10) }, (_, i) => ({
    val: 0.25 + 0.45 * Math.abs(Math.sin(i * 0.45 + Math.random())),
    ma: 0.45,
  }));

  const heatCols = 12;
  const heatRows = 8;
  const heatCells = Array.from({ length: heatCols * heatRows }, () => Math.random());

  let radarAxes = [...RADAR_POOL].sort(() => Math.random() - 0.5).slice(0, 6);
  const radarValsA = radarAxes.map(() => 0.45 + Math.random() * 0.45);
  const radarValsB = radarAxes.map(() => 0.35 + Math.random() * 0.45);

  function buildClusters() {
    const count = 2 + Math.floor(Math.random() * 3);
    return Array.from({ length: count }, () => ({
      cx: 0.24 + Math.random() * 0.52,
      cy: 0.24 + Math.random() * 0.52,
      pts: Array.from({ length: 12 + Math.floor(Math.random() * 8) }, () => ({
        dx: (Math.random() - 0.5) * 0.2,
        dy: (Math.random() - 0.5) * 0.2,
      })),
    }));
  }

  let clusters = buildClusters();

  function setMode(nextMode) {
    if (!MODES.includes(nextMode)) return;
    mode = nextMode;
    transitionT = 0;
    modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.gmode === mode));
  }

  function injectAnomaly() {
    anomalyEnergy = 1.6;
    for (let i = 0; i < fluxBars.length; i++) {
      if (Math.random() > 0.55) fluxBars[i].val = Math.min(1, fluxBars[i].val + 0.42);
    }
    for (let i = 0; i < heatCells.length; i++) {
      if (Math.random() > 0.75) heatCells[i] = 0.96;
    }
    for (let i = 0; i < radarValsA.length; i++) {
      radarValsA[i] = Math.min(0.98, Math.max(0.25, radarValsA[i] + (Math.random() - 0.35) * 0.35));
    }
    clusters = buildClusters();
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

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      lastTouch = performance.now();
      setMode(btn.dataset.gmode);
      SoundEngine.uiTap();
    });
  });

  container.querySelector('.btn-anomaly').addEventListener('click', (e) => {
    e.stopPropagation();
    lastTouch = performance.now();
    injectAnomaly();
    SoundEngine.targetLock();
  });

  canvas.addEventListener('pointerdown', () => {
    lastTouch = performance.now();
    injectAnomaly();
    SoundEngine.uiTap();
  });

  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'graphic:cycle') {
        const nextIdx = (MODES.indexOf(mode) + 1) % MODES.length;
        setMode(MODES[nextIdx]);
      } else if (eventName === 'surge:start' || eventName === 'breach:start') {
        injectAnomaly();
      }
    },
    update(dt) {
      elapsed += dt;
      anomalyEnergy = Math.max(0, anomalyEnergy - dt * 0.9);
      if (transitionT < 1) transitionT = Math.min(1, transitionT + dt / 0.5);

      autoCycleTimer += dt;
      if (autoCycleTimer >= 11.0) {
        autoCycleTimer = 0;
        if (performance.now() - lastTouch > 8500) {
          const nextIdx = (MODES.indexOf(mode) + 1) % MODES.length;
          setMode(MODES[nextIdx]);
        }
      }

      // Live tick data
      for (let i = 0; i < fluxBars.length; i++) {
        const target = 0.24 + 0.45 * Math.abs(Math.sin(elapsed * 2.1 + i * 0.42)) + anomalyEnergy * 0.2;
        fluxBars[i].val += (Math.min(1, target) - fluxBars[i].val) * Math.min(1, dt * 6);
        fluxBars[i].ma += (fluxBars[i].val - fluxBars[i].ma) * Math.min(1, dt * 2.5);
      }

      for (let i = 0; i < heatCells.length; i++) {
        heatCells[i] = Math.max(0.08, Math.min(1, heatCells[i] + (Math.random() - 0.5) * dt * 0.9));
      }

      for (let i = 0; i < radarAxes.length; i++) {
        const targetA = 0.5 + 0.34 * Math.sin(elapsed * 1.1 + i * 1.05);
        const targetB = 0.48 + 0.28 * Math.cos(elapsed * 0.9 + i * 0.85);
        radarValsA[i] += (targetA - radarValsA[i]) * Math.min(1, dt * 3);
        radarValsB[i] += (targetB - radarValsB[i]) * Math.min(1, dt * 3);
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const ease = 1 - Math.pow(1 - transitionT, 3);
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate((1 - ease) * 26, 0);

      if (mode === 'flux') {
        this.renderFlux(theme);
      } else if (mode === 'heatmap') {
        this.renderHeatmap(theme);
      } else if (mode === 'radar') {
        this.renderRadar(theme);
      } else {
        this.renderCluster(theme);
      }

      ctx.restore();

      if (transitionT < 1) {
        const sweepX = ease * width;
        ctx.save();
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = (1 - transitionT) * 0.9;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sweepX, 0);
        ctx.lineTo(sweepX, height);
        ctx.stroke();
        ctx.restore();
      }
    },
    renderFlux(theme) {
      const pad = 12;
      const w = width - pad * 2;
      const h = height - pad * 2;
      const barW = w / fluxBars.length - 3;

      // Grid lines
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad + (h * i) / 4;
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(width - pad, y);
        ctx.stroke();
      }

      // Flux bars
      for (let i = 0; i < fluxBars.length; i++) {
        const x = pad + i * (barW + 3);
        const bh = fluxBars[i].val * h;
        ctx.fillStyle = fluxBars[i].val > 0.78 ? theme.accent2 : theme.accent;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x, pad + h - bh, barW, bh);
      }
      ctx.globalAlpha = 1;

      // Moving average spline
      ctx.strokeStyle = theme.ok;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < fluxBars.length; i++) {
        const x = pad + i * (barW + 3) + barW * 0.5;
        const y = pad + h - fluxBars[i].ma * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.font = 'bold 9.5px monospace';
      ctx.fillStyle = theme.accent2;
      ctx.fillText(`SIGMA DELTA +${(1.4 + anomalyEnergy * 3.1).toFixed(2)}σ`, pad + 4, pad + 12);
    },
    renderHeatmap(theme) {
      const pad = 10;
      const cw = (width - pad * 2) / heatCols;
      const ch = (height - pad * 2) / heatRows;

      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < heatRows; r++) {
        for (let c = 0; c < heatCols; c++) {
          const v = heatCells[r * heatCols + c];
          const x = pad + c * cw;
          const y = pad + r * ch;
          ctx.fillStyle = v > 0.82 ? theme.accent2 : v > 0.55 ? theme.accent : theme.ok;
          ctx.globalAlpha = 0.14 + v * 0.68;
          ctx.fillRect(x + 1.5, y + 1.5, cw - 3, ch - 3);

          if (v > 0.86) {
            ctx.globalAlpha = 0.95;
            ctx.fillStyle = '#ffffff';
            ctx.fillText(Math.round(v * 99).toString(), x + cw * 0.5, y + ch * 0.5);
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    },
    renderRadar(theme) {
      const cx = width * 0.5;
      const cy = height * 0.52;
      const rMax = Math.min(width, height) * 0.34;
      const count = radarAxes.length;

      // Concentric rings & spokes
      ctx.strokeStyle = theme.wireFront;
      ctx.lineWidth = 1;
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        for (let i = 0; i <= count; i++) {
          const a = (i / count) * Math.PI * 2 - Math.PI * 0.5;
          const r = (rMax * ring) / 3;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.font = '8.5px monospace';
      ctx.fillStyle = theme.textDim;
      ctx.textAlign = 'center';
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * rMax, cy + Math.sin(a) * rMax);
        ctx.stroke();
        ctx.fillText(radarAxes[i], cx + Math.cos(a) * (rMax + 16), cy + Math.sin(a) * (rMax + 12));
      }
      ctx.textAlign = 'left';

      const drawPoly = (vals, col, fillAlpha) => {
        ctx.beginPath();
        for (let i = 0; i <= count; i++) {
          const idx = i % count;
          const a = (idx / count) * Math.PI * 2 - Math.PI * 0.5;
          const r = rMax * vals[idx];
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.fillStyle = col;
        ctx.globalAlpha = fillAlpha;
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      };

      drawPoly(radarValsB, theme.accent2, 0.14);
      drawPoly(radarValsA, theme.accent, 0.22);
      ctx.globalAlpha = 1;
    },
    renderCluster(theme) {
      const pad = 16;
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

      const colors = [theme.accent, theme.ok, theme.accent2];
      clusters.forEach((cl, idx) => {
        const cx = (cl.cx + Math.sin(elapsed * 0.6 + idx) * 0.03) * width;
        const cy = (cl.cy + Math.cos(elapsed * 0.5 + idx) * 0.03) * height;

        ctx.save();
        ctx.strokeStyle = colors[idx];
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, width * 0.13, height * 0.13, elapsed * 0.3 + idx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = colors[idx];
        for (const pt of cl.pts) {
          ctx.beginPath();
          ctx.arc(cx + pt.dx * width, cy + pt.dy * height, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    },
    destroy() {},
  };
}
