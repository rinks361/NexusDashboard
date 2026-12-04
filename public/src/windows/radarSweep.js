import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

const PREFIXES = ['UAV', 'SAT', 'TRK', 'SIG', 'ORB', 'VEC', 'BOG', 'REL'];
const RANGE_SCALES = [80, 180, 320, 640, 1200];

export function createRadarSweepWindow(container) {
  let rangeScaleKm = RANGE_SCALES[Math.floor(Math.random() * RANGE_SCALES.length)];
  let sweepDir = Math.random() > 0.5 ? 1 : -1;
  let sweepAngle = Math.random() * Math.PI * 2;
  let contactSeq = 1;

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw radar-readout">SWEEP // RNG ${rangeScaleKm}km</span>
      <div class="win-chip-group">
        <button class="win-chip btn-rescan">RESCAN</button>
        <button class="win-chip warn btn-ping">PING</button>
      </div>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');
  const readoutEl = container.querySelector('.radar-readout');

  let width = 280;
  let height = 220;
  let contacts = [];
  let lockedContactId = null;

  function makeCallsign() {
    const p = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
    const n = String(10 + ((contactSeq++ * 17 + Math.floor(Math.random() * 80)) % 890)).padStart(2, '0');
    return `${p}-${n}`;
  }

  function spawnContact(fromEdge = false) {
    const id = contactSeq;
    const speed = 0.09 + Math.random() * 0.19;
    let x;
    let y;
    let heading;

    if (fromEdge) {
      const entryA = Math.random() * Math.PI * 2;
      x = Math.cos(entryA) * 0.94;
      y = Math.sin(entryA) * 0.94;
      heading = entryA + Math.PI + (Math.random() - 0.5) * 1.9;
    } else {
      const r = Math.sqrt(Math.random()) * 0.82;
      const a = Math.random() * Math.PI * 2;
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
      heading = Math.random() * Math.PI * 2;
    }

    return {
      id,
      callsign: makeCallsign(),
      x,
      y,
      vx: Math.cos(heading) * speed,
      vy: Math.sin(heading) * speed,
      speed,
      turnRate: (Math.random() - 0.5) * 0.35,
      turnTimer: 2 + Math.random() * 3,
      blip: 0.75,
      trail: [],
      trailTimer: 0,
    };
  }

  function initContacts() {
    const count = 7 + Math.floor(Math.random() * 5);
    contacts = Array.from({ length: count }, () => spawnContact(false));
    lockedContactId = contacts[0]?.id ?? null;
    updateReadout();
  }

  function updateReadout() {
    const target = contacts.find((c) => c.id === lockedContactId);
    if (!target) {
      readoutEl.textContent = `SWEEP // RNG ${rangeScaleKm}km`;
      return;
    }
    const hdg = Math.round(((Math.atan2(target.vy, target.vx) * 180) / Math.PI + 450) % 360);
    const rng = Math.round(Math.hypot(target.x, target.y) * rangeScaleKm);
    const vel = Math.round(target.speed * rangeScaleKm * 4.2);
    readoutEl.textContent = `LOCK ${target.callsign} // HDG ${String(hdg).padStart(3, '0')}° RNG ${rng}km VEL ${vel}m/s`;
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

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const rMax = Math.min(width, height) * 0.43;

    let best = null;
    let bestD = Infinity;
    for (const c of contacts) {
      const tx = cx + c.x * rMax;
      const ty = cy + c.y * rMax;
      const d = Math.hypot(tx - px, ty - py);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }

    if (best) {
      lockedContactId = best.id;
      best.blip = 1.0;
      updateReadout();
      SoundEngine.targetLock();
    }
  });

  container.querySelector('.btn-ping').addEventListener('click', (e) => {
    e.stopPropagation();
    contacts.forEach((c) => {
      c.blip = 1.0;
    });
    SoundEngine.uiTap();
  });

  container.querySelector('.btn-rescan').addEventListener('click', (e) => {
    e.stopPropagation();
    rangeScaleKm = RANGE_SCALES[Math.floor(Math.random() * RANGE_SCALES.length)];
    sweepDir = Math.random() > 0.5 ? 1 : -1;
    initContacts();
    SoundEngine.targetLock();
  });

  initContacts();
  resize();

  let readoutTimer = 0;

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'graphic:cycle') {
        rangeScaleKm = RANGE_SCALES[Math.floor(Math.random() * RANGE_SCALES.length)];
        initContacts();
      }
    },
    update(dt) {
      sweepAngle = (sweepAngle + sweepDir * dt * 1.9 + Math.PI * 2) % (Math.PI * 2);

      for (let i = 0; i < contacts.length; i++) {
        const c = contacts[i];

        // Smooth course banking
        c.turnTimer -= dt;
        if (c.turnTimer <= 0) {
          c.turnTimer = 2.0 + Math.random() * 3.0;
          c.turnRate = (Math.random() - 0.5) * 0.45;
        }
        if (Math.abs(c.turnRate) > 0.001) {
          const da = c.turnRate * dt;
          const cosA = Math.cos(da);
          const sinA = Math.sin(da);
          const nvx = c.vx * cosA - c.vy * sinA;
          const nvy = c.vx * sinA + c.vy * cosA;
          c.vx = nvx;
          c.vy = nvy;
        }

        c.x += c.vx * dt;
        c.y += c.vy * dt;

        // Breadcrumb trail
        c.trailTimer += dt;
        if (c.trailTimer >= 0.18) {
          c.trailTimer = 0;
          c.trail.push([c.x, c.y]);
          if (c.trail.length > 12) c.trail.shift();
        }

        // Sweep beam illumination
        const ang = (Math.atan2(c.y, c.x) + Math.PI * 2) % (Math.PI * 2);
        const diff = Math.abs(((sweepAngle - ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.14) c.blip = 1.0;
        else c.blip = Math.max(0.28, c.blip - dt * 0.34);

        // Respawn at perimeter if contact exits disk
        if (Math.hypot(c.x, c.y) > 0.99) {
          const wasLocked = c.id === lockedContactId;
          contacts[i] = spawnContact(true);
          if (wasLocked) {
            lockedContactId = contacts[0]?.id ?? null;
          }
        }
      }

      readoutTimer += dt;
      if (readoutTimer >= 0.45) {
        readoutTimer = 0;
        updateReadout();
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const rMax = Math.min(width, height) * 0.43;

      // Concentric range rings & crosshairs
      ctx.strokeStyle = theme.wireFront;
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (rMax * i) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - rMax, cy);
      ctx.lineTo(cx + rMax, cy);
      ctx.moveTo(cx, cy - rMax);
      ctx.lineTo(cx, cy + rMax);
      ctx.stroke();

      // Range ring numerals
      ctx.font = '8px monospace';
      ctx.fillStyle = theme.textDim;
      ctx.fillText(`${Math.round(rangeScaleKm * 0.5)}km`, cx + 4, cy - rMax * 0.5 + 9);
      ctx.fillText(`${rangeScaleKm}km`, cx + 4, cy - rMax + 9);

      // Sweep wedge
      for (let i = 0; i < 16; i++) {
        const a0 = sweepAngle - sweepDir * i * 0.045;
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = (1 - i / 16) * 0.32;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * rMax, cy + Math.sin(a0) * rMax);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Free-vector contacts, trails, and forward heading vectors
      ctx.font = '9px monospace';
      for (const c of contacts) {
        const tx = cx + c.x * rMax;
        const ty = cy + c.y * rMax;
        const isLocked = c.id === lockedContactId;
        const col = isLocked ? theme.accent2 : theme.ok;

        // Breadcrumb trail
        if (c.trail.length > 1) {
          for (let j = 0; j < c.trail.length; j++) {
            const [bx, by] = c.trail[j];
            ctx.fillStyle = col;
            ctx.globalAlpha = ((j + 1) / c.trail.length) * 0.35 * c.blip;
            ctx.fillRect(cx + bx * rMax - 1, cy + by * rMax - 1, 2, 2);
          }
        }

        // Forward velocity vector line
        const vecLen = 10 + c.speed * 42;
        const hAng = Math.atan2(c.vy, c.vx);
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.72 * c.blip;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + Math.cos(hAng) * vecLen, ty + Math.sin(hAng) * vecLen);
        ctx.stroke();

        // Blip dot
        ctx.fillStyle = col;
        ctx.globalAlpha = c.blip;
        ctx.beginPath();
        ctx.arc(tx, ty, isLocked ? 3.8 : 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (isLocked) {
          ctx.strokeStyle = theme.accent2;
          ctx.lineWidth = 1.4;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(sweepAngle * 0.8);
          ctx.strokeRect(-7, -7, 14, 14);
          ctx.restore();
        }
        ctx.fillText(c.callsign, tx + 9, ty - 4);
      }
      ctx.globalAlpha = 1;
    },
    destroy() {},
  };
}
