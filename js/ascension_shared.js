/**
 * Shared Observatory 1.0 Ascension Utilities (Realms 61-100).
 * Provides deterministic PRNG, XSS-safe DOM escaping, prototype-safe JSON parsing,
 * formula-safe CSV exports, Retina HiDPI canvas sizing, WCAG contrast math,
 * pure-JS synchronous SHA-256 fallback, and unified War-Room lifecycle cleanup.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Deterministic Mulberry32 PRNG.
 * @param {number} [seedVal=10000]
 * @returns {function(): number} Uniform float in [0, 1)
 */
export function makePRNG(seedVal = 10000) {
  let a = (seedVal >>> 0) || 1;
  return function nextRand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Escape HTML special characters safely.
 * @param {unknown} str
 * @returns {string}
 */
export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Prototype-pollution-safe JSON parser with byte limit guard.
 * @param {string} raw
 * @param {number} [maxBytes=524288]
 * @returns {{ ok: boolean, data?: any, error?: string }}
 */
export function safeJsonParse(raw, maxBytes = 524288) {
  if (typeof raw !== 'string') return { ok: false, error: 'Input must be string' };
  if (raw.length > maxBytes) return { ok: false, error: `Input exceeds ${Math.round(maxBytes / 1024)} KB safety limit` };
  try {
    const parsed = JSON.parse(raw, (key, value) => (DANGEROUS_KEYS.has(key) ? undefined : value));
    return { ok: true, data: parsed };
  } catch (err) {
    return { ok: false, error: err?.message || 'Malformed JSON' };
  }
}

/**
 * Escape CSV cell and neutralize spreadsheet formula prefixes cleanly.
 * @param {unknown} val
 * @param {{ preserveNegativeNumbers?: boolean }} [opts]
 * @returns {string}
 */
export function csvCell(val, opts = {}) {
  if (val === null || val === undefined) return '""';
  if (typeof val === 'number') {
    return Number.isFinite(val) ? String(val) : '""';
  }
  let s = String(val);
  if (opts.preserveNegativeNumbers && /^-\d+(\.\d+)?$/.test(s.trim())) {
    return s.trim();
  }
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Download text or binary Blob cleanly and revoke object URL promptly.
 * @param {string} filename
 * @param {string|Blob|Uint8Array} content
 * @param {string} [mime='text/plain;charset=utf-8']
 */
export function downloadBlob(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Export table safely to RFC 4180 CSV with formula-injection protection.
 * @param {string} filename
 * @param {string[]} headers
 * @param {Array<Array<unknown>>} rows
 * @param {{ preserveNegativeNumbers?: boolean }} [opts]
 */
export function exportSafeCsv(filename, headers, rows, opts = {}) {
  const lines = [headers.map((h) => csvCell(h)).join(',')];
  for (const row of rows) {
    lines.push(row.map((c) => csvCell(c, opts)).join(','));
  }
  downloadBlob(filename, `${lines.join('\r\n')}\r\n`, 'text/csv;charset=utf-8');
}

/**
 * Configure a 2D canvas cleanly for HiDPI displays (clamped <= 2.25x to guard memory).
 * @param {HTMLCanvasElement} canvas
 * @param {number} [fallbackW=640]
 * @param {number} [fallbackH=260]
 * @returns {CanvasRenderingContext2D|null}
 */
export function fitRetinaCanvas(canvas, fallbackW = 640, fallbackH = 260) {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(240, Math.round(rect.width || canvas.clientWidth || fallbackW));
  const cssH = Math.max(140, Math.round(rect.height || canvas.clientHeight || fallbackH));
  const dpr = Math.min(2.25, window.devicePixelRatio || 1);
  const targetW = Math.min(4096, Math.round(cssW * dpr));
  const targetH = Math.min(4096, Math.round(cssH * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(targetW / cssW, 0, 0, targetH / cssH, 0, 0);
  return Object.assign(ctx, { __cssW: cssW, __cssH: cssH });
}

/**
 * Parse hex color (#RGB or #RRGGBB) to [r, g, b] in 0..255.
 * @param {string} hex
 * @returns {[number, number, number]}
 */
export function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    return clean.split('').map((c) => parseInt(c + c, 16));
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0
    ];
  }
  return [16, 185, 129];
}

/**
 * W3C WCAG 2.2 relative luminance calculation.
 * @param {string} hex
 * @returns {number}
 */
export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Compute contrast ratio between two hex colors (1..21).
 * @param {string} hexA
 * @param {string} hexB
 * @returns {number}
 */
export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Read active motion scale honoring Biometric Safe Lock & prefers-reduced-motion.
 * @returns {number} 0 (static) | 0.45 (calm) | 1 (full)
 */
export function getMotionScale() {
  if (typeof window !== 'undefined' && typeof window.__observatoryMotionScale === 'number') {
    return window.__observatoryMotionScale;
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 0;
  }
  return 1;
}

/**
 * Deterministic canonical JSON serialization with lexicographically sorted keys.
 * @param {unknown} val
 * @returns {string}
 */
export function canonicalJson(val) {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(val).filter((k) => !DANGEROUS_KEYS.has(k) && val[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(val[k])}`).join(',')}}`;
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

/**
 * Pure-JS FIPS 180-4 SHA-256 synchronous digest (works offline & file://).
 * @param {string|Uint8Array} input
 * @returns {string} 64-char lowercase hex string
 */
export function sha256Sync(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const bitLen = bytes.length * 8;
  const padLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(padLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

/**
 * Pure-JS IEEE 802.3 CRC32 (for binary integrity checks).
 * @param {Uint8Array} bytes
 * @returns {number} unsigned 32-bit CRC
 */
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Active War-Room cleanup registry so animations/timers never leak across tab switches.
 */
const activeCleanups = new Set();

export function registerWarRoomCleanup(fn) {
  if (typeof fn === 'function') activeCleanups.add(fn);
}

export function runAllWarRoomCleanups() {
  for (const fn of Array.from(activeCleanups)) {
    try { fn(); } catch {}
  }
  activeCleanups.clear();
}

/**
 * Dispatch an immutable audit telemetry event hooked by Realm 96 Merkle Loggers.
 * @param {string} category
 * @param {string} action
 * @param {object} [meta={}]
 */
export function emitAuditEvent(category, action, meta = {}) {
  try {
    window.dispatchEvent(new CustomEvent('obs:audit-event', {
      detail: { category, action, meta, ts: Date.now() }
    }));
  } catch {}
}
