import { pickRandomTelemetryConfig } from '../data/technobabble.js';
import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

export function createOrbitalTelemetryWindow(container) {
  const cfg = pickRandomTelemetryConfig();
  const channels = cfg.channels.map((ch) => ({
    ...ch,
    val: ch.base,
    pinned: false,
  }));

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-ok sync-tag">SYNC // LOCKED</span>
      <button class="win-chip warn btn-recal">RECALIBRATE</button>
    </div>
    <div class="orb-gauge-wrap">
      <canvas class="win-canvas"></canvas>
    </div>
    <div class="orb-telem-grid"></div>
  `;

  const syncTag = container.querySelector('.sync-tag');
  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');
  const gridEl = container.querySelector('.orb-telem-grid');

  let width = 320;
  let height = 88;
  let elapsed = 0;
  let tickTimer = 0;
  let recalPhase = 1; // < 1 during recalibration sweep
  const gauges = cfg.gaugeLabels.map((label, idx) => ({
    label,
    val: 0.72 + idx * 0.08 + Math.random() * 0.1,
  }));

  // Build channel cells
  const cellEls = channels.map((ch, idx) => {
    const row = document.createElement('div');
    row.className = 'orb-telem-cell';
    row.innerHTML = `
      <span class="telem-k">${ch.key}</span>
      <span class="telem-v">${ch.val.toFixed(ch.decimals)}${ch.unit}</span>
    `;
    row.addEventListener('click', () => {
      ch.pinned = !ch.pinned;
      row.classList.toggle('overdrive', ch.pinned);
      SoundEngine.uiTap();
    });
    gridEl.appendChild(row);
    return row;
  });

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

  function triggerRecalibrate() {
    recalPhase = 0;
    syncTag.textContent = 'SYNC // RECALIBRATING';
    SoundEngine.targetLock();
  }

  container.querySelector('.btn-recal').addEventListener('click', (e) => {
    e.stopPropagation();
    triggerRecalibrate();
  });

  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'surge:start') {
        gauges[1].val = 0.97;
      } else if (eventName === 'graphic:cycle') {
        triggerRecalibrate();
      }
    },
    update(dt) {
      elapsed += dt;
      if (recalPhase < 1) {
        recalPhase = Math.min(1, recalPhase + dt / 0.85);
        if (recalPhase >= 1) syncTag.textContent = 'SYNC // LOCKED';
      }

      tickTimer += dt;
      if (tickTimer >= 0.35) {
        tickTimer = 0;
        gauges[0].val = 0.88 + 0.1 * Math.sin(elapsed * 0.9);
        gauges[1].val = 0.62 + 0.25 * Math.abs(Math.sin(elapsed * 1.4));
        gauges[2].val = 0.78 + 0.14 * Math.cos(elapsed * 1.1);

        channels.forEach((ch, idx) => {
          const mult = ch.pinned ? 1.15 : 1;
          const next = (ch.base + (Math.random() - 0.5) * ch.jitter) * mult;
          ch.val = next;
          const valSpan = cellEls[idx].querySelector('.telem-v');
          valSpan.textContent = `${next.toFixed(ch.decimals)}${ch.unit}`;
          const isWarn = next >= ch.warnHigh && ch.jitter > 0;
          cellEls[idx].classList.toggle('warn', isWarn && !ch.pinned);
        });
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const slots = 4;
      const slotW = width / slots;
      const r = Math.min(slotW * 0.36, height * 0.36);
      const sweepFactor = recalPhase < 1 ? recalPhase : 1;

      // 3 Circular Arc Gauges
      for (let i = 0; i < 3; i++) {
        const cx = slotW * (i + 0.5);
        const cy = height * 0.46;
        const val = gauges[i].val * sweepFactor;
        const startA = Math.PI * 0.75;
        const spanA = Math.PI * 1.5;

        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, startA, startA + spanA);
        ctx.stroke();

        ctx.strokeStyle = i === 1 && val > 0.85 ? theme.accent2 : theme.accent;
        ctx.beginPath();
        ctx.arc(cx, cy, r, startA, startA + spanA * val);
        ctx.stroke();

        ctx.font = 'bold 9.5px monospace';
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(val * 100)}%`, cx, cy + 3);

        ctx.font = '7.5px monospace';
        ctx.fillStyle = theme.textDim;
        ctx.fillText(gauges[i].label, cx, height - 6);
      }

      // 4th slot: Miniature Vector Attitude Horizon
      const hx = slotW * 3.5;
      const hy = height * 0.46;
      const roll = Math.sin(elapsed * 0.85) * 0.28 + (1 - sweepFactor) * 1.2;
      const pitch = Math.cos(elapsed * 1.1) * 5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.strokeStyle = theme.wireFront;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.clip();

      ctx.translate(hx, hy);
      ctx.rotate(roll);
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r, pitch);
      ctx.lineTo(r, pitch);
      ctx.stroke();

      ctx.strokeStyle = theme.ok;
      ctx.lineWidth = 1;
      for (const off of [-8, 8]) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, pitch + off);
        ctx.lineTo(r * 0.45, pitch + off);
        ctx.stroke();
      }
      ctx.restore();

      ctx.font = '7.5px monospace';
      ctx.fillStyle = theme.textDim;
      ctx.textAlign = 'center';
      ctx.fillText('ATTITUDE', hx, height - 6);
      ctx.textAlign = 'left';
    },
    destroy() {},
  };
}
