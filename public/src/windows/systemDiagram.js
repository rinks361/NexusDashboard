import { DIAGRAM_BLUEPRINTS, generateRandomBlueprint } from '../data/technobabble.js';
import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

export function createSystemDiagramWindow(container) {
  let bpIdx = Math.floor(Math.random() * DIAGRAM_BLUEPRINTS.length);
  let blueprint =
    Math.random() < 0.65
      ? cloneBlueprint(generateRandomBlueprint())
      : cloneBlueprint(DIAGRAM_BLUEPRINTS[bpIdx]);

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw diag-name">${blueprint.name}</span>
      <div class="win-chip-group">
        <button class="win-chip btn-next">NEXT</button>
        <button class="win-chip warn btn-rand">RANDOM</button>
      </div>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const nameEl = container.querySelector('.diag-name');
  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');

  let width = 320;
  let height = 220;
  let elapsed = 0;
  let transitionT = 1;
  let autoCycleTimer = 0;
  let lastUserTouch = 0;

  let nodeStates = [];
  let pulses = [];
  let nodeBoxes = [];

  function cloneBlueprint(bp) {
    return {
      name: bp.name,
      nodes: bp.nodes.map((n) => ({ ...n })),
      links: bp.links.map((l) => [...l]),
    };
  }

  function initForBlueprint(bp) {
    blueprint = cloneBlueprint(bp);
    nameEl.textContent = blueprint.name;
    nodeStates = blueprint.nodes.map(() => ({
      mode: 'NOMINAL', // 'NOMINAL' | 'BOOST' | 'ISOLATED'
      load: 0.35 + Math.random() * 0.48,
    }));
    pulses = blueprint.links.map((link, i) => ({
      linkIdx: i,
      t: Math.random(),
      speed: 0.42 + Math.random() * 0.35,
    }));
    transitionT = 0;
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

  container.querySelector('.btn-next').addEventListener('click', (e) => {
    e.stopPropagation();
    lastUserTouch = performance.now();
    bpIdx = (bpIdx + 1) % DIAGRAM_BLUEPRINTS.length;
    initForBlueprint(DIAGRAM_BLUEPRINTS[bpIdx]);
    SoundEngine.uiTap();
  });

  container.querySelector('.btn-rand').addEventListener('click', (e) => {
    e.stopPropagation();
    lastUserTouch = performance.now();
    initForBlueprint(generateRandomBlueprint());
    SoundEngine.targetLock();
  });

  canvas.addEventListener('pointerdown', (e) => {
    lastUserTouch = performance.now();
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    for (let i = 0; i < nodeBoxes.length; i++) {
      const b = nodeBoxes[i];
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        const cur = nodeStates[i].mode;
        const next = cur === 'NOMINAL' ? 'BOOST' : cur === 'BOOST' ? 'ISOLATED' : 'NOMINAL';
        nodeStates[i].mode = next;
        nodeStates[i].load = next === 'BOOST' ? 0.96 : next === 'ISOLATED' ? 0.08 : 0.55;
        nameEl.textContent = `${blueprint.nodes[i].label} -> ${next}`;
        SoundEngine.uiTap();
        return;
      }
    }
  });

  initForBlueprint(blueprint);
  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'graphic:cycle') {
        initForBlueprint(generateRandomBlueprint());
      } else if (eventName === 'surge:start') {
        nodeStates.forEach((st) => {
          if (st.mode !== 'ISOLATED') st.load = Math.min(0.98, st.load + 0.32);
        });
      }
    },
    update(dt) {
      elapsed += dt;
      if (transitionT < 1) {
        transitionT = Math.min(1, transitionT + dt / 0.55);
      }

      autoCycleTimer += dt;
      if (autoCycleTimer >= 12.5) {
        autoCycleTimer = 0;
        if (performance.now() - lastUserTouch > 8000) {
          if (Math.random() > 0.45) {
            bpIdx = (bpIdx + 1) % DIAGRAM_BLUEPRINTS.length;
            initForBlueprint(DIAGRAM_BLUEPRINTS[bpIdx]);
          } else {
            initForBlueprint(generateRandomBlueprint());
          }
        }
      }

      for (const p of pulses) {
        const [a, b] = blueprint.links[p.linkIdx];
        const boost = nodeStates[a]?.mode === 'BOOST' || nodeStates[b]?.mode === 'BOOST' ? 2.3 : 1;
        const iso = nodeStates[a]?.mode === 'ISOLATED' || nodeStates[b]?.mode === 'ISOLATED';
        if (!iso) {
          p.t = (p.t + p.speed * boost * dt) % 1;
        }
      }

      for (const st of nodeStates) {
        if (st.mode === 'NOMINAL') {
          st.load = Math.max(0.18, Math.min(0.86, st.load + (Math.random() - 0.5) * dt * 0.25));
        }
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      // Schematic engineering grid
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const ease = easeOutCubic(transitionT);
      const swoopOffsetX = (1 - ease) * 34;

      const boxW = Math.max(72, Math.min(108, width * 0.27));
      const boxH = Math.max(36, Math.min(48, height * 0.22));

      nodeBoxes = blueprint.nodes.map((node, idx) => {
        const stagger = Math.max(0, Math.min(1, ease * 1.2 - idx * 0.04));
        const cx = node.nx * width + (1 - stagger) * 26;
        const cy = node.ny * height;
        return {
          x: cx - boxW * 0.5,
          y: cy - boxH * 0.5,
          w: boxW,
          h: boxH,
          cx,
          cy,
        };
      });

      ctx.save();
      ctx.globalAlpha = ease;

      // Orthogonal routed buses
      for (let i = 0; i < blueprint.links.length; i++) {
        const [aIdx, bIdx] = blueprint.links[i];
        const a = nodeBoxes[aIdx];
        const b = nodeBoxes[bIdx];
        const isBoost = nodeStates[aIdx].mode === 'BOOST' || nodeStates[bIdx].mode === 'BOOST';
        const isIso = nodeStates[aIdx].mode === 'ISOLATED' || nodeStates[bIdx].mode === 'ISOLATED';
        const midX = (a.cx + b.cx) * 0.5;

        ctx.strokeStyle = isIso ? theme.danger : isBoost ? theme.accent2 : theme.wireFront;
        ctx.lineWidth = isBoost ? 2 : 1.3;
        if (isIso) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(midX, a.cy);
        ctx.lineTo(midX, b.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Traveling vector packets along orthogonal path
      for (const p of pulses) {
        const [aIdx, bIdx] = blueprint.links[p.linkIdx];
        if (nodeStates[aIdx].mode === 'ISOLATED' || nodeStates[bIdx].mode === 'ISOLATED') continue;
        const a = nodeBoxes[aIdx];
        const b = nodeBoxes[bIdx];
        const midX = (a.cx + b.cx) * 0.5;

        let px;
        let py;
        if (p.t < 0.35) {
          const k = p.t / 0.35;
          px = a.cx + (midX - a.cx) * k;
          py = a.cy;
        } else if (p.t < 0.65) {
          const k = (p.t - 0.35) / 0.3;
          px = midX;
          py = a.cy + (b.cy - a.cy) * k;
        } else {
          const k = (p.t - 0.65) / 0.35;
          px = midX + (b.cx - midX) * k;
          py = b.cy;
        }

        const isBoost = nodeStates[aIdx].mode === 'BOOST' || nodeStates[bIdx].mode === 'BOOST';
        ctx.fillStyle = isBoost ? theme.accent2 : theme.ok;
        ctx.beginPath();
        ctx.arc(px, py, isBoost ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Component blocks
      for (let i = 0; i < blueprint.nodes.length; i++) {
        const node = blueprint.nodes[i];
        const box = nodeBoxes[i];
        const st = nodeStates[i];
        const borderCol =
          st.mode === 'ISOLATED'
            ? theme.danger
            : st.mode === 'BOOST'
              ? theme.accent2
              : node.kind === 'sec'
                ? theme.ok
                : theme.accent;

        ctx.fillStyle = 'rgba(4, 11, 20, 0.9)';
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = st.mode === 'NOMINAL' ? 1.2 : 1.9;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.strokeRect(box.x, box.y, box.w, box.h);

        // Status LED dot
        ctx.fillStyle = borderCol;
        ctx.beginPath();
        ctx.arc(box.x + 8, box.y + 9, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 8.5px monospace';
        ctx.fillStyle = theme.text;
        ctx.fillText(node.label, box.x + 14, box.y + 12);

        ctx.font = '8px monospace';
        ctx.fillStyle = theme.textDim;
        ctx.fillText(node.sub, box.x + 7, box.y + 24);

        // Micro utilization bar
        const barW = box.w - 14;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(box.x + 7, box.y + box.h - 7, barW, 3);
        ctx.fillStyle = borderCol;
        ctx.fillRect(box.x + 7, box.y + box.h - 7, barW * st.load, 3);
      }

      ctx.restore();

      // Swooping vertical laser wipe during transition
      if (transitionT < 1) {
        const sweepX = ease * width + swoopOffsetX * 0.2;
        const grad = ctx.createLinearGradient(sweepX - 28, 0, sweepX + 4, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, theme.accent);
        ctx.save();
        ctx.globalAlpha = (1 - transitionT) * 0.85;
        ctx.fillStyle = grad;
        ctx.fillRect(sweepX - 28, 0, 32, height);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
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
