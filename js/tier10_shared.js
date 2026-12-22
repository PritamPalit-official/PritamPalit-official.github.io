/**
 * Tier-10 Celestial Empyrean Shared Utilities (Realms 101-250).
 * Single-source shared math, spring physics, OKLCH gamut mapping, UEB Braille,
 * Halton sampling, Zero-Alloc Generational Arena Pool, and PiP Floating Chart Dock.
 */
import {
  canonicalJson,
  contrastRatio,
  crc32,
  csvCell,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  exportSafeCsv,
  fitRetinaCanvas,
  getMotionScale,
  hexToRgb,
  makePRNG,
  registerWarRoomCleanup,
  relativeLuminance,
  runAllWarRoomCleanups,
  safeJsonParse,
  sha256Sync
} from './ascension_shared.js';

export {
  canonicalJson,
  contrastRatio,
  crc32,
  csvCell,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  exportSafeCsv,
  fitRetinaCanvas,
  getMotionScale,
  hexToRgb,
  makePRNG,
  registerWarRoomCleanup,
  relativeLuminance,
  runAllWarRoomCleanups,
  safeJsonParse,
  sha256Sync
};

/**
 * Second-order Hooke spring semi-implicit Euler integrator (Realm 181).
 * Clamps dt safely so tab switches never cause explosion.
 * @param {{ x: number, v: number }} state
 * @param {number} target
 * @param {{ stiffness?: number, damping?: number, mass?: number, dt?: number }} [opts]
 * @returns {boolean} true if still moving, false if settled
 */
export function stepSpring(state, target, opts = {}) {
  if (getMotionScale() === 0) {
    state.x = target;
    state.v = 0;
    return false;
  }
  const k = opts.stiffness ?? 260;
  const c = opts.damping ?? 24;
  const m = Math.max(0.1, opts.mass ?? 1);
  const rawDt = Math.min(0.032, Math.max(0.001, opts.dt ?? 1 / 60));
  const subSteps = 2;
  const h = rawDt / subSteps;
  for (let i = 0; i < subSteps; i++) {
    const accel = (-k * (state.x - target) - c * state.v) / m;
    state.v += accel * h;
    state.x += state.v * h;
  }
  if (Math.abs(state.x - target) < 0.04 && Math.abs(state.v) < 0.04) {
    state.x = target;
    state.v = 0;
    return false;
  }
  return true;
}

/**
 * Halton low-discrepancy sequence in [0, 1) (Realm 202 TAA Jitter).
 * @param {number} index 1-based sample index
 * @param {number} base prime base (e.g. 2 or 3)
 * @returns {number}
 */
export function halton(index, base) {
  let f = 1;
  let r = 0;
  let i = Math.max(0, Math.floor(index));
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
}

// =========================================================================
// OKLCH & WIDE-GAMUT COLORIMETRY (Realm 243)
// =========================================================================
const srgbChanToLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const linToSrgbChan = (c) => {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
};

/**
 * Convert sRGB 0..255 triple to OKLCH { l, c, h }.
 * Guards achromatic black/gray against atan2 angle instability.
 */
export function srgbToOklch(r255, g255, b255) {
  const r = srgbChanToLin(r255 / 255);
  const g = srgbChanToLin(g255 / 255);
  const b = srgbChanToLin(b255 / 255);

  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.hypot(a, bk);
  let H = 0;
  if (C > 1e-5) {
    H = (Math.atan2(bk, a) * 180) / Math.PI;
    if (H < 0) H += 360;
  }
  return { l: L, c: C, h: H };
}

/**
 * Convert OKLCH to linear sRGB [r, g, b].
 */
export function oklchToLinearSrgb(L, C, Hdeg) {
  const rad = (Hdeg * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
}

/**
 * CSS Color 4 perceptual binary-search chroma reduction onto sRGB gamut (Realm 243).
 * @param {number} L in [0, 1]
 * @param {number} C >= 0
 * @param {number} Hdeg 0..360
 * @returns {{ hex: string, r: number, g: number, b: number, mappedC: number, inGamut: boolean }}
 */
export function oklchToSrgbGamutMapped(L, C, Hdeg) {
  if (L <= 0) return { hex: '#000000', r: 0, g: 0, b: 0, mappedC: 0, inGamut: true };
  if (L >= 1) return { hex: '#ffffff', r: 255, g: 255, b: 255, mappedC: 0, inGamut: true };

  const inBounds = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1.0001);
  let testRgb = oklchToLinearSrgb(L, C, Hdeg);
  let inGamut = inBounds(testRgb);
  let mappedC = C;

  if (!inGamut) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) * 0.5;
      const probe = oklchToLinearSrgb(L, mid, Hdeg);
      if (inBounds(probe)) lo = mid;
      else hi = mid;
    }
    mappedC = lo;
    testRgb = oklchToLinearSrgb(L, mappedC, Hdeg);
  }
  const r = Math.round(linToSrgbChan(testRgb[0]) * 255);
  const g = Math.round(linToSrgbChan(testRgb[1]) * 255);
  const b = Math.round(linToSrgbChan(testRgb[2]) * 255);
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return { hex, r, g, b, mappedC, inGamut };
}

/**
 * Simplified APCA perceptual contrast Lc estimate (Realm 243).
 * @param {string} fgHex
 * @param {string} bgHex
 * @returns {number} signed Lc (-108..+106)
 */
export function apcaContrast(fgHex, bgHex) {
  const txtY = relativeLuminance(fgHex);
  const bgY = relativeLuminance(bgHex);
  const norm = (y) => (y > 0.022 ? y : y + Math.pow(0.022 - y, 1.414));
  const yt = norm(txtY);
  const yb = norm(bgY);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  let sapc = 0;
  if (yb > yt) {
    sapc = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : Math.round((sapc - 0.027) * 1000) / 10;
  }
  sapc = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14;
  return sapc > -0.1 ? 0 : Math.round((sapc + 0.027) * 1000) / 10;
}

// =========================================================================
// ZERO-ALLOCATION GENERATIONAL ARENA OBJECT POOL (Realm 241)
// =========================================================================
export class ArenaPool {
  /**
   * @param {number} [capacity=1024]
   */
  constructor(capacity = 1024) {
    this.capacity = Math.max(8, Math.min(65535, capacity));
    this.x = new Float32Array(this.capacity);
    this.y = new Float32Array(this.capacity);
    this.vx = new Float32Array(this.capacity);
    this.vy = new Float32Array(this.capacity);
    this.life = new Float32Array(this.capacity);
    this.gen = new Uint16Array(this.capacity);
    this.active = new Uint8Array(this.capacity);
    this.freeStack = new Uint16Array(this.capacity);
    this.freeTop = this.capacity;
    for (let i = 0; i < this.capacity; i++) {
      this.gen[i] = 1; // 0 is strictly reserved invalid sentinel
      this.freeStack[i] = this.capacity - 1 - i;
    }
    this.allocatedCount = 0;
    this.doubleFreeAttempts = 0;
    this.staleReadAttempts = 0;
  }

  /**
   * Allocate slot O(1) without JS heap churn. Returns packed 32-bit handle or 0 if exhausted.
   */
  alloc(x = 0, y = 0, vx = 0, vy = 0, life = 1) {
    if (this.freeTop <= 0) return 0;
    const idx = this.freeStack[--this.freeTop];
    this.active[idx] = 1;
    this.x[idx] = x;
    this.y[idx] = y;
    this.vx[idx] = vx;
    this.vy[idx] = vy;
    this.life[idx] = life;
    this.allocatedCount += 1;
    return (((this.gen[idx] & 0xfff) << 20) | (idx & 0xfffff)) >>> 0;
  }

  /**
   * Validate generational handle safely.
   */
  isValid(handle) {
    if (!handle) return false;
    const idx = handle & 0xfffff;
    const g = (handle >>> 20) & 0xfff;
    if (idx >= this.capacity || !this.active[idx] || this.gen[idx] !== g) {
      this.staleReadAttempts += 1;
      return false;
    }
    return true;
  }

  /**
   * Free slot O(1) with bitset double-free protection and generation bump skipping 0.
   */
  free(handle) {
    if (!handle) return false;
    const idx = handle & 0xfffff;
    const g = (handle >>> 20) & 0xfff;
    if (idx >= this.capacity || !this.active[idx] || this.gen[idx] !== g) {
      this.doubleFreeAttempts += 1;
      return false;
    }
    this.active[idx] = 0;
    let nextGen = (this.gen[idx] + 1) & 0xfff;
    if (nextGen === 0) nextGen = 1;
    this.gen[idx] = nextGen;
    this.freeStack[this.freeTop++] = idx;
    this.allocatedCount = Math.max(0, this.allocatedCount - 1);
    return true;
  }

  reset() {
    this.freeTop = this.capacity;
    this.allocatedCount = 0;
    for (let i = 0; i < this.capacity; i++) {
      this.active[i] = 0;
      let nextGen = (this.gen[i] + 1) & 0xfff;
      if (nextGen === 0) nextGen = 1;
      this.gen[i] = nextGen;
      this.freeStack[i] = this.capacity - 1 - i;
    }
  }
}

// =========================================================================
// UNIFIED ENGLISH BRAILLE (UEB) ENCODER (Realm 248)
// =========================================================================
const UEB_LETTERS = {
  a: [0x2801, 1], b: [0x2803, 3], c: [0x2809, 9], d: [0x2819, 25], e: [0x2811, 17],
  f: [0x280b, 11], g: [0x281b, 27], h: [0x2813, 19], i: [0x280a, 10], j: [0x281a, 26],
  k: [0x2805, 5], l: [0x2807, 7], m: [0x280d, 13], n: [0x281d, 29], o: [0x2815, 21],
  p: [0x280f, 15], q: [0x281f, 31], r: [0x2817, 23], s: [0x280e, 14], t: [0x281e, 30],
  u: [0x2825, 37], v: [0x2827, 39], w: [0x283a, 58], x: [0x282d, 45], y: [0x283d, 61],
  z: [0x2835, 53]
};
const UEB_DIGITS = {
  '1': [0x2801, 1], '2': [0x2803, 3], '3': [0x2809, 9], '4': [0x2819, 25], '5': [0x2811, 17],
  '6': [0x280b, 11], '7': [0x281b, 27], '8': [0x2813, 19], '9': [0x280a, 10], '0': [0x281a, 26]
};

/**
 * Encode text into UEB Grade-1 Unicode Braille with proper number (# ⠼) & capital (⠠ / ⠠⠠) indicators.
 * @param {string} raw
 * @returns {{ unicode: string, cells: Array<{ char: string, glyph: string, mask: number, note?: string }> }}
 */
export function uebBrailleEncode(raw) {
  const input = String(raw || '').slice(0, 240);
  const cells = [];
  let inNumber = false;
  const words = input.split(/(\s+)/);

  for (const tok of words) {
    if (/^\s+$/.test(tok)) {
      inNumber = false;
      cells.push({ char: ' ', glyph: '⠀', mask: 0, note: 'space' });
      continue;
    }
    const lettersOnly = tok.replace(/[^A-Za-z]/g, '');
    const allCapsWord = lettersOnly.length >= 2 && lettersOnly === lettersOnly.toUpperCase();
    if (allCapsWord) {
      cells.push({ char: 'CAPS', glyph: '⠠⠠', mask: 32, note: 'cap-word' });
    }
    for (const ch of tok) {
      if (ch >= '0' && ch <= '9') {
        if (!inNumber) {
          cells.push({ char: '#', glyph: '⠼', mask: 60, note: 'num-indicator' });
          inNumber = true;
        }
        const [cp, mask] = UEB_DIGITS[ch];
        cells.push({ char: ch, glyph: String.fromCodePoint(cp), mask });
        continue;
      }
      if (ch === '.' && inNumber) {
        cells.push({ char: '.', glyph: '⠨', mask: 40, note: 'decimal' });
        continue;
      }
      inNumber = false;
      const lower = ch.toLowerCase();
      if (UEB_LETTERS[lower]) {
        if (!allCapsWord && ch !== lower) {
          cells.push({ char: 'CAP', glyph: '⠠', mask: 32, note: 'cap-letter' });
        }
        const [cp, mask] = UEB_LETTERS[lower];
        cells.push({ char: ch, glyph: String.fromCodePoint(cp), mask });
      } else if (ch === '%') {
        cells.push({ char: '%', glyph: '⠸⠏', mask: 56, note: 'percent' });
      } else if (ch === '-' || ch === '–') {
        cells.push({ char: '-', glyph: '⠤', mask: 36 });
      } else {
        cells.push({ char: ch, glyph: '⠐', mask: 16 });
      }
    }
    inNumber = false;
  }
  return { unicode: cells.map((c) => c.glyph).join(''), cells };
}

// =========================================================================
// PICTURE-IN-PICTURE FLOATING MINI-CHART DOCK (Realm 188)
// =========================================================================
const pipSlots = [];

export function initPipDockHost() {
  if (typeof document === 'undefined') return null;
  let host = document.getElementById('obs-pip-dock');
  if (!host) {
    host = document.createElement('aside');
    host.id = 'obs-pip-dock';
    host.className = 'obs-pip-dock';
    host.setAttribute('aria-label', 'Pinned Floating Charts');
    document.body.appendChild(host);
  }
  return host;
}

/**
 * Pin any War-Room canvas or SVG visualization cleanly into up to 2 floating PiP cards (Realm 188).
 * Cloned SVGs are sanitized against duplicate ID collisions cleanly.
 * @param {string} title
 * @param {HTMLCanvasElement|SVGElement|HTMLElement|null} sourceEl
 * @param {{ jumpTargetId?: string, metricSummary?: string }} [meta]
 */
export function pinChartToPip(title, sourceEl, meta = {}) {
  const host = initPipDockHost();
  if (!host || !sourceEl) return false;
  if (pipSlots.length >= 2) {
    const oldest = pipSlots.shift();
    oldest?.cleanup?.();
    oldest?.card?.remove();
  }

  const card = document.createElement('div');
  card.className = 'obs-pip-card glass-surface';
  const slotId = `pip-${Date.now()}-${Math.floor(Math.random() * 999)}`;
  card.innerHTML = `
    <div class="obs-pip-head">
      <strong class="obs-pip-title">${escHtml(title)}</strong>
      <div class="obs-pip-actions">
        <button type="button" class="btn btn-ghost btn-sm pip-popout-btn" title="Pop out OS Window (Document PiP)" style="display:none">⤢</button>
        <button type="button" class="btn btn-ghost btn-sm pip-jump-btn" title="Jump to Origin Lab">↗</button>
        <button type="button" class="btn btn-ghost btn-sm pip-min-btn" title="Collapse Sparkline">—</button>
        <button type="button" class="btn btn-ghost btn-sm pip-close-btn" title="Unpin Chart">✕</button>
      </div>
    </div>
    <div class="obs-pip-body" id="${slotId}-body"></div>
    <div class="obs-pip-foot">${escHtml(meta.metricSummary || 'Live Sync Active')}</div>
  `;
  const body = card.querySelector(`#${slotId}-body`);
  let timer = null;
  let collapsed = false;

  const isCanvas = sourceEl instanceof HTMLCanvasElement;
  let mirrorCanvas = null;
  if (isCanvas) {
    mirrorCanvas = document.createElement('canvas');
    mirrorCanvas.width = 280;
    mirrorCanvas.height = 128;
    mirrorCanvas.style.width = '100%';
    mirrorCanvas.style.height = '112px';
    body.appendChild(mirrorCanvas);
    const copyFrame = () => {
      if (!card.isConnected || collapsed) return;
      if (!sourceEl.isConnected) {
        const foot = card.querySelector('.obs-pip-foot');
        if (foot) foot.textContent = 'Pinned Snapshot (Source Closed)';
        clearInterval(timer);
        return;
      }
      const mctx = mirrorCanvas.getContext('2d');
      if (mctx && sourceEl.width > 0 && sourceEl.height > 0) {
        mctx.clearRect(0, 0, mirrorCanvas.width, mirrorCanvas.height);
        mctx.drawImage(sourceEl, 0, 0, mirrorCanvas.width, mirrorCanvas.height);
      }
    };
    copyFrame();
    timer = setInterval(copyFrame, 120);
  } else {
    const clone = sourceEl.cloneNode(true);
    clone.querySelectorAll('[id]').forEach((el) => {
      el.id = `${slotId}-${el.id}`;
    });
    clone.style.maxHeight = '126px';
    clone.style.overflow = 'hidden';
    body.appendChild(clone);
  }

  const popBtn = card.querySelector('.pip-popout-btn');
  if ('documentPictureInPicture' in window) {
    popBtn.style.display = 'inline-flex';
    popBtn.addEventListener('click', async () => {
      try {
        const pipWin = await window.documentPictureInPicture.requestWindow({ width: 360, height: 240 });
        const link = pipWin.document.createElement('style');
        link.textContent = 'body{margin:0;padding:12px;background:#070d16;color:#e2e8f0;font-family:system-ui,sans-serif;} canvas{width:100%;height:auto;border-radius:8px;}';
        pipWin.document.head.appendChild(link);
        const h = pipWin.document.createElement('div');
        h.style.cssText = 'font-size:12px;font-weight:700;margin-bottom:8px;color:#34d399;';
        h.textContent = title;
        pipWin.document.body.appendChild(h);
        if (mirrorCanvas) {
          const pc = pipWin.document.createElement('canvas');
          pc.width = 330; pc.height = 160;
          const pt = setInterval(() => {
            if (pipWin.closed || !sourceEl.isConnected) { clearInterval(pt); return; }
            const ctx = pc.getContext('2d');
            if (ctx) { ctx.clearRect(0, 0, pc.width, pc.height); ctx.drawImage(sourceEl, 0, 0, pc.width, pc.height); }
          }, 120);
          pipWin.document.body.appendChild(pc);
        }
      } catch {
        /* fallback gracefully inside floating page dock */
      }
    });
  }

  card.querySelector('.pip-jump-btn')?.addEventListener('click', () => {
    const target = (meta.jumpTargetId && document.getElementById(meta.jumpTargetId)) || document.getElementById('chapter-warroom');
    target?.scrollIntoView({ behavior: getMotionScale() ? 'smooth' : 'auto' });
  });
  card.querySelector('.pip-min-btn')?.addEventListener('click', () => {
    collapsed = !collapsed;
    body.style.display = collapsed ? 'none' : 'block';
  });

  const cleanup = () => clearInterval(timer);
  card.querySelector('.pip-close-btn')?.addEventListener('click', () => {
    cleanup();
    const idx = pipSlots.findIndex((s) => s.card === card);
    if (idx >= 0) pipSlots.splice(idx, 1);
    card.remove();
  });

  // Smooth spring-drag positioning within dock/viewport
  const head = card.querySelector('.obs-pip-head');
  let dragStart = null;
  let offX = 0; let offY = 0;
  head?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragStart = { px: e.clientX - offX, py: e.clientY - offY };
    head.setPointerCapture?.(e.pointerId);
  });
  head?.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    offX = Math.max(-360, Math.min(40, e.clientX - dragStart.px));
    offY = Math.max(-420, Math.min(40, e.clientY - dragStart.py));
    card.style.transform = `translate3d(${offX}px, ${offY}px, 0)`;
  });
  head?.addEventListener('pointerup', () => { dragStart = null; });

  host.appendChild(card);
  pipSlots.push({ card, cleanup });
  emitAuditEvent('pip', 'pinned', { title });
  return true;
}

export function clearAllPipPins() {
  while (pipSlots.length) {
    const s = pipSlots.pop();
    s?.cleanup?.();
    s?.card?.remove();
  }
}

// Session Telemetry Store (non-PII local performance/exploration counter)
export const obsTelemetry = {
  visitedRealms: new Set(['250']),
  labsExecuted: 0,
  trackRealm(id) {
    this.visitedRealms.add(String(id));
    this.labsExecuted += 1;
    window.dispatchEvent(new CustomEvent('obs:realm-visited', { detail: { id: String(id), count: this.visitedRealms.size } }));
  }
};
