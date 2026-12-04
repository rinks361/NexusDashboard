import { SoundEngine } from './sound.js';

export class OverlayManager {
  constructor(overlayRoot, bannerEls, onEvent = () => {}) {
    this.root = overlayRoot;
    this.bannerEls = bannerEls;
    this.onEvent = onEvent;
    this.bannerTimer = null;
    this.activeModal = null;
    this.decryptState = null;
    this.breachTimeout = null;
  }

  showBanner(title, subtitle = '', tone = 'accent', durationMs = 3600) {
    const { el, tagEl, titleEl, subEl } = this.bannerEls;
    tagEl.textContent = tone === 'danger' ? 'ALERT // SEC' : tone === 'ok' ? 'SYS // OK' : 'OPS // EVENT';
    titleEl.textContent = title;
    subEl.textContent = subtitle;

    el.classList.remove('hidden', 'tone-danger', 'tone-ok');
    if (tone === 'danger') el.classList.add('tone-danger');
    if (tone === 'ok') el.classList.add('tone-ok');

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, durationMs);
  }

  closeModal() {
    if (this.decryptState?.interval) {
      clearInterval(this.decryptState.interval);
    }
    this.decryptState = null;
    this.root.innerHTML = '';
    this.activeModal = null;
  }

  hasActiveModal() {
    return Boolean(this.activeModal);
  }

  boostDecrypt(amount = 7) {
    if (!this.decryptState || this.decryptState.done) return false;
    this.decryptState.progress = Math.min(100, this.decryptState.progress + amount);
    this.renderDecryptProgress();
    SoundEngine.decryptTick();
    return true;
  }

  openDecryptModal(targetLabel = 'SECTOR 0x7F // QUANTUM PAYLOAD') {
    this.closeModal();
    this.activeModal = 'decrypt';

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-card" role="dialog" aria-label="Payload Decryption">
        <div class="modal-head">
          <span class="modal-title">CIPHER // LIVE DECRYPTION</span>
          <button class="modal-close" type="button">ESC / CLOSE</button>
        </div>
        <div style="font-size:11px;color:var(--text-dim)">TARGET: <strong style="color:var(--accent-2)">${targetLabel}</strong></div>
        <div class="decrypt-grid-wrap">
          <div class="decrypt-ring-box">
            <svg viewBox="0 0 120 120" width="120" height="120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="6"/>
              <circle class="decrypt-ring-arc" cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" stroke-width="6"
                stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="314.16"
                transform="rotate(-90 60 60)"/>
            </svg>
            <div class="decrypt-ring-pct">0%</div>
          </div>
          <div class="decrypt-matrix"></div>
        </div>
        <div class="decrypt-status">
          <span>HASHRATE: <strong class="decrypt-rate" style="color:var(--accent)">84.2 TH/s</strong></span>
          <span>TAP OR PRESS KEYS TO ACCELERATE</span>
        </div>
        <div class="decrypt-footer"></div>
      </div>
    `;

    this.root.appendChild(backdrop);

    const matrixEl = backdrop.querySelector('.decrypt-matrix');
    const arcEl = backdrop.querySelector('.decrypt-ring-arc');
    const pctEl = backdrop.querySelector('.decrypt-ring-pct');
    const rateEl = backdrop.querySelector('.decrypt-rate');
    const footerEl = backdrop.querySelector('.decrypt-footer');

    const totalCols = 6;
    const totalRows = 5;
    const hexPool = '0123456789ABCDEF';
    const randCell = () =>
      hexPool[Math.floor(Math.random() * 16)] +
      hexPool[Math.floor(Math.random() * 16)] +
      hexPool[Math.floor(Math.random() * 16)] +
      hexPool[Math.floor(Math.random() * 16)];

    const lockedWords = ['AUTH', '4096', 'SYNC', 'KEY!', 'RING', 'PASS'];

    this.decryptState = {
      progress: 8,
      done: false,
      interval: null,
    };

    const updateMatrix = (lockedCols) => {
      let html = '';
      for (let r = 0; r < totalRows; r++) {
        html += '<div class="decrypt-row">';
        for (let c = 0; c < totalCols; c++) {
          const isLocked = c < lockedCols;
          const val = isLocked ? `${lockedWords[c]}${r}` : randCell();
          html += `<span class="decrypt-cell ${isLocked ? 'locked' : ''}">${val}</span>`;
        }
        html += '</div>';
      }
      matrixEl.innerHTML = html;
    };

    this.renderDecryptProgress = () => {
      if (!this.decryptState) return;
      const pct = Math.round(this.decryptState.progress);
      const offset = 314.16 * (1 - pct / 100);
      arcEl.style.strokeDashoffset = String(offset);
      pctEl.textContent = `${pct}%`;
      rateEl.textContent = `${(72 + Math.random() * 58).toFixed(1)} TH/s`;

      const lockedCols = Math.floor((pct / 100) * totalCols);
      updateMatrix(lockedCols);

      if (pct >= 100 && !this.decryptState.done) {
        this.decryptState.done = true;
        clearInterval(this.decryptState.interval);
        arcEl.style.stroke = 'var(--ok)';
        pctEl.style.color = 'var(--ok)';
        footerEl.innerHTML = `<div class="access-granted-banner">ACCESS GRANTED // OVERRIDE VERIFIED</div>`;
        SoundEngine.accessGranted();
        this.onEvent('decrypt:done', { target: targetLabel });
        this.showBanner('ACCESS GRANTED', targetLabel, 'ok', 3200);
        setTimeout(() => {
          if (this.activeModal === 'decrypt') this.closeModal();
        }, 1600);
      }
    };

    backdrop.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) {
        this.closeModal();
      } else if (!e.target.closest('.modal-close')) {
        this.boostDecrypt(9);
      }
    });

    this.renderDecryptProgress();
    this.decryptState.interval = setInterval(() => {
      if (!this.decryptState || this.decryptState.done) return;
      this.decryptState.progress = Math.min(100, this.decryptState.progress + 3.8);
      this.renderDecryptProgress();
    }, 95);
  }

  triggerBreachEffect() {
    document.body.classList.add('breach-active');
    SoundEngine.alertPulse();
    this.showBanner('BREACH DETECTED', 'ANOMALOUS VECTOR // DEPLOYING FIREWALL', 'danger', 3800);
    this.onEvent('breach:start', {});

    if (this.breachTimeout) clearTimeout(this.breachTimeout);
    this.breachTimeout = setTimeout(() => {
      document.body.classList.remove('breach-active');
      this.onEvent('breach:end', {});
      this.showBanner('CONTAINMENT COMPLETE', 'THREAT VECTOR NEUTRALIZED', 'ok', 3000);
    }, 3800);
  }

  async openConnectModal() {
    this.closeModal();
    this.activeModal = 'connect';

    const isHostedHttps = window.location.protocol === 'https:';
    const hostedUrl = window.location.href.split('#')[0].split('?')[0];

    let info = {
      localUrl: window.location.origin,
      lanUrls: [],
      hostname: 'LOCAL-PC',
    };

    if (!isHostedHttps) {
      try {
        const res = await fetch('/api/network-info');
        if (res.ok) info = await res.json();
      } catch {
        // Fallback to origin
      }
    }

    if (this.activeModal !== 'connect') return;

    const urlRowsHtml = isHostedHttps
      ? `
        <div class="lan-url-row">
          <div>
            <div class="lan-url-code">${hostedUrl}</div>
            <div class="lan-iface">Hosted HTTPS // Offline PWA Enabled</div>
          </div>
          <button class="win-chip copy-btn" data-url="${hostedUrl}">COPY</button>
        </div>`
      : info.lanUrls && info.lanUrls.length > 0
        ? info.lanUrls
            .map(
              (entry) => `
            <div class="lan-url-row">
              <div>
                <div class="lan-url-code">${entry.url}</div>
                <div class="lan-iface">Interface: ${entry.iface}</div>
              </div>
              <button class="win-chip copy-btn" data-url="${entry.url}">COPY</button>
            </div>`
            )
            .join('')
        : `<div class="lan-url-row"><span class="lan-url-code">${info.localUrl}</span></div>`;

    const modalTitle = isHostedHttps
      ? 'CONNECT IPAD PRO // HOSTED HTTPS'
      : 'CONNECT IPAD PRO // LOCAL WI-FI';

    const introText = isHostedHttps
      ? 'Running over HTTPS with offline Service Worker caching. Save to your iPad Pro Home Screen to run fullscreen anytime (no laptop needed):'
      : 'Keep this Windows laptop running <strong style="color:var(--text)">START-SERVER.bat</strong> on the same Wi-Fi network as your iPad Pro, then open one of these URLs in Safari:';

    const firstStep = isHostedHttps
      ? 'Open the HTTPS URL above in <strong>Safari</strong> on your iPad Pro.'
      : 'Open the LAN URL above in <strong>Safari</strong> on your iPad Pro.';

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-card" role="dialog" aria-label="Connect iPad Pro">
        <div class="modal-head">
          <span class="modal-title">${modalTitle}</span>
          <button class="modal-close" type="button">CLOSE</button>
        </div>
        <div style="font-size:11px;color:var(--text-dim)">${introText}</div>
        <div style="display:flex;flex-direction:column;gap:6px">${urlRowsHtml}</div>
        <ol class="info-list">
          <li>${firstStep}</li>
          <li>Tap the <strong>Share</strong> icon, then select <strong>Add to Home Screen</strong>.</li>
          <li>Launch <strong>NEXUS OS</strong> from your Home Screen for borderless fullscreen mode.</li>
        </ol>
        <div class="modal-title" style="font-size:11px;margin-top:2px">INTERACTIVE CONTROLS</div>
        <div class="shortcut-grid">
          <div class="shortcut-item"><span>Rotate / Pinch Globe</span><kbd>1-2 FINGERS</kbd></div>
          <div class="shortcut-item"><span>Lock onto Hub</span><kbd>TAP BEACON</kbd></div>
          <div class="shortcut-item"><span>Fake Hacker Typing</span><kbd>ANY KEY / TYPE</kbd></div>
          <div class="shortcut-item"><span>Run Terminal Cmd</span><kbd>ENTER / EXEC</kbd></div>
          <div class="shortcut-item"><span>Switch Themes</span><kbd>ALT + 1..4</kbd></div>
          <div class="shortcut-item"><span>Reset Globe View</span><kbd>ESC / 2x TAP</kbd></div>
        </div>
      </div>
    `;

    this.root.appendChild(backdrop);

    backdrop.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.target === backdrop) this.closeModal();
    });

    backdrop.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = btn.dataset.url;
        try {
          await navigator.clipboard.writeText(url);
          btn.textContent = 'COPIED';
          SoundEngine.uiTap();
          setTimeout(() => {
            btn.textContent = 'COPY';
          }, 1500);
        } catch {
          btn.textContent = 'SELECT';
        }
      });
    });
  }
}
