export const THEMES = {
  'dark-ops': {
    id: 'dark-ops',
    name: 'DARK OPS',
    bg: '#04080f',
    accent: '#00e5ff',
    accent2: '#ffb300',
    danger: '#ff3b5c',
    ok: '#29f09c',
    text: '#d7f3ff',
    textDim: '#79a7c2',
    grid: 'rgba(0, 229, 255, 0.08)',
    wireFront: 'rgba(0, 229, 255, 0.28)',
    wireBack: 'rgba(0, 229, 255, 0.075)',
    landFront: '#00e5ff',
    landFill: 'rgba(0, 229, 255, 0.06)',
    landBack: 'rgba(0, 229, 255, 0.14)',
  },
  matrix: {
    id: 'matrix',
    name: 'MATRIX GREEN',
    bg: '#020603',
    accent: '#00ff66',
    accent2: '#9dff4d',
    danger: '#ff4757',
    ok: '#6bff9f',
    text: '#d8ffe4',
    textDim: '#5fb07a',
    grid: 'rgba(0, 255, 102, 0.08)',
    wireFront: 'rgba(0, 255, 102, 0.28)',
    wireBack: 'rgba(0, 255, 102, 0.075)',
    landFront: '#00ff66',
    landFill: 'rgba(0, 255, 102, 0.06)',
    landBack: 'rgba(0, 255, 102, 0.13)',
  },
  aerospace: {
    id: 'aerospace',
    name: 'AEROSPACE',
    bg: '#060d18',
    accent: '#6ecbff',
    accent2: '#ff8c2b',
    danger: '#ff5268',
    ok: '#5be8b0',
    text: '#eaf4ff',
    textDim: '#8bb0d4',
    grid: 'rgba(110, 203, 255, 0.08)',
    wireFront: 'rgba(110, 203, 255, 0.28)',
    wireBack: 'rgba(110, 203, 255, 0.08)',
    landFront: '#8ad8ff',
    landFill: 'rgba(110, 203, 255, 0.07)',
    landBack: 'rgba(110, 203, 255, 0.14)',
  },
  'red-alert': {
    id: 'red-alert',
    name: 'RED ALERT',
    bg: '#0c0306',
    accent: '#ff2a4a',
    accent2: '#ff8800',
    danger: '#ff2a4a',
    ok: '#ffb84d',
    text: '#ffe4e8',
    textDim: '#c47482',
    grid: 'rgba(255, 42, 74, 0.09)',
    wireFront: 'rgba(255, 42, 74, 0.30)',
    wireBack: 'rgba(255, 42, 74, 0.08)',
    landFront: '#ff425e',
    landFill: 'rgba(255, 42, 74, 0.07)',
    landBack: 'rgba(255, 42, 74, 0.15)',
  },
};

const STORAGE_KEY = 'nexus_os_theme';

class ThemeManagerImpl {
  constructor() {
    let saved = 'dark-ops';
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val && THEMES[val]) saved = val;
    } catch {
      // Ignore storage access restrictions
    }
    this.currentId = saved;
    this.listeners = new Set();
    this.applyDomTheme(this.currentId);
  }

  applyDomTheme(id) {
    document.documentElement.dataset.theme = id;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && THEMES[id]) {
      metaTheme.setAttribute('content', THEMES[id].bg);
    }
  }

  getTheme() {
    return THEMES[this.currentId] || THEMES['dark-ops'];
  }

  getThemeId() {
    return this.currentId;
  }

  setTheme(id) {
    if (!THEMES[id] || id === this.currentId) return this.getTheme();
    this.currentId = id;
    this.applyDomTheme(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Ignore storage errors
    }
    const theme = this.getTheme();
    for (const fn of this.listeners) {
      try {
        fn(theme);
      } catch {
        // Ignore subscriber errors
      }
    }
    return theme;
  }

  cycleTheme() {
    const keys = Object.keys(THEMES);
    const nextIdx = (keys.indexOf(this.currentId) + 1) % keys.length;
    return this.setTheme(keys[nextIdx]);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const ThemeManager = new ThemeManagerImpl();
