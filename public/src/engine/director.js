import { randomHub, randomTraceRoute } from '../data/worldMap.js';

export class Director {
  constructor({ backdrop, windowManager, overlays, promptPopups = null, registry, onAction = () => {} }) {
    this.backdrop = backdrop;
    this.globe = backdrop.globe;
    this.windowManager = windowManager;
    this.overlays = overlays;
    this.promptPopups = promptPopups;
    this.registry = registry;
    this.onAction = onAction;

    this.mode = 'auto'; // 'auto' | 'hyper' | 'manual'
    this.lastUserActionAt = 0;
    this.nextEventTimer = 4.5;
    this.eventCounter = 0;
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'hyper') {
      this.nextEventTimer = 1.2;
    } else if (mode === 'auto') {
      this.nextEventTimer = 5.0;
    }
  }

  recordUserActivity() {
    this.lastUserActionAt = performance.now();
  }

  update(dt) {
    if (this.mode === 'manual') return;

    this.nextEventTimer -= dt;
    if (this.nextEventTimer > 0) return;

    const isHyper = this.mode === 'hyper';
    this.nextEventTimer = isHyper ? 3.0 + Math.random() * 2.2 : 6.0 + Math.random() * 4.0;

    const sinceUser = (performance.now() - this.lastUserActionAt) / 1000;
    if (!isHyper && sinceUser < 9.0) {
      return;
    }

    this.triggerNextScene();
  }

  triggerNextScene() {
    this.eventCounter++;
    const roll = Math.random();
    const isGlobeActive = this.backdrop.activeSceneId === 'globe';

    if (roll < 0.24) {
      this.swapWindow();
    } else if (roll < 0.34) {
      this.windowManager.randomizeWorkspace();
      this.onAction('WORKSPACE SHUFFLED // DEPLOYING NEW SCREENS');
    } else if (roll < 0.52 && this.promptPopups && !this.promptPopups.isOpen()) {
      const scenario = this.promptPopups.showPrompt();
      if (scenario) {
        this.onAction(`INCOMING REQUEST // ${scenario.code} (${scenario.severity})`);
      }
    } else if (roll < 0.64) {
      this.windowManager.notifyAll('graphic:cycle', {});
      this.onAction('MORPHING TELEMETRY SCHEMATICS & ANALYTICS');
    } else if (roll < 0.74 && isGlobeActive) {
      const scenes = ['matrixRain', 'neuralField', 'warpTunnel', 'orbitalRadar', 'firewallMesh'];
      const chosen = scenes[Math.floor(Math.random() * scenes.length)];
      this.backdrop.playTemporaryScene(chosen, {
        durationSec: 5.5,
        title: `AUTONOMOUS // ${chosen.toUpperCase()}`,
      });
      this.onAction(`AUTONOMOUS SEQUENCE // ${chosen.toUpperCase()}`);
    } else if (roll < 0.85 && isGlobeActive) {
      const chain = randomTraceRoute(4 + Math.floor(Math.random() * 2));
      this.globe.launchTrace(chain);
      this.overlays.showBanner(
        'QUANTUM TRACE',
        `${chain[0].code} -> ${chain[chain.length - 1].code} // ${chain.length - 1} HOPS`,
        'accent'
      );
      this.onAction(`TRACE CORRIDOR ${chain[0].code} -> ${chain[chain.length - 1].code}`);
    } else if (roll < 0.94 && isGlobeActive) {
      const hub = randomHub();
      this.globe.flyToTarget(hub, 2.7 + Math.random() * 0.7, 6.2);
      this.overlays.showBanner('SATELLITE LOCK', `${hub.name} // ${hub.ip}`, 'accent');
      this.onAction(`ORBITAL LOCK ${hub.code} (${hub.region})`);
    } else if (roll < 0.98) {
      this.backdrop.triggerSurge(4.5);
      this.windowManager.notifyAll('surge:start', {});
      this.overlays.showBanner('TELEMETRY SURGE', 'BANDWIDTH ALLOCATION +180%', 'ok', 2800);
      this.onAction('PHOTONIC UPLINK SURGE ACTIVE');
    } else if (isGlobeActive) {
      this.globe.resetView();
      this.onAction('ORBITAL OVERVIEW RESTORED');
    }
  }

  swapWindow() {
    const isWide = window.innerWidth >= 960;
    const maxOpen = isWide ? 5 : 3;

    if (this.windowManager.getOpenCount() >= maxOpen) {
      this.windowManager.closeOldestUnpinned();
    }

    const allTypes = Object.keys(this.registry);
    const openTypes = new Set(
      allTypes.filter((t) => this.windowManager.getWindowsByType(t).length > 0)
    );
    const candidates = allTypes.filter((t) => !openTypes.has(t));
    const pool = candidates.length > 0 ? candidates : allTypes;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const win = this.windowManager.openWindow(chosen);
    if (win) {
      this.onAction(`SPAWNED MODULE // ${this.registry[chosen].title}`);
    }
  }
}
