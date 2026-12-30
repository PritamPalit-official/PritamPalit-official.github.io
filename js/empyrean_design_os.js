/**
 * Empyrean Design OS (Act XIX Realms 181-190 + Realms 239, 243, 244, 245, 248)
 * - Swiss Newspaper Print-Edition Theme (Zurich 1962)
 * - Multi-Language Localization (English / Hindi Devanagari / Bengali Script)
 * - Spring-Damper Physics & Desktop Context Pointer Cursor
 * - Calm Long-Form Technical Essay Sanctuary (5 Monographs + Sidenotes + J/K Focus)
 * - WebAudio Euclidean Polyrhythm Sequencer + FFT Waterfall + Modal Foley Synth
 * - Botanical L-System / Voronoi Stained-Glass Generator & Power-User Vim ':' Modal
 */
import {
  apcaContrast,
  contrastRatio,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  obsTelemetry,
  oklchToSrgbGamutMapped,
  pinChartToPip,
  registerWarRoomCleanup,
  srgbToOklch,
  stepSpring,
  uebBrailleEncode
} from './tier10_shared.js';
import { getRealmMeta, jumpToTier10Realm } from './tier10_registry.js';

// =========================================================================
// 1. MULTI-LANGUAGE LOCALIZATION DICTIONARY (EN / HI / BN - Realm 183)
// =========================================================================
export const I18N_DICT = {
  en: {
    langName: 'English',
    navStory: '01 Story',
    navFlagships: '02 Flagships',
    navApps: '03 64 Apps',
    navWarroom: '04 War-Room',
    navContact: '05 Contact',
    heroEyebrow: 'MICROSOFT PL-300 · GOOGLE DATA ANALYTICS · 1+ YR INDUSTRY EXPERIENCE',
    heroRole: 'Data Analyst · Analytics Engineer · BI & MIS Architect',
    heroAvailable: 'Actively Seeking Analytics & BI Roles · Bengaluru / Remote',
    btnResume: 'Resume ↓',
    btnAskAi: 'Ask AI ⌘J',
    btnOrbit: '3D Orbit',
    btnSwiss: '📰 Swiss',
    secStory: '01 // CAREER & GOVERNANCE MANDATE',
    secFlagships: '02 // TOP 6 ARCHITECTURAL MONOLITHS',
    secGalaxy: '03 // COMPLETE 64-APP LIVE ARCHIVE',
    secWarroom: '04 // INTERACTIVE WAR-ROOM & TIER-30 INFINITY',
    secContact: '05 // DIRECT DISPATCH',
    footerStatus: '5,000 REALMS · 5,00,000-POINT TIER-30 INFINITY · 64/64 APPS LIVE',
    directorLabel: "🎬 Director's Cut"
  },
  hi: {
    langName: 'हिन्दी',
    navStory: '01 परिचय',
    navFlagships: '02 प्रमुख प्रणाली',
    navApps: '03 64 लाइव ऐप्स',
    navWarroom: '04 वॉर-रूम',
    navContact: '05 संपर्क',
    heroEyebrow: 'माइक्रोसॉफ्ट PL-300 · गूगल डेटा एनालिटिक्स · 1+ वर्ष उद्योग अनुभव',
    heroRole: 'डेटा एनालिस्ट · एनालिटिक्स इंजीनियर · BI और MIS आर्किटेक्ट',
    heroAvailable: 'डेटा और BI भूमिकाओं के लिए उपलब्ध · बेंगलुरु / रिमोट',
    btnResume: 'रिज़्यूमे ↓',
    btnAskAi: 'AI से पूछें ⌘J',
    btnOrbit: '3D ऑर्बिट',
    btnSwiss: '📰 स्विस प्रिंट',
    secStory: '01 // करियर और डेटा गवर्नेंस मानक',
    secFlagships: '02 // शीर्ष 6 प्रमुख एनालिटिक्स प्रणालियाँ',
    secGalaxy: '03 // संपूर्ण 64 लाइव एनालिटिक्स संग्रह',
    secWarroom: '04 // इंटरैक्टिव वॉर-रूम और टियर-30 इन्फिनिटी ऑब्ज़र्वेटरी',
    secContact: '05 // सीधा संपर्क और साक्षात्कार',
    footerStatus: '5,000 रियलम · 5,00,000-पॉइंट टियर-30 इन्फिनिटी · 64/64 ऐप्स सक्रिय',
    directorLabel: '🎬 डायरेक्टर टूर'
  },
  bn: {
    langName: 'বাংলা',
    navStory: '০১ পরিচিতি',
    navFlagships: '০২ প্রধান প্রজেক্ট',
    navApps: '০৩ ৬৪ লাইভ অ্যাপ',
    navWarroom: '০৪ ওয়ার-রুম',
    navContact: '০৫ যোগাযোগ',
    heroEyebrow: 'মাইক্রোসফট PL-300 · গুগল ডেটা অ্যানালিটিক্স · ১+ বছরের শিল্প অভিজ্ঞতা',
    heroRole: 'ডেটা অ্যানালিস্ট · অ্যানালিটিক্স ইঞ্জিনিয়ার · BI ও MIS আর্কিটেক্ট',
    heroAvailable: 'ডেটা ও BI পদের জন্য প্রস্তুত · বেঙ্গালুরু / রিমোট',
    btnResume: 'রিজিউমে ↓',
    btnAskAi: 'AI জিজ্ঞাসা ⌘J',
    btnOrbit: '3D অরবিট',
    btnSwiss: '📰 সুইস প্রিন্ট',
    secStory: '০১ // কর্মজীবন ও ডেটা গভর্নেন্স মানদণ্ড',
    secFlagships: '০২ // শীর্ষ ৬টি প্রধান অ্যানালিটিক্স সিস্টেম',
    secGalaxy: '০৩ // সম্পূর্ণ ৬৪টি লাইভ অ্যাপ আর্কাইভ',
    secWarroom: '০৪ // ইন্টারঅ্যাক্টিভ ওয়ার-রুম ও টিয়ার-৩০ ইনফিনিটি অবজারভেটরি',
    secContact: '০৫ // সরাসরি যোগাযোগ ও সাক্ষাৎকার',
    footerStatus: '৫,০০০ রিয়াল্ম · ৫,০০,০০০-পয়েন্ট টিয়ার-৩০ ইনফিনিটি · ৬৪/৬৪ অ্যাপ লাইভ',
    directorLabel: '🎬 ডিরেক্টর কাট'
  }
};

export function setObservatoryLanguage(lang) {
  const code = I18N_DICT[lang] ? lang : 'en';
  const d = I18N_DICT[code];
  document.documentElement.lang = code;
  document.documentElement.dataset.lang = code;
  try { localStorage.setItem('obs_lang_v1', code); } catch {}

  const map = [
    ['.nav-links a[href="#chapter-story"]', d.navStory],
    ['.nav-links a[href="#chapter-flagships"]', d.navFlagships],
    ['.nav-links a[href="#chapter-galaxy"]', d.navApps],
    ['.nav-links a[href="#chapter-warroom"]', d.navWarroom],
    ['.nav-links a[href="#chapter-connect"]', d.navContact],
    ['#open-ai-btn', d.btnAskAi],
    ['#toggle-3d-focus', d.btnOrbit],
    ['#swiss-theme-btn', d.btnSwiss],
    ['.hero-chapter .sec-kicker', d.heroEyebrow],
    ['.hero-chapter .hero-sub', d.heroRole],
    ['#chapter-story .sec-kicker', d.secStory],
    ['#chapter-flagships .sec-kicker', d.secFlagships],
    ['#chapter-galaxy .sec-kicker', d.secGalaxy],
    ['#chapter-warroom .sec-kicker', d.secWarroom],
    ['#chapter-connect .sec-kicker', d.secContact],
    ['#open-director-cut-btn', d.directorLabel]
  ];
  for (const [sel, val] of map) {
    const el = document.querySelector(sel);
    if (el && val) el.textContent = val;
  }
  document.querySelectorAll('.lang-pill-btn').forEach((b) => {
    const act = b.dataset.lang === code;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  });
  window.dispatchEvent(new CustomEvent('obs:lang-changed', { detail: { lang: code } }));
  emitAuditEvent('i18n', 'switch', { lang: code });
  return code;
}

// =========================================================================
// 2. ADAPTIVE SWISS NEWSPAPER PRINT EDITION THEME (ZURICH 1962 - Realm 182)
// =========================================================================
export function setSwissBroadsheet(on) {
  const active = Boolean(on);
  if (active) {
    document.documentElement.setAttribute('data-theme', 'swiss');
    document.documentElement.removeAttribute('data-daylight');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  try { localStorage.setItem('obs_swiss_v1', active ? '1' : '0'); } catch {}

  const btn = document.getElementById('swiss-theme-btn');
  if (btn) {
    btn.classList.toggle('btn-active-pill', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  let mast = document.getElementById('swiss-masthead');
  if (active && !mast) {
    mast = document.createElement('div');
    mast.id = 'swiss-masthead';
    mast.className = 'swiss-masthead';
    mast.innerHTML = `
      <div class="swiss-mast-top">
        <span>NO. 250 · EMPYREAN EDITION</span>
        <span>BENGALURU · KALYANI · ZURICH 1962 GRID</span>
        <span>250 REALMS · 25,000 VERIFIED POINTS</span>
      </div>
      <div class="swiss-mast-title">THE CELESTIAL OBSERVATORY BROADSHEET</div>
      <div class="swiss-mast-sub">Pritam Palit — Verified Business Intelligence, Causal Econometrics &amp; Systems Architecture Dossier</div>
    `;
    const main = document.querySelector('main') || document.body;
    main.insertBefore(mast, main.firstChild);
  } else if (!active && mast) {
    mast.remove();
  }
  window.dispatchEvent(new CustomEvent('obs:theme-mode', { detail: { swiss: active } }));
  emitAuditEvent('theme', 'swiss', { active });
}

// =========================================================================
// 3. TECHNICAL ESSAY SANCTUARY READER (Realm 190 - 5 Curated Monographs)
// =========================================================================
const MONOGRAPHS = [
  {
    id: 'zero-cost-stack',
    title: 'Zero-Cost Warehouse Discipline: Replacing Manual Excel MIS With Contracts',
    meta: '~6 min read · Governance & DuckDB SQL',
    tldr: [
      'Spreadsheets fail silently when upstream columns shift or totals omit adjustments.',
      'Enforce explicit Control-Total Reconciliation Gates before any downstream chart renders.',
      'Partitioned Parquet + DuckDB SQL handles millions of analyst rows locally at ₹0/yr cloud spend.'
    ],
    paragraphs: [
      'Across BFSI and growth reporting teams, most broken dashboards trace back not to visual design flaws, but to silent schema drift inside multi-tab monthly Excel workbooks.',
      'By separating Raw Ingestion from Curated Gold Marts with deterministic row-level checks (Debit equals Credit, non-null customer keys, bounded timestamps), analysts eliminate late-night boardroom reconciliation scrambles.',
      'In the GA4 Clickstream and Automated Monthly MIS engines demonstrated inside this Observatory, partition pruning cuts scanned bytes cleanly by over 90% while quarantine tables route malformed records safely without halting executive pipelines.'
    ],
    sidenotes: [
      'Control-Total Gate checks ensure sum(debits) - sum(credits) == 0.00 before publishing.',
      'Partition pruning skips irrelevant shard prefixes prior to column projection.'
    ]
  },
  {
    id: 'causal-over-correlation',
    title: 'Why Observational Correlation Traps Marketing & Risk Decisions',
    meta: '~5 min read · Pearl Do-Calculus & DML',
    tldr: [
      'Conditioning blindly on post-treatment variables or colliders creates phantom correlations.',
      'Always map the causal DAG before running pricing or retention regressions.',
      'Cross-fitted Double/Debiased ML cancels high-dimensional nuisance regularization bias.'
    ],
    paragraphs: [
      'A classic error in retention modeling occurs when coupon discounts target already loyal buyers: naive correlation falsely concludes coupons increase churn or deflate margin needlessly.',
      'Drawing explicit Structural Causal Models exposes Backdoor confounding paths and Collider selection traps instantly. Where unobserved genetics or loyalty breaks Backdoor adjustment, Frontdoor mediators restore true causal identifiability.',
      'Double/Debiased Machine Learning (Chernozhukov et al.) extends this discipline cleanly into dozens of non-linear features via Neyman orthogonal residualization.'
    ],
    sidenotes: [
      'Berkson Paradox: Conditioning on a common effect C opens a spurious edge between independent parents X and Y.',
      'Explore Realm 211 and Realm 212 live in the Causal Frontier War-Room tab.'
    ]
  },
  {
    id: 'honest-uncertainty',
    title: 'Designing Honest Uncertainty & Actionable Recourse For Executives',
    meta: '~4 min read · Conformal Prediction & Counterfactuals',
    tldr: [
      'Point forecasts lie without calibrated uncertainty bands or coverage proofs.',
      'Conformal intervals and Monte Carlo P10/P50/P90 distributions protect CFO decisions.',
      'Counterfactual explanations replace passive blame with realistic approved paths.'
    ],
    paragraphs: [
      'Executives do not actually want false 2-decimal precision; they need honest risk bounds quantifying both upside potential and downside exposure before committing budgets.',
      'Pairing Kaplan-Meier survival curves with Greenwood confidence ribbons — and ROI calculators with hard-cash-only stress tests — prevents inflated expectations during onboarding ramps.',
      'For credit underwriting and operational triage, counterfactual recourse translates opaque risk scores into minimal actionable changes that strictly respect immutable constraints.'
    ],
    sidenotes: [
      'Immutability constraints forbid nonsensical recommendations like reducing applicant age.'
    ]
  },
  {
    id: 'vectorized-browser-os',
    title: 'From Tuple Iteration To Vectorized Columnar Execution In-Browser',
    meta: '~5 min read · Systems & WebAssembly',
    tldr: [
      'Row-by-row JavaScript object loops suffer heavy cache misses and GC pressure.',
      'Contiguous TypedArray selection vectors & late materialization accelerate scans dramatically.',
      'Zero-allocation generational object pools maintain flat-line frame pacing.'
    ],
    paragraphs: [
      'Modern analytical engines like DuckDB and Velox achieve startling single-node speed by processing contiguous batches of 2,048 values rather than pulling one boxed heap object per record.',
      'Pushing Hash-Join Bloom filters straight into base table scans discards unmatching records prior to hashing, while late materialization avoids decoding strings for rows filtered away.',
      'Applying these exact same Struct-of-Arrays arena principles inside browser canvas simulations keeps 60fps graphics free from sudden garbage-collection stutters.'
    ],
    sidenotes: [
      'Explore Realm 221 and Realm 241 to watch live Tuple vs Vectorized races.'
    ]
  },
  {
    id: 'zero-drift-craft',
    title: 'Zero-Drift Verification & Swiss Typographic Discipline',
    meta: '~4 min read · Verification & Design Craft',
    tldr: [
      'A portfolio of 64 apps is worthless without live integrity verification and calm readability.',
      'Automated parity checks guarantee metrics match one single canonical source.',
      'Tabular figures, optical centering, and accessible contrasts respect every visitor.'
    ],
    paragraphs: [
      'Technical depth shines brightest when paired with restraint. Above-the-fold clarity lets busy hiring managers inspect core proof in 30 seconds while deep interactive realms reward curiosity.',
      'Using tabular numerals prevents jumping digits inside live telemetry counters, while calibrated OKLCH colorimetry guarantees graphs stay distinct across color-vision deficiencies.',
      'Every subsystem from SQL parsing to QR passport signing self-audits live in-browser without hidden server state.'
    ],
    sidenotes: [
      'Open Realm 197 or press Ctrl+K and type "audit" to run live integrity checks.'
    ]
  }
];

function openSanctuaryModal(startIdx = 0) {
  let modal = document.getElementById('sanctuary-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'sanctuary-modal';
    modal.className = 'ai-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Calm Technical Essay Sanctuary');
    modal.innerHTML = `
      <div class="sanctuary-shell" data-paper="midnight">
        <div class="sanctuary-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <select id="sanc-essay-sel" class="gm-select" aria-label="Select Monograph"></select>
            <button type="button" class="btn btn-ghost btn-sm sanc-paper-btn active" data-paper="midnight">Midnight</button>
            <button type="button" class="btn btn-ghost btn-sm sanc-paper-btn" data-paper="parchment">Parchment</button>
            <button type="button" class="btn btn-ghost btn-sm sanc-paper-btn" data-paper="sage">Sage</button>
            <button type="button" id="sanc-focus-btn" class="btn btn-outline btn-sm">Focus Para (J/K)</button>
            <button type="button" id="sanc-export-btn" class="btn btn-ghost btn-sm">⬇ Export Notes</button>
          </div>
          <button type="button" id="close-sanctuary-btn" class="btn btn-ghost btn-sm icon-close" aria-label="Close Sanctuary">✕</button>
        </div>
        <div class="sanctuary-progress"><div id="sanc-prog-fill"></div></div>
        <article id="sanc-article" class="sanctuary-article"></article>
      </div>
    `;
    document.body.appendChild(modal);

    const sel = modal.querySelector('#sanc-essay-sel');
    MONOGRAPHS.forEach((m, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `${idx + 1}. ${m.title}`;
      sel.appendChild(opt);
    });

    let focusMode = false;
    let focusIdx = 0;
    const shell = modal.querySelector('.sanctuary-shell');
    const art = modal.querySelector('#sanc-article');
    const prog = modal.querySelector('#sanc-prog-fill');

    const renderEssay = (idx) => {
      const m = MONOGRAPHS[idx] || MONOGRAPHS[0];
      focusIdx = 0;
      const tldrHtml = m.tldr.map((t) => `<li>${escHtml(t)}</li>`).join('');
      const bodyHtml = m.paragraphs.map((p, i) => `
        <div class="sanc-row">
          <p class="sanc-para ${focusMode && i === focusIdx ? 'sanc-focused' : focusMode ? 'sanc-dim' : ''}" data-pidx="${i}">${escHtml(p)}</p>
          ${m.sidenotes[i] ? `<aside class="sanc-sidenote">[${i + 1}] ${escHtml(m.sidenotes[i])}</aside>` : ''}
        </div>
      `).join('');
      art.innerHTML = `
        <header class="sanc-head">
          <span class="chapter-kicker">${escHtml(m.meta)}</span>
          <h1>${escHtml(m.title)}</h1>
          <details class="sanc-tldr" open>
            <summary>Executive TL;DR Summary</summary>
            <ul>${tldrHtml}</ul>
          </details>
        </header>
        <div class="sanc-body">${bodyHtml}</div>
      `;
      art.scrollTop = 0;
      prog.style.width = '10%';
    };

    const updateFocus = () => {
      art.querySelectorAll('.sanc-para').forEach((p, i) => {
        p.classList.toggle('sanc-focused', focusMode && i === focusIdx);
        p.classList.toggle('sanc-dim', focusMode && i !== focusIdx);
      });
    };

    sel.addEventListener('change', () => renderEssay(Number(sel.value)));
    modal.querySelectorAll('.sanc-paper-btn').forEach((b) => b.addEventListener('click', () => {
      shell.dataset.paper = b.dataset.paper;
      modal.querySelectorAll('.sanc-paper-btn').forEach((x) => x.classList.toggle('active', x === b));
    }));
    modal.querySelector('#sanc-focus-btn').addEventListener('click', () => {
      focusMode = !focusMode;
      updateFocus();
    });
    modal.querySelector('#sanc-export-btn').addEventListener('click', () => {
      const m = MONOGRAPHS[Number(sel.value)] || MONOGRAPHS[0];
      const md = `# ${m.title}\n\n${m.meta}\n\n## TL;DR\n${m.tldr.map((t) => `- ${t}`).join('\n')}\n\n${m.paragraphs.join('\n\n')}\n`;
      downloadBlob(`${m.id}-notes.md`, md, 'text/markdown;charset=utf-8');
    });
    art.addEventListener('scroll', () => {
      const max = Math.max(1, art.scrollHeight - art.clientHeight);
      prog.style.width = `${Math.min(100, Math.round((art.scrollTop / max) * 100))}%`;
    });
    modal.querySelector('#close-sanctuary-btn').addEventListener('click', () => modal.classList.add('hidden'));
    window.addEventListener('keydown', (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'Escape') modal.classList.add('hidden');
      if (e.key === 'j' || e.key === 'k') {
        const count = art.querySelectorAll('.sanc-para').length;
        if (!count) return;
        focusMode = true;
        focusIdx = e.key === 'j' ? Math.min(count - 1, focusIdx + 1) : Math.max(0, focusIdx - 1);
        updateFocus();
      }
    });
    modal.__renderEssay = renderEssay;
  }
  const sel = modal.querySelector('#sanc-essay-sel');
  if (sel) sel.value = String(startIdx);
  modal.__renderEssay?.(startIdx);
  modal.classList.remove('hidden');
}

// =========================================================================
// 4. SHARED WEBAUDIO SYNTH + PHYSICAL MODAL MATERIAL FOLEY (Realms 184, 189, 239)
// =========================================================================
let sharedAudioCtx = null;
let audioMasterGain = null;
let foleyEnabled = false;
let foleyMaterial = 'timber';

const MATERIAL_MODES = {
  glass: { ratios: [1.0, 2.32, 3.85, 5.41], baseFreq: 680, q: 36, decay: 0.28 },
  timber: { ratios: [1.0, 3.98, 9.21, 14.1], baseFreq: 310, q: 16, decay: 0.14 },
  stone: { ratios: [1.0, 1.76, 2.91, 4.12], baseFreq: 210, q: 12, decay: 0.11 },
  brass: { ratios: [1.0, 2.0, 2.4, 3.0, 4.2], baseFreq: 440, q: 48, decay: 0.42 }
};

function getSafeAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
    const comp = sharedAudioCtx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    audioMasterGain = sharedAudioCtx.createGain();
    audioMasterGain.gain.value = 0.22;
    audioMasterGain.connect(comp);
    comp.connect(sharedAudioCtx.destination);
  }
  if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
  return sharedAudioCtx;
}

export function playModalMaterialStrike(material = foleyMaterial, pitchScale = 1.0, strikePos = 0.5) {
  if (!foleyEnabled) return;
  try {
    const ctx = getSafeAudio();
    if (!ctx || !audioMasterGain) return;
    const spec = MATERIAL_MODES[material] || MATERIAL_MODES.timber;
    const now = ctx.currentTime;
    const nyquistLimit = ctx.sampleRate * 0.42;

    spec.ratios.forEach((ratio, idx) => {
      const freq = Math.min(nyquistLimit, spec.baseFreq * pitchScale * ratio);
      if (freq <= 40) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      // Strike position alters relative modal excitation cleanly
      const amp = (0.06 / (idx + 1)) * (0.65 + 0.35 * Math.abs(Math.sin((idx + 1) * Math.PI * strikePos)));
      const dur = Math.max(0.04, spec.decay / (1 + idx * 0.45));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioMasterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  } catch { /* silent safe fallback */ }
}

// =========================================================================
// 5. VIM/EMACS MODAL COMMAND NAVIGATION (Realm 245) & POINTER STUDIO (Realm 185)
// =========================================================================
function initVimAndCursorController() {
  // Desktop optional subtle cursor reticle (auto-disabled on coarse touch or reduced motion)
  const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
  let cursorMode = 'native'; // 'native' | 'magnetic' | 'crosshair'
  if (!isCoarse && !document.getElementById('obs-cursor-halo')) {
    const halo = document.createElement('div');
    halo.id = 'obs-cursor-halo';
    halo.className = 'obs-cursor-halo hidden';
    halo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(halo);
    const sx = { x: -100, v: 0 };
    const sy = { x: -100, v: 0 };
    let tx = -100; let ty = -100; let cursorRaf = 0;

    const tickHalo = () => {
      if (cursorMode === 'native' || getMotionScale() === 0) {
        halo.classList.add('hidden');
        cursorRaf = 0;
        return;
      }
      const mx = stepSpring(sx, tx, { stiffness: 420, damping: 28 });
      const my = stepSpring(sy, ty, { stiffness: 420, damping: 28 });
      halo.style.transform = `translate3d(${sx.x - 14}px, ${sy.x - 14}px, 0)`;
      if (mx || my) cursorRaf = requestAnimationFrame(tickHalo);
      else cursorRaf = 0;
    };

    window.addEventListener('pointermove', (e) => {
      if (cursorMode === 'native' || e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY;
      halo.classList.remove('hidden');
      halo.classList.toggle('crosshair', cursorMode === 'crosshair' || Boolean(e.target?.closest?.('canvas')));
      if (!cursorRaf) cursorRaf = requestAnimationFrame(tickHalo);
    }, { passive: true });
    window.__OBS_SET_CURSOR = (mode) => {
      cursorMode = mode || 'native';
      if (cursorMode === 'native') halo.classList.add('hidden');
    };
  }

  // Subtle Vim ':' prompt + gg/G + 'f' link hint badges (only triggers on ':' or explicit enable!)
  if (document.getElementById('vim-statusline')) return;
  const statusBar = document.createElement('div');
  statusBar.id = 'vim-statusline';
  statusBar.className = 'vim-statusline hidden';
  statusBar.innerHTML = `
    <span id="vim-mode-pill" class="vim-pill">-- NORMAL --</span>
    <span id="vim-key-echo" style="font-family:var(--mono);font-size:0.72rem;opacity:0.85"></span>
    <input id="vim-ex-input" type="text" class="vim-ex-input hidden" placeholder=":realm 211 | :theme swiss | :lang bn | :help" aria-label="Vim Ex Command" />
    <span id="vim-hint-note" style="margin-left:auto;font-size:0.7rem;opacity:0.75">gg/G · f hints · :realm N · Esc exit</span>
  `;
  document.body.appendChild(statusBar);

  let vimActive = false;
  let pendingG = false;
  let gTimer = null;
  const exInput = statusBar.querySelector('#vim-ex-input');
  const keyEcho = statusBar.querySelector('#vim-key-echo');
  const modePill = statusBar.querySelector('#vim-mode-pill');
  const hintContainer = document.createElement('div');
  hintContainer.id = 'vim-hint-layer';
  hintContainer.className = 'vim-hint-layer';
  document.body.appendChild(hintContainer);

  let activeHints = [];
  let hintBuffer = '';

  const clearHints = () => {
    hintContainer.innerHTML = '';
    activeHints = [];
    hintBuffer = '';
  };

  const spawnLinkHints = () => {
    clearHints();
    const candidates = Array.from(document.querySelectorAll('a[href], button:not([disabled])')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 10 && r.height > 10 && r.top >= 0 && r.bottom <= window.innerHeight && !el.closest('.hidden');
    }).slice(0, 48);
    const alpha = 'ASDFGHJKLQWERTYU';
    candidates.forEach((el, idx) => {
      const code = alpha[Math.floor(idx / alpha.length)] + alpha[idx % alpha.length];
      const r = el.getBoundingClientRect();
      const tag = document.createElement('span');
      tag.className = 'vim-hint-badge';
      tag.textContent = code;
      tag.style.left = `${Math.max(4, r.left)}px`;
      tag.style.top = `${Math.max(4, r.top)}px`;
      hintContainer.appendChild(tag);
      activeHints.push({ code, el, tag });
    });
    modePill.textContent = '-- HINTS (Type 2 Letters) --';
  };

  const runExCommand = (rawCmd) => {
    const cmd = rawCmd.trim().replace(/^:/, '');
    const parts = cmd.split(/\s+/);
    const head = (parts[0] || '').toLowerCase();
    const arg = (parts[1] || '').toLowerCase();
    if (head === 'realm' || head === 'r') {
      const n = parseInt(arg, 10);
      if (jumpToTier10Realm(n)) keyEcho.textContent = `Jumped -> Realm ${n}`;
      else keyEcho.textContent = `E492: Invalid realm ${arg} (use 101-250)`;
    } else if (head === 'theme') {
      if (arg === 'swiss') setSwissBroadsheet(true);
      else { setSwissBroadsheet(false); if (arg === 'dark') document.documentElement.removeAttribute('data-daylight'); }
      keyEcho.textContent = `Theme -> ${arg || 'default'}`;
    } else if (head === 'lang') {
      setObservatoryLanguage(arg || 'en');
      keyEcho.textContent = `Locale -> ${arg}`;
    } else if (head === 'director') {
      document.getElementById('open-director-cut-btn')?.click();
    } else if (head === 'audit') {
      jumpToTier10Realm(197);
    } else if (head === 'sanctuary' || head === 'read') {
      openSanctuaryModal(0);
    } else if (head === 'q' || head === 'quit' || head === 'off') {
      vimActive = false;
      statusBar.classList.add('hidden');
      clearHints();
    } else if (head === 'help') {
      keyEcho.textContent = 'Cmds: :realm 101..250 | :theme swiss|dark | :lang en|hi|bn | :audit | :director | :sanctuary | :q';
    } else if (cmd) {
      keyEcho.textContent = `E492: Unknown command: ${cmd} (try :help)`;
    }
    exInput.classList.add('hidden');
    exInput.value = '';
    modePill.textContent = '-- NORMAL --';
  };

  exInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { runExCommand(exInput.value); exInput.blur(); }
    else if (e.key === 'Escape') { exInput.classList.add('hidden'); exInput.value = ''; exInput.blur(); }
  });

  window.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const tag = document.activeElement?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;
    if (typing) return;

    if (activeHints.length) {
      if (e.key === 'Escape') { clearHints(); modePill.textContent = '-- NORMAL --'; return; }
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        e.preventDefault();
        hintBuffer += ch;
        const match = activeHints.find((h) => h.code === hintBuffer);
        if (match) {
          clearHints();
          modePill.textContent = '-- NORMAL --';
          match.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          match.el.click();
        } else if (hintBuffer.length >= 2) {
          clearHints();
          modePill.textContent = '-- NORMAL --';
        }
        return;
      }
    }

    if (e.key === ':' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      vimActive = true;
      statusBar.classList.remove('hidden');
      exInput.classList.remove('hidden');
      exInput.value = ':';
      modePill.textContent = '-- COMMAND --';
      exInput.focus();
      return;
    }

    if (!vimActive) return;
    if (e.key === 'Escape') {
      clearHints();
      exInput.classList.add('hidden');
      vimActive = false;
      statusBar.classList.add('hidden');
      return;
    }
    if (e.key === 'f') { e.preventDefault(); spawnLinkHints(); return; }
    if (e.key === 'j') { window.scrollBy({ top: 140, behavior: getMotionScale() ? 'smooth' : 'auto' }); keyEcho.textContent = 'j'; }
    else if (e.key === 'k') { window.scrollBy({ top: -140, behavior: getMotionScale() ? 'smooth' : 'auto' }); keyEcho.textContent = 'k'; }
    else if (e.key === 'G') { window.scrollTo({ top: document.body.scrollHeight, behavior: getMotionScale() ? 'smooth' : 'auto' }); keyEcho.textContent = 'G'; }
    else if (e.key === 'g') {
      if (pendingG) {
        clearTimeout(gTimer);
        pendingG = false;
        window.scrollTo({ top: 0, behavior: getMotionScale() ? 'smooth' : 'auto' });
        keyEcho.textContent = 'gg';
      } else {
        pendingG = true;
        keyEcho.textContent = 'g...';
        gTimer = setTimeout(() => { pendingG = false; }, 1100);
      }
    }
  });

  window.__OBS_VIM = {
    enable: () => { vimActive = true; statusBar.classList.remove('hidden'); },
    disable: () => { vimActive = false; statusBar.classList.add('hidden'); clearHints(); },
    run: runExCommand
  };
}

// =========================================================================
// 6. BOTANICAL L-SYSTEM + VORONOI STAINED GLASS GENERATOR (Realm 187)
// =========================================================================
function drawBotanicalOrVoronoi(canvas, mode, species, seedVal, metric, relaxSteps, asPortalBg = false) {
  const ctx = fitRetinaCanvas(canvas, 560, 260);
  if (!ctx) return;
  const w = ctx.__cssW;
  const h = ctx.__cssH;
  const rng = makePRNG(seedVal);
  const isSwiss = document.documentElement.getAttribute('data-theme') === 'swiss';

  ctx.fillStyle = isSwiss ? '#f4f1ea' : asPortalBg ? 'rgba(6,11,20,0.92)' : '#070e18';
  ctx.fillRect(0, 0, w, h);

  if (mode === 'lsystem') {
    const specs = {
      fern: { axiom: 'X', ruleX: 'F+[[X]-X]-F[-FX]+X', ruleF: 'FF', angle: 24, gen: 4, len: h * 0.048 },
      sakura: { axiom: 'F', ruleX: '', ruleF: 'FF+[+F-F-F]-[-F+F+F]', angle: 22, gen: 3, len: h * 0.075 },
      bamboo: { axiom: 'X', ruleX: 'F[+X][-X]FX', ruleF: 'FF', angle: 16, gen: 4, len: h * 0.055 }
    };
    const cfg = specs[species] || specs.fern;
    let str = cfg.axiom;
    for (let g = 0; g < cfg.gen; g++) {
      let next = '';
      for (const ch of str) {
        if (ch === 'X' && cfg.ruleX) next += cfg.ruleX;
        else if (ch === 'F') next += cfg.ruleF;
        else next += ch;
        if (next.length > 9000) break;
      }
      str = next;
    }
    const rad = (cfg.angle * Math.PI) / 180;
    const stack = [];
    let x = w * 0.5; let y = h * 0.94; let a = -Math.PI / 2;
    let segs = 0;
    ctx.lineCap = 'round';
    for (const ch of str) {
      if (ch === 'F') {
        const nx = x + Math.cos(a) * cfg.len * (0.85 + rng() * 0.3);
        const ny = y + Math.sin(a) * cfg.len * (0.85 + rng() * 0.3);
        const depth = stack.length;
        ctx.strokeStyle = isSwiss
          ? (depth > 2 ? '#c83e2b' : '#18181b')
          : depth > 2 ? `hsla(${species === 'sakura' ? 335 : 162}, 82%, 64%, 0.72)` : 'rgba(148,163,184,0.8)';
        ctx.lineWidth = Math.max(0.7, 3.2 - depth * 0.65);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        x = nx; y = ny;
        segs += 1;
        if (segs > 4500) break;
      } else if (ch === '+') {
        a += rad;
      } else if (ch === '-') {
        a -= rad;
      } else if (ch === '[') {
        stack.push([x, y, a]);
      } else if (ch === ']' && stack.length) {
        if (species === 'sakura') {
          ctx.fillStyle = isSwiss ? 'rgba(200,62,43,0.45)' : 'rgba(244,114,182,0.55)';
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        [x, y, a] = stack.pop();
      }
    }
    return { segs, len: str.length };
  }

  // Voronoi Stained Glass with Lloyd Relaxation
  const N = 26;
  const pts = Array.from({ length: N }, (_, i) => ({
    x: (0.1 + 0.8 * rng()) * w,
    y: (0.1 + 0.8 * rng()) * h,
    hue: isSwiss ? 0 : (175 + i * 11) % 360
  }));
  const distFn = (dx, dy) => {
    if (metric === 'l1') return Math.abs(dx) + Math.abs(dy);
    if (metric === 'linf') return Math.max(Math.abs(dx), Math.abs(dy));
    return dx * dx + dy * dy;
  };
  for (let step = 0; step < relaxSteps; step++) {
    const sx = new Float64Array(N);
    const sy = new Float64Array(N);
    const cnt = new Uint32Array(N);
    for (let gy = 4; gy < h; gy += 8) {
      for (let gx = 4; gx < w; gx += 8) {
        let best = 0; let bd = Infinity;
        for (let k = 0; k < N; k++) {
          const d = distFn(gx - pts[k].x, gy - pts[k].y);
          if (d < bd) { bd = d; best = k; }
        }
        sx[best] += gx; sy[best] += gy; cnt[best] += 1;
      }
    }
    for (let k = 0; k < N; k++) {
      if (cnt[k] > 0) { pts[k].x = sx[k] / cnt[k]; pts[k].y = sy[k] / cnt[k]; }
    }
  }
  const cellW = 4;
  for (let gy = 0; gy < h; gy += cellW) {
    for (let gx = 0; gx < w; gx += cellW) {
      let b1 = 0; let d1 = Infinity; let d2 = Infinity;
      for (let k = 0; k < N; k++) {
        const d = distFn(gx - pts[k].x, gy - pts[k].y);
        if (d < d1) { d2 = d1; d1 = d; b1 = k; }
        else if (d < d2) { d2 = d; }
      }
      const edgeDelta = metric === 'l2' ? Math.sqrt(d2) - Math.sqrt(d1) : d2 - d1;
      if (edgeDelta < 2.2) {
        ctx.fillStyle = isSwiss ? '#18181b' : '#020617';
      } else {
        ctx.fillStyle = isSwiss
          ? (b1 % 5 === 0 ? 'rgba(200,62,43,0.16)' : `rgba(24,24,27,${0.04 + (b1 % 4) * 0.03})`)
          : `hsla(${pts[b1].hue}, 62%, ${26 + (b1 % 5) * 4}%, ${asPortalBg ? 0.35 : 0.85})`;
      }
      ctx.fillRect(gx, gy, cellW, cellW);
    }
  }
  return { cells: N, relaxSteps };
}

// =========================================================================
// 7. WAR-ROOM TAB HANDLER: craft_audio (Acts XIX Realms 181-190 & 239)
// =========================================================================
async function handleCraftAudioTab(tab, stage) {
  if (tab !== 'craft_audio') return false;
  obsTelemetry.trackRealm(181);
  obsTelemetry.trackRealm(184);

  stage.innerHTML = `
    <div class="empyrean-subnav" role="tablist" aria-label="Act XIX Design, Audio & Typography Labs">
      <button type="button" class="btn btn-emerald btn-sm craft-sub active" data-sub="audio">184+239 // Polyrhythm &amp; Modal Foley</button>
      <button type="button" class="btn btn-ghost btn-sm craft-sub" data-sub="spring">181+185 // Spring Physics &amp; Cursor</button>
      <button type="button" class="btn btn-ghost btn-sm craft-sub" data-sub="foundry">186+244 // Font Foundry &amp; 8px Grid</button>
      <button type="button" class="btn btn-ghost btn-sm craft-sub" data-sub="botanical">187 // L-System &amp; Voronoi Glass</button>
      <button type="button" class="btn btn-ghost btn-sm craft-sub" data-sub="icons">189+190 // SVG Morph &amp; Essay Reader</button>
    </div>
    <div id="craft-sub-stage" style="margin-top:12px"></div>
  `;

  const subStage = stage.querySelector('#craft-sub-stage');
  let localCleanup = () => {};

  const mountSub = (sub) => {
    localCleanup();
    localCleanup = () => {};
    stage.querySelectorAll('.craft-sub').forEach((b) => {
      const act = b.dataset.sub === sub;
      b.className = `btn ${act ? 'btn-emerald' : 'btn-ghost'} btn-sm craft-sub${act ? ' active' : ''}`;
    });

    if (sub === 'audio') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Euclidean Polyrhythm E(k, n) + FFT</span><strong id="euc-status">SILENT (Opt-In)</strong></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">
              <button type="button" id="euc-play-btn" class="btn btn-emerald btn-sm">▶ Enable &amp; Play Polyrhythm</button>
              <button type="button" id="euc-mute-btn" class="btn btn-outline btn-sm">🔇 Mute</button>
              <button type="button" id="euc-pip-btn" class="btn btn-ghost btn-sm">📌 PiP Pin</button>
            </div>
            <label class="sim-row"><span>Track A Hits E(k,16): <strong id="euc-k-val">5</strong></span></label>
            <input id="euc-k-in" class="wr-slider" type="range" min="1" max="15" value="5" />
            <label class="sim-row"><span>Tempo (BPM): <strong id="euc-bpm-val">108</strong></span></label>
            <input id="euc-bpm-in" class="wr-slider" type="range" min="65" max="150" value="108" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Binary Pattern</span><strong id="euc-bits" style="font-size:0.78rem">1001010010100100</strong></div>
              <div class="wr-kpi"><span>LCM Cycle</span><strong id="euc-lcm">16 Beats</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="euc-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center">
              <span style="font-size:0.74rem;color:var(--muted)">Realm 239 Physical Modal Pads:</span>
              <button type="button" class="btn btn-ghost btn-sm modal-pad-btn" data-mat="glass">💎 Crystal Glass</button>
              <button type="button" class="btn btn-ghost btn-sm modal-pad-btn" data-mat="timber">🪵 Timber</button>
              <button type="button" class="btn btn-ghost btn-sm modal-pad-btn" data-mat="stone">🪨 Alabaster Stone</button>
              <button type="button" class="btn btn-ghost btn-sm modal-pad-btn" data-mat="brass">🔔 Brass</button>
            </div>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#euc-canvas');
      const kIn = subStage.querySelector('#euc-k-in');
      const bpmIn = subStage.querySelector('#euc-bpm-in');
      const bitsEl = subStage.querySelector('#euc-bits');
      const statusEl = subStage.querySelector('#euc-status');
      let playing = false; let stepIdx = 0; let lastTick = 0; let raf = 0;
      const fftBars = new Float32Array(32);

      const bjorklund = (k, n) => Array.from({ length: n }, (_, i) => (((i * k) % n) < k ? 1 : 0));

      const drawEuc = (now) => {
        const k = Number(kIn.value);
        const bpm = Number(bpmIn.value);
        subStage.querySelector('#euc-k-val').textContent = String(k);
        subStage.querySelector('#euc-bpm-val').textContent = String(bpm);
        const patA = bjorklund(k, 16);
        const patB = bjorklund(3, 12);
        bitsEl.textContent = patA.join('');

        const interval = 60000 / (bpm * 2);
        if (playing && now - lastTick >= interval) {
          lastTick = now;
          stepIdx = (stepIdx + 1) % 16;
          if (patA[stepIdx]) {
            playModalMaterialStrike(foleyMaterial, 1 + (stepIdx % 5) * 0.14, 0.35);
            fftBars[4 + (stepIdx % 12)] = 1.0;
          }
          if (patB[stepIdx % 12]) {
            playModalMaterialStrike('brass', 0.65, 0.5);
            fftBars[1 + (stepIdx % 4)] = 0.85;
          }
        }
        for (let i = 0; i < fftBars.length; i++) fftBars[i] *= 0.9;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          const cx = w * 0.32; const cy = h * 0.5; const rA = 70; const rB = 44;
          ctx.strokeStyle = 'rgba(56,189,248,0.22)';
          ctx.beginPath(); ctx.arc(cx, cy, rA, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, rB, 0, Math.PI * 2); ctx.stroke();

          // Inscribed polygon
          ctx.strokeStyle = 'rgba(52,211,153,0.55)'; ctx.beginPath();
          let first = true;
          patA.forEach((on, i) => {
            if (!on) return;
            const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
            const px = cx + Math.cos(ang) * rA; const py = cy + Math.sin(ang) * rA;
            if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py);
          });
          ctx.closePath(); ctx.stroke();

          patA.forEach((on, i) => {
            const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
            const cur = playing && i === stepIdx;
            ctx.fillStyle = cur ? '#fbbf24' : on ? '#22d3ee' : 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rA, cy + Math.sin(ang) * rA, cur ? 6.5 : on ? 4.5 : 2.5, 0, Math.PI * 2); ctx.fill();
          });
          patB.forEach((on, i) => {
            const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const cur = playing && i === (stepIdx % 12);
            ctx.fillStyle = cur ? '#f43f5e' : on ? '#a78bfa' : 'rgba(148,163,184,0.25)';
            ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rB, cy + Math.sin(ang) * rB, cur ? 5 : on ? 3.8 : 2, 0, Math.PI * 2); ctx.fill();
          });

          // Right side spectral bars
          const sx = w * 0.62; const bw = (w * 0.34) / fftBars.length;
          fftBars.forEach((val, i) => {
            const bh = val * (h * 0.72);
            ctx.fillStyle = i < 8 ? '#34d399' : '#38bdf8';
            ctx.fillRect(sx + i * bw, h * 0.86 - bh, Math.max(2, bw - 2), bh + 2);
          });
        }
        raf = requestAnimationFrame(drawEuc);
      };
      raf = requestAnimationFrame(drawEuc);

      subStage.querySelector('#euc-play-btn').addEventListener('click', () => {
        foleyEnabled = true; playing = true; statusEl.textContent = `LIVE · ${foleyMaterial.toUpperCase()}`;
        getSafeAudio();
      });
      subStage.querySelector('#euc-mute-btn').addEventListener('click', () => {
        foleyEnabled = false; playing = false; statusEl.textContent = 'MUTED';
      });
      subStage.querySelectorAll('.modal-pad-btn').forEach((b) => b.addEventListener('click', () => {
        foleyEnabled = true;
        foleyMaterial = b.dataset.mat;
        statusEl.textContent = `MODAL: ${foleyMaterial.toUpperCase()}`;
        playModalMaterialStrike(foleyMaterial, 1.0, 0.42);
      }));
      subStage.querySelector('#euc-pip-btn').addEventListener('click', () => pinChartToPip('Euclidean Polyrhythm & FFT', canvas, { metricSummary: 'E(k,16) Modal Synth' }));
      localCleanup = () => { playing = false; cancelAnimationFrame(raf); };
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'spring') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Stiffness k: <strong id="sp-k-val">240</strong></span><span>Damping c: <strong id="sp-c-val">18</strong></span></div>
            <input id="sp-k-in" class="wr-slider" type="range" min="80" max="600" value="240" />
            <input id="sp-c-in" class="wr-slider" type="range" min="4" max="60" value="18" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="sp-impulse-btn" class="btn btn-emerald btn-sm">⚡ Trigger Step Impulse</button>
              <button type="button" id="sp-crit-btn" class="btn btn-outline btn-sm">Set Critical ζ=1.0</button>
            </div>
            <div class="sim-row" style="margin-top:10px"><span>Realm 185 Desktop Cursor Halo:</span></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-ghost btn-sm cur-mode-btn" data-cm="native">Calm Native</button>
              <button type="button" class="btn btn-ghost btn-sm cur-mode-btn" data-cm="magnetic">Magnetic Halo</button>
              <button type="button" class="btn btn-ghost btn-sm cur-mode-btn" data-cm="crosshair">Crosshair</button>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="sp-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#sp-canvas');
      const kIn = subStage.querySelector('#sp-k-in');
      const cIn = subStage.querySelector('#sp-c-in');
      const state = { x: 0, v: 0 };
      let target = 1;
      const trail = [];
      let raf = 0;

      const drawSpring = () => {
        const k = Number(kIn.value); const c = Number(cIn.value);
        subStage.querySelector('#sp-k-val').textContent = String(k);
        subStage.querySelector('#sp-c-val').textContent = String(c);
        stepSpring(state, target, { stiffness: k, damping: c });
        trail.push({ x: state.x, v: state.v });
        if (trail.length > 140) trail.shift();

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          // Top lane: Spring puck
          const px = 40 + Math.max(-0.2, Math.min(1.4, state.x)) * (w * 0.55);
          ctx.strokeStyle = 'rgba(148,163,184,0.3)';
          ctx.beginPath(); ctx.moveTo(40, 36); ctx.lineTo(40 + w * 0.55, 36); ctx.stroke();
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath(); ctx.arc(px, 36, 9, 0, Math.PI * 2); ctx.fill();

          // Phase Portrait (x vs v) & Displacement Curve
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.beginPath();
          trail.forEach((pt, idx) => {
            const gx = 24 + (idx / 140) * (w - 48);
            const gy = h * 0.72 - (pt.x - 0.5) * 70;
            if (idx === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
          });
          ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText(`x=${state.x.toFixed(3)}  v=${state.v.toFixed(2)}`, 16, h - 12);
        }
        raf = requestAnimationFrame(drawSpring);
      };
      raf = requestAnimationFrame(drawSpring);
      subStage.querySelector('#sp-impulse-btn').addEventListener('click', () => {
        target = target > 0.5 ? 0 : 1;
        state.v += (target > 0.5 ? 3.5 : -3.5);
      });
      subStage.querySelector('#sp-crit-btn').addEventListener('click', () => {
        cIn.value = String(Math.round(2 * Math.sqrt(Number(kIn.value))));
      });
      subStage.querySelectorAll('.cur-mode-btn').forEach((b) => b.addEventListener('click', () => {
        window.__OBS_SET_CURSOR?.(b.dataset.cm);
      }));
      localCleanup = () => cancelAnimationFrame(raf);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'foundry') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <label class="sim-row"><span>Specimen Weight (wght): <strong id="fn-w-val">500</strong></span></label>
            <input id="fn-w-in" class="wr-slider" type="range" min="300" max="800" step="20" value="500" />
            <label class="sim-row"><span>Headline Tracking (em): <strong id="fn-tr-val">-0.02</strong></span></label>
            <input id="fn-tr-in" class="wr-slider" type="range" min="-0.06" max="0.12" step="0.01" value="-0.02" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button type="button" id="fn-tnum-btn" class="btn btn-emerald btn-sm">Toggle tabular-nums (tnum)</button>
              <button type="button" id="fn-grid8-btn" class="btn btn-outline btn-sm">📐 Toggle Global 8px Grid</button>
              <button type="button" id="fn-hang-btn" class="btn btn-ghost btn-sm">Toggle Hanging Quote</button>
            </div>
          </div>
          <div class="wr-panel">
            <div id="fn-specimen" style="padding:14px;border:1px solid rgba(255,255,255,0.12);border-radius:10px">
              <blockquote id="fn-quote" class="hang-quote" style="font-family:var(--serif);font-size:1.55rem;line-height:1.25;margin:0 0 10px">“Honest architecture separates raw hype from verifiable numeric truth.”</blockquote>
              <div id="fn-counter" style="font-family:var(--mono);font-size:1.1rem;font-variant-numeric:tabular-nums">KPI LEDGER: ₹12,48,910.45 · 99.84%</div>
            </div>
          </div>
        </div>
      `;
      let tnumOn = true; let counterVal = 1248910;
      const timer = setInterval(() => {
        counterVal += 137;
        const el = subStage.querySelector('#fn-counter');
        if (el) el.textContent = `KPI LEDGER: ₹${counterVal.toLocaleString('en-IN')}.45 · 99.${(counterVal % 90) + 10}%`;
      }, 120);
      subStage.querySelector('#fn-w-in').addEventListener('input', (e) => {
        subStage.querySelector('#fn-w-val').textContent = e.target.value;
        subStage.querySelector('#fn-quote').style.fontWeight = e.target.value;
      });
      subStage.querySelector('#fn-tr-in').addEventListener('input', (e) => {
        subStage.querySelector('#fn-tr-val').textContent = e.target.value;
        subStage.querySelector('#fn-quote').style.letterSpacing = `${e.target.value}em`;
      });
      subStage.querySelector('#fn-tnum-btn').addEventListener('click', () => {
        tnumOn = !tnumOn;
        subStage.querySelector('#fn-counter').style.fontVariantNumeric = tnumOn ? 'tabular-nums' : 'proportional-nums';
      });
      subStage.querySelector('#fn-grid8-btn').addEventListener('click', () => {
        document.body.classList.toggle('obs-8px-grid');
      });
      subStage.querySelector('#fn-hang-btn').addEventListener('click', () => {
        subStage.querySelector('#fn-quote').classList.toggle('hang-quote');
      });
      localCleanup = () => clearInterval(timer);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'botanical') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <button type="button" class="btn btn-emerald btn-sm art-mode-btn active" data-mode="lsystem">🌿 Botanical L-System</button>
              <button type="button" class="btn btn-ghost btn-sm art-mode-btn" data-mode="voronoi">🪟 Voronoi Stained Glass</button>
            </div>
            <label class="sim-row"><span>Species / Metric:</span>
              <select id="art-spec-sel" class="gm-select">
                <option value="fern">Fractal Fern</option>
                <option value="sakura">Sakura Canopy</option>
                <option value="bamboo">Monsoon Bamboo</option>
                <option value="l2">Voronoi L2 Euclidean</option>
                <option value="l1">Voronoi L1 Manhattan</option>
                <option value="linf">Voronoi L-Infinity</option>
              </select>
            </label>
            <label class="sim-row"><span>Lloyd Relax / Seed: <strong id="art-relax-val">3</strong></span></label>
            <input id="art-relax-in" class="wr-slider" type="range" min="0" max="6" value="3" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" id="art-reseed-btn" class="btn btn-outline btn-sm">🎲 New Seed</button>
              <button type="button" id="art-png-btn" class="btn btn-ghost btn-sm">⬇ Save Art PNG</button>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="art-canvas" height="250" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      let mode = 'lsystem'; let seed = 4209;
      const canvas = subStage.querySelector('#art-canvas');
      const specSel = subStage.querySelector('#art-spec-sel');
      const relaxIn = subStage.querySelector('#art-relax-in');
      const redraw = () => {
        subStage.querySelector('#art-relax-val').textContent = relaxIn.value;
        drawBotanicalOrVoronoi(canvas, mode, specSel.value, seed, specSel.value, Number(relaxIn.value));
      };
      redraw();
      subStage.querySelectorAll('.art-mode-btn').forEach((b) => b.addEventListener('click', () => {
        mode = b.dataset.mode;
        specSel.value = mode === 'lsystem' ? 'fern' : 'l2';
        subStage.querySelectorAll('.art-mode-btn').forEach((x) => x.className = `btn ${x === b ? 'btn-emerald' : 'btn-ghost'} btn-sm art-mode-btn`);
        redraw();
      }));
      specSel.addEventListener('change', redraw);
      relaxIn.addEventListener('input', redraw);
      subStage.querySelector('#art-reseed-btn').addEventListener('click', () => { seed += 137; redraw(); });
      subStage.querySelector('#art-png-btn').addEventListener('click', () => {
        canvas.toBlob((blob) => { if (blob) downloadBlob(`observatory-${mode}.png`, blob, 'image/png'); });
      });
    }

    if (sub === 'icons') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Realm 189 Vector Morph Scrubber</span><strong id="ic-t-val">0%</strong></div>
            <input id="ic-t-in" class="wr-slider" type="range" min="0" max="100" value="0" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button type="button" id="ic-toggle-btn" class="btn btn-emerald btn-sm">▶ Animate Morph</button>
              <button type="button" id="ic-open-sanc-btn" class="btn btn-outline btn-sm">📖 Open Essay Sanctuary (Realm 190)</button>
            </div>
            <p style="font-size:0.78rem;color:var(--muted);margin-top:10px">Exact 24×24 keyline SVG topology interpolates Play ⇄ Pause, Menu ⇄ Close, &amp; Checkmark cleanly at 60fps.</p>
          </div>
          <div class="wr-panel" style="display:flex;justify-content:space-around;align-items:center;min-height:150px">
            <svg width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="color:#34d399;border:1px dashed rgba(255,255,255,0.18);border-radius:10px;padding:8px">
              <line id="morph-l1" x1="6" y1="5" x2="6" y2="19" />
              <line id="morph-l2" x1="6" y1="5" x2="19" y2="12" />
              <line id="morph-l3" x1="6" y1="19" x2="19" y2="12" />
            </svg>
            <svg width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" style="color:#22d3ee;border:1px dashed rgba(255,255,255,0.18);border-radius:10px;padding:8px">
              <line id="menu-l1" x1="4" y1="7" x2="20" y2="7" />
              <line id="menu-l2" x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </div>
        </div>
      `;
      const sl = subStage.querySelector('#ic-t-in');
      const applyT = (pct) => {
        const t = pct / 100;
        subStage.querySelector('#ic-t-val').textContent = `${Math.round(pct)}%`;
        const lerp = (a, b) => a + (b - a) * t;
        const l1 = subStage.querySelector('#morph-l1');
        const l2 = subStage.querySelector('#morph-l2');
        const l3 = subStage.querySelector('#morph-l3');
        l1.setAttribute('x1', lerp(6, 7)); l1.setAttribute('x2', lerp(6, 7));
        l2.setAttribute('x1', lerp(6, 16)); l2.setAttribute('x2', lerp(19, 16)); l2.setAttribute('y2', lerp(12, 5));
        l3.setAttribute('x1', lerp(6, 16)); l3.setAttribute('x2', lerp(19, 16)); l3.setAttribute('y2', lerp(12, 19));

        const m1 = subStage.querySelector('#menu-l1');
        const m2 = subStage.querySelector('#menu-l2');
        m1.setAttribute('y2', lerp(7, 17));
        m2.setAttribute('y2', lerp(17, 7));
      };
      sl.addEventListener('input', () => applyT(Number(sl.value)));
      let dir = 0;
      subStage.querySelector('#ic-toggle-btn').addEventListener('click', () => {
        dir = Number(sl.value) > 50 ? 0 : 100;
        sl.value = String(dir);
        applyT(dir);
      });
      subStage.querySelector('#ic-open-sanc-btn').addEventListener('click', () => openSanctuaryModal(0));
    }
  };

  stage.querySelectorAll('.craft-sub').forEach((b) => b.addEventListener('click', () => mountSub(b.dataset.sub)));
  mountSub('audio');
  return true;
}

// =========================================================================
// 8. INIT ENTRYPOINT FOR EMPYREAN DESIGN OS
// =========================================================================
export function initEmpyreanDesignOS(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleCraftAudioTab);

  // Inject clean compact EN/HI/BN & Swiss Print toggles into top navbar without cluttering mobile
  const navActions = document.querySelector('.nav-actions');
  if (navActions && !document.getElementById('swiss-theme-btn')) {
    const swissBtn = document.createElement('button');
    swissBtn.id = 'swiss-theme-btn';
    swissBtn.className = 'btn btn-ghost btn-sm';
    swissBtn.type = 'button';
    swissBtn.title = 'Swiss Newspaper Broadsheet Edition (Realm 182)';
    swissBtn.textContent = '📰 Swiss';
    swissBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') !== 'swiss';
      setSwissBroadsheet(next);
    });
    navActions.insertBefore(swissBtn, navActions.firstChild);

    const langGroup = document.createElement('div');
    langGroup.className = 'lang-switch-group';
    langGroup.setAttribute('role', 'group');
    langGroup.setAttribute('aria-label', 'Language Switcher');
    langGroup.innerHTML = `
      <button type="button" class="btn btn-ghost btn-sm lang-pill-btn active" data-lang="en" aria-pressed="true">EN</button>
      <button type="button" class="btn btn-ghost btn-sm lang-pill-btn" data-lang="hi" aria-pressed="false">हिं</button>
      <button type="button" class="btn btn-ghost btn-sm lang-pill-btn" data-lang="bn" aria-pressed="false">বাং</button>
    `;
    langGroup.querySelectorAll('.lang-pill-btn').forEach((b) => b.addEventListener('click', () => setObservatoryLanguage(b.dataset.lang)));
    navActions.insertBefore(langGroup, swissBtn);
  }

  // Add Director's Cut & Essay Sanctuary quick triggers into utility strip
  const gmGroup = document.querySelectorAll('#godmode-strip .gm-group')[1];
  if (gmGroup && !document.getElementById('open-director-cut-btn')) {
    const sBtn = document.createElement('button');
    sBtn.id = 'open-sanctuary-global-btn';
    sBtn.className = 'btn btn-ghost btn-sm';
    sBtn.type = 'button';
    sBtn.textContent = '📖 Sanctuary Essays';
    sBtn.addEventListener('click', () => openSanctuaryModal(0));
    gmGroup.insertBefore(sBtn, gmGroup.firstChild);

    const vBtn = document.createElement('button');
    vBtn.id = 'open-vim-global-btn';
    vBtn.className = 'btn btn-ghost btn-sm';
    vBtn.type = 'button';
    vBtn.textContent = '⌨️ Vim (:realm)';
    vBtn.addEventListener('click', () => window.__OBS_VIM?.enable?.());
    gmGroup.insertBefore(vBtn, gmGroup.firstChild);
  }

  initVimAndCursorController();

  // Restore saved/URL query language or Swiss theme cleanly
  const params = new URLSearchParams(window.location.search);
  const qTheme = params.get('theme');
  const qLang = params.get('lang');
  const qRealm = params.get('realm');
  if (qTheme === 'swiss' || localStorage.getItem('obs_swiss_v1') === '1') setSwissBroadsheet(true);
  if (qLang && I18N_DICT[qLang]) setObservatoryLanguage(qLang);
  else {
    try {
      const savedLang = localStorage.getItem('obs_lang_v1');
      if (savedLang && I18N_DICT[savedLang] && savedLang !== 'en') setObservatoryLanguage(savedLang);
    } catch {}
  }
  if (qRealm) setTimeout(() => jumpToTier10Realm(Number(qRealm)), 250);

  // Sync select-realm events onto craft tabs when deep-linked
  window.addEventListener('obs:select-realm', (e) => {
    const id = e.detail?.realmId;
    if (!id) return;
    if (id === 190) openSanctuaryModal(0);
    else if (id === 182) setSwissBroadsheet(true);
    else if (id === 245) window.__OBS_VIM?.enable?.();
  });

  obs.empyreanDesign = {
    setSwissBroadsheet,
    setObservatoryLanguage,
    openSanctuaryModal,
    playModalMaterialStrike,
    I18N_DICT,
    oklchToSrgbGamutMapped,
    srgbToOklch,
    apcaContrast,
    contrastRatio,
    uebBrailleEncode,
    getRealmMeta
  };
}
