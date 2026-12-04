import { CODE_STYLES, generateCodeBlock, generateProceduralCommand } from '../data/proceduralCode.js';
import { SoundEngine } from '../engine/sound.js';

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const KW_SET = new Set([
  'pub', 'fn', 'use', 'let', 'mut', 'if', 'elif', 'else', 'return', 'struct', 'unsafe', 'inline',
  'for', 'in', 'while', 'range', 'namespace', 'constexpr', 'const', 'auto', 'import', 'from',
  'def', 'class', 'async', 'await', 'package', 'type', 'func', 'var', 'mov', 'push', 'pop',
  'ret', 'call', 'cmp', 'jnz', 'je', 'and', 'xor', 'add', 'sub', 'dec', 'lea', 'vpxor',
  'vmovdqu', 'vaesenc', 'movq', 'section', 'global', 'extern', 'Ok', 'Err', 'Result',
]);

const TOKEN_RE = /("[^"]*")|\b(0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g;

function highlightCodeLine(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith(';')) {
    return `<span class="tok-cm">${escapeHtml(raw)}</span>`;
  }
  if (trimmed.startsWith('[OK')) {
    return `<span class="tok-ok">${escapeHtml(raw)}</span>`;
  }
  if (trimmed.startsWith('[')) {
    return `<span class="tok-kw">${escapeHtml(raw)}</span>`;
  }

  let out = '';
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match;

  while ((match = TOKEN_RE.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(raw.slice(lastIndex, match.index));
    }
    const [full, strTok, numTok, idTok] = match;
    if (strTok !== undefined) {
      out += `<span class="tok-str">${escapeHtml(strTok)}</span>`;
    } else if (numTok !== undefined) {
      out += `<span class="tok-num">${escapeHtml(numTok)}</span>`;
    } else if (idTok !== undefined && KW_SET.has(idTok)) {
      out += `<span class="tok-kw">${escapeHtml(idTok)}</span>`;
    } else {
      out += escapeHtml(full);
    }
    lastIndex = TOKEN_RE.lastIndex;
  }

  if (lastIndex < raw.length) {
    out += escapeHtml(raw.slice(lastIndex));
  }
  return out;
}

export function createCodeTerminalWindow(container, api) {
  let styleIdx = Math.floor(Math.random() * CODE_STYLES.length);
  let lineQueue = [];
  let currentTargetLine = '';
  let charIdx = 0;
  let lineCounter = 1;
  let currentLineEl = null;
  let currentBuffer = '';
  let autoTimer = 0;
  let nextCmd = generateProceduralCommand();
  const maxLines = 85;

  function refillQueue() {
    const block = generateCodeBlock(CODE_STYLES[styleIdx]);
    lineQueue.push(...block.lines);
    return block.headerTag;
  }

  const initialTag = refillQueue();

  container.innerHTML = `
    <div class="win-subbar">
      <span class="tok-kw stream-badge">${initialTag}</span>
      <div class="win-chip-group">
        <button class="win-chip btn-inject">INJECT</button>
        <button class="win-chip warn btn-exec">EXEC</button>
        <button class="win-chip btn-lang">LANG</button>
      </div>
    </div>
    <div class="code-output"></div>
    <div class="code-prompt-bar">
      <span class="prompt-prefix">root@nexus:~#</span>
      <span class="prompt-cmd">${escapeHtml(nextCmd.cmd)}</span>
      <span class="cursor-blink"></span>
    </div>
  `;

  const badgeEl = container.querySelector('.stream-badge');
  const outputEl = container.querySelector('.code-output');
  const promptEl = container.querySelector('.prompt-cmd');

  function trimLines() {
    while (outputEl.children.length > maxLines) {
      outputEl.removeChild(outputEl.firstChild);
    }
  }

  function appendFullLine(text) {
    const div = document.createElement('div');
    div.className = 'code-line';
    const ln = String(lineCounter++).padStart(3, '0');
    div.innerHTML = `<span class="code-ln">${ln}</span>${highlightCodeLine(text)}`;
    outputEl.appendChild(div);
    trimLines();
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function pullNextLine() {
    if (lineQueue.length < 8) {
      const tag = refillQueue();
      badgeEl.textContent = tag;
    }
    return lineQueue.shift() ?? '';
  }

  function ensureActiveLine() {
    if (!currentLineEl) {
      currentTargetLine = pullNextLine();
      charIdx = 0;
      const div = document.createElement('div');
      div.className = 'code-line';
      const ln = String(lineCounter++).padStart(3, '0');
      div.innerHTML = `<span class="code-ln">${ln}</span><span class="code-text"></span>`;
      outputEl.appendChild(div);
      trimLines();
      currentLineEl = div;
      currentBuffer = '';
    }
  }

  function advanceChars(count) {
    let remaining = count;

    while (remaining > 0) {
      ensureActiveLine();

      if (currentTargetLine.length === 0) {
        currentLineEl = null;
        remaining--;
        continue;
      }

      const take = Math.min(remaining, currentTargetLine.length - charIdx);
      currentBuffer += currentTargetLine.slice(charIdx, charIdx + take);
      charIdx += take;
      remaining -= take;

      const textSpan = currentLineEl.querySelector('.code-text');
      if (textSpan) {
        textSpan.innerHTML = highlightCodeLine(currentBuffer);
      }

      if (charIdx >= currentTargetLine.length) {
        currentLineEl = null;
        currentBuffer = '';
      }
    }
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function executeCommand() {
    const entry = nextCmd;
    nextCmd = generateProceduralCommand();
    currentLineEl = null;
    appendFullLine(`root@nexus:~# ${entry.cmd}`);
    entry.outputs.forEach((out, idx) => {
      setTimeout(() => {
        appendFullLine(out);
      }, idx * 90);
    });
    promptEl.textContent = nextCmd.cmd;
    SoundEngine.uiTap();
    api.emit('terminal:exec', { cmd: entry.cmd });
  }

  function switchLanguage() {
    styleIdx = (styleIdx + 1) % CODE_STYLES.length;
    lineQueue = [];
    currentLineEl = null;
    const tag = refillQueue();
    badgeEl.textContent = tag;
    appendFullLine(`// Synthesizing ${CODE_STYLES[styleIdx]} stream -> ${tag}`);
    SoundEngine.uiTap();
  }

  // Seed initial freshly generated lines
  for (let i = 0; i < 10; i++) {
    appendFullLine(pullNextLine());
  }

  container.querySelector('.btn-inject').addEventListener('click', (e) => {
    e.stopPropagation();
    advanceChars(14);
    SoundEngine.keyClick();
  });

  container.querySelector('.btn-exec').addEventListener('click', (e) => {
    e.stopPropagation();
    executeCommand();
  });

  container.querySelector('.btn-lang').addEventListener('click', (e) => {
    e.stopPropagation();
    switchLanguage();
  });

  outputEl.addEventListener('pointerdown', () => {
    advanceChars(10);
    SoundEngine.keyClick();
  });

  return {
    injectTypingBurst(chars = 5) {
      advanceChars(chars);
    },
    pushSystemLines(lines = []) {
      currentLineEl = null;
      lines.forEach((line, idx) => {
        setTimeout(() => {
          appendFullLine(line);
        }, idx * 80);
      });
    },
    executeCommand,
    update(dt) {
      autoTimer += dt;
      if (autoTimer >= 0.085) {
        autoTimer = 0;
        advanceChars(2 + Math.floor(Math.random() * 3));
      }
    },
    onGlobalEvent(eventName, payload) {
      if (eventName === 'globe:target-locked' && payload?.hub) {
        appendFullLine(`// [SAT_LOCK] ${payload.hub.code} (${payload.hub.ip}) -> ${payload.hub.uplink} ${payload.hub.asn}`);
      } else if (eventName === 'breach:start') {
        appendFullLine('[WARN] INTRUSION VECTOR DETECTED // ENGAGING XDP_DROP');
      }
    },
    destroy() {},
  };
}
