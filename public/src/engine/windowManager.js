import { SoundEngine } from './sound.js';

export class WindowManager {
  constructor(layerEl, registry, onEvent = () => {}) {
    this.layerEl = layerEl;
    this.registry = registry;
    this.onEvent = onEvent;

    this.windows = new Map();
    this.zCounter = 20;
    this.idSeq = 1;
    this.layoutMode = 'perimeter';
  }

  getWorkspaceBounds() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const top = 54;
    const bottom = 74;
    const padX = w >= 900 ? 14 : 10;
    return {
      left: padX,
      top,
      right: w - padX,
      bottom: h - bottom,
      width: Math.max(280, w - padX * 2),
      height: Math.max(220, h - top - bottom),
    };
  }

  computeSlotRect(slotIndex = 0) {
    const b = this.getWorkspaceBounds();
    const isWide = window.innerWidth >= 960;

    if (isWide) {
      const colW = Math.min(370, Math.max(280, Math.floor(b.width * 0.29)));
      const rowH = Math.max(200, Math.floor((b.height - 14) / 2));
      const slots = [
        { x: b.left, y: b.top, w: colW, h: rowH },
        { x: b.left, y: b.top + rowH + 14, w: colW, h: rowH },
        { x: b.right - colW, y: b.top, w: colW, h: rowH },
        { x: b.right - colW, y: b.top + rowH + 14, w: colW, h: rowH },
        { x: b.left + Math.floor(colW * 0.32), y: b.top + 26, w: Math.min(420, colW + 40), h: Math.min(280, rowH + 20) },
        { x: b.right - colW - Math.floor(colW * 0.25), y: b.bottom - rowH - 22, w: Math.min(420, colW + 30), h: rowH },
      ];
      return slots[slotIndex % slots.length];
    }

    // Portrait / narrow iPad split view
    const w = Math.min(b.width, Math.max(280, Math.floor(b.width * 0.9)));
    const h = Math.min(260, Math.floor((b.height - 16) * 0.42));
    const slots = [
      { x: b.left, y: b.top, w, h },
      { x: b.right - w, y: b.bottom - h, w, h },
      { x: b.left + 12, y: b.top + 38, w: Math.max(260, w - 24), h },
    ];
    return slots[slotIndex % slots.length];
  }

  computeOverlapRatio(a, b) {
    const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const inter = ix * iy;
    if (inter <= 0) return 0;
    const minArea = Math.max(1, Math.min(a.w * a.h, b.w * b.h));
    return inter / minArea;
  }

  pickFreeSlot() {
    const isWide = window.innerWidth >= 960;
    const maxSlots = isWide ? 4 : 2;
    const openWins = [...this.windows.values()].filter((w) => !w.closing);

    // 1. Prefer an unobstructed slot with near-zero overlap
    for (let i = 0; i < maxSlots; i++) {
      const candidate = this.computeSlotRect(i);
      const maxOverlap = openWins.reduce(
        (acc, w) => Math.max(acc, this.computeOverlapRatio(candidate, w.rect)),
        0
      );
      if (maxOverlap < 0.08) return candidate;
    }

    // 2. Otherwise pick the slot held by the oldest unpinned window (so covered window auto-closes cleanly)
    let bestSlot = this.computeSlotRect(0);
    let oldestTime = Infinity;
    for (let i = 0; i < maxSlots; i++) {
      const candidate = this.computeSlotRect(i);
      const coveringPinned = openWins.some(
        (w) => w.pinned && this.computeOverlapRatio(candidate, w.rect) > 0.25
      );
      if (coveringPinned) continue;

      let slotAge = Infinity;
      for (const w of openWins) {
        if (!w.pinned && this.computeOverlapRatio(candidate, w.rect) > 0.25) {
          slotAge = Math.min(slotAge, w.createdAt);
        }
      }
      if (slotAge < oldestTime) {
        oldestTime = slotAge;
        bestSlot = candidate;
      }
    }
    return bestSlot;
  }

  closeCoveredWindows(keepWin, threshold = 0.38) {
    if (this.layoutMode === 'cascade' || !keepWin) return;
    for (const other of this.windows.values()) {
      if (other.id === keepWin.id || other.closing || other.pinned) continue;
      if (this.computeOverlapRatio(keepWin.rect, other.rect) >= threshold) {
        this.closeWindow(other.id, false);
      }
    }
  }

  clampRect(rect) {
    const b = this.getWorkspaceBounds();
    const minW = 260;
    const minH = 180;
    const w = Math.max(minW, Math.min(rect.w, b.width));
    const h = Math.max(minH, Math.min(rect.h, b.height));
    const x = Math.max(b.left, Math.min(rect.x, b.right - w));
    const y = Math.max(b.top, Math.min(rect.y, b.bottom - h));
    return { x, y, w, h };
  }

  openWindow(type, opts = {}) {
    const spec = this.registry[type];
    if (!spec) return null;

    const id = `win-${this.idSeq++}`;
    const rawRect = opts.rect || (opts.slotIndex !== undefined ? this.computeSlotRect(opts.slotIndex) : this.pickFreeSlot());
    const rect = this.clampRect(rawRect);
    const swoopDir = this.computeSwoopDirection(rect);

    const el = document.createElement('section');
    el.className = `ops-window ${swoopDir}`;
    el.dataset.winId = id;
    el.dataset.winType = type;

    el.innerHTML = `
      <div class="win-swoop-flash"></div>
      <header class="win-header">
        <div class="win-title-wrap">
          <span class="win-led"></span>
          <span class="win-title">${spec.title}</span>
        </div>
        <div class="win-controls">
          <button class="win-ctrl-btn pin" title="Pin window (prevent auto-close)">PIN</button>
          <button class="win-ctrl-btn max" title="Maximize / Restore">MAX</button>
          <button class="win-ctrl-btn close" title="Close window">X</button>
        </div>
      </header>
      <div class="win-body"></div>
      <div class="win-resize-handle" title="Drag to resize"></div>
    `;

    const bodyEl = el.querySelector('.win-body');
    const pinBtn = el.querySelector('.win-ctrl-btn.pin');
    const maxBtn = el.querySelector('.win-ctrl-btn.max');
    const closeBtn = el.querySelector('.win-ctrl-btn.close');
    const headerEl = el.querySelector('.win-header');
    const resizeEl = el.querySelector('.win-resize-handle');

    const winRecord = {
      id,
      type,
      el,
      bodyEl,
      rect,
      savedRect: null,
      swoopDir,
      pinned: Boolean(opts.pinned),
      maximized: false,
      closing: false,
      createdAt: performance.now(),
      instance: null,
      resizeObserver: null,
    };

    if (winRecord.pinned) {
      el.classList.add('pinned');
      pinBtn.classList.add('active');
    }

    this.applyRect(winRecord);
    this.layerEl.appendChild(el);

    const instance = spec.create(bodyEl, {
      windowId: id,
      emit: (eventName, payload) => this.onEvent(eventName, payload),
      requestFocus: () => this.focusWindow(id),
    });
    winRecord.instance = instance;

    if (typeof ResizeObserver !== 'undefined' && instance && typeof instance.onResize === 'function') {
      const ro = new ResizeObserver(() => {
        if (!winRecord.closing) instance.onResize();
      });
      ro.observe(bodyEl);
      winRecord.resizeObserver = ro;
    }

    el.addEventListener('pointerdown', () => {
      this.focusWindow(id);
      this.onEvent('user:interact', { source: 'window' });
    });

    pinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      winRecord.pinned = !winRecord.pinned;
      el.classList.toggle('pinned', winRecord.pinned);
      pinBtn.classList.toggle('active', winRecord.pinned);
      SoundEngine.uiTap();
    });

    maxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMaximize(id);
      SoundEngine.uiTap();
    });

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeWindow(id, true);
    });

    this.attachDrag(winRecord, headerEl);
    this.attachResize(winRecord, resizeEl);

    this.windows.set(id, winRecord);
    this.focusWindow(id);
    if (!opts.allowOverlap) {
      this.closeCoveredWindows(winRecord, 0.35);
    }

    const flashEl = el.querySelector('.win-swoop-flash');
    if (flashEl) {
      setTimeout(() => flashEl.remove(), 600);
    }

    if (!opts.silent) {
      SoundEngine.windowOpen();
    }
    this.onEvent('window:opened', { id, type, title: spec.title });
    return winRecord;
  }

  computeSwoopDirection(rect) {
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (cx < vw * 0.44) return 'swoop-left';
    if (cx > vw * 0.56) return 'swoop-right';
    return cy < vh * 0.5 ? 'swoop-top' : 'swoop-bottom';
  }

  applyRect(win) {
    win.el.style.left = `${Math.round(win.rect.x)}px`;
    win.el.style.top = `${Math.round(win.rect.y)}px`;
    win.el.style.width = `${Math.round(win.rect.w)}px`;
    win.el.style.height = `${Math.round(win.rect.h)}px`;
  }

  focusWindow(id) {
    const win = this.windows.get(id);
    if (!win || win.closing) return;
    for (const w of this.windows.values()) {
      w.el.classList.toggle('active', w.id === id);
    }
    win.el.style.zIndex = String(++this.zCounter);
  }

  toggleMaximize(id) {
    const win = this.windows.get(id);
    if (!win || win.closing) return;
    const maxBtn = win.el.querySelector('.win-ctrl-btn.max');

    if (!win.maximized) {
      win.savedRect = { ...win.rect };
      win.rect = this.getWorkspaceBounds();
      win.rect = { x: win.rect.left, y: win.rect.top, w: win.rect.width, h: win.rect.height };
      win.maximized = true;
      maxBtn.classList.add('active');
    } else {
      win.rect = this.clampRect(win.savedRect || this.computeSlotRect(0));
      win.maximized = false;
      maxBtn.classList.remove('active');
    }
    this.applyRect(win);
    if (win.instance?.onResize) win.instance.onResize();
  }

  attachDrag(win, headerEl) {
    let drag = null;
    headerEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.win-controls')) return;
      if (win.maximized) return;
      win.el.classList.remove('win-gliding');
      headerEl.setPointerCapture(e.pointerId);
      drag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: win.rect.x,
        origY: win.rect.y,
      };
      this.focusWindow(win.id);
    });

    headerEl.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      win.rect = this.clampRect({
        x: drag.origX + dx,
        y: drag.origY + dy,
        w: win.rect.w,
        h: win.rect.h,
      });
      this.applyRect(win);
    });

    const end = (e) => {
      if (drag && e.pointerId === drag.pointerId) {
        drag = null;
        this.closeCoveredWindows(win, 0.48);
      }
    };
    headerEl.addEventListener('pointerup', end);
    headerEl.addEventListener('pointercancel', end);
  }

  attachResize(win, resizeEl) {
    let rs = null;
    resizeEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (win.maximized) return;
      win.el.classList.remove('win-gliding');
      resizeEl.setPointerCapture(e.pointerId);
      rs = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origW: win.rect.w,
        origH: win.rect.h,
      };
      this.focusWindow(win.id);
    });

    resizeEl.addEventListener('pointermove', (e) => {
      if (!rs || e.pointerId !== rs.pointerId) return;
      const dx = e.clientX - rs.startX;
      const dy = e.clientY - rs.startY;
      win.rect = this.clampRect({
        x: win.rect.x,
        y: win.rect.y,
        w: rs.origW + dx,
        h: rs.origH + dy,
      });
      this.applyRect(win);
      if (win.instance?.onResize) win.instance.onResize();
    });

    const end = (e) => {
      if (rs && e.pointerId === rs.pointerId) {
        rs = null;
        this.closeCoveredWindows(win, 0.48);
      }
    };
    resizeEl.addEventListener('pointerup', end);
    resizeEl.addEventListener('pointercancel', end);
  }

  closeWindow(id, withSound = false) {
    const win = this.windows.get(id);
    if (!win || win.closing) return;
    win.closing = true;
    win.el.classList.remove('win-gliding', 'swoop-left', 'swoop-right', 'swoop-top', 'swoop-bottom');
    win.el.classList.add(this.computeSwoopDirection(win.rect), 'win-closing');
    if (withSound) SoundEngine.windowClose();

    setTimeout(() => {
      if (win.resizeObserver) win.resizeObserver.disconnect();
      if (win.instance && typeof win.instance.destroy === 'function') {
        win.instance.destroy();
      }
      win.el.remove();
      this.windows.delete(id);
    }, 250);
  }

  closeOldestUnpinned() {
    let oldest = null;
    for (const win of this.windows.values()) {
      if (win.pinned || win.closing) continue;
      if (!oldest || win.createdAt < oldest.createdAt) {
        oldest = win;
      }
    }
    if (oldest) {
      this.closeWindow(oldest.id, false);
      return oldest;
    }
    return null;
  }

  arrange(mode = null) {
    if (!mode) {
      this.layoutMode = this.layoutMode === 'perimeter' ? 'cascade' : 'perimeter';
    } else {
      this.layoutMode = mode;
    }
    const list = [...this.windows.values()].filter((w) => !w.closing);
    const b = this.getWorkspaceBounds();

    list.forEach((win, idx) => {
      win.maximized = false;
      win.el.classList.add('win-gliding');
      win.el.querySelector('.win-ctrl-btn.max')?.classList.remove('active');
      if (this.layoutMode === 'cascade') {
        const w = Math.min(400, Math.floor(b.width * 0.45));
        const h = Math.min(280, Math.floor(b.height * 0.52));
        win.rect = this.clampRect({
          x: b.left + 20 + idx * 34,
          y: b.top + 14 + idx * 28,
          w,
          h,
        });
      } else {
        win.rect = this.clampRect(this.computeSlotRect(idx));
      }
      this.applyRect(win);
      setTimeout(() => {
        win.el.classList.remove('win-gliding');
        if (win.instance?.onResize) win.instance.onResize();
      }, 480);
    });
    return this.layoutMode;
  }

  randomizeWorkspace() {
    for (const win of this.windows.values()) {
      if (!win.pinned && !win.closing) {
        this.closeWindow(win.id, false);
      }
    }
    const types = Object.keys(this.registry).sort(() => Math.random() - 0.5);
    const count = window.innerWidth >= 960 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const chosen = types[i % types.length];
      setTimeout(() => {
        this.openWindow(chosen, { slotIndex: i });
      }, 110 + i * 120);
    }
  }

  getOpenCount() {
    let count = 0;
    for (const w of this.windows.values()) {
      if (!w.closing) count++;
    }
    return count;
  }

  getWindowsByType(type) {
    return [...this.windows.values()].filter((w) => !w.closing && w.type === type);
  }

  handleViewportResize() {
    for (const win of this.windows.values()) {
      if (win.closing) continue;
      if (win.maximized) {
        const b = this.getWorkspaceBounds();
        win.rect = { x: b.left, y: b.top, w: b.width, h: b.height };
      } else {
        win.rect = this.clampRect(win.rect);
      }
      this.applyRect(win);
      if (win.instance?.onResize) win.instance.onResize();
    }
  }

  tick(dt) {
    for (const win of this.windows.values()) {
      if (!win.closing && win.instance && typeof win.instance.update === 'function') {
        win.instance.update(dt);
      }
    }
  }

  notifyAll(eventName, payload) {
    for (const win of this.windows.values()) {
      if (!win.closing && win.instance && typeof win.instance.onGlobalEvent === 'function') {
        win.instance.onGlobalEvent(eventName, payload);
      }
    }
  }
}
