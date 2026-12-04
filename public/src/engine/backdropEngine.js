import { GlobeEngine } from './globeCanvas.js';
import { ThemeManager } from './themeManager.js';
import { SoundEngine } from './sound.js';

export const BACKDROP_SCENES = [
  { id: 'globe', label: 'GLOBE', title: '3D WIREFRAME PLANET' },
  { id: 'matrixRain', label: 'MATRIX', title: 'QUANTUM CIPHER CASCADE' },
  { id: 'neuralField', label: 'NEURAL', title: '3D SYNAPSE LATTICE' },
  { id: 'warpTunnel', label: 'TUNNEL', title: 'PHOTONIC DATA CONDUIT' },
  { id: 'orbitalRadar', label: 'LIDAR', title: 'DEEP-SPACE LIDAR SCAN' },
  { id: 'firewallMesh', label: 'SHIELD', title: 'HEX DEFENSE PERIMETER' },
];

const GLYPH_POOL = '0123456789ABCDEFXZQ#@%+-=*';

export class BackdropEngine {
  constructor(canvas, onEvent = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEvent = onEvent;

    this.globe = new GlobeEngine(canvas, onEvent);

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.activeSceneId = 'globe';
    this.manualSceneId = 'globe';
    this.transitionT = 1;
    this.tempSequence = null;

    this.elapsed = 0;
    this.surgeTimer = 0;
    this.effects = [];

    // Interactive state for non-globe scenes
    this.pointerDown = false;
    this.pointerLast = { x: 0, y: 0 };
    this.parallax = { x: 0, y: 0 };

    // Matrix Rain state
    this.rainCols = [];
    // Neural Field state
    this.neuralYaw = 0;
    this.neuralPitch = 0.2;
    this.neuralNodes = Array.from({ length: 68 }, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.7,
      z: (Math.random() - 0.5) * 2.0,
      phase: Math.random() * Math.PI * 2,
    }));
    this.synapsePulses = [];
    // Tunnel state
    this.tunnelRings = Array.from({ length: 18 }, (_, i) => i / 18);
    // Lidar state
    this.lidarAngle = 0;
    this.lidarTargets = Array.from({ length: 9 }, (_, i) => ({
      label: ['SAT-OMEGA', 'LEO-04', 'RELAY-9', 'BEACON-X', 'ORB-7', 'DRONE-2', 'SIG-11', 'NAV-8', 'DEEP-3'][i],
      a: (i / 9) * Math.PI * 2,
      r: 0.25 + Math.random() * 0.62,
      va: (Math.random() - 0.5) * 0.18,
      blip: 0.7,
    }));
    // Shield Hex state
    this.shieldDarts = [];
    this.shieldImpacts = [];
    this.deflectedCount = 128;

    this.initRainColumns();
    this.bindEvents();
    this.resize();
  }

  initRainColumns() {
    const colW = 24;
    const count = Math.max(20, Math.ceil(this.width / colW));
    this.rainCols = Array.from({ length: count }, (_, i) => ({
      x: i * colW + 8,
      y: Math.random() * this.height,
      speed: 95 + Math.random() * 190,
      len: 10 + Math.floor(Math.random() * 16),
      seed: Math.floor(Math.random() * 1000),
    }));
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      if (this.activeSceneId === 'globe') return;
      this.pointerDown = true;
      this.pointerLast = { x: e.clientX, y: e.clientY };
      this.onEvent('user:interact', { source: `backdrop:${this.activeSceneId}` });
      this.spawnSceneInteraction(e.clientX, e.clientY);
    };

    this.onPointerMove = (e) => {
      if (this.activeSceneId === 'globe') return;
      this.parallax.x = (e.clientX / Math.max(1, this.width) - 0.5) * 2;
      this.parallax.y = (e.clientY / Math.max(1, this.height) - 0.5) * 2;

      if (this.pointerDown && this.activeSceneId === 'neuralField') {
        const dx = e.clientX - this.pointerLast.x;
        const dy = e.clientY - this.pointerLast.y;
        this.pointerLast = { x: e.clientX, y: e.clientY };
        this.neuralYaw += dx * 0.008;
        this.neuralPitch = Math.max(-1.1, Math.min(1.1, this.neuralPitch + dy * 0.008));
      }
    };

    this.onPointerUp = () => {
      this.pointerDown = false;
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  spawnSceneInteraction(x, y) {
    this.effects.push({ x, y, age: 0, dur: 0.75 });
    if (this.activeSceneId === 'neuralField') {
      for (let i = 0; i < 6; i++) {
        const a = Math.floor(Math.random() * this.neuralNodes.length);
        const b = (a + 1 + Math.floor(Math.random() * 6)) % this.neuralNodes.length;
        this.synapsePulses.push({ a, b, t: 0, speed: 1.8 });
      }
    } else if (this.activeSceneId === 'firewallMesh') {
      this.shieldImpacts.push({ x, y, age: 0, dur: 0.9, hot: true });
      this.deflectedCount += 3;
    }
    SoundEngine.uiTap();
  }

  getActiveScene() {
    return BACKDROP_SCENES.find((s) => s.id === this.activeSceneId) || BACKDROP_SCENES[0];
  }

  getSceneList() {
    return BACKDROP_SCENES;
  }

  getTempSequenceState() {
    if (!this.tempSequence) return null;
    return {
      sceneId: this.tempSequence.sceneId,
      title: this.tempSequence.title,
      subtitle: this.tempSequence.subtitle,
      remainingSec: this.tempSequence.remainingSec,
      totalSec: this.tempSequence.totalSec,
      progress: 1 - this.tempSequence.remainingSec / Math.max(0.1, this.tempSequence.totalSec),
    };
  }

  applyScene(sceneId) {
    const valid = BACKDROP_SCENES.some((s) => s.id === sceneId) ? sceneId : 'globe';
    if (valid !== this.activeSceneId) {
      this.activeSceneId = valid;
      this.transitionT = 0;
    }
    this.globe.inputActive = this.activeSceneId === 'globe';
    this.onEvent('backdrop:changed', {
      scene: this.getActiveScene(),
      tempSequence: this.getTempSequenceState(),
    });
  }

  setScene(sceneId) {
    this.tempSequence = null;
    this.manualSceneId = BACKDROP_SCENES.some((s) => s.id === sceneId) ? sceneId : 'globe';
    this.applyScene(this.manualSceneId);
  }

  cycleScene() {
    const idx = BACKDROP_SCENES.findIndex((s) => s.id === this.activeSceneId);
    const next = BACKDROP_SCENES[(idx + 1) % BACKDROP_SCENES.length];
    this.setScene(next.id);
    return next;
  }

  playTemporaryScene(sceneId, { durationSec = 6.5, title = 'ACTIVE SEQUENCE', subtitle = '', onComplete = null } = {}) {
    if (!BACKDROP_SCENES.some((s) => s.id === sceneId) || sceneId === 'globe') {
      return;
    }
    this.tempSequence = {
      sceneId,
      totalSec: durationSec,
      remainingSec: durationSec,
      title,
      subtitle,
      onComplete,
    };
    this.applyScene(sceneId);
  }

  returnToPlanet(completed = false) {
    const cb = this.tempSequence?.onComplete;
    this.tempSequence = null;
    this.applyScene(this.manualSceneId === 'globe' ? 'globe' : 'globe');
    this.manualSceneId = 'globe';
    if (completed && typeof cb === 'function') {
      cb();
    }
    this.onEvent('backdrop:sequence-ended', { completed });
  }

  triggerSurge(durationSec = 5.5) {
    this.surgeTimer = Math.max(this.surgeTimer, durationSec);
    this.globe.triggerSurge(durationSec);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.globe.resize();
    this.initRainColumns();
  }

  update(dt) {
    this.elapsed += dt;
    if (this.surgeTimer > 0) this.surgeTimer = Math.max(0, this.surgeTimer - dt);
    if (this.transitionT < 1) this.transitionT = Math.min(1, this.transitionT + dt / 0.55);

    const speedMult = this.surgeTimer > 0 ? 1.85 : 1.0;

    if (this.tempSequence) {
      this.tempSequence.remainingSec = Math.max(0, this.tempSequence.remainingSec - dt);
      if (this.tempSequence.remainingSec <= 0) {
        this.returnToPlanet(true);
      }
    }

    if (this.activeSceneId === 'globe') {
      this.globe.update(dt);
    } else if (this.activeSceneId === 'matrixRain') {
      for (const col of this.rainCols) {
        col.y += col.speed * speedMult * dt;
        if (col.y - col.len * 18 > this.height) {
          col.y = -Math.random() * 140;
          col.speed = 95 + Math.random() * 190;
        }
      }
    } else if (this.activeSceneId === 'neuralField') {
      if (!this.pointerDown) this.neuralYaw += dt * 0.28 * speedMult;
      if (Math.random() < dt * 4.5 * speedMult) {
        const a = Math.floor(Math.random() * this.neuralNodes.length);
        const b = (a + 1 + Math.floor(Math.random() * 8)) % this.neuralNodes.length;
        this.synapsePulses.push({ a, b, t: 0, speed: 1.4 });
      }
      for (let i = this.synapsePulses.length - 1; i >= 0; i--) {
        this.synapsePulses[i].t += this.synapsePulses[i].speed * speedMult * dt;
        if (this.synapsePulses[i].t >= 1) this.synapsePulses.splice(i, 1);
      }
    } else if (this.activeSceneId === 'warpTunnel') {
      for (let i = 0; i < this.tunnelRings.length; i++) {
        this.tunnelRings[i] = (this.tunnelRings[i] + dt * 0.36 * speedMult) % 1;
      }
    } else if (this.activeSceneId === 'orbitalRadar') {
      this.lidarAngle = (this.lidarAngle + dt * 1.15 * speedMult) % (Math.PI * 2);
      for (const tgt of this.lidarTargets) {
        tgt.a = (tgt.a + tgt.va * dt) % (Math.PI * 2);
        const diff = Math.abs(((this.lidarAngle - tgt.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.14) tgt.blip = 1;
        else tgt.blip = Math.max(0.25, tgt.blip - dt * 0.3);
      }
    } else if (this.activeSceneId === 'firewallMesh') {
      if (Math.random() < dt * 2.8 * speedMult) {
        this.shieldDarts.push({
          x: Math.random() * this.width,
          y: -20,
          tx: this.width * (0.25 + Math.random() * 0.5),
          ty: this.height * (0.28 + Math.random() * 0.44),
          t: 0,
          speed: 1.2 + Math.random() * 0.8,
        });
      }
      for (let i = this.shieldDarts.length - 1; i >= 0; i--) {
        const d = this.shieldDarts[i];
        d.t += d.speed * dt;
        if (d.t >= 1) {
          this.shieldImpacts.push({ x: d.tx, y: d.ty, age: 0, dur: 0.9, hot: false });
          this.deflectedCount++;
          this.shieldDarts.splice(i, 1);
        }
      }
      for (let i = this.shieldImpacts.length - 1; i >= 0; i--) {
        this.shieldImpacts[i].age += dt;
        if (this.shieldImpacts[i].age >= this.shieldImpacts[i].dur) {
          this.shieldImpacts.splice(i, 1);
        }
      }
    }

    for (let i = this.effects.length - 1; i >= 0; i--) {
      this.effects[i].age += dt;
      if (this.effects[i].age >= this.effects[i].dur) this.effects.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx;
    const theme = ThemeManager.getTheme();

    if (this.activeSceneId === 'globe') {
      this.globe.render();
    } else {
      ctx.clearRect(0, 0, this.width, this.height);
      if (this.activeSceneId === 'matrixRain') this.renderMatrixRain(ctx, theme);
      else if (this.activeSceneId === 'neuralField') this.renderNeuralField(ctx, theme);
      else if (this.activeSceneId === 'warpTunnel') this.renderWarpTunnel(ctx, theme);
      else if (this.activeSceneId === 'orbitalRadar') this.renderOrbitalRadar(ctx, theme);
      else if (this.activeSceneId === 'firewallMesh') this.renderFirewallMesh(ctx, theme);
    }

    // Pointer burst ripples for non-globe scenes
    for (const fx of this.effects) {
      const t = fx.age / fx.dur;
      ctx.save();
      ctx.strokeStyle = theme.accent2;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 12 + t * 90, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Holographic wipe sweep on scene transition
    if (this.transitionT < 1) {
      const ease = 1 - Math.pow(1 - this.transitionT, 3);
      const sweepY = ease * this.height;
      const grad = ctx.createLinearGradient(0, sweepY - 40, 0, sweepY + 12);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.75, theme.accent);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = (1 - this.transitionT) * 0.75;
      ctx.fillStyle = grad;
      ctx.fillRect(0, sweepY - 40, this.width, 52);
      ctx.restore();
    }
  }

  renderMatrixRain(ctx, theme) {
    ctx.font = 'bold 13px monospace';
    for (const col of this.rainCols) {
      for (let i = 0; i < col.len; i++) {
        const y = col.y - i * 17;
        if (y < -20 || y > this.height + 20) continue;
        const ch = GLYPH_POOL[(col.seed + i * 7 + Math.floor(this.elapsed * 9)) % GLYPH_POOL.length];
        ctx.fillStyle = i === 0 ? '#ffffff' : i < 3 ? theme.accent2 : theme.accent;
        ctx.globalAlpha = Math.max(0.08, (1 - i / col.len) * 0.85);
        ctx.fillText(ch, col.x, y);
      }
    }
    ctx.globalAlpha = 1;

    // Horizontal laser cipher sweep
    const scanY = ((this.elapsed * 110) % (this.height + 60)) - 30;
    ctx.strokeStyle = theme.accent2;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(this.width, scanY);
    ctx.stroke();
    ctx.globalAlpha = 1;

    this.renderCenterWatermark(ctx, theme, 'CIPHER CASCADE // LIVE DECRYPTION');
  }

  renderNeuralField(ctx, theme) {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const scale = Math.min(this.width, this.height) * 0.38;
    const cyaw = Math.cos(this.neuralYaw);
    const syaw = Math.sin(this.neuralYaw);
    const cp = Math.cos(this.neuralPitch);
    const sp = Math.sin(this.neuralPitch);

    const projected = this.neuralNodes.map((n) => {
      const x1 = n.x * cyaw - n.z * syaw;
      const z1 = n.x * syaw + n.z * cyaw;
      const y2 = n.y * cp - z1 * sp;
      const z2 = n.y * sp + z1 * cp;
      const fov = 3.2;
      const pz = fov / Math.max(0.6, fov - z2);
      return { x: cx + x1 * scale * pz, y: cy - y2 * scale * pz, z: z2 };
    });

    // Filaments
    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const d = Math.hypot(projected[i].x - projected[j].x, projected[i].y - projected[j].y);
        if (d < 135) {
          ctx.strokeStyle = theme.wireFront;
          ctx.globalAlpha = (1 - d / 135) * 0.55;
          ctx.beginPath();
          ctx.moveTo(projected[i].x, projected[i].y);
          ctx.lineTo(projected[j].x, projected[j].y);
          ctx.stroke();
        }
      }
    }

    // Active synapse pulses
    for (const p of this.synapsePulses) {
      const a = projected[p.a];
      const b = projected[p.b];
      ctx.strokeStyle = theme.accent2;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      const px = a.x + (b.x - a.x) * p.t;
      const py = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nodes
    for (let i = 0; i < projected.length; i++) {
      const pt = projected[i];
      ctx.fillStyle = i % 7 === 0 ? theme.accent2 : theme.accent;
      ctx.globalAlpha = pt.z > 0 ? 0.92 : 0.4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, i % 7 === 0 ? 3.8 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.renderCenterWatermark(ctx, theme, 'SYNAPSE MANIFOLD // WEIGHT CONVERGENCE');
  }

  renderWarpTunnel(ctx, theme) {
    const cx = this.width * 0.5 + this.parallax.x * 36;
    const cy = this.height * 0.5 + this.parallax.y * 28;
    const maxR = Math.hypot(this.width, this.height) * 0.62;
    const sides = 8;
    const rot = this.elapsed * 0.18;

    // Longitudinal tunnel spokes
    ctx.strokeStyle = theme.wireFront;
    ctx.lineWidth = 1;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + rot;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }

    // Concentric rushing octagonal rings
    for (let i = 0; i < this.tunnelRings.length; i++) {
      const depth = this.tunnelRings[i];
      const r = Math.pow(depth, 2.2) * maxR + 12;
      ctx.strokeStyle = i % 4 === 0 ? theme.accent2 : theme.accent;
      ctx.globalAlpha = Math.min(0.95, depth * 1.15);
      ctx.lineWidth = 1 + depth * 1.6;
      ctx.beginPath();
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2 + rot + depth * 0.25;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    this.renderCenterWatermark(ctx, theme, 'PHOTONIC CONDUIT // 1.6T OPTICAL TUNNEL');
  }

  renderOrbitalRadar(ctx, theme) {
    const cx = this.width * 0.5;
    const cy = this.height * 0.52;
    const rMax = Math.min(this.width, this.height) * 0.42;

    ctx.strokeStyle = theme.wireFront;
    ctx.lineWidth = 1.1;
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (rMax * i) / 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - rMax, cy);
    ctx.lineTo(cx + rMax, cy);
    ctx.moveTo(cx, cy - rMax);
    ctx.lineTo(cx, cy + rMax);
    ctx.stroke();

    // Giant sweep wedge
    for (let i = 0; i < 20; i++) {
      const a0 = this.lidarAngle - i * 0.038;
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = (1 - i / 20) * 0.28;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a0) * rMax, cy + Math.sin(a0) * rMax);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 10px monospace';
    for (const tgt of this.lidarTargets) {
      const tx = cx + Math.cos(tgt.a) * tgt.r * rMax;
      const ty = cy + Math.sin(tgt.a) * tgt.r * rMax;
      ctx.fillStyle = tgt.blip > 0.7 ? theme.accent2 : theme.ok;
      ctx.globalAlpha = tgt.blip;
      ctx.beginPath();
      ctx.arc(tx, ty, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(tgt.label, tx + 8, ty - 4);
    }
    ctx.globalAlpha = 1;
    this.renderCenterWatermark(ctx, theme, 'DEEP-SPACE LIDAR // MULTI-SECTOR SWEEP');
  }

  renderFirewallMesh(ctx, theme) {
    const size = 34;
    const dx = size * 1.5;
    const dy = size * Math.sqrt(3);
    const cols = Math.ceil(this.width / dx) + 2;
    const rows = Math.ceil(this.height / dy) + 2;

    ctx.lineWidth = 1;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const hx = c * dx;
        const hy = r * dy + (c % 2 === 1 ? dy * 0.5 : 0);
        let energy = 0.14;
        for (const imp of this.shieldImpacts) {
          const dist = Math.hypot(hx - imp.x, hy - imp.y);
          const waveR = imp.age * 240;
          if (Math.abs(dist - waveR) < 48) {
            energy = Math.max(energy, (1 - imp.age / imp.dur) * 0.9);
          }
        }
        ctx.strokeStyle = energy > 0.45 ? theme.accent2 : theme.wireFront;
        ctx.globalAlpha = energy;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI) / 3;
          const vx = hx + Math.cos(a) * (size - 2);
          const vy = hy + Math.sin(a) * (size - 2);
          if (s === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Incoming crimson threat darts
    for (const d of this.shieldDarts) {
      const px = d.x + (d.tx - d.x) * d.t;
      const py = d.y + (d.ty - d.y) * d.t;
      ctx.strokeStyle = theme.danger;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - (d.tx - d.x) * 0.08, py - (d.ty - d.y) * 0.08);
      ctx.lineTo(px, py);
      ctx.stroke();
    }

    // Deflection rings
    for (const imp of this.shieldImpacts) {
      const t = imp.age / imp.dur;
      ctx.strokeStyle = imp.hot ? theme.accent2 : theme.ok;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(imp.x, imp.y, 12 + t * 85, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    this.renderCenterWatermark(ctx, theme, `HEX DEFENSE SHIELD // ${this.deflectedCount} VECTORS DEFLECTED`);
  }

  renderCenterWatermark(ctx, theme, label) {
    ctx.save();
    ctx.font = 'bold 10.5px monospace';
    ctx.fillStyle = theme.textDim;
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.72;
    ctx.fillText(label, this.width * 0.5, this.height - 84);
    ctx.restore();
  }

  destroy() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.globe.destroy();
  }
}
