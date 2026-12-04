import { randomHub, randomTraceRoute } from './data/worldMap.js';
import { ThemeManager } from './engine/themeManager.js';
import { SoundEngine } from './engine/sound.js';
import { GlobeEngine } from './engine/globeCanvas.js';
import { WindowManager } from './engine/windowManager.js';
import { OverlayManager } from './engine/overlays.js';
import { PromptPopupManager } from './engine/promptPopups.js';
import { Director } from './engine/director.js';
import { WINDOW_REGISTRY } from './windows/registry.js';

function formatClock(date) {
  return date.toISOString().slice(11, 19);
}

function formatDuration(secTotal) {
  const s = Math.floor(secTotal);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function bootstrap() {
  // Optional offline PWA service worker (only when supported securely)
  if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Prevent Safari pinch-zoom on the page chrome
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  const globeCanvas = document.getElementById('globe-canvas');
  const windowLayer = document.getElementById('window-layer');
  const popupLayer = document.getElementById('popup-layer');
  const overlayRoot = document.getElementById('overlay-root');

  const utcEl = document.getElementById('utc-clock');
  const metEl = document.getElementById('met-clock');
  const tickerEl = document.getElementById('op-ticker');
  const statCpuEl = document.getElementById('stat-cpu');
  const statMemEl = document.getElementById('stat-mem');
  const statNetEl = document.getElementById('stat-net');

  const overlays = new OverlayManager(
    overlayRoot,
    {
      el: document.getElementById('hud-banner'),
      tagEl: document.getElementById('banner-tag'),
      titleEl: document.getElementById('banner-title'),
      subEl: document.getElementById('banner-sub'),
    },
    (eventName, payload) => handleGlobalEvent(eventName, payload)
  );

  let windowManager;
  let director;
  let promptPopups;

  const globe = new GlobeEngine(globeCanvas, (eventName, payload) => {
    handleGlobalEvent(eventName, payload);
  });

  windowManager = new WindowManager(windowLayer, WINDOW_REGISTRY, (eventName, payload) => {
    handleGlobalEvent(eventName, payload);
  });

  promptPopups = new PromptPopupManager(popupLayer, {
    onAction: (action, scenario) => executeTechnobabbleEffect(action, scenario),
    onResolve: (info) => handleGlobalEvent('popup:resolved', info),
  });

  director = new Director({
    globe,
    windowManager,
    overlays,
    promptPopups,
    registry: WINDOW_REGISTRY,
    onAction: (msg) => {
      tickerEl.textContent = msg;
    },
  });

  function handleGlobalEvent(eventName, payload) {
    if (eventName === 'user:interact') {
      director.recordUserActivity();
      return;
    }

    windowManager.notifyAll(eventName, payload);

    if (eventName === 'globe:target-locked' && payload?.hub) {
      tickerEl.textContent = `TARGET LOCKED // ${payload.hub.code} (${payload.hub.name})`;
      overlays.showBanner('TARGET ACQUIRED', `${payload.hub.code} // ${payload.hub.ip}`, 'accent', 3200);
    } else if (eventName === 'logs:trigger-trace') {
      triggerGlobalTrace();
    } else if (eventName === 'hex:sector-unlocked') {
      overlays.showBanner('SECTOR DECRYPTED', 'HEX MEMORY BLOCK VERIFIED', 'ok', 2800);
    }
  }

  function ensureCodeTerminal() {
    let terminals = windowManager.getWindowsByType('codeTerminal');
    if (terminals.length === 0) {
      const win = windowManager.openWindow('codeTerminal');
      if (win) terminals = [win];
    }
    return terminals[0];
  }

  function triggerGlobalTrace() {
    director.recordUserActivity();
    const chain = randomTraceRoute(5);
    globe.launchTrace(chain);
    overlays.showBanner(
      'GLOBAL TRACE ACTIVE',
      `${chain[0].code} -> ${chain[chain.length - 1].code}`,
      'accent',
      3800
    );
    tickerEl.textContent = `ACTIVE TRACE // ${chain.map((h) => h.code).join(' > ')}`;
  }

  function triggerSatLock() {
    director.recordUserActivity();
    const hub = randomHub(globe.lockedTarget?.id);
    globe.flyToTarget(hub, 2.85, 7.0);
  }

  function triggerDecrypt() {
    director.recordUserActivity();
    const label = globe.lockedTarget
      ? `${globe.lockedTarget.code} // ${globe.lockedTarget.ip}`
      : 'SECTOR 0x7F // QUANTUM PAYLOAD';
    overlays.openDecryptModal(label);
    SoundEngine.uiTap();
  }

  function triggerSurge() {
    director.recordUserActivity();
    globe.triggerSurge(5.5);
    windowManager.notifyAll('surge:start', {});
    overlays.showBanner('NETWORK SURGE', 'ROUTING BANDWIDTH +220% // ALL CHANNELS', 'ok', 3000);
    tickerEl.textContent = 'HIGH-THROUGHPUT SURGE // MULTI-VECTOR BURST';
    SoundEngine.targetLock();
  }

  function executeTechnobabbleEffect(action, scenario) {
    director.recordUserActivity();
    const effect = action?.effect || '';
    tickerEl.textContent = `${scenario?.code || 'REQ'} // ${action.responseText}`;

    if (effect === 'trace') {
      triggerGlobalTrace();
    } else if (effect === 'satlock') {
      triggerSatLock();
    } else if (effect === 'decrypt') {
      triggerDecrypt();
    } else if (effect === 'surge') {
      triggerSurge();
    } else if (effect === 'breach') {
      overlays.triggerBreachEffect();
    } else if (effect === 'exec') {
      const term = ensureCodeTerminal();
      term?.instance?.executeCommand();
    } else if (effect === 'cycle-graphics') {
      windowManager.notifyAll('graphic:cycle', {});
      overlays.showBanner('GRAPHICS MORPH', action.responseText, 'ok', 2800);
    } else if (effect === 'reseed-hex') {
      windowManager.notifyAll('hex:reseed', {});
      overlays.showBanner('ENCLAVE RE-SEED', action.responseText, 'ok', 2800);
    } else if (effect.startsWith('spawn:')) {
      const winType = effect.slice('spawn:'.length);
      const existing = windowManager.getWindowsByType(winType);
      if (existing.length > 0) {
        windowManager.focusWindow(existing[0].id);
      } else {
        windowManager.openWindow(winType);
      }
      overlays.showBanner('MODULE DEPLOYED', action.responseText, 'accent', 2800);
    }
  }

  // ---------------- TOP HUD WIRING ----------------
  const directorBtns = document.querySelectorAll('[data-director]');
  directorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.director;
      director.setMode(mode);
      directorBtns.forEach((b) => b.classList.toggle('active', b === btn));
      SoundEngine.uiTap();
      tickerEl.textContent = `DIRECTOR MODE -> ${mode.toUpperCase()}`;
    });
  });

  const themeBtns = document.querySelectorAll('[data-theme-btn]');
  function syncThemeButtons() {
    const activeId = ThemeManager.getThemeId();
    themeBtns.forEach((b) => b.classList.toggle('active', b.dataset.themeBtn === activeId));
  }
  syncThemeButtons();
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = ThemeManager.setTheme(btn.dataset.themeBtn);
      syncThemeButtons();
      SoundEngine.uiTap();
      tickerEl.textContent = `VISUAL PROFILE -> ${t.name}`;
    });
  });

  const sfxBtn = document.getElementById('btn-sfx');
  sfxBtn.addEventListener('click', () => {
    const on = SoundEngine.toggle();
    sfxBtn.textContent = on ? 'SFX: ON' : 'SFX: OFF';
    sfxBtn.classList.toggle('active', on);
    sfxBtn.setAttribute('aria-pressed', String(on));
  });

  document.getElementById('btn-connect').addEventListener('click', () => {
    SoundEngine.uiTap();
    overlays.openConnectModal();
  });

  const zenBtn = document.getElementById('btn-zen');
  zenBtn.addEventListener('click', () => {
    const active = document.body.classList.toggle('zen-mode');
    zenBtn.classList.toggle('active', active);
    zenBtn.setAttribute('aria-pressed', String(active));
    SoundEngine.uiTap();
  });

  // ---------------- BOTTOM DOCK WIRING ----------------
  document.getElementById('macro-trace').addEventListener('click', triggerGlobalTrace);
  document.getElementById('macro-satlock').addEventListener('click', triggerSatLock);
  document.getElementById('macro-decrypt').addEventListener('click', triggerDecrypt);
  document.getElementById('macro-surge').addEventListener('click', triggerSurge);
  document.getElementById('macro-breach').addEventListener('click', () => {
    director.recordUserActivity();
    overlays.triggerBreachEffect();
  });
  document.getElementById('macro-prompt').addEventListener('click', () => {
    director.recordUserActivity();
    const scenario = promptPopups.showPrompt();
    if (scenario) tickerEl.textContent = `OPERATOR PROMPT // ${scenario.code}`;
  });

  document.getElementById('macro-layout').addEventListener('click', () => {
    director.recordUserActivity();
    const mode = windowManager.arrange();
    SoundEngine.uiTap();
    tickerEl.textContent = `WINDOW LAYOUT -> ${mode.toUpperCase()}`;
  });

  document.getElementById('macro-shuffle').addEventListener('click', () => {
    director.recordUserActivity();
    windowManager.randomizeWorkspace();
    SoundEngine.targetLock();
    tickerEl.textContent = 'WORKSPACE SHUFFLED // DEPLOYING NEW MODULES';
  });

  document.getElementById('macro-type').addEventListener('click', () => {
    director.recordUserActivity();
    const term = ensureCodeTerminal();
    term?.instance?.injectTypingBurst(14);
    SoundEngine.keyClick();
  });

  document.getElementById('macro-reset').addEventListener('click', () => {
    director.recordUserActivity();
    globe.resetView();
    SoundEngine.uiTap();
  });

  // Spawn Window Popover
  const spawnMenu = document.getElementById('spawn-menu');
  const spawnToggle = document.getElementById('macro-spawn-toggle');

  for (const spec of Object.values(WINDOW_REGISTRY)) {
    const item = document.createElement('button');
    item.className = 'spawn-item';
    item.innerHTML = `
      <span class="spawn-item-title">${spec.title}</span>
      <span class="spawn-item-desc">${spec.shortDesc}</span>
    `;
    item.addEventListener('click', () => {
      director.recordUserActivity();
      windowManager.openWindow(spec.type);
      spawnMenu.classList.add('hidden');
      spawnToggle.setAttribute('aria-expanded', 'false');
    });
    spawnMenu.appendChild(item);
  }

  const randBtn = document.createElement('button');
  randBtn.className = 'spawn-randomize-btn';
  randBtn.textContent = 'RANDOMIZE WORKSPACE // SWOOP NEW MODULES';
  randBtn.addEventListener('click', () => {
    director.recordUserActivity();
    windowManager.randomizeWorkspace();
    spawnMenu.classList.add('hidden');
    spawnToggle.setAttribute('aria-expanded', 'false');
    tickerEl.textContent = 'WORKSPACE RANDOMIZED // DEPLOYING NEW MODULES';
    SoundEngine.targetLock();
  });
  spawnMenu.appendChild(randBtn);

  spawnToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = spawnMenu.classList.contains('hidden');
    spawnMenu.classList.toggle('hidden', !willOpen);
    spawnToggle.setAttribute('aria-expanded', String(willOpen));
    SoundEngine.uiTap();
  });

  document.addEventListener('pointerdown', (e) => {
    if (
      !spawnMenu.classList.contains('hidden') &&
      !e.target.closest('#macro-spawn-toggle') &&
      !e.target.closest('#spawn-menu')
    ) {
      spawnMenu.classList.add('hidden');
      spawnToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // ---------------- GLOBAL KEYBOARD HACKER TYPING ----------------
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (overlays.hasActiveModal()) {
        overlays.closeModal();
      } else if (promptPopups.isOpen()) {
        promptPopups.dismiss();
      } else {
        globe.resetView();
      }
      return;
    }

    if (e.altKey) {
      const k = e.key.toLowerCase();
      if (k === '1') ThemeManager.setTheme('dark-ops');
      else if (k === '2') ThemeManager.setTheme('matrix');
      else if (k === '3') ThemeManager.setTheme('aerospace');
      else if (k === '4') ThemeManager.setTheme('red-alert');
      else if (k === 't') triggerGlobalTrace();
      else if (k === 'l') triggerSatLock();
      else if (k === 'd') triggerDecrypt();
      else if (k === 'b') overlays.triggerBreachEffect();
      else if (k === 'p') {
        const scenario = promptPopups.showPrompt();
        if (scenario) tickerEl.textContent = `OPERATOR PROMPT // ${scenario.code}`;
      } else if (k === 'r') {
        windowManager.randomizeWorkspace();
        SoundEngine.targetLock();
        tickerEl.textContent = 'WORKSPACE SHUFFLED // DEPLOYING NEW MODULES';
      }
      syncThemeButtons();
      return;
    }

    if (e.ctrlKey || e.metaKey) return;

    director.recordUserActivity();

    if (overlays.hasActiveModal()) {
      overlays.boostDecrypt(8);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const term = ensureCodeTerminal();
      term?.instance?.executeCommand();
      return;
    }

    if (e.key.length === 1 || e.key === 'Tab' || e.key === 'Backspace') {
      if (e.key === 'Tab') e.preventDefault();
      const term = ensureCodeTerminal();
      term?.instance?.injectTypingBurst(6);
      SoundEngine.keyClick();
    }
  });

  // ---------------- INITIAL CHOREOGRAPHED WORKSPACE ----------------
  const isWide = window.innerWidth >= 960;
  const leadChoices = ['codeTerminal', 'systemDiagram', 'radarSweep'];
  const leadType = leadChoices[Math.floor(Math.random() * leadChoices.length)];
  const restPool = Object.keys(WINDOW_REGISTRY)
    .filter((t) => t !== leadType)
    .sort(() => Math.random() - 0.5);
  const startupCount = isWide ? 4 : 2;
  const startupModules = [leadType, ...restPool.slice(0, startupCount - 1)];

  startupModules.forEach((type, i) => {
    setTimeout(() => {
      windowManager.openWindow(type, { slotIndex: i, silent: true });
    }, i * 110);
  });

  setTimeout(() => {
    const chain = randomTraceRoute(4);
    globe.launchTrace(chain);
  }, 1400);

  setTimeout(() => {
    if (!promptPopups.isOpen() && !overlays.hasActiveModal()) {
      promptPopups.showPrompt();
    }
  }, 3000);

  // ---------------- RESIZE & MAIN LOOP ----------------
  window.addEventListener('resize', () => {
    globe.resize();
    windowManager.handleViewportResize();
  });

  let lastTime = performance.now();
  let missionSeconds = 0;
  let hudStatTimer = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    missionSeconds += dt;
    hudStatTimer += dt;

    globe.update(dt);
    globe.render();
    windowManager.tick(dt);
    promptPopups.update(dt);
    director.update(dt);

    if (hudStatTimer >= 0.45) {
      hudStatTimer = 0;
      utcEl.textContent = formatClock(new Date());
      metEl.textContent = formatDuration(missionSeconds);
      statCpuEl.textContent = `${Math.round(34 + Math.random() * 48)}%`;
      statMemEl.textContent = `${Math.round(52 + Math.random() * 26)}%`;
      statNetEl.textContent = `${(6.2 + Math.random() * 6.4).toFixed(1)}G`;
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

bootstrap();
