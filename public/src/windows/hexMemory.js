import { ASCII_TOKENS } from '../data/cyberCorpus.js';
import { SoundEngine } from '../engine/sound.js';

const HEX_CHARS = '0123456789ABCDEF';

function randHexByte() {
  return HEX_CHARS[Math.floor(Math.random() * 16)] + HEX_CHARS[Math.floor(Math.random() * 16)];
}

const ADDR_PREFIXES = ['0x7F', '0x8A', '0xDE', '0xC4', '0x40'];

export function createHexMemoryWindow(container, api) {
  const rowCount = 12;
  let basePrefix = ADDR_PREFIXES[Math.floor(Math.random() * ADDR_PREFIXES.length)];
  const shuffledTokens = [...ASCII_TOKENS].sort(() => Math.random() - 0.5);
  const rows = Array.from({ length: rowCount }, (_, i) => ({
    addr: `${basePrefix}${(0x40 + i * 16).toString(16).toUpperCase().padStart(2, '0')}`,
    bytes: Array.from({ length: 8 }, () => randHexByte()),
    ascii: shuffledTokens[i % shuffledTokens.length],
    locked: false,
  }));

  container.innerHTML = `
    <div class="win-subbar">
      <div class="hex-progress-wrap">
        <span class="tok-kw" style="font-size:9.5px">DECRYPT</span>
        <div class="hex-bar"><div class="hex-bar-fill"></div></div>
        <span class="tok-num hex-pct" style="font-size:9.5px">0%</span>
      </div>
      <button class="win-chip warn btn-purge">RE-SEED</button>
    </div>
    <div class="hex-grid"></div>
  `;

  const gridEl = container.querySelector('.hex-grid');
  const fillEl = container.querySelector('.hex-bar-fill');
  const pctEl = container.querySelector('.hex-pct');

  let timer = 0;

  function updateProgress() {
    const lockedCount = rows.filter((r) => r.locked).length;
    const pct = Math.round((lockedCount / rowCount) * 100);
    fillEl.style.width = `${pct}%`;
    pctEl.textContent = `${pct}%`;
    if (pct === 100) {
      pctEl.textContent = '100% OK';
      SoundEngine.accessGranted();
      api.emit('hex:sector-unlocked', {});
      setTimeout(reseedAll, 1400);
    }
  }

  function renderRow(idx) {
    const row = rows[idx];
    const rowEl = gridEl.children[idx];
    if (!rowEl) return;
    rowEl.classList.toggle('locked', row.locked);
    rowEl.querySelector('.hex-bytes').textContent = row.bytes.join(' ');
    rowEl.querySelector('.hex-ascii').textContent = row.locked
      ? row.ascii
      : row.bytes.slice(0, 4).map((b) => String.fromCharCode(33 + (parseInt(b, 16) % 90))).join('..');
  }

  function lockRow(idx) {
    if (idx < 0 || idx >= rowCount) return;
    if (!rows[idx].locked) {
      rows[idx].locked = true;
      renderRow(idx);
      updateProgress();
      SoundEngine.decryptTick();
    }
  }

  function reseedAll() {
    basePrefix = ADDR_PREFIXES[Math.floor(Math.random() * ADDR_PREFIXES.length)];
    const tokens = [...ASCII_TOKENS].sort(() => Math.random() - 0.5);
    for (let i = 0; i < rowCount; i++) {
      rows[i].addr = `${basePrefix}${(0x40 + i * 16).toString(16).toUpperCase().padStart(2, '0')}`;
      rows[i].ascii = tokens[i % tokens.length];
      rows[i].locked = false;
      rows[i].bytes = Array.from({ length: 8 }, () => randHexByte());
      renderRow(i);
    }
    updateProgress();
  }

  rows.forEach((row, idx) => {
    const div = document.createElement('div');
    div.className = 'hex-row';
    div.dataset.idx = String(idx);
    div.innerHTML = `
      <span class="hex-addr">${row.addr}</span>
      <span class="hex-bytes"></span>
      <span class="hex-ascii"></span>
    `;
    div.addEventListener('pointerdown', () => lockRow(idx));
    div.addEventListener('pointerenter', (e) => {
      if (e.buttons > 0) lockRow(idx);
    });
    gridEl.appendChild(div);
    renderRow(idx);
  });

  container.querySelector('.btn-purge').addEventListener('click', (e) => {
    e.stopPropagation();
    reseedAll();
    SoundEngine.uiTap();
  });

  updateProgress();

  return {
    onGlobalEvent(eventName) {
      if (eventName === 'hex:reseed') {
        reseedAll();
      }
    },
    update(dt) {
      timer += dt;
      if (timer >= 0.14) {
        timer = 0;
        for (let i = 0; i < rowCount; i++) {
          if (rows[i].locked) continue;
          const bIdx = Math.floor(Math.random() * 8);
          rows[i].bytes[bIdx] = randHexByte();
          renderRow(i);
        }
      }
    },
    destroy() {},
  };
}
