import { LOG_TEMPLATES } from '../data/cyberCorpus.js';

const METER_SETS = [
  ['Q-BUS', 'CIPHER', 'NEURAL', 'UPLINK'],
  ['RING-0', 'XDP-RX', 'TRNG', 'SAT-TX'],
  ['KMS-IO', 'BGP-V4', 'AVX512', 'MESH-Q'],
];

export function createSystemLogsWindow(container, api) {
  const labels = METER_SETS[Math.floor(Math.random() * METER_SETS.length)];
  const meterHtml = labels
    .map((lbl) => {
      const pct = Math.round(45 + Math.random() * 50);
      return `
      <div class="sys-meter">
        <div class="sys-meter-top"><span>${lbl}</span><span class="m-val">${pct}%</span></div>
        <div class="sys-meter-track"><div class="sys-meter-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join('');

  container.innerHTML = `
    <div class="sys-meters">${meterHtml}</div>
    <div class="sys-log-list"></div>
  `;

  const meterVals = container.querySelectorAll('.m-val');
  const meterFills = container.querySelectorAll('.sys-meter-fill');
  const listEl = container.querySelector('.sys-log-list');
  const maxLogs = 60;

  let logTimer = 0;
  let meterTimer = 0;

  function timestamp() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }

  function pushLog(level, tag, message) {
    const row = document.createElement('div');
    row.className = 'sys-log-row';
    row.innerHTML = `
      <span class="log-ts">${timestamp()}</span>
      <span class="log-tag ${level}">${tag}</span>
      <span class="log-msg">${message}</span>
    `;
    row.addEventListener('click', () => {
      api.emit('logs:trigger-trace', {});
    });
    listEl.appendChild(row);
    while (listEl.children.length > maxLogs) {
      listEl.removeChild(listEl.firstChild);
    }
    listEl.scrollTop = listEl.scrollHeight;
  }

  for (let i = 0; i < 8; i++) {
    const tpl = LOG_TEMPLATES[i % LOG_TEMPLATES.length];
    pushLog(tpl.level, tpl.tag, tpl.msg());
  }

  return {
    pushLog,
    onGlobalEvent(eventName, payload) {
      if (eventName === 'globe:target-locked' && payload?.hub) {
        pushLog('warn', '[SAT_LOCK]', `Target lock acquired -> ${payload.hub.code} (${payload.hub.ip})`);
      } else if (eventName === 'globe:trace-start') {
        pushLog('info', '[TRACE]', 'Launching multi-hop quantum path trace...');
      } else if (eventName === 'breach:start') {
        pushLog('alert', '[INTRUSION]', 'Anomalous vector burst detected // deploying containment');
      } else if (eventName === 'breach:end') {
        pushLog('ok', '[SEC_OK]', 'Perimeter threat contained // zero residual drift');
      } else if (eventName === 'decrypt:done') {
        pushLog('ok', '[DECRYPT]', `Payload ${payload?.target || 'SECTOR'} unlocked & verified`);
      } else if (eventName === 'popup:resolved' && payload?.scenario) {
        const label = payload.action ? payload.action.label : 'AUTO-POLICY';
        pushLog('info', `[${payload.scenario.code}]`, `${label} -> ${payload.scenario.title}`);
      } else if (eventName === 'backdrop:changed' && payload?.scene) {
        pushLog('info', '[SCENE]', `Switched backdrop -> ${payload.scene.title}`);
      } else if (eventName === 'bio:verified' && payload?.identity) {
        pushLog('ok', '[BIO_AUTH]', `${payload.identity.rank} verified (${payload.matchPct}%)`);
      }
    },
    update(dt) {
      logTimer += dt;
      if (logTimer >= 1.35) {
        logTimer = 0;
        const tpl = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
        pushLog(tpl.level, tpl.tag, tpl.msg());
      }

      meterTimer += dt;
      if (meterTimer >= 0.6) {
        meterTimer = 0;
        meterVals.forEach((valEl, i) => {
          const pct = Math.round(35 + Math.random() * 62);
          valEl.textContent = `${pct}%`;
          meterFills[i].style.width = `${pct}%`;
        });
      }
    },
    destroy() {},
  };
}
