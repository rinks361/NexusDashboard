import { CONTINENTS, CYBER_HUBS, randomHub } from '../data/worldMap.js';
import { ThemeManager } from './themeManager.js';
import { SoundEngine } from './sound.js';

const DEG2RAD = Math.PI / 180;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function shortestAngleDiff(fromDeg, toDeg) {
  let diff = ((toDeg - fromDeg + 180) % 360 + 360) % 360 - 180;
  return diff;
}

function latLonToVec3(latDeg, lonDeg) {
  const phi = latDeg * DEG2RAD;
  const lam = lonDeg * DEG2RAD;
  const cosPhi = Math.cos(phi);
  return [cosPhi * Math.cos(lam), Math.sin(phi), cosPhi * Math.sin(lam)];
}

function slerpVec3(a, b, t) {
  const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
  const omega = Math.acos(dot);
  if (omega < 1e-4) {
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  }
  const sinOmega = Math.sin(omega);
  const s0 = Math.sin((1 - t) * omega) / sinOmega;
  const s1 = Math.sin(t * omega) / sinOmega;
  return [a[0] * s0 + b[0] * s1, a[1] * s0 + b[1] * s1, a[2] * s0 + b[2] * s1];
}

function vec3ToLatLon(v) {
  const lat = Math.asin(clamp(v[1], -1, 1)) / DEG2RAD;
  const lon = Math.atan2(v[2], v[0]) / DEG2RAD;
  return [lat, lon];
}

export class GlobeEngine {
  constructor(canvas, onEvent = () => {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEvent = onEvent;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.camLon = -180 + Math.random() * 360;
    this.camLat = -12 + Math.random() * 44;
    this.zoom = 1.0;

    this.targetLon = null;
    this.targetLat = null;
    this.targetZoom = 1.0;

    this.velLon = 0;
    this.velLat = 0;
    this.autoSpinRate = 5.5; // deg/sec

    this.lockedTarget = null;
    this.lockHoldTimer = 0;
    this.lockProgress = 0;
    this.zoomSwoopAge = 99;

    this.surgeTimer = 0;
    this.elapsed = Math.random() * 40;

    this.arcs = [];
    this.ripples = [];
    this.hubScreenPos = new Map();
    this.hoveredHubId = null;

    this.pointers = new Map();
    this.dragState = null;
    this.pinchPrevDist = null;
    this.lastEmptyTapTime = 0;
    this.inputActive = true;

    this.stars = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    }));

    this.bindEvents();
    this.resize();
    this.seedAmbientArcs();
  }

  seedAmbientArcs() {
    for (let i = 0; i < 3; i++) {
      const a = randomHub();
      const b = randomHub(a.id);
      this.addArc(a, b, { ambient: true, progress: Math.random() * 0.7 });
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  getGeometry() {
    const cx = this.width * 0.5;
    const cy = this.height * 0.51;
    const baseR = Math.min(this.width, this.height) * 0.34;
    return { cx, cy, baseR };
  }

  project(latDeg, lonDeg, alt = 0) {
    const lam = (lonDeg - this.camLon) * DEG2RAD;
    const phi = latDeg * DEG2RAD;
    const cLat = this.camLat * DEG2RAD;

    const r = 1 + alt;
    const cosPhi = Math.cos(phi);
    const x0 = r * cosPhi * Math.sin(lam);
    const y0 = r * Math.sin(phi);
    const z0 = r * cosPhi * Math.cos(lam);

    const cosC = Math.cos(cLat);
    const sinC = Math.sin(cLat);
    const y1 = y0 * cosC - z0 * sinC;
    const z1 = y0 * sinC + z0 * cosC;
    const x1 = x0;

    const { cx, cy, baseR } = this.getGeometry();
    const persp = 3.2 / (3.2 - z1 * 0.72);
    const scale = baseR * this.zoom * persp;
    return {
      x: cx + x1 * scale,
      y: cy - y1 * scale,
      z: z1,
      persp,
    };
  }

  addArc(fromHub, toHub, opts = {}) {
    this.arcs.push({
      fromHub,
      toHub,
      vA: latLonToVec3(fromHub.lat, fromHub.lon),
      vB: latLonToVec3(toHub.lat, toHub.lon),
      progress: opts.progress ?? 0,
      speed: opts.speed ?? (opts.ambient ? 0.28 + Math.random() * 0.14 : 0.72),
      ambient: Boolean(opts.ambient),
      highlight: Boolean(opts.highlight),
      fade: 1,
      lift: opts.ambient ? 0.16 : 0.24,
    });
  }

  addRipple(lat, lon, color = null, maxRadius = 26) {
    this.ripples.push({
      lat,
      lon,
      age: 0,
      duration: 1.4,
      color,
      maxRadius,
    });
  }

  flyToTarget(hub, zoom = 2.8, holdSec = 6.5) {
    if (!hub) return;
    this.targetLon = hub.lon;
    this.targetLat = clamp(hub.lat, -68, 68);
    this.targetZoom = clamp(zoom, 0.72, 4.2);
    this.velLon = 0;
    this.velLat = 0;
    this.lockedTarget = hub;
    this.lockHoldTimer = holdSec;
    this.lockProgress = 0;
    this.zoomSwoopAge = 0;
    this.addRipple(hub.lat, hub.lon, null, 38);
    SoundEngine.targetLock();
    this.onEvent('globe:target-locked', { hub, zoom: this.targetZoom });
  }

  resetView() {
    this.targetLon = null;
    this.targetLat = 18;
    this.targetZoom = 1.0;
    this.lockedTarget = null;
    this.lockHoldTimer = 0;
    this.onEvent('globe:reset', {});
  }

  launchTrace(hubChain) {
    if (!hubChain || hubChain.length < 2) return;
    this.onEvent('globe:trace-start', { chain: hubChain });

    for (let i = 0; i < hubChain.length - 1; i++) {
      const fromHub = hubChain[i];
      const toHub = hubChain[i + 1];
      setTimeout(() => {
        this.addArc(fromHub, toHub, { highlight: true, speed: 1.05 });
        this.addRipple(fromHub.lat, fromHub.lon, null, 28);
        SoundEngine.traceHop(i);
        this.onEvent('globe:trace-hop', { hop: i + 1, total: hubChain.length - 1, fromHub, toHub });
      }, i * 520);
    }

    const finalHub = hubChain[hubChain.length - 1];
    const startHub = hubChain[0];
    this.targetLon = startHub.lon;
    this.targetLat = clamp(startHub.lat, -65, 65);
    this.targetZoom = 1.45;
    this.lockedTarget = null;

    setTimeout(() => {
      this.flyToTarget(finalHub, 2.95, 7.0);
    }, (hubChain.length - 1) * 520 + 250);
  }

  triggerSurge(durationSec = 5.5) {
    this.surgeTimer = Math.max(this.surgeTimer, durationSec);
    for (let i = 0; i < 4; i++) {
      const a = randomHub();
      const b = randomHub(a.id);
      this.addArc(a, b, { highlight: true, speed: 1.15 });
    }
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      if (!this.inputActive) return;
      this.canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.onEvent('user:interact', { source: 'globe' });

      if (this.pointers.size === 1) {
        this.dragState = {
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          moved: 0,
          startTime: performance.now(),
        };
      } else if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        this.pinchPrevDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.dragState = null;
      }
    };

    this.onPointerMove = (e) => {
      if (!this.inputActive && !this.pointers.has(e.pointerId)) return;
      if (!this.pointers.has(e.pointerId)) {
        // Hover detection on desktop
        this.hoveredHubId = this.findNearestHub(e.clientX, e.clientY, 26)?.id || null;
        return;
      }

      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchPrevDist && dist > 10) {
          const factor = dist / this.pinchPrevDist;
          this.targetZoom = clamp((this.targetZoom ?? this.zoom) * factor, 0.72, 4.2);
          this.zoom = clamp(this.zoom * factor, 0.72, 4.2);
        }
        this.pinchPrevDist = dist;
        return;
      }

      if (this.dragState) {
        const dx = e.clientX - this.dragState.lastX;
        const dy = e.clientY - this.dragState.lastY;
        this.dragState.moved += Math.hypot(dx, dy);
        this.dragState.lastX = e.clientX;
        this.dragState.lastY = e.clientY;

        if (this.dragState.moved > 5) {
          this.targetLon = null;
          this.targetLat = null;
          this.lockHoldTimer = 0;

          const sens = 0.24 / Math.max(0.8, this.zoom * 0.85);
          this.camLon -= dx * sens;
          this.camLat = clamp(this.camLat + dy * sens, -75, 75);
          this.velLon = -dx * sens * 14;
          this.velLat = dy * sens * 14;
        }
      }
    };

    const endPointer = (e) => {
      if (this.pointers.has(e.pointerId)) {
        this.pointers.delete(e.pointerId);
      }
      if (this.pointers.size < 2) {
        this.pinchPrevDist = null;
      }

      if (this.dragState && this.pointers.size === 0) {
        const dt = performance.now() - this.dragState.startTime;
        if (this.dragState.moved < 10 && dt < 320) {
          const hit = this.findNearestHub(e.clientX, e.clientY, 36);
          if (hit) {
            this.flyToTarget(hit, 2.75, 7.0);
          } else {
            const now = performance.now();
            if (now - this.lastEmptyTapTime < 340) {
              this.resetView();
              this.lastEmptyTapTime = 0;
            } else {
              this.lastEmptyTapTime = now;
            }
          }
        }
        this.dragState = null;
      }
    };

    this.onWheel = (e) => {
      if (!this.inputActive) return;
      e.preventDefault();
      this.onEvent('user:interact', { source: 'globe-wheel' });
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      this.targetZoom = clamp((this.targetZoom ?? this.zoom) * factor, 0.72, 4.2);
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
  }

  findNearestHub(x, y, maxDist = 34) {
    let best = null;
    let bestDist = maxDist;
    for (const hub of CYBER_HUBS) {
      const pos = this.hubScreenPos.get(hub.id);
      if (!pos || pos.z <= 0.05) continue;
      const d = Math.hypot(pos.x - x, pos.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = hub;
      }
    }
    return best;
  }

  update(dt) {
    this.elapsed += dt;
    if (this.zoomSwoopAge < 0.75) {
      this.zoomSwoopAge += dt;
    }
    if (this.surgeTimer > 0) {
      this.surgeTimer = Math.max(0, this.surgeTimer - dt);
    }
    const surgeMult = this.surgeTimer > 0 ? 2.1 : 1.0;

    if (this.lockedTarget && this.lockHoldTimer > 0) {
      this.lockHoldTimer -= dt;
      this.lockProgress = Math.min(1, this.lockProgress + dt * 1.9);
      if (this.lockHoldTimer <= 0) {
        this.lockedTarget = null;
        this.targetLon = null;
        this.targetLat = 18;
        this.targetZoom = 1.0;
      }
    } else {
      this.lockProgress = Math.max(0, this.lockProgress - dt * 2.5);
    }

    const isDragging = this.pointers.size > 0;
    if (!isDragging) {
      if (this.targetLon !== null && this.targetLat !== null) {
        const dLon = shortestAngleDiff(this.camLon, this.targetLon);
        this.camLon += dLon * Math.min(1, dt * 3.8);
        this.camLat = lerp(this.camLat, this.targetLat, Math.min(1, dt * 3.8));
      } else {
        this.camLon += (this.velLon + this.autoSpinRate * surgeMult) * dt;
        this.camLat = clamp(this.camLat + this.velLat * dt, -75, 75);
        this.velLon *= Math.pow(0.08, dt);
        this.velLat *= Math.pow(0.08, dt);
        if (this.targetLat !== null) {
          this.camLat = lerp(this.camLat, this.targetLat, Math.min(1, dt * 1.2));
        }
      }
    }

    if (this.targetZoom !== null) {
      this.zoom = lerp(this.zoom, this.targetZoom, Math.min(1, dt * 4.2));
    }

    // Update geodesic arcs
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      const arc = this.arcs[i];
      arc.progress += arc.speed * surgeMult * dt;
      if (arc.progress >= 1.25) {
        if (arc.ambient) {
          const a = randomHub();
          const b = randomHub(a.id);
          arc.fromHub = a;
          arc.toHub = b;
          arc.vA = latLonToVec3(a.lat, a.lon);
          arc.vB = latLonToVec3(b.lat, b.lon);
          arc.progress = 0;
          this.addRipple(a.lat, a.lon, null, 18);
        } else {
          this.addRipple(arc.toHub.lat, arc.toHub.lon, null, 30);
          this.arcs.splice(i, 1);
        }
      }
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].duration) {
        this.ripples.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const theme = ThemeManager.getTheme();
    const { cx, cy, baseR } = this.getGeometry();
    const sphereR = baseR * this.zoom;

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Subtle ambient starfield
    for (const star of this.stars) {
      const twinkle = 0.22 + 0.32 * Math.sin(this.elapsed * 1.4 + star.phase);
      ctx.fillStyle = theme.textDim;
      ctx.globalAlpha = twinkle;
      ctx.fillRect(star.x * this.width, star.y * this.height, star.r, star.r);
    }
    ctx.globalAlpha = 1;

    // 2. Outer tactical compass ring around sphere
    this.renderOuterCompass(ctx, cx, cy, sphereR, theme);

    // 3. Atmospheric rim glow
    const halo = ctx.createRadialGradient(cx, cy, sphereR * 0.72, cx, cy, sphereR * 1.16);
    halo.addColorStop(0, 'rgba(0,0,0,0)');
    halo.addColorStop(0.75, theme.grid);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, sphereR * 1.16, 0, Math.PI * 2);
    ctx.fill();

    // Sphere silhouette rim
    ctx.save();
    ctx.strokeStyle = theme.wireFront;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, sphereR * 1.005, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Back-hemisphere graticule & continents
    this.renderGraticule(ctx, theme, false, 15, 0.75);
    this.renderContinents(ctx, theme, false);

    // 5. Front-hemisphere graticule (plus high-res subgrid when zoomed)
    this.renderGraticule(ctx, theme, true, 15, 1.0);
    if (this.zoom > 1.75) {
      const subAlpha = clamp((this.zoom - 1.75) / 1.1, 0, 0.55);
      ctx.save();
      ctx.globalAlpha = subAlpha;
      this.renderGraticule(ctx, theme, true, 5, 0.55);
      ctx.restore();
    }

    // 6. Front-hemisphere continents
    this.renderContinents(ctx, theme, true);

    // 7. Orbital satellite rings
    this.renderOrbitalRings(ctx, theme);

    // 8. Geodesic trace arcs
    this.renderArcs(ctx, theme);

    // 9. Ground ripples & cyber hub beacons
    this.renderRipples(ctx, theme);
    this.renderHubs(ctx, theme);

    // 10. Dramatic target-lock reticle & kinetic zoom swoop rings
    if (this.zoomSwoopAge < 0.72) {
      this.renderZoomSwoop(ctx, cx, cy, theme);
    }
    if (this.lockedTarget) {
      this.renderTargetLock(ctx, theme, this.lockedTarget);
    }
  }

  renderZoomSwoop(ctx, cx, cy, theme) {
    const t = clamp(this.zoomSwoopAge / 0.72, 0, 1);
    const inv = 1 - t;
    const maxR = Math.min(this.width, this.height) * 0.45;
    ctx.save();
    ctx.translate(cx, cy);
    for (let ring = 0; ring < 2; ring++) {
      const r = maxR * (0.28 + inv * (0.65 + ring * 0.25));
      ctx.strokeStyle = ring === 0 ? theme.accent : theme.accent2;
      ctx.globalAlpha = inv * 0.6;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI / 2) + t * 1.4 * (ring === 0 ? 1 : -1);
        ctx.beginPath();
        ctx.arc(0, 0, r, a0, a0 + 0.55);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  renderOuterCompass(ctx, cx, cy, sphereR, theme) {
    const ringR = Math.min(sphereR * 1.14, Math.min(this.width, this.height) * 0.48);
    if (ringR < 60) return;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = theme.wireBack;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const rot = this.elapsed * 0.06;
    ctx.strokeStyle = theme.wireFront;
    ctx.fillStyle = theme.textDim;
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let deg = 0; deg < 360; deg += 15) {
      const a = deg * DEG2RAD + rot;
      const major = deg % 45 === 0;
      const rIn = ringR - (major ? 7 : 4);
      const rOut = ringR + (major ? 4 : 1);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();

      if (deg % 90 === 0) {
        const labelR = ringR + 14;
        ctx.fillText(`${deg.toString().padStart(3, '0')}°`, Math.cos(a) * labelR, Math.sin(a) * labelR);
      }
    }
    ctx.restore();
  }

  renderGraticule(ctx, theme, frontSide, stepDeg, lineWidth) {
    ctx.save();
    ctx.strokeStyle = frontSide ? theme.wireFront : theme.wireBack;
    ctx.lineWidth = lineWidth;

    // Meridians
    for (let lon = -180; lon < 180; lon += stepDeg) {
      ctx.beginPath();
      let drawing = false;
      for (let lat = -85; lat <= 85; lat += 5) {
        const p = this.project(lat, lon);
        const isFront = p.z >= 0;
        if (isFront === frontSide) {
          if (!drawing) {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }

    // Parallels
    for (let lat = -75; lat <= 75; lat += stepDeg) {
      ctx.beginPath();
      let drawing = false;
      for (let lon = -180; lon <= 180; lon += 5) {
        const p = this.project(lat, lon);
        const isFront = p.z >= 0;
        if (isFront === frontSide) {
          if (!drawing) {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  renderContinents(ctx, theme, frontSide) {
    ctx.save();
    ctx.strokeStyle = frontSide ? theme.landFront : theme.landBack;
    ctx.lineWidth = frontSide ? 1.55 : 0.85;
    if (frontSide) {
      ctx.shadowColor = theme.landFront;
      ctx.shadowBlur = 6;
    }

    for (const poly of CONTINENTS) {
      ctx.beginPath();
      let drawing = false;
      for (let i = 0; i < poly.length; i++) {
        const [lon, lat] = poly[i];
        const p = this.project(lat, lon);
        const isFront = p.z >= -0.02;
        if (isFront === frontSide) {
          if (!drawing) {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  renderOrbitalRings(ctx, theme) {
    const orbits = [
      { inc: 38, lonOffset: this.elapsed * 9, alt: 0.16, speed: 0.42, label: 'SAT-ALPHA' },
      { inc: -52, lonOffset: -this.elapsed * 6.5 + 120, alt: 0.22, speed: -0.34, label: 'SAT-OMEGA' },
    ];

    for (const orb of orbits) {
      ctx.save();
      ctx.strokeStyle = theme.wireFront;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      let drawing = false;
      for (let t = 0; t <= 360; t += 6) {
        const rad = t * DEG2RAD;
        const lat = Math.sin(rad) * orb.inc;
        const lon = t + orb.lonOffset;
        const p = this.project(lat, lon, orb.alt);
        if (p.z > -0.15) {
          if (!drawing) {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving satellite beacon
      const satT = ((this.elapsed * 32 * orb.speed) % 360 + 360) % 360;
      const satLat = Math.sin(satT * DEG2RAD) * orb.inc;
      const satLon = satT + orb.lonOffset;
      const satPos = this.project(satLat, satLon, orb.alt);
      if (satPos.z > 0.05) {
        const nadir = this.project(satLat, satLon, 0);
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(satPos.x, satPos.y);
        ctx.lineTo(nadir.x, nadir.y);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = theme.accent2;
        ctx.beginPath();
        ctx.arc(satPos.x, satPos.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '9px monospace';
        ctx.fillText(orb.label, satPos.x + 7, satPos.y - 4);
      }
      ctx.restore();
    }
  }

  renderArcs(ctx, theme) {
    for (const arc of this.arcs) {
      const head = Math.min(1, arc.progress);
      const tail = Math.max(0, arc.progress - 0.55);
      const color = arc.highlight ? theme.accent2 : theme.accent;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = arc.highlight ? 2.2 : 1.2;
      ctx.globalAlpha = arc.ambient ? 0.55 : 0.92;
      ctx.shadowColor = color;
      ctx.shadowBlur = arc.highlight ? 10 : 4;

      const steps = 28;
      ctx.beginPath();
      let drawing = false;
      let headScreen = null;

      for (let i = 0; i <= steps; i++) {
        const t = lerp(tail, head, i / steps);
        const vec = slerpVec3(arc.vA, arc.vB, t);
        const [lat, lon] = vec3ToLatLon(vec);
        const alt = Math.sin(Math.PI * t) * arc.lift;
        const p = this.project(lat, lon, alt);
        if (i === steps) headScreen = p;
        if (p.z > -0.1) {
          if (!drawing) {
            ctx.moveTo(p.x, p.y);
            drawing = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();

      if (headScreen && headScreen.z > 0 && arc.progress < 1.02) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(headScreen.x, headScreen.y, arc.highlight ? 3.4 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  renderRipples(ctx, theme) {
    for (const r of this.ripples) {
      const p = this.project(r.lat, r.lon, 0.005);
      if (p.z <= 0) continue;
      const t = r.age / r.duration;
      const radius = (4 + t * r.maxRadius) * Math.min(1.6, this.zoom);
      ctx.save();
      ctx.strokeStyle = r.color || theme.accent2;
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderHubs(ctx, theme) {
    this.hubScreenPos.clear();
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.8);

    for (const hub of CYBER_HUBS) {
      const base = this.project(hub.lat, hub.lon, 0);
      this.hubScreenPos.set(hub.id, base);
      if (base.z <= 0.05) continue;

      const isLocked = this.lockedTarget && this.lockedTarget.id === hub.id;
      const isHovered = this.hoveredHubId === hub.id;
      const color = isLocked ? theme.accent2 : hub.threatLevel === 'HIGH' ? theme.danger : theme.accent;

      const tip = this.project(hub.lat, hub.lon, isLocked ? 0.08 : 0.035);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = clamp(base.z * 1.4, 0.2, 0.95);
      ctx.lineWidth = isLocked ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(base.x, base.y, isLocked || isHovered ? 3.8 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      if (isLocked || isHovered || hub.threatLevel === 'HIGH') {
        ctx.beginPath();
        ctx.arc(base.x, base.y, 6 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.zoom > 1.35 || isLocked || isHovered || ['NYC-01', 'LON-03', 'TYO-01', 'FRA-07', 'SIN-09', 'SFO-04'].includes(hub.code)) {
        ctx.font = isLocked || isHovered ? 'bold 10px monospace' : '9px monospace';
        ctx.fillStyle = isLocked ? theme.accent2 : theme.text;
        ctx.fillText(hub.code, tip.x + 6, tip.y - 3);
      }
      ctx.restore();
    }
  }

  renderTargetLock(ctx, theme, hub) {
    const p = this.project(hub.lat, hub.lon, 0.01);
    if (p.z <= 0) return;

    const prog = this.lockProgress;
    const radius = lerp(62, 28, prog);
    const angle = this.elapsed * 1.8;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Outer rotating segmented ring
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1.6;
    ctx.shadowColor = theme.accent2;
    ctx.shadowBlur = 10;
    for (let i = 0; i < 4; i++) {
      const a0 = angle + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, a0, a0 + Math.PI * 0.3);
      ctx.stroke();
    }

    // Inner counter-rotating ring
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const a0 = -angle * 1.4 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.62, a0, a0 + Math.PI * 0.42);
      ctx.stroke();
    }

    // Snap-in corner brackets
    const b = radius + 8;
    const arm = 9;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(sx * (b - arm), sy * b);
      ctx.lineTo(sx * b, sy * b);
      ctx.lineTo(sx * b, sy * (b - arm));
      ctx.stroke();
    }

    // Leader line + HUD callout card (keep centered clear of side windows)
    const cardW = 188;
    const cardH = 66;
    const dirX = p.x > this.width * 0.5 ? -1 : 1;
    const lx = dirX * (radius + 14);
    const ly = -34;
    let boxX = dirX > 0 ? lx + 8 : lx - 8 - cardW;
    const safeLeft = this.width >= 960 ? Math.max(365, this.width * 0.31) : 12;
    const safeRight = this.width >= 960 ? Math.min(this.width - 365, this.width * 0.69) : this.width - 12;
    const minWorldX = safeLeft - p.x;
    const maxWorldX = safeRight - cardW - p.x;
    if (minWorldX <= maxWorldX) {
      boxX = clamp(boxX, minWorldX, maxWorldX);
    }
    const boxY = ly - 18;

    ctx.shadowBlur = 0;
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dirX * radius * 0.72, -radius * 0.35);
    ctx.lineTo(lx, ly);
    ctx.lineTo(dirX > 0 ? boxX : boxX + cardW, ly);
    ctx.stroke();

    ctx.fillStyle = 'rgba(4, 10, 20, 0.88)';
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, cardW, cardH);
    ctx.strokeRect(boxX, boxY, cardW, cardH);

    const mag = (this.zoom * 18.4).toFixed(1);
    ctx.font = 'bold 10.5px monospace';
    ctx.fillStyle = theme.accent2;
    ctx.fillText(`LOCK // ${hub.code}`, boxX + 8, boxY + 15);

    ctx.font = '9.5px monospace';
    ctx.fillStyle = theme.text;
    ctx.fillText(hub.name, boxX + 8, boxY + 30);
    ctx.fillStyle = theme.textDim;
    ctx.fillText(`IP ${hub.ip}  MAG ${mag}x`, boxX + 8, boxY + 44);
    ctx.fillStyle = theme.ok;
    ctx.fillText(`UPLINK ${hub.uplink} // ${hub.asn}`, boxX + 8, boxY + 57);

    ctx.restore();
  }

  destroy() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('wheel', this.onWheel);
  }
}
