import { SoundEngine } from '../engine/sound.js';

const PROTOS = [
  { name: 'QUIC-3', cls: 'info' },
  { name: 'TLS1.3', cls: 'ok' },
  { name: 'BGP-Q', cls: 'warn' },
  { name: 'SAT-RX', cls: 'info' },
  { name: 'XDP-0', cls: 'ok' },
];

const SUITES = ['TLS_AES_256_GCM_SHA384', 'CHACHA20_POLY1305', 'ED448_KYBER1024', 'XDP_ZERO_COPY'];
const HEX = '0123456789ABCDEF';

function randHex(len) {
  let s = '0x';
  for (let i = 0; i < len; i++) s += HEX[Math.floor(Math.random() * 16)];
  return s;
}

function randIp() {
  return `${['198.51.100', '203.0.113', '192.0.2', '10.88.14'][Math.floor(Math.random() * 4)]}.${Math.floor(10 + Math.random() * 235)}`;
}

export function createPacketInspectorWindow(container, api) {
  let seq = 1040;
  let frozen = false;
  let pktTimer = 0;
  const packets = [];
  let selectedId = null;

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw dpi-rate">14.2k pkt/s // DPI ACTIVE</span>
      <button class="win-chip warn btn-freeze">FREEZE</button>
    </div>
    <div class="dpi-list"></div>
    <div class="dpi-detail"></div>
  `;

  const rateEl = container.querySelector('.dpi-rate');
  const freezeBtn = container.querySelector('.btn-freeze');
  const listEl = container.querySelector('.dpi-list');
  const detailEl = container.querySelector('.dpi-detail');

  function makePacket() {
    const proto = PROTOS[Math.floor(Math.random() * PROTOS.length)];
    return {
      id: ++seq,
      proto,
      src: randIp(),
      dst: randIp(),
      bytes: 128 + Math.floor(Math.random() * 1360),
      suite: SUITES[Math.floor(Math.random() * SUITES.length)],
      nonce: randHex(12),
      sig: randHex(8),
    };
  }

  function renderDetail(pkt) {
    if (!pkt) return;
    detailEl.innerHTML = `
      <div class="dpi-det-row"><span>FRAME #${pkt.id}</span><strong>${pkt.proto.name} // ${pkt.bytes}B</strong></div>
      <div class="dpi-det-row"><span>CIPHER</span><strong>${pkt.suite}</strong></div>
      <div class="dpi-det-row"><span>NONCE</span><strong>${pkt.nonce}</strong></div>
      <div class="dpi-det-row"><span>SIG_TAG</span><strong>${pkt.sig} [VERIFIED]</strong></div>
    `;
  }

  function selectPacket(pkt) {
    selectedId = pkt.id;
    renderDetail(pkt);
    for (const child of listEl.children) {
      child.classList.toggle('selected', Number(child.dataset.pktId) === selectedId);
    }
  }

  function pushPacket() {
    const pkt = makePacket();
    packets.push(pkt);
    if (packets.length > 24) packets.shift();

    const row = document.createElement('div');
    row.className = 'dpi-row';
    row.dataset.pktId = String(pkt.id);
    row.innerHTML = `
      <span class="dpi-id">#${pkt.id}</span>
      <span class="log-tag ${pkt.proto.cls}">${pkt.proto.name}</span>
      <span class="dpi-flow">${pkt.src} -> ${pkt.dst}</span>
      <span class="dpi-len">${pkt.bytes}B</span>
    `;
    row.addEventListener('click', () => {
      selectPacket(pkt);
      SoundEngine.uiTap();
      api.emit('packet:inspect', { pkt });
    });

    listEl.appendChild(row);
    while (listEl.children.length > 24) {
      listEl.removeChild(listEl.firstChild);
    }
    listEl.scrollTop = listEl.scrollHeight;

    if (!selectedId) selectPacket(pkt);
  }

  for (let i = 0; i < 8; i++) pushPacket();

  freezeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    frozen = !frozen;
    freezeBtn.textContent = frozen ? 'RESUME' : 'FREEZE';
    freezeBtn.classList.toggle('active', frozen);
    rateEl.textContent = frozen ? 'CAPTURE PAUSED // INSPECTING' : `${(11 + Math.random() * 9).toFixed(1)}k pkt/s // DPI ACTIVE`;
    SoundEngine.uiTap();
  });

  return {
    update(dt) {
      if (frozen) return;
      pktTimer += dt;
      if (pktTimer >= 0.55) {
        pktTimer = 0;
        pushPacket();
        rateEl.textContent = `${(11 + Math.random() * 9).toFixed(1)}k pkt/s // DPI ACTIVE`;
      }
    },
    destroy() {},
  };
}
