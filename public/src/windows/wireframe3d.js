import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

// Precompute icosahedron vertices & unique edges
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_VERTS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});

const ICO_EDGES = [];
for (let i = 0; i < ICO_VERTS.length; i++) {
  for (let j = i + 1; j < ICO_VERTS.length; j++) {
    const d = Math.hypot(
      ICO_VERTS[i][0] - ICO_VERTS[j][0],
      ICO_VERTS[i][1] - ICO_VERTS[j][1],
      ICO_VERTS[i][2] - ICO_VERTS[j][2]
    );
    if (d < 1.15) ICO_EDGES.push([i, j]);
  }
}

export function createWireframe3dWindow(container) {
  const MODES = ['terrain', 'orbital', 'lattice', 'torus'];
  let mode = MODES[Math.floor(Math.random() * MODES.length)];
  const freqX = 1.8 + Math.random() * 1.4;
  const freqZ = 1.8 + Math.random() * 1.4;
  const phaseOff = Math.random() * Math.PI * 2;
  const ampScale = 0.25 + Math.random() * 0.14;

  container.innerHTML = `
    <div class="win-subbar">
      <div class="win-chip-group">
        <button class="win-chip" data-mode="terrain">TERRAIN</button>
        <button class="win-chip" data-mode="orbital">ORBITAL</button>
        <button class="win-chip" data-mode="lattice">LATTICE</button>
        <button class="win-chip" data-mode="torus">TORUS</button>
      </div>
      <div class="win-chip-group">
        <span class="tok-str target-tag" style="font-size:9.5px">SEC-${String(Math.floor(1 + Math.random() * 98)).padStart(2, '0')}</span>
        <button class="win-chip warn btn-zoom">ZOOM</button>
      </div>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');
  const targetTag = container.querySelector('.target-tag');
  const modeBtns = container.querySelectorAll('[data-mode]');
  modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));

  let width = 300;
  let height = 200;
  let elapsed = 0;
  let yaw = Math.random() * Math.PI * 2;
  let pitch = 0.28 + Math.random() * 0.45;
  let zoomBoost = 1.0;
  let targetZoom = 1.0;
  let transitionT = 1;
  let autoCycleTimer = 0;
  let lastTouch = 0;
  let drag = null;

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

  function rot3(x, y, z, ay, ax) {
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function proj(x, y, z, scale) {
    const fov = 3.2;
    const pz = fov / Math.max(0.6, fov - z);
    return {
      x: width * 0.5 + x * scale * pz,
      y: height * 0.52 - y * scale * pz,
      z,
    };
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      lastTouch = performance.now();
      mode = btn.dataset.mode;
      transitionT = 0;
      modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      SoundEngine.uiTap();
    });
  });

  container.querySelector('.btn-zoom').addEventListener('click', (e) => {
    e.stopPropagation();
    targetZoom = targetZoom > 1.3 ? 1.0 : 1.75;
    SoundEngine.targetLock();
  });

  canvas.addEventListener('pointerdown', (e) => {
    lastTouch = performance.now();
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    yaw += dx * 0.012;
    pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.01));
  });

  const endDrag = () => {
    drag = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName, payload) {
      if (eventName === 'globe:target-locked' && payload?.hub) {
        targetTag.textContent = payload.hub.code;
        targetZoom = 1.65;
        setTimeout(() => {
          targetZoom = 1.0;
        }, 4200);
      } else if (eventName === 'graphic:cycle') {
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        transitionT = 0;
        modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      }
    },
    update(dt) {
      elapsed += dt;
      if (transitionT < 1) transitionT = Math.min(1, transitionT + dt / 0.5);
      autoCycleTimer += dt;
      if (autoCycleTimer >= 14 && !drag && performance.now() - lastTouch > 9000) {
        autoCycleTimer = 0;
        mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
        transitionT = 0;
        modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      }
      if (!drag) yaw += dt * 0.42;
      zoomBoost += (targetZoom - zoomBoost) * Math.min(1, dt * 4);
      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);
      const ease = 1 - Math.pow(1 - transitionT, 3);
      const scale = Math.min(width, height) * 0.34 * zoomBoost * (0.78 + 0.22 * ease);

      if (mode === 'terrain') {
        const cols = 15;
        const rows = 15;
        const sweepRow = ((elapsed * 3.2) % rows);

        for (let r = 0; r < rows; r++) {
          const isSweep = Math.abs(r - sweepRow) < 0.85;
          ctx.strokeStyle = isSweep ? theme.accent2 : theme.accent;
          ctx.globalAlpha = isSweep ? 0.95 : 0.42;
          ctx.lineWidth = isSweep ? 1.8 : 1.0;
          ctx.beginPath();
          for (let c = 0; c < cols; c++) {
            const gx = (c / (cols - 1) - 0.5) * 2.2;
            const gz = (r / (rows - 1) - 0.5) * 2.2;
            const gy =
              ampScale * Math.sin(gx * freqX + elapsed * 1.4 + phaseOff) * Math.cos(gz * freqZ - elapsed * 0.9) +
              0.16 * Math.cos((gx + gz) * 3.1 + elapsed * 1.1) -
              0.15;
            const [rx, ry, rz] = rot3(gx, gy, gz, yaw * 0.6, Math.max(0.25, pitch));
            const p = proj(rx, ry, rz, scale * 0.72);
            if (c === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }

        ctx.strokeStyle = theme.wireFront;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 0.9;
        for (let c = 0; c < cols; c += 2) {
          ctx.beginPath();
          for (let r = 0; r < rows; r++) {
            const gx = (c / (cols - 1) - 0.5) * 2.2;
            const gz = (r / (rows - 1) - 0.5) * 2.2;
            const gy =
              ampScale * Math.sin(gx * freqX + elapsed * 1.4 + phaseOff) * Math.cos(gz * freqZ - elapsed * 0.9) +
              0.16 * Math.cos((gx + gz) * 3.1 + elapsed * 1.1) -
              0.15;
            const [rx, ry, rz] = rot3(gx, gy, gz, yaw * 0.6, Math.max(0.25, pitch));
            const p = proj(rx, ry, rz, scale * 0.72);
            if (r === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'orbital') {
        const projected = ICO_VERTS.map(([vx, vy, vz]) => {
          const [rx, ry, rz] = rot3(vx, vy, vz, yaw, pitch);
          return proj(rx, ry, rz, scale);
        });

        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.3;
        for (const [i, j] of ICO_EDGES) {
          const a = projected[i];
          const b = projected[j];
          ctx.globalAlpha = a.z > 0 && b.z > 0 ? 0.9 : 0.28;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        // Dual gyro rings
        ctx.globalAlpha = 0.75;
        ctx.strokeStyle = theme.accent2;
        ctx.lineWidth = 1.2;
        for (let ring = 0; ring < 2; ring++) {
          ctx.beginPath();
          for (let a = 0; a <= 48; a++) {
            const rad = (a / 48) * Math.PI * 2;
            const lx = Math.cos(rad) * 1.28;
            const ly = ring === 0 ? Math.sin(rad) * 1.28 : 0;
            const lz = ring === 0 ? 0 : Math.sin(rad) * 1.28;
            const [rx, ry, rz] = rot3(lx, ly, lz, yaw * (ring === 0 ? -1.2 : 1.5), pitch + ring * 0.6);
            const p = proj(rx, ry, rz, scale);
            if (a === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'lattice') {
        // 3D Lattice cube
        const pts = [];
        for (let ix = -1; ix <= 1; ix++) {
          for (let iy = -1; iy <= 1; iy++) {
            for (let iz = -1; iz <= 1; iz++) {
              const pulse = 1 + 0.14 * Math.sin(elapsed * 2.5 + ix + iy + iz);
              const [rx, ry, rz] = rot3(ix * 0.55 * pulse, iy * 0.55 * pulse, iz * 0.55 * pulse, yaw, pitch);
              pts.push(proj(rx, ry, rz, scale));
            }
          }
        }
        ctx.strokeStyle = theme.wireFront;
        ctx.lineWidth = 0.85;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
            if (d < scale * 0.78) {
              ctx.globalAlpha = 0.35;
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 0.95;
        for (let i = 0; i < pts.length; i++) {
          ctx.fillStyle = i % 4 === 0 ? theme.accent2 : theme.accent;
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, i % 4 === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 3D Toroidal flux coil
        const majorR = 0.85;
        const minorR = 0.34;
        const uSteps = 18;
        const vSteps = 12;
        for (let u = 0; u < uSteps; u++) {
          const theta = (u / uSteps) * Math.PI * 2;
          const hot = Math.abs(((elapsed * 4) % uSteps) - u) < 1.3;
          ctx.strokeStyle = hot ? theme.accent2 : theme.accent;
          ctx.globalAlpha = hot ? 0.95 : 0.48;
          ctx.lineWidth = hot ? 1.7 : 1.0;
          ctx.beginPath();
          for (let v = 0; v <= vSteps; v++) {
            const phi = (v / vSteps) * Math.PI * 2;
            const r = majorR + minorR * Math.cos(phi);
            const lx = r * Math.cos(theta);
            const ly = minorR * Math.sin(phi);
            const lz = r * Math.sin(theta);
            const [rx, ry, rz] = rot3(lx, ly, lz, yaw, pitch);
            const p = proj(rx, ry, rz, scale);
            if (v === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = theme.wireFront;
        ctx.globalAlpha = 0.32;
        ctx.lineWidth = 0.85;
        for (let v = 0; v < vSteps; v += 2) {
          const phi = (v / vSteps) * Math.PI * 2;
          ctx.beginPath();
          for (let u = 0; u <= uSteps; u++) {
            const theta = (u / uSteps) * Math.PI * 2;
            const r = majorR + minorR * Math.cos(phi);
            const [rx, ry, rz] = rot3(r * Math.cos(theta), minorR * Math.sin(phi), r * Math.sin(theta), yaw, pitch);
            const p = proj(rx, ry, rz, scale);
            if (u === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (transitionT < 1) {
        const sweepX = (1 - Math.pow(1 - transitionT, 3)) * width;
        ctx.save();
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = (1 - transitionT) * 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sweepX, 0);
        ctx.lineTo(sweepX, height);
        ctx.stroke();
        ctx.restore();
      }
    },
    destroy() {},
  };
}
