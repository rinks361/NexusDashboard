import { ThemeManager } from '../engine/themeManager.js';
import { SoundEngine } from '../engine/sound.js';

const PREFIX_POOL = ['GW', 'IXP', 'CORE', 'AUTH', 'VAULT', 'DNS', 'SAT', 'EDGE', 'MESH', 'CIPH', 'AI', 'TOR', 'HSM', 'XDP', 'BGP'];

export function createNetworkTopologyWindow(container) {
  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw net-status">MESH // SYNCED</span>
      <div class="win-chip-group">
        <button class="win-chip btn-reshuffle">RESHUFFLE</button>
        <button class="win-chip warn btn-burst">PACKET BURST</button>
      </div>
    </div>
    <canvas class="win-canvas"></canvas>
  `;

  const canvas = container.querySelector('.win-canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = container.querySelector('.net-status');

  let width = 300;
  let height = 200;
  let elapsed = 0;
  let draggedNode = null;
  let selectedNodeId = 0;

  let nodes = [];
  let edges = [];
  const packets = [];
  const waves = [];

  function buildMesh() {
    const count = 10 + Math.floor(Math.random() * 6);
    const layoutStyle = Math.floor(Math.random() * 3);
    const shuffledPrefixes = [...PREFIX_POOL].sort(() => Math.random() - 0.5);

    nodes = Array.from({ length: count }, (_, i) => {
      const label = `${shuffledPrefixes[i % shuffledPrefixes.length]}-${Math.floor(1 + Math.random() * 9)}`;
      let nx;
      let ny;
      if (layoutStyle === 0) {
        const angle = (i / count) * Math.PI * 2;
        const ring = i % 3 === 0 ? 0.18 + Math.random() * 0.08 : 0.34 + Math.random() * 0.08;
        nx = 0.5 + Math.cos(angle) * ring;
        ny = 0.5 + Math.sin(angle) * ring;
      } else if (layoutStyle === 1) {
        const side = i < count / 2 ? 0.28 : 0.72;
        nx = side + (Math.random() - 0.5) * 0.28;
        ny = 0.18 + Math.random() * 0.64;
      } else {
        nx = 0.14 + Math.random() * 0.72;
        ny = 0.16 + Math.random() * 0.68;
      }
      return { id: i, label, nx, ny, pulse: 0 };
    });

    edges = [];
    for (let i = 0; i < count; i++) {
      edges.push([i, (i + 1) % count]);
      edges.push([i, (i + 2 + (i % 3)) % count]);
    }
    packets.length = 0;
    for (let i = 0; i < 10; i++) {
      const [a, b] = edges[Math.floor(Math.random() * edges.length)];
      spawnPacket(a, b, false);
    }
    selectedNodeId = 0;
    statusEl.textContent = `MESH // ${count} NODES SYNCED`;
  }

  function spawnPacket(fromId, toId, hot = false) {
    packets.push({
      fromId,
      toId,
      t: 0,
      speed: hot ? 1.65 : 0.8 + Math.random() * 0.5,
      hot,
    });
  }

  function pulseNode(nodeId) {
    const node = nodes[nodeId];
    if (!node) return;
    selectedNodeId = nodeId;
    node.pulse = 1.0;
    waves.push({ x: node.nx * width, y: node.ny * height, age: 0 });
    statusEl.textContent = `${node.label} // ${(120 + Math.random() * 820).toFixed(0)} pkt/s`;

    for (const [a, b] of edges) {
      if (a === nodeId) spawnPacket(a, b, true);
      else if (b === nodeId) spawnPacket(b, a, true);
    }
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

    let hit = null;
    let bestD = 26;
    for (const node of nodes) {
      const d = Math.hypot(node.nx * width - px, node.ny * height - py);
      if (d < bestD) {
        bestD = d;
        hit = node;
      }
    }

    if (hit) {
      draggedNode = hit;
      canvas.setPointerCapture(e.pointerId);
      pulseNode(hit.id);
      SoundEngine.uiTap();
    } else {
      pulseNode(Math.floor(Math.random() * nodes.length));
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!draggedNode) return;
    const rect = canvas.getBoundingClientRect();
    draggedNode.nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / Math.max(1, width)));
    draggedNode.ny = Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / Math.max(1, height)));
  });

  const endDrag = () => {
    draggedNode = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  container.querySelector('.btn-burst').addEventListener('click', (e) => {
    e.stopPropagation();
    pulseNode(Math.floor(Math.random() * nodes.length));
    SoundEngine.uiTap();
  });

  container.querySelector('.btn-reshuffle').addEventListener('click', (e) => {
    e.stopPropagation();
    buildMesh();
    SoundEngine.targetLock();
  });

  buildMesh();
  resize();

  return {
    onResize: resize,
    onGlobalEvent(eventName) {
      if (eventName === 'surge:start' || eventName === 'globe:trace-hop') {
        pulseNode(Math.floor(Math.random() * nodes.length));
      } else if (eventName === 'graphic:cycle') {
        buildMesh();
      }
    },
    update(dt) {
      elapsed += dt;

      // Subtle floating drift on non-dragged nodes
      for (const node of nodes) {
        if (node === draggedNode) continue;
        node.nx = Math.max(0.08, Math.min(0.92, node.nx + Math.sin(elapsed * 0.9 + node.id) * 0.00045));
        node.ny = Math.max(0.1, Math.min(0.9, node.ny + Math.cos(elapsed * 0.8 + node.id * 1.7) * 0.00045));
        node.pulse = Math.max(0, node.pulse - dt * 1.5);
      }

      for (let i = packets.length - 1; i >= 0; i--) {
        packets[i].t += packets[i].speed * dt;
        if (packets[i].t >= 1) {
          if (!packets[i].hot) {
            const [a, b] = edges[Math.floor(Math.random() * edges.length)];
            packets[i].fromId = Math.random() > 0.5 ? a : b;
            packets[i].toId = packets[i].fromId === a ? b : a;
            packets[i].t = 0;
          } else {
            packets.splice(i, 1);
          }
        }
      }

      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].age += dt;
        if (waves[i].age > 0.9) waves.splice(i, 1);
      }

      this.render();
    },
    render() {
      const theme = ThemeManager.getTheme();
      ctx.clearRect(0, 0, width, height);

      // Edges
      ctx.lineWidth = 1;
      for (const [aId, bId] of edges) {
        const a = nodes[aId];
        const b = nodes[bId];
        const isSelectedEdge = aId === selectedNodeId || bId === selectedNodeId;
        ctx.strokeStyle = isSelectedEdge ? theme.accent : theme.wireFront;
        ctx.globalAlpha = isSelectedEdge ? 0.68 : 0.36;
        ctx.beginPath();
        ctx.moveTo(a.nx * width, a.ny * height);
        ctx.lineTo(b.nx * width, b.ny * height);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Packets
      for (const pkt of packets) {
        const a = nodes[pkt.fromId];
        const b = nodes[pkt.toId];
        const x = (a.nx + (b.nx - a.nx) * pkt.t) * width;
        const y = (a.ny + (b.ny - a.ny) * pkt.t) * height;
        ctx.fillStyle = pkt.hot ? theme.accent2 : theme.ok;
        ctx.beginPath();
        ctx.arc(x, y, pkt.hot ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shockwaves
      for (const w of waves) {
        const prog = w.age / 0.9;
        ctx.strokeStyle = theme.accent2;
        ctx.globalAlpha = 1 - prog;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, 8 + prog * 46, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Nodes
      ctx.font = '8.5px monospace';
      ctx.textAlign = 'center';
      for (const node of nodes) {
        const x = node.nx * width;
        const y = node.ny * height;
        const active = node.id === selectedNodeId || node.pulse > 0.1;

        ctx.fillStyle = active ? theme.accent2 : theme.bg;
        ctx.strokeStyle = active ? theme.accent2 : theme.accent;
        ctx.lineWidth = active ? 2 : 1.3;
        ctx.beginPath();
        ctx.arc(x, y, active ? 6.5 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? theme.accent2 : theme.textDim;
        ctx.fillText(node.label, x, y + 15);
      }
    },
    destroy() {},
  };
}
