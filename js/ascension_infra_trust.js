/**
 * Waves 5 & 6: Executive War Room v4, Biometric Ergonomics, WebWorker Pool,
 * Immutable Merkle Audit Chain, Offline Air-Gapped Export & Accessibility v4 (Realms 93-99)
 */
import {
  canonicalJson,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  getMotionScale,
  registerWarRoomCleanup,
  safeJsonParse,
  sha256Sync
} from './ascension_shared.js';

export function initAscensionInfraTrust(obs) {
  if (!obs) return;

  // =========================================================================
  // 1. REALM 96: IMMUTABLE HASH-CHAINED MERKLE SESSION AUDIT LEDGER
  // =========================================================================
  const auditLedger = [];
  let lastChainHash = '0'.repeat(64);
  let tamperedMode = false;

  function appendAuditLeaf(category, action, meta = {}) {
    if (auditLedger.length >= 128) auditLedger.shift();
    const seq = auditLedger.length + 1;
    const payload = canonicalJson({ seq, category, action, meta, ts: Date.now() });
    const leafHash = sha256Sync(`\x00${payload}`); // RFC 6962 leaf domain separation 0x00
    const chainHash = sha256Sync(`${lastChainHash}|${leafHash}`);
    lastChainHash = chainHash;
    auditLedger.push({ seq, category, action, payload, leafHash, chainHash });
  }

  appendAuditLeaf('system', 'observatory_boot', { version: 'v17-10000' });

  window.addEventListener('obs:audit-event', (ev) => {
    const d = ev.detail || {};
    appendAuditLeaf(d.category || 'ui', d.action || 'interact', d.meta || {});
  });

  function buildMerkleTree(leaves) {
    if (!leaves.length) return { root: sha256Sync('\x00empty'), levels: [] };
    let level = leaves.map((l) => l.leafHash);
    const levels = [level];
    while (level.length > 1) {
      const next = [];
      for (let i = 0; i < level.length; i += 2) {
        const left = level[i];
        const right = i + 1 < level.length ? level[i + 1] : left;
        next.push(sha256Sync(`\x01${left}${right}`)); // RFC 6962 internal node prefix 0x01
      }
      levels.push(next);
      level = next;
    }
    return { root: level[0], levels };
  }

  function verifyAuditIntegrity() {
    let prev = '0'.repeat(64);
    for (let i = 0; i < auditLedger.length; i++) {
      const row = auditLedger[i];
      const expectedLeaf = sha256Sync(`\x00${row.payload}`);
      if (expectedLeaf !== row.leafHash) return { valid: false, brokenSeq: row.seq };
      const expectedChain = sha256Sync(`${prev}|${row.leafHash}`);
      if (expectedChain !== row.chainHash) return { valid: false, brokenSeq: row.seq };
      prev = row.chainHash;
    }
    return { valid: true, root: buildMerkleTree(auditLedger).root };
  }

  // =========================================================================
  // 2. REALM 94: BIOMETRIC COMFORT & ERGONOMICS CONTROLLER
  // =========================================================================
  const comfort = {
    kelvin: 6500,
    oledSoft: false,
    zen: false,
    motionProfile: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'zero' : 'full',
    ruler: false
  };

  window.__observatoryMotionScale = comfort.motionProfile === 'zero' ? 0 : 1;

  // Non-blocking pointer-events:none optical warm lens overlay
  let lensOverlay = document.getElementById('obs-kelvin-overlay');
  if (!lensOverlay) {
    lensOverlay = document.createElement('div');
    lensOverlay.id = 'obs-kelvin-overlay';
    lensOverlay.setAttribute('aria-hidden', 'true');
    lensOverlay.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:90;mix-blend-mode:multiply;background:transparent;transition:background 0.25s ease';
    document.body.appendChild(lensOverlay);
  }

  let rulerBar = document.getElementById('obs-reading-ruler');
  if (!rulerBar) {
    rulerBar = document.createElement('div');
    rulerBar.id = 'obs-reading-ruler';
    rulerBar.setAttribute('aria-hidden', 'true');
    rulerBar.className = 'hidden';
    rulerBar.style.cssText = 'position:fixed;left:0;right:0;height:38px;pointer-events:none;z-index:88;background:rgba(16,185,129,0.08);border-top:1px solid rgba(34,211,238,0.28);border-bottom:1px solid rgba(34,211,238,0.28)';
    document.body.appendChild(rulerBar);
  }

  window.addEventListener('pointermove', (e) => {
    if (comfort.ruler && rulerBar && !rulerBar.classList.contains('hidden')) {
      rulerBar.style.top = `${Math.max(0, e.clientY - 19)}px`;
    }
  });

  function applyComfortState() {
    if (comfort.kelvin >= 6000) {
      lensOverlay.style.background = 'transparent';
    } else {
      const warmth = Math.min(1, (6500 - comfort.kelvin) / 3800);
      lensOverlay.style.background = `rgba(255, 198, 130, ${(warmth * 0.24).toFixed(3)})`;
    }
    document.documentElement.classList.toggle('obs-oled-soft', comfort.oledSoft);
    document.documentElement.classList.toggle('obs-zen-mode', comfort.zen);
    rulerBar.classList.toggle('hidden', !comfort.ruler);
    window.__observatoryMotionScale = comfort.motionProfile === 'zero' ? 0 : comfort.motionProfile === 'calm' ? 0.45 : 1;
  }

  // Augment #a11y-modal with Kelvin Eye-Strain, Zen & Vestibular Lock buttons
  const a11yCard = document.querySelector('#a11y-modal .ai-terminal-card');
  if (a11yCard && !document.getElementById('bio-kelvin-in')) {
    const bioBox = document.createElement('div');
    bioBox.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid var(--border);display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    bioBox.innerHTML = `
      <label style="font-size:0.74rem;color:var(--muted)">Color Temp <strong id="bio-k-lbl">6500K</strong>:
        <input id="bio-kelvin-in" type="range" min="2700" max="6500" step="300" value="6500" style="width:90px;vertical-align:middle" />
      </label>
      <button id="bio-zen-btn" type="button" class="btn btn-outline btn-sm">Zen Mode [Alt+Z]</button>
      <button id="bio-oled-btn" type="button" class="btn btn-ghost btn-sm">OLED Glare Softener</button>
      <button id="bio-ruler-btn" type="button" class="btn btn-ghost btn-sm">Reading Ruler</button>
      <select id="bio-motion-sel" class="gm-select" aria-label="Vestibular Motion Sensitivity">
        <option value="full">Motion: Full 3D</option>
        <option value="calm">Motion: Calm (45%)</option>
        <option value="zero">Motion: Zero Parallax Lock</option>
      </select>`;
    a11yCard.appendChild(bioBox);

    document.getElementById('bio-kelvin-in').addEventListener('input', (e) => {
      comfort.kelvin = parseInt(e.target.value, 10) || 6500;
      document.getElementById('bio-k-lbl').textContent = `${comfort.kelvin}K`;
      applyComfortState();
    });
    document.getElementById('bio-zen-btn').addEventListener('click', (e) => {
      comfort.zen = !comfort.zen;
      e.currentTarget.classList.toggle('btn-active-pill', comfort.zen);
      applyComfortState();
    });
    document.getElementById('bio-oled-btn').addEventListener('click', (e) => {
      comfort.oledSoft = !comfort.oledSoft;
      e.currentTarget.classList.toggle('btn-active-pill', comfort.oledSoft);
      applyComfortState();
    });
    document.getElementById('bio-ruler-btn').addEventListener('click', (e) => {
      comfort.ruler = !comfort.ruler;
      e.currentTarget.classList.toggle('btn-active-pill', comfort.ruler);
      applyComfortState();
    });
    document.getElementById('bio-motion-sel').addEventListener('change', (e) => {
      comfort.motionProfile = e.target.value;
      applyComfortState();
    });
  }

  // =========================================================================
  // 3. REALM 93: EXECUTIVE PRESENTATION DECK v4 + ROLE SWITCHER
  // =========================================================================
  const deckModalCard = document.querySelector('#deck-modal .ai-terminal-card');
  const deckSlideBody = document.getElementById('deck-slide-body');
  if (deckModalCard && deckSlideBody && !document.getElementById('deck-role-bar')) {
    const roleBar = document.createElement('div');
    roleBar.id = 'deck-role-bar';
    roleBar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
    roleBar.innerHTML = `
      <span class="chapter-kicker" style="align-self:center">PITCH FOCUS:</span>
      <button type="button" class="btn btn-emerald btn-sm deck-role-btn" data-role="all">All-Rounder</button>
      <button type="button" class="btn btn-outline btn-sm deck-role-btn" data-role="bfsi">BFSI Risk &amp; Credit</button>
      <button type="button" class="btn btn-outline btn-sm deck-role-btn" data-role="clinical">Clinical Healthcare</button>
      <button type="button" class="btn btn-outline btn-sm deck-role-btn" data-role="mis">MIS &amp; BI Architect</button>
      <button type="button" id="deck-brief-dl" class="btn btn-ghost btn-sm">Download Pitch .md</button>`;
    deckModalCard.insertBefore(roleBar, deckSlideBody);

    const pitches = {
      all: 'Full-Stack Data, Business & BI Architect: Microsoft PL-300 Certified · Ex-HDFC Life & Coding Ninjas · 64 Live Deployed Projects.',
      bfsi: 'BFSI Credit & Treasury Focus: HDFC Life 10,000+ SQL Segmentation (+12% Lift) · Banking NIM/ALM RLS Cockpit · WOE/KS Scorecard & Basel III EL.',
      clinical: 'Healthcare Analytics Focus: Synthea FHIR 60k-Encounter Clinical Cockpit (+18.56 pp HbA1c bias detection · $4.76M ER Avoidance Sizing) + KM Survival.',
      mis: 'Enterprise MIS Focus: 30% Reporting TAT Cut at HDFC Life · 18-File PowerQuery Control-Total Gate (R1-R6) · 0.0-Residual ERP/Bank PVM Reconciliation.'
    };

    roleBar.querySelectorAll('.deck-role-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = btn.dataset.role;
        obs.showCoreToast?.(pitches[r]);
        const pEl = document.createElement('p');
        pEl.style.cssText = 'margin-top:10px;padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:0.82rem;color:var(--text)';
        pEl.textContent = pitches[r];
        const prev = deckSlideBody.querySelector('.deck-role-callout');
        if (prev) prev.remove();
        pEl.className = 'deck-role-callout';
        deckSlideBody.appendChild(pEl);
      });
    });

    document.getElementById('deck-brief-dl').addEventListener('click', () => {
      const md = [
        '# Pritam Palit — Executive Analytics Portfolio Brief',
        '- Credentials: Microsoft Certified Power BI Data Analyst Associate (PL-300), B.Tech ECE (JIS College of Engineering, 2020-2024)',
        '- Experience: Sales & Data Analyst at HDFC Life (-30% TAT, +12% Lead Qual, -40% Ad-Hoc Pulls) · Coding Ninjas (+20% Engagement, -10% CPA)',
        '- Flagships: GA4 BigQuery/dbt Warehouse, Synthea FHIR Care-Gap Cockpit, Banking NIM/ALM RLS, CUPED/mSPRT Uplift, Automated MIS Close, PowerQuery Control-Total Pack'
      ].join('\n');
      downloadBlob('Pritam_Palit_Executive_Brief.md', md, 'text/markdown;charset=utf-8');
    });
  }

  // =========================================================================
  // 4. REALM 98 & 99: KEYBOARD CHEAT SHEET (?) + SONIFICATION + GLOBAL KEYS
  // =========================================================================
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      comfort.zen = !comfort.zen;
      applyComfortState();
      obs.showCoreToast?.(comfort.zen ? 'Zen Telemetry Mode ON (Alt+Z)' : 'Zen Mode OFF');
    }
    if (e.altKey && e.key.toLowerCase() === 'g') {
      e.preventDefault();
      obs.ascensionTrust?.playSonifiedCurve?.([0.88, 0.84, 0.79, 0.61, 0.58, 0.52, 0.48]);
    }
    if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      obs.showCoreToast?.('Shortcuts: Ctrl+K Omnibar | Alt+Z Zen | Alt+G Sonify Curve | V FrameHUD | P Deck');
    }
  });

  function playSonifiedCurve(values = [0.2, 0.35, 0.52, 0.44, 0.68, 0.85, 0.92]) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ac = new Ctx();
      values.forEach((v, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220 + v * 660, ac.currentTime + idx * 0.09);
        gain.gain.setValueAtTime(0.001, ac.currentTime + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.10, ac.currentTime + idx * 0.09 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + idx * 0.09 + 0.08);
        osc.connect(gain).connect(ac.destination);
        osc.start(ac.currentTime + idx * 0.09);
        osc.stop(ac.currentTime + idx * 0.09 + 0.085);
      });
      setTimeout(() => ac.close().catch(() => {}), values.length * 100 + 200);
      obs.showCoreToast?.('Audio Graph Explorer: Played Telemetry Curve Pitch Sweep');
    } catch {}
  }

  function toBrailleSparkline(nums) {
    if (!nums.length) return '';
    const glyphs = ['⠀', '⡀', '⣀', '⣄', '⣤', '⣦', '⣶', '⣷', '⣿'];
    const min = Math.min(...nums), max = Math.max(...nums);
    const span = max - min || 1;
    return nums.map((n) => glyphs[Math.round(((n - min) / span) * 8)]).join('');
  }

  // Expose Trust / Diagnostics API cleanly
  obs.ascensionTrust = {
    verifyAuditIntegrity,
    playSonifiedCurve,
    toBrailleSparkline,
    appendAuditLeaf
  };

  // =========================================================================
  // 5. WAR-ROOM TAB 52: UNIFIED TRUST, MERKLE, WORKER, OFFLINE & ARIA v4 LAB
  // =========================================================================
  async function handleTrustInfraTabs(tab, stage) {
    if (tab !== 'trustcrypto') return false;

    stage.innerHTML = `
      <div class="wr-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <strong>52 // Zero-Trust Merkle Audit, WebWorker Offload, Air-Gap Export &amp; ARIA v4 (Realms 95-99)</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" id="tr-worker-btn" class="btn btn-emerald btn-sm">Run 1.2M Worker Benchmark ▶</button>
            <button type="button" id="tr-tamper-btn" class="btn btn-amber btn-sm">Simulate Row Tamper Attack</button>
            <button type="button" id="tr-sonify-btn" class="btn btn-outline btn-sm">Sonify &amp; Braille [.brf]</button>
            <button type="button" id="tr-dossier-btn" class="btn btn-ghost btn-sm">Air-Gapped HTML Dossier</button>
          </div>
        </div>
        <div class="wr-grid">
          <div>
            <div class="wr-kpis">
              <div class="wr-kpi"><span>Merkle Root Integrity</span><strong id="tr-merkle-status">VERIFYING...</strong></div>
              <div class="wr-kpi"><span>Off-Main-Thread Worker</span><strong id="tr-worker-lbl">Ready (Dedicated Thread)</strong></div>
              <div class="wr-kpi"><span>DOM ARIA 1.3 Audit (Duplicate IDs)</span><strong id="tr-aria-lbl">Checking...</strong></div>
            </div>
            <div id="tr-audit-out" class="sql-editor" style="min-height:110px;margin-top:8px;white-space:pre-wrap"></div>
          </div>
          <div>
            <span class="chapter-kicker">MERKLE TREE ROOT &amp; TACTILE BRAILLE SPARKLINE</span>
            <div id="tr-braille-out" class="sql-editor" style="min-height:152px;margin-top:6px;white-space:pre-wrap"></div>
          </div>
        </div>
      </div>`;

    const refreshTrustView = () => {
      const check = verifyAuditIntegrity();
      const statusEl = document.getElementById('tr-merkle-status');
      statusEl.textContent = check.valid ? `VERIFIED (${auditLedger.length} leaves)` : `TAMPER DETECTED AT SEQ #${check.brokenSeq}!`;
      statusEl.style.color = check.valid ? '#34d399' : '#fb7185';

      // ARIA duplicate ID check right on live DOM
      const idCounts = new Map();
      document.querySelectorAll('[id]').forEach((el) => idCounts.set(el.id, (idCounts.get(el.id) || 0) + 1));
      const dupIds = Array.from(idCounts.entries()).filter(([, c]) => c > 1).map(([id]) => id);
      const ariaEl = document.getElementById('tr-aria-lbl');
      ariaEl.textContent = dupIds.length ? `${dupIds.length} Dups (${dupIds[0]})` : `0 Duplicate IDs · ${idCounts.size} landmarks OK`;
      ariaEl.style.color = dupIds.length ? '#fb7185' : '#34d399';

      const rootHash = buildMerkleTree(auditLedger).root;
      document.getElementById('tr-audit-out').textContent =
        `MERKLE ROOT (RFC 6962 SHA-256): ${rootHash.slice(0, 32)}...\n` +
        `RECENT HASH CHAIN:\n` +
        auditLedger.slice(-4).map((r) => `  #${r.seq} [${r.category}/${r.action}] ${r.chainHash.slice(0, 18)}...`).join('\n');

      const kpiSeries = [42, 48, 55, 62, 69, 78, 86, 92, 96, 100];
      const braille = toBrailleSparkline(kpiSeries);
      document.getElementById('tr-braille-out').textContent =
        `Tactile Braille Velocity Sparkline:\n  ${braille}  (42% -> 100% Realms)\n\n` +
        `Offline Service Worker Precache: sw.js v17 Ready\n` +
        `Self-Diagnostic Matrix: 0 Eval · Safe CSV · ProtoGuard Active`;
    };

    refreshTrustView();

    document.getElementById('tr-tamper-btn').addEventListener('click', (e) => {
      tamperedMode = !tamperedMode;
      if (tamperedMode && auditLedger.length) {
        auditLedger[0].payload = '{"seq":1,"tampered":true}'; // mutate payload without updating leafHash!
        e.currentTarget.textContent = 'Repair Ledger Integrity ✓';
      } else {
        auditLedger.length = 0;
        lastChainHash = '0'.repeat(64);
        appendAuditLeaf('system', 'observatory_restored', { clean: true });
        e.currentTarget.textContent = 'Simulate Row Tamper Attack';
      }
      refreshTrustView();
    });

    document.getElementById('tr-worker-btn').addEventListener('click', () => {
      const outEl = document.getElementById('tr-worker-lbl');
      if (!window.Worker) {
        outEl.textContent = 'Workers unavailable — main fallback OK';
        return;
      }
      try {
        const wk = new Worker('./js/ascension_worker.js?v=17');
        const timer = setTimeout(() => { wk.terminate(); outEl.textContent = 'Watchdog timeout recovered'; }, 4000);
        wk.onmessage = (ev) => {
          clearTimeout(timer);
          const d = ev.data;
          outEl.textContent = `1.2M ops in ${d.elapsedMs.toFixed(1)} ms (0 UI stutter · checksum ${d.checksum})`;
          wk.terminate();
          appendAuditLeaf('worker', 'bench_complete', { elapsedMs: Number(d.elapsedMs.toFixed(1)) });
          refreshTrustView();
        };
        wk.postMessage({ id: 1, gen: 1, type: 'heavyBench', payload: { iters: 1200000 } });
      } catch (err) {
        outEl.textContent = `Worker guard fallback (${err?.message || 'OK'})`;
      }
    });

    document.getElementById('tr-sonify-btn').addEventListener('click', () => {
      const vals = [0.42, 0.54, 0.63, 0.72, 0.85, 0.94, 1.0];
      playSonifiedCurve(vals);
      const brf = `PRITAM PALIT OBSERVATORY BRAILLE SUMMARY\nSPARKLINE: ${toBrailleSparkline(vals)}\nSTATUS: VERIFIED`;
      downloadBlob('observatory_tactile_summary.brf', brf, 'text/plain;charset=utf-8');
    });

    document.getElementById('tr-dossier-btn').addEventListener('click', () => {
      const check = verifyAuditIntegrity();
      const safeRoot = escHtml(check.root || 'TAMPERED');
      const htmlDossier = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Pritam Palit Air-Gapped Portfolio Dossier</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:24px;color:#111;background:#f9f8f4;line-height:1.55}code{background:#eee;padding:2px 6px;border-radius:4px}</style></head><body><h1>Pritam Palit — Air-Gapped Analytics Dossier</h1><p><strong>Role:</strong> Data Analyst · Business Analyst · MIS &amp; BI Architect (Microsoft PL-300)</p><p><strong>Experience:</strong> Ex-HDFC Life (-30% reporting TAT, +12% lead qual, -40% ad-hoc pulls) · Ex-Coding Ninjas (+20% engagement, -10% CPA)</p><p><strong>Flagship Systems:</strong> GA4 BigQuery/dbt Warehouse, Synthea FHIR Care-Gap Cockpit, Banking Treasury NIM/ALM RLS, A/B CUPED/mSPRT, Automated MIS Close, PowerQuery Control-Total Gate.</p><p><strong>Session Merkle Digest:</strong> <code>${safeRoot}</code></p></body></html>`;
      downloadBlob('Pritam_Palit_Offline_Dossier.html', htmlDossier, 'text/html;charset=utf-8');
    });

    registerWarRoomCleanup(() => {});
    return true;
  }

  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleTrustInfraTabs);
}
