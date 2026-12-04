import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

const MODULATIONS = ['64-QAM', '16-APSK', '256-QAM', 'QPSK-HD'];

export function createSignalWaterfallWindow(container) {
  let baseFreqGHz = 10 + Math.floor(Math.random() * 48);
  let modLabel = MODULATIONS[Math.floor(Math.random() * MODULATIONS.length)];
  let chirpRate = 0.45 + Math.random() * 0.6;

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw rf-readout">${(baseFreqGHz + 2.1).toFixed(3)} GHz // ${modLabel} // 34.8 dB</span>
      <button class="win-chip warn btn-lock-rf">LOCK CARRIER</button>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const readoutEl = container.querySelector('.rf-readout');
  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');

  let width = 320;
  let height = 210;
  let elapsed = Math.random() * 10;
  let carrierNorm = 0.25 + Math.random() * 0.5;
  let lockTightness = 0.85;
  let scrollAccum = 0;

  const numBins = 44;
  const maxRows = 38;
  const rows = Array.from({ length: maxRows }, (_, r) => makeSpecRow(r * 0.1));

  const qamPts = [];
  for (let gx = -3.5; gx <= 3.5; gx += 1) {
    for (let gy = -3.5; gy <= 3.5; gy += 1) {
      qamPts.push({
        tx: gx / 4.2,
        ty: gy / 4.2,
        jx: (Math.random() - 0.5) * 0.08,
        jy: (Math.random() - 0.5) * 0.08,
      });
    }
  }

  function makeSpecRow(t) {
    const arr = new Float32Array(numBins);
    const chirpCenter = ((Math.sin(t * chirpRate) * 0.35 + 0.5) * numBins);
    for (let i = 0; i < numBins; i++) {
      const distCarrier = Math.abs(i - carrierNorm * numBins);
      const carrier = Math.exp(-(distCarrier * distCarrier) / 6.5) * 0.78;
      const chirp = Math.exp(-Math.pow(i - chirpCenter, 2) / 5.0) * 0.42;
      const harmonic = i % 11 === 4 ? 0.25 : 0;
      arr[i] = Math.min(1, 0.08 + Math.random() * 0.22 + carrier + chirp + harmonic);
    }
    return arr;
  }

  function updateReadout() {
    const freq = (baseFreqGHz + carrierNorm * 4.0).toFixed(3);
    const snr = (28 + lockTightness * 9.5).toFixed(1);
    readoutEl.textContent = `${freq} GHz // ${modLabel} // ${snr} dB`;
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

  function setCarrierFromX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const specW = rect.width * 0.63;
    const localX = clientX - rect.left;
    if (localX <= specW) {
      carrierNorm = Math.max(0.1, Math.min(0.9, localX / Math.max(1, specW)));
      lockTightness = 0.35;
      updateReadout();
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    setCarrierFromX(e.clientX);
    SoundEngine.uiTap();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons > 0) setCarrierFromX(e.clientX);
  });

  container.querySelector('.btn-lock-rf').addEventListener('click', (e) => {
    e.stopPropagation();
    carrierNorm = 0.2 + Math.random() * 0.6;
    lockTightness = 0.2;
    updateReadout();
    SoundEngine.targetLock();
  });

  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'graphic:cycle') {
        carrierNorm = 0.2 + Math.random() * 0.6;
        lockTightness = 0.25;
        updateReadout();
      }
    },
    update(dt) {
      elapsed += dt;
      lockTightness = Math.min(0.95, lockTightness + dt * 0.45);
      scrollAccum += dt;
      if (scrollAccum >= 0.085) {
        scrollAccum = 0;
        rows.pop();
        rows.unshift(makeSpecRow(elapsed));
      }
      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const pad = 8;
      const specW = width * 0.62 - pad;
      const specH = height - pad * 2;
      const cellW = specW / numBins;
      const cellH = specH / maxRows;

      // Left: RF Waterfall Spectrogram
      for (let r = 0; r < maxRows; r++) {
        const row = rows[r];
        const y = pad + r * cellH;
        for (let b = 0; b < numBins; b++) {
          const v = row[b];
          ctx.fillStyle = v > 0.72 ? theme.accent2 : v > 0.42 ? theme.accent : theme.ok;
          ctx.globalAlpha = 0.08 + v * 0.84;
          ctx.fillRect(pad + b * cellW, y, cellW + 0.5, cellH + 0.5);
        }
      }
      ctx.globalAlpha = 1;

      // Carrier lock crosshair line
      const lockX = pad + carrierNorm * specW;
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(lockX, pad);
      ctx.lineTo(lockX, pad + specH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Right: QAM-64 Phase Constellation
      const qx = width * 0.64;
      const qw = width - qx - pad;
      const qcx = qx + qw * 0.5;
      const qcy = height * 0.5;
      const qSize = Math.min(qw, specH) * 0.44;

      ctx.strokeStyle = theme.wireFront;
      ctx.lineWidth = 1;
      ctx.strokeRect(qcx - qSize, qcy - qSize, qSize * 2, qSize * 2);
      ctx.beginPath();
      ctx.moveTo(qcx - qSize, qcy);
      ctx.lineTo(qcx + qSize, qcy);
      ctx.moveTo(qcx, qcy - qSize);
      ctx.lineTo(qcx, qcy + qSize);
      ctx.stroke();

      const jitterScale = (1 - lockTightness) * 1.4 + 0.18;
      ctx.fillStyle = lockTightness > 0.75 ? theme.ok : theme.accent2;
      for (let i = 0; i < qamPts.length; i++) {
        const p = qamPts[i];
        const jx = Math.sin(elapsed * 8 + i) * p.jx * jitterScale;
        const jy = Math.cos(elapsed * 7 + i * 1.3) * p.jy * jitterScale;
        ctx.beginPath();
        ctx.arc(qcx + (p.tx + jx) * qSize, qcy + (p.ty + jy) * qSize, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    destroy() {},
  };
}
