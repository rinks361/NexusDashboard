import { TECHNOBABBLE_PROMPTS, generateProceduralPrompt } from '../data/technobabble.js';
import { SoundEngine } from './sound.js';

export class PromptPopupManager {
  constructor(layerEl, { onAction = () => {}, onResolve = () => {} } = {}) {
    this.layerEl = layerEl;
    this.onAction = onAction;
    this.onResolve = onResolve;

    this.active = null;
    this.lastPromptIdx = -1;
    this.paused = false;
  }

  isOpen() {
    return Boolean(this.active);
  }

  pickNextScenario() {
    if (Math.random() < 0.6) {
      return generateProceduralPrompt();
    }
    let idx = Math.floor(Math.random() * TECHNOBABBLE_PROMPTS.length);
    if (TECHNOBABBLE_PROMPTS.length > 1 && idx === this.lastPromptIdx) {
      idx = (idx + 1) % TECHNOBABBLE_PROMPTS.length;
    }
    this.lastPromptIdx = idx;
    return TECHNOBABBLE_PROMPTS[idx];
  }

  showPrompt(customScenario = null) {
    this.dismiss(true);

    const scenario = customScenario || this.pickNextScenario();
    const el = document.createElement('aside');
    el.className = `tech-popup popup-enter sev-${scenario.severity.toLowerCase()}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', scenario.title);

    const metaHtml = (scenario.meta || [])
      .map((m) => `<span class="popup-chip">${m}</span>`)
      .join('');

    const actionsHtml = (scenario.actions || [])
      .map(
        (act, idx) =>
          `<button class="popup-action-btn tone-${act.tone || 'ghost'}" data-action-idx="${idx}" type="button">${act.label}</button>`
      )
      .join('');

    el.innerHTML = `
      <div class="popup-scan-bar"></div>
      <div class="popup-head">
        <div class="popup-head-left">
          <span class="popup-sev">${scenario.severity}</span>
          <span class="popup-code">${scenario.code}</span>
        </div>
        <button class="popup-dismiss" type="button" title="Dismiss request">X</button>
      </div>
      <div class="popup-title">${scenario.title}</div>
      <div class="popup-body">${scenario.body}</div>
      <div class="popup-meta">${metaHtml}</div>
      <div class="popup-actions">${actionsHtml}</div>
      <div class="popup-confirm hidden"></div>
      <div class="popup-ttl-row">
        <span class="popup-ttl-label">AUTO-POLICY IN <strong class="popup-ttl-sec">${scenario.ttlSec}s</strong></span>
        <div class="popup-ttl-track"><div class="popup-ttl-fill"></div></div>
      </div>
    `;

    this.layerEl.appendChild(el);

    const state = {
      scenario,
      el,
      remaining: scenario.ttlSec,
      total: scenario.ttlSec,
      resolved: false,
      exitTimeout: null,
      ttlSecEl: el.querySelector('.popup-ttl-sec'),
      ttlFillEl: el.querySelector('.popup-ttl-fill'),
      confirmEl: el.querySelector('.popup-confirm'),
      actionsEl: el.querySelector('.popup-actions'),
    };

    el.addEventListener('pointerenter', () => {
      this.paused = true;
    });
    el.addEventListener('pointerleave', () => {
      this.paused = false;
    });

    el.querySelector('.popup-dismiss').addEventListener('click', (e) => {
      e.stopPropagation();
      SoundEngine.uiTap();
      this.dismiss();
    });

    el.querySelectorAll('.popup-action-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.resolved) return;
        const idx = Number(btn.dataset.actionIdx);
        const action = scenario.actions[idx];
        if (!action) return;
        this.resolveWithAction(state, action);
      });
    });

    this.active = state;
    SoundEngine.targetLock();
    return scenario;
  }

  resolveWithAction(state, action) {
    state.resolved = true;
    state.actionsEl.querySelectorAll('button').forEach((b) => {
      b.disabled = true;
    });
    state.confirmEl.classList.remove('hidden');
    state.confirmEl.innerHTML = `<strong>EXECUTING:</strong> ${action.label} // ${action.responseText}`;

    SoundEngine.accessGranted();
    this.onAction(action, state.scenario);
    this.onResolve({ scenario: state.scenario, action, auto: false });

    state.exitTimeout = setTimeout(() => {
      this.dismiss();
    }, 950);
  }

  dismiss(immediate = false) {
    if (!this.active) return;
    const state = this.active;
    this.active = null;
    this.paused = false;
    if (state.exitTimeout) clearTimeout(state.exitTimeout);

    if (immediate) {
      state.el.remove();
      return;
    }

    state.el.classList.remove('popup-enter');
    state.el.classList.add('popup-exit');
    setTimeout(() => {
      state.el.remove();
    }, 320);
  }

  update(dt) {
    if (!this.active || this.active.resolved || this.paused) return;

    this.active.remaining = Math.max(0, this.active.remaining - dt);
    const pct = Math.max(0, (this.active.remaining / this.active.total) * 100);
    this.active.ttlFillEl.style.width = `${pct}%`;
    this.active.ttlSecEl.textContent = `${Math.ceil(this.active.remaining)}s`;

    if (this.active.remaining <= 0) {
      const state = this.active;
      state.resolved = true;
      state.actionsEl.querySelectorAll('button').forEach((b) => {
        b.disabled = true;
      });
      state.confirmEl.classList.remove('hidden');
      state.confirmEl.innerHTML = '<strong>AUTO-RESOLVED:</strong> Nominal fallback policy applied';
      this.onResolve({ scenario: state.scenario, action: null, auto: true });
      state.exitTimeout = setTimeout(() => {
        this.dismiss();
      }, 750);
    }
  }
}
