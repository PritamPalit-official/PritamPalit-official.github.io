export function initOmniverseStudioA11y(obs) {
  if (!obs) return;

  // 1. Cross-Tab BroadcastChannel Co-Pilot Sync
  const senderId = Math.random().toString(36).slice(2, 8);
  let bc = null;
  try {
    bc = new BroadcastChannel('obs-omniverse-sync');
    bc.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || msg.sender === senderId) return;
      if (msg.type === 'theme') {
        if (!obs.shaders?.applyExtendedTheme?.(msg.val)) obs.applyHologramTheme?.(msg.val);
      } else if (msg.type === 'warroom') {
        document.querySelector(`.wr-tab[data-wr="${msg.val}"]`)?.click();
      }
    };
  } catch {}

  function broadcastEvent(type, val) {
    try { bc?.postMessage({ sender: senderId, type, val }); } catch {}
  }

  document.querySelectorAll('.theme-dot').forEach((d) => {
    d.addEventListener('click', () => broadcastEvent('theme', d.dataset.theme));
  });
  document.querySelectorAll('.wr-tab').forEach((t) => {
    t.addEventListener('click', () => broadcastEvent('warroom', t.dataset.wr));
  });

  // 2. OS MediaSession + 53-Week Commit Skyline Sonification
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Pritam.Data // Am9 Cosmic Telemetry Synth',
        artist: 'Pritam Palit · 3D Observatory Omniverse',
        album: 'Phase II v3000 DSP'
      });
    } catch {}
  }

  document.getElementById('sonify-skyline-btn')?.addEventListener('click', async () => {
    let cache = obs.getSkylineCache?.();
    if (!cache) {
      try {
        cache = await fetch('./data/contributions_3d.json').then((r) => r.json());
        obs.setSkylineCache?.(cache);
      } catch {}
    }
    const weeks = cache?.weeks || [];
    if (!weeks.length) return;
    obs.showCoreToast?.('♫ Playing 53-Week Commit Velocity Arpeggio...');
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    weeks.slice(0, 26).forEach((wk, wi) => {
      const sum = wk.reduce((a, d) => a + (d.c || 0), 0);
      const pitch = scale[Math.min(scale.length - 1, Math.floor(Math.log1p(sum) * 1.4))];
      setTimeout(() => obs.playCyberTone?.(pitch, 0.04), wi * 75);
    });
  });

  // 3. JARVIS PRITAM.AI v2 Chained Agent Extensions
  const prevAI = typeof window.GODMODE_AI_EXT === 'function' ? window.GODMODE_AI_EXT : null;
  window.GODMODE_AI_EXT = function (rawQuery) {
    const raw = (rawQuery || '').trim();
    const parts = raw.toLowerCase().split(/\s+/);
    const cmd = parts[0];

    if (cmd === 'omniverse') {
      obs.triggerShockwave?.(2.0);
      obs.setPrismParty?.();
      obs.omniverseShaders?.setAutopilot?.(true);
      return `<strong>✦ CELESTIAL OMNIVERSE ENGAGED:</strong> Supernova shockwave fired, Prism Overdrive ON, and Autopilot Spline Camera launched! Explore Realms 16–30 across Tabs <code>01–16</code>.`;
    }
    if (cmd === 'neofetch') {
      const st = obs.omniverseShaders?.getStats?.() || {};
      return `<pre style="margin:0;color:#6ee7b7;font-size:0.72rem">  PRITAM.DATA // OBSERVATORY v3000\n  ------------------------------\n  OS/Host : Static GitHub Pages (₹0/yr)\n  Shaders : GLSL ES 3.0 + UnrealBloom (${st.formationsCount || 10} Formations)\n  DrawCall: ${st.calls || '-'} calls · ${st.frameMs || '16.6'} ms/frame\n  WarRoom : 16 Interactive Simulators + 64 Cloud Apps\n  Privacy : 0 cookies · 0 external trackers</pre>`;
    }
    if (cmd === 'sysinfo') {
      const st = obs.omniverseShaders?.getStats?.() || {};
      return `<strong>Telemetry Diagnostics:</strong> Frame Time <code>${st.frameMs || '16.6'} ms</code> · Draw Calls <code>${st.calls || 0}</code> · Triangles <code>${st.triangles || 0}</code> · WebGPU Probe <code>${navigator.gpu ? 'Available' : 'WebGL2'}</code> · Active Formations <code>${st.formationsCount || 10}</code>.`;
    }
    if (cmd === 'shader' && parts[1]) {
      const res = obs.omniverseShaders?.setShaderMode?.(parts[1]);
      return `Shader Lens Post-Pass switched -> <strong>${res || parts[1]}</strong>.`;
    }
    if (cmd === 'autopilot') {
      obs.omniverseShaders?.setAutopilot?.(parts[1] !== 'off');
      return parts[1] === 'off' ? `Autopilot spline tour paused.` : `Autopilot spline camera tour flying around all 6 monoliths!`;
    }
    if (cmd === 'morph' && parts[1]) {
      const m2 = { lorenz: 5, mobius: 6, klein: 7, knot: 8, fractal: 9 };
      if (m2[parts[1]] !== undefined) {
        obs.setFormation?.(m2[parts[1]]);
        return `Morphing 2,400 GPU particles -> <strong>${parts[1].toUpperCase()}</strong> manifold!`;
      }
    }
    if (cmd === 'warroom' || cmd === 'wr') {
      const map = { '13': 'didpsm', '14': 'sqlast', '15': 'fxmis', '16': 'mlab', '07': 'csv3d', '12': 'montecarlo', '05': 'skyline', '06': 'arcade' };
      const key = map[parts[1]] || parts[1];
      const tabBtn = document.querySelector(`.wr-tab[data-wr="${key}"]`);
      if (tabBtn) {
        document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
        tabBtn.click();
        return `Navigated to War-Room Tab <strong>${tabBtn.textContent}</strong>.`;
      }
    }
    if (cmd === '/tour' && parts[1] === 'finance') {
      document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
      document.querySelector('.wr-tab[data-wr="fxmis"]')?.click();
      return `<strong>Finance Guided Tour Launched:</strong> Opened Tab <code>15 // FX MIS & SHA-256 Audit Seal</code> — test GBP/USD FX shock, inspect Benford's Law fraud test, and generate SHA-256 close seals!`;
    }
    if (cmd === '/tour' && parts[1] === 'ml') {
      document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
      document.querySelector('.wr-tab[data-wr="mlab"]')?.click();
      return `<strong>Deep ML Guided Tour Launched:</strong> Opened Tab <code>16 // Gradient Descent + ROC/PR + SHAP</code> — click anywhere on loss contours to race Momentum vs SGD!`;
    }
    if (cmd === 'adr') {
      return `<strong>Architecture Decision Records:</strong><br/>• <code>ADR-001</code> Static GitHub Pages + Client DuckDB-style Simulators -> ₹0/yr cloud overhead<br/>• <code>ADR-002</code> CUPED + mSPRT + SRM -> Cut runtime ~49% without peeking inflation<br/>• <code>ADR-003</code> PowerQuery Control-Total Gate R1–R6 -> £0.00 un-audited reconciliation gap`;
    }
    if (cmd === 'interview') {
      return `<strong>Mock Analytics Interview Q1:</strong> Why does naive daily peeking at a fixed-horizon Z-test inflate Type-I error, and how does <code>mSPRT</code> fix it?<br/><em>Tip: Check Tab 10 // mSPRT Sequential Race, or reply with your answer!</em>`;
    }
    if (cmd === 'calc') {
      const expr = raw.slice(5).replace(/[^0-9+\-*/().\s]/g, '');
      if (expr) {
        try {
          // Strict arithmetic evaluator over sanitized characters only
          const tokens = expr.match(/\d+(\.\d+)?|[+\-*/()]/g) || [];
          if (tokens.length && !/[a-zA-Z]/.test(expr)) {
            const val = tokens.reduce((acc, t, idx, arr) => {
              if (idx === 0) return parseFloat(t);
              if (['+', '-', '*', '/'].includes(arr[idx - 1])) {
                const n = parseFloat(t);
                if (arr[idx - 1] === '+') return acc + n;
                if (arr[idx - 1] === '-') return acc - n;
                if (arr[idx - 1] === '*') return acc * n;
                if (arr[idx - 1] === '/' && n !== 0) return acc / n;
              }
              return acc;
            }, 0);
            if (Number.isFinite(val)) return `<strong>Calc Result:</strong> <code>${expr}</code> = <strong>${val.toLocaleString(undefined, { maximumFractionDigits: 4 })}</strong>`;
          }
        } catch {}
      }
    }
    if (cmd === 'help' || cmd === '/help') {
      const base = prevAI ? prevAI(rawQuery) : '';
      return `${base}<br/><strong>Omniverse Phase II Commands:</strong> <code>omniverse</code>, <code>neofetch</code>, <code>sysinfo</code>, <code>autopilot</code>, <code>shader &lt;thermal|blueprint|retro|reset&gt;</code>, <code>morph &lt;lorenz|mobius|klein|knot|fractal&gt;</code>, <code>warroom &lt;13..16&gt;</code>, <code>/tour finance</code>, <code>/tour ml</code>, <code>adr</code>, <code>interview</code>.`;
    }

    return prevAI ? prevAI(rawQuery) : null;
  };

  // 4. Whiteboard Architecture Starter Templates & WebM Canvas Recorder
  const wbCanvas = document.getElementById('wb-canvas');
  const wbCtx = wbCanvas ? wbCanvas.getContext('2d') : null;

  function drawDiagramTemplate(name) {
    if (!wbCtx || !wbCanvas) return;
    document.getElementById('wb-clear-btn')?.click();
    const specs = {
      ga4: ['GA4 BigQuery Raw', 'dbt Partition Staging', '16 Schema Tests', 'Analytics Mart (92% Cut)'],
      mis: ['18 Regional Files (A/B/C)', 'PowerQuery M Cleanse', 'R1-R6 Control-Total', 'SHA-256 Audited Pack'],
      alm: ['FDIC 80-Bank Data', 'Rate Shock (+200 bps)', 'DAX Dynamic RLS', 'Streamlit + PBI Cockpit']
    };
    const boxes = specs[name] || specs.ga4;
    boxes.forEach((lbl, i) => {
      const x = 35 + i * 190;
      const y = 140;
      wbCtx.strokeStyle = '#22d3ee';
      wbCtx.lineWidth = 2;
      wbCtx.fillStyle = 'rgba(16,185,129,0.16)';
      wbCtx.beginPath(); wbCtx.roundRect(x, y, 160, 56, 10); wbCtx.fill(); wbCtx.stroke();
      wbCtx.fillStyle = '#f8fafc';
      wbCtx.font = '700 10.5px "JetBrains Mono", monospace';
      wbCtx.textAlign = 'center';
      wbCtx.fillText(lbl, x + 80, y + 32);
      if (i < boxes.length - 1) {
        wbCtx.strokeStyle = '#10b981';
        wbCtx.beginPath(); wbCtx.moveTo(x + 160, y + 28); wbCtx.lineTo(x + 190, y + 28); wbCtx.stroke();
      }
    });
    obs.showCoreToast?.(`Whiteboard Template -> ${name.toUpperCase()}`);
  }

  document.querySelectorAll('[data-wb-tpl]').forEach((b) => {
    b.addEventListener('click', () => drawDiagramTemplate(b.dataset.wbTpl));
  });

  // Canvas 60fps Video Clip Recorder
  let mediaRecorder = null;
  let recordedChunks = [];
  const recBtn = document.getElementById('record-clip-btn');
  recBtn?.addEventListener('click', () => {
    const webglCanvas = obs.renderer?.domElement;
    if (!webglCanvas || !webglCanvas.captureStream || typeof MediaRecorder === 'undefined') {
      obs.showCoreToast?.('WebM Recording unavailable on this browser');
      return;
    }
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      recBtn.textContent = '⏺ Record Clip';
      recBtn.classList.remove('btn-active-pill');
      return;
    }
    try {
      recordedChunks = [];
      const stream = webglCanvas.captureStream(30);
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `observatory_3d_capture_${Date.now()}.webm`;
        a.click();
        obs.showCoreToast?.('Downloaded 3D Observatory WebM Clip');
      };
      mediaRecorder.start();
      recBtn.textContent = '⏹ Stop Rec';
      recBtn.classList.add('btn-active-pill');
      obs.showCoreToast?.('Recording 3D WebGL Viewport...');
    } catch {
      obs.showCoreToast?.('MediaRecorder blocked in headless/sandbox context');
    }
  });

  // 5. Recruiter Studio v2: Sample JD Presets, Print ATS Resume & Timezone Overlap
  const SAMPLE_JDS = {
    razorpay: 'Looking for Analytics Engineer: strong SQL, BigQuery partition optimization, dbt Core schema testing, Python ETL, experimentation A/B CUPED metrics, and Power BI / Tableau dashboarding.',
    flipkart: 'Business Analyst II: SQL aggregation, Python cohort funnels, statistical hypothesis testing, KPI reporting automation in Excel / Power Query, and executive storytelling.',
    jpmorgan: 'BFSI MIS & BI Lead: Power BI PL-300 DAX Calculation Groups, Row-Level Security (RLS), net interest margin ALM analytics, automated financial close control totals.'
  };
  document.querySelectorAll('[data-sample-jd]').forEach((b) => {
    b.addEventListener('click', () => {
      const inp = document.getElementById('jd-input');
      if (inp) {
        inp.value = SAMPLE_JDS[b.dataset.sampleJd] || '';
        document.getElementById('run-jd-match-btn')?.click();
      }
    });
  });

  document.getElementById('print-cv-btn')?.addEventListener('click', () => {
    document.getElementById('recruiter-modal')?.classList.add('hidden');
    window.print();
  });

  // 6. Accessibility & Omniverse Mission Control Modal (#a11y-modal)
  const a11yModal = document.getElementById('a11y-modal');
  document.getElementById('open-a11y-btn')?.addEventListener('click', () => a11yModal?.classList.remove('hidden'));
  document.getElementById('close-a11y')?.addEventListener('click', () => a11yModal?.classList.add('hidden'));

  document.getElementById('a11y-dyslexia-btn')?.addEventListener('click', (e) => {
    document.body.classList.toggle('a11y-dyslexia');
    e.currentTarget.classList.toggle('btn-active-pill');
  });
  document.getElementById('a11y-eink-btn')?.addEventListener('click', (e) => {
    document.body.classList.toggle('a11y-eink');
    e.currentTarget.classList.toggle('btn-active-pill');
  });
  document.getElementById('a11y-static-btn')?.addEventListener('click', (e) => {
    const on = document.body.classList.toggle('a11y-static');
    obs.omniverseShaders?.setFreezeTime?.(on);
    e.currentTarget.classList.toggle('btn-active-pill', on);
  });
  document.getElementById('a11y-font-select')?.addEventListener('change', (e) => {
    document.documentElement.style.fontSize = e.target.value;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') a11yModal?.classList.add('hidden');
  });
}
