export function initAIAudioRecruiter(obs) {
  if (!obs) return;

  // 1. Multi-Preset Cosmic WebAudio Synth + Live Canvas FFT Spectrum Visualizer
  let synthCtx = null;
  let synthAnalyser = null;
  let padTimer = 0;
  let activePreset = 'am9';
  let fftRaf = 0;

  const PRESETS = {
    am9: { label: 'Am9 Cosmic Pad', freqs: [220, 261.63, 329.63, 392, 493.88], wave: 'sine' },
    glass: { label: 'Glass Rain DSP', freqs: [523.25, 659.25, 783.99, 987.77, 1174.66], wave: 'triangle' },
    warp: { label: 'Sub-Bass Warp', freqs: [110, 146.83, 164.81, 220], wave: 'sawtooth' },
    crystal: { label: 'Lo-Fi Crystal', freqs: [293.66, 349.23, 440, 523.25], wave: 'sine' },
    clicks: { label: 'Telemetry Only', freqs: [], wave: 'sine' }
  };

  function ensureSynth() {
    if (!synthCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      synthCtx = new AC();
      synthAnalyser = synthCtx.createAnalyser();
      synthAnalyser.fftSize = 64;
      synthAnalyser.connect(synthCtx.destination);
    }
    if (synthCtx.state === 'suspended') synthCtx.resume().catch(() => {});
    return synthCtx;
  }

  function startPadLoop() {
    stopPadLoop();
    const ac = ensureSynth();
    if (!ac) return;
    const p = PRESETS[activePreset] || PRESETS.am9;
    if (!p.freqs.length) return;
    let step = 0;
    const playStep = () => {
      if (!obs.isAudioEnabled?.()) return;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = p.wave;
      osc.frequency.value = p.freqs[step % p.freqs.length];
      step++;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.025, ac.currentTime + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.8);
      osc.connect(g);
      g.connect(synthAnalyser);
      osc.start();
      osc.stop(ac.currentTime + 1.85);
    };
    playStep();
    padTimer = window.setInterval(playStep, 1900);
    drawSpectrum();
  }

  function stopPadLoop() {
    if (padTimer) clearInterval(padTimer);
    padTimer = 0;
    if (fftRaf) cancelAnimationFrame(fftRaf);
    fftRaf = 0;
  }

  const fftCanvas = document.getElementById('audio-fft-canvas');
  function drawSpectrum() {
    if (!fftCanvas) return;
    const ctx = fftCanvas.getContext('2d');
    const bars = 12;
    const dataArr = synthAnalyser ? new Uint8Array(synthAnalyser.frequencyBinCount) : null;
    const render = () => {
      fftRaf = requestAnimationFrame(render);
      ctx.clearRect(0, 0, fftCanvas.width, fftCanvas.height);
      if (synthAnalyser && dataArr && obs.isAudioEnabled?.()) {
        synthAnalyser.getByteFrequencyData(dataArr);
      }
      for (let i = 0; i < bars; i++) {
        const v = obs.isAudioEnabled?.() && dataArr ? Math.max(0.18, dataArr[i] / 255) : 0.14;
        const h = v * (fftCanvas.height - 2);
        ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#22d3ee';
        ctx.fillRect(i * 5 + 1, fftCanvas.height - h, 3, h);
      }
    };
    render();
  }

  const synthSelect = document.getElementById('synth-preset-select');
  synthSelect?.addEventListener('change', () => {
    activePreset = synthSelect.value;
    if (obs.isAudioEnabled?.()) startPadLoop();
    obs.showCoreToast?.(`Audio Synth -> ${(PRESETS[activePreset] || PRESETS.am9).label}`);
  });

  window.addEventListener('obs:audio-toggled', (ev) => {
    if (ev.detail?.enabled) startPadLoop();
    else stopPadLoop();
  });

  // 2. JARVIS AI Terminal CLI Shell Extensions + Autocomplete + History + Speech
  const aiInput = document.getElementById('ai-input');
  const aiLog = document.getElementById('ai-log');
  const aiHistory = [];
  let aiHistIdx = -1;
  let speechOn = false;

  const CLI_COMMANDS = [
    'help',
    'ls',
    'whoami',
    'theme emerald',
    'theme violet',
    'theme amber',
    'theme crimson',
    'theme arctic',
    'morph sphere',
    'morph galaxy',
    'morph helix',
    'morph torus',
    'morph cube',
    'fly',
    'cad',
    'warroom 07',
    'warroom 12',
    'cuped 0.70',
    'pvm 340000 5 -2',
    'export',
    'privacy',
    'clear'
  ];

  if (aiInput) {
    aiInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const val = aiInput.value.trim().toLowerCase();
        const match = CLI_COMMANDS.find((c) => c.startsWith(val));
        if (match) aiInput.value = match;
      } else if (e.key === 'ArrowUp') {
        if (aiHistory.length) {
          aiHistIdx = Math.max(0, aiHistIdx - 1);
          aiInput.value = aiHistory[aiHistIdx] || '';
        }
      } else if (e.key === 'ArrowDown') {
        if (aiHistory.length) {
          aiHistIdx = Math.min(aiHistory.length, aiHistIdx + 1);
          aiInput.value = aiHistory[aiHistIdx] || '';
        }
      }
    });
  }

  function speakText(txt) {
    if (!speechOn || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const plain = txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 260);
      const u = new SpeechSynthesisUtterance(plain);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  document.getElementById('ai-voice-toggle')?.addEventListener('click', (e) => {
    speechOn = !speechOn;
    e.currentTarget.classList.toggle('btn-active-pill', speechOn);
    obs.showCoreToast?.(speechOn ? 'JARVIS Voice Readout ON' : 'JARVIS Voice Readout OFF');
  });

  document.getElementById('ai-export-btn')?.addEventListener('click', () => {
    const md = Array.from(aiLog?.querySelectorAll('.ai-msg') || [])
      .map((m) => `${m.classList.contains('ai-user') ? '## User' : '### Pritam.AI'}\n${m.textContent.trim()}`)
      .join('\n\n');
    const blob = new Blob([md || '# Pritam.AI Session'], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pritam_ai_transcript.md';
    a.click();
    obs.showCoreToast?.('Exported AI transcript (.md)');
  });

  window.GODMODE_AI_EXT = function (rawQuery) {
    const raw = (rawQuery || '').trim();
    if (!raw) return null;
    aiHistory.push(raw);
    aiHistIdx = aiHistory.length;
    const parts = raw.toLowerCase().split(/\s+/);
    const cmd = parts[0];

    let reply = null;
    if (cmd === 'help' || cmd === '/help') {
      reply = `<strong>JARVIS CLI Commands:</strong> <code>ls</code>, <code>whoami</code>, <code>theme &lt;emerald|violet|amber|crimson|arctic&gt;</code>, <code>morph &lt;sphere|galaxy|helix|torus|cube&gt;</code>, <code>fly</code>, <code>cad</code>, <code>warroom &lt;01..12&gt;</code>, <code>cuped &lt;rho&gt;</code>, <code>pvm &lt;base&gt; &lt;p%&gt; &lt;v%&gt;</code>, <code>export</code>, <code>privacy</code>, <code>clear</code>.`;
    } else if (cmd === 'ls') {
      reply = `<code>/flagships (6)</code> · <code>/repos (64)</code> · <code>/warroom-os (12 tabs)</code> · <code>/skyline-53x7 (445)</code> · <code>/portfolio-2.0 (Sovereign Atelier)</code>`;
    } else if (cmd === 'whoami') {
      reply = `<strong>Pritam Palit</strong> · Bangalore, IN · Microsoft PL-300 Certified · 1+ yr BFSI/E-Commerce Analytics · Activating 3D Observatory God-Mode.`;
    } else if (cmd === 'privacy') {
      reply = `<strong>Zero-Tracker Pledge:</strong> 0 cookies, 0 analytics beacons, 0 server logs. 100% static client compute running on GitHub Pages at ₹0/yr.`;
    } else if (cmd === 'clear' && aiLog) {
      aiLog.innerHTML = '';
      reply = `Terminal buffer cleared.`;
    } else if (cmd === 'theme' && parts[1]) {
      const ok = obs.shaders?.applyExtendedTheme?.(parts[1]) || obs.applyHologramTheme?.(parts[1]);
      reply = ok !== false ? `Shader theme switched to <strong>${parts[1]}</strong>.` : `Unknown theme. Try emerald, violet, amber, crimson, or arctic.`;
    } else if (cmd === 'morph' && parts[1]) {
      const map = { sphere: 0, galaxy: 1, helix: 2, torus: 3, cube: 4 };
      const idx = map[parts[1]];
      if (idx !== undefined) {
        obs.setFormation?.(idx);
        reply = `Morphing 2,400 GPU stars -> <strong>${parts[1].toUpperCase()}</strong>.`;
      }
    } else if (cmd === 'fly') {
      obs.shaders?.setFlightMode?.(true);
      reply = `Flight Mode engaged! Use <strong>WASD</strong> + <strong>Shift</strong> warp + <strong>Tab</strong> target lock.`;
    } else if (cmd === 'cad') {
      obs.shaders?.toggleCadInspector?.();
      reply = `Toggled Orthographic CAD Wireframe Inspector.`;
    } else if (cmd === 'cuped') {
      const rho = Math.max(0, Math.min(0.95, parseFloat(parts[1]) || 0.7));
      const cut = (rho * rho * 100).toFixed(1);
      reply = `<strong>CUPED Engine:</strong> At pre-period correlation ρ = ${rho.toFixed(2)}, variance drops by <strong>${cut}%</strong> (identical sample size saved).`;
    } else if (cmd === 'pvm') {
      const base = parseFloat(parts[1]) || 340000;
      const pPct = parseFloat(parts[2]) || 5;
      const vPct = parseFloat(parts[3]) || -2;
      const tot = base * (1 + pPct / 100) * (1 + vPct / 100);
      reply = `<strong>PVM Bridge:</strong> Base £${base.toLocaleString()} -> Price (${pPct}%), Volume (${vPct}%) = <strong>£${Math.round(tot).toLocaleString()}</strong>.`;
    } else if (cmd === 'export') {
      document.getElementById('ai-export-btn')?.click();
      reply = `Exported transcript to <code>pritam_ai_transcript.md</code>.`;
    }

    if (reply) speakText(reply);
    return reply;
  };

  // 3. Boardroom Pitch Deck (Press P) + 15m Timer
  const deckModal = document.getElementById('deck-modal');
  const slides = [
    { k: '01 / OVERVIEW', t: 'Pritam Palit — Full-Stack Analytics & BI Architect', b: 'Bridging dbt warehouse engineering, Microsoft PL-300 BI governance, causal experimentation, and real-time Three.js telemetry at ₹0/yr cloud overhead.' },
    { k: '02 / WAREHOUSE COST', t: '92.38% BigQuery Partition Pruning & Schema Contracts', b: 'GA4 behavioral pipeline drops scanned bytes from 100% -> 7.62% using date-partitioned dbt staging models + 16 automated data tests.' },
    { k: '03 / CAUSAL RIGOR', t: 'CUPED (-48.8% Variance), mSPRT & Uplift Qini (187.77)', b: 'Accelerates A/B velocity nearly 2x without false-positive peeking inflation, paired with T-Learner uplift targeting on 64k users.' },
    { k: '04 / FINANCE GOVERNANCE', t: '18-File Control-Total MIS Gate & Banking ALM', b: 'Reconciles multi-layout CSV / SAP / GBP 000 close files down to £0.00 variance and models +200 bps NIM shocks across 80 FDIC banks at 302.9k rows/s.' },
    { k: '05 / ML PRODUCTION', t: 'Porter NN Regression (175k+) · Ninjacart CV · MovieLens SVD', b: 'End-to-end deployed Streamlit + Tableau Public systems with live hyperparameter telemetry and reproducible inference checks.' },
    { k: '06 / HIRE PRITAM', t: 'Bangalore, IN · Immediate / Short-Notice Ready', b: 'Targeting Analytics Engineer, Data Analyst II, Senior MIS / BI Engineer, and Experimentation Data Scientist teams worldwide.' }
  ];
  let slideIdx = 0;
  let timerSec = 15 * 60;
  let timerId = 0;

  function renderDeckSlide() {
    const s = slides[slideIdx];
    const body = document.getElementById('deck-slide-body');
    const ind = document.getElementById('deck-indicator');
    if (body) {
      body.innerHTML = `<span class="chapter-kicker">${s.k}</span><h2 style="margin:8px 0 12px;font-size:1.55rem">${s.t}</h2><p style="color:#cbd5e1;font-size:0.98rem;line-height:1.65">${s.b}</p>`;
    }
    if (ind) ind.textContent = `${slideIdx + 1} / ${slides.length}`;
  }

  function openDeck(force) {
    if (!deckModal) return;
    const opening = typeof force === 'boolean' ? force : deckModal.classList.contains('hidden');
    deckModal.classList.toggle('hidden', !opening);
    if (opening) {
      renderDeckSlide();
      if (!timerId) {
        timerId = window.setInterval(() => {
          timerSec = Math.max(0, timerSec - 1);
          const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
          const s = String(timerSec % 60).padStart(2, '0');
          const tEl = document.getElementById('deck-timer');
          if (tEl) tEl.textContent = `⏱ ${m}:${s}`;
        }, 1000);
      }
    }
  }

  document.getElementById('open-deck-btn')?.addEventListener('click', () => openDeck(true));
  document.getElementById('close-deck')?.addEventListener('click', () => openDeck(false));
  document.getElementById('deck-prev')?.addEventListener('click', () => { slideIdx = (slideIdx - 1 + slides.length) % slides.length; renderDeckSlide(); });
  document.getElementById('deck-next')?.addEventListener('click', () => { slideIdx = (slideIdx + 1) % slides.length; renderDeckSlide(); });

  // 4. Interactive Architecture Whiteboard Modal
  const wbModal = document.getElementById('whiteboard-modal');
  const wbCanvas = document.getElementById('wb-canvas');
  const wbCtx = wbCanvas ? wbCanvas.getContext('2d') : null;
  let wbDrawing = false;

  function initWhiteboardCanvas() {
    if (!wbCtx || !wbCanvas) return;
    wbCtx.fillStyle = '#040812';
    wbCtx.fillRect(0, 0, wbCanvas.width, wbCanvas.height);
    wbCtx.strokeStyle = 'rgba(34,211,238,0.08)';
    for (let x = 0; x < wbCanvas.width; x += 32) {
      wbCtx.beginPath(); wbCtx.moveTo(x, 0); wbCtx.lineTo(x, wbCanvas.height); wbCtx.stroke();
    }
    for (let y = 0; y < wbCanvas.height; y += 32) {
      wbCtx.beginPath(); wbCtx.moveTo(0, y); wbCtx.lineTo(wbCanvas.width, y); wbCtx.stroke();
    }
  }

  if (wbCanvas && wbCtx) {
    initWhiteboardCanvas();
    wbCanvas.addEventListener('pointerdown', (e) => {
      wbDrawing = true;
      const r = wbCanvas.getBoundingClientRect();
      wbCtx.beginPath();
      wbCtx.moveTo(((e.clientX - r.left) / r.width) * wbCanvas.width, ((e.clientY - r.top) / r.height) * wbCanvas.height);
    });
    wbCanvas.addEventListener('pointermove', (e) => {
      if (!wbDrawing) return;
      const r = wbCanvas.getBoundingClientRect();
      wbCtx.strokeStyle = '#22d3ee';
      wbCtx.lineWidth = 2.6;
      wbCtx.lineCap = 'round';
      wbCtx.lineTo(((e.clientX - r.left) / r.width) * wbCanvas.width, ((e.clientY - r.top) / r.height) * wbCanvas.height);
      wbCtx.stroke();
    });
    window.addEventListener('pointerup', () => { wbDrawing = false; });

    document.querySelectorAll('[data-wb-stamp]').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const x = 60 + ((idx * 135) % (wbCanvas.width - 160));
        const y = 70 + Math.floor(idx / 4) * 110;
        wbCtx.fillStyle = 'rgba(16, 185, 129, 0.2)';
        wbCtx.strokeStyle = '#10b981';
        wbCtx.lineWidth = 2;
        wbCtx.beginPath();
        wbCtx.roundRect(x, y, 126, 46, 8);
        wbCtx.fill();
        wbCtx.stroke();
        wbCtx.fillStyle = '#ecfeff';
        wbCtx.font = '700 11px "JetBrains Mono", monospace';
        wbCtx.textAlign = 'center';
        wbCtx.fillText(btn.dataset.wbStamp, x + 63, y + 27);
        obs.playCyberTone?.(680 + idx * 45, 0.05);
      });
    });

    document.getElementById('wb-clear-btn')?.addEventListener('click', initWhiteboardCanvas);
    document.getElementById('wb-export-btn')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = wbCanvas.toDataURL('image/png');
      a.download = 'pritam_architecture_whiteboard.png';
      a.click();
      obs.showCoreToast?.('Architecture PNG exported');
    });
  }
  document.getElementById('open-wb-btn')?.addEventListener('click', () => wbModal?.classList.remove('hidden'));
  document.getElementById('close-wb')?.addEventListener('click', () => wbModal?.classList.add('hidden'));

  // 5. Recruiter Studio Modal (JD Matcher, Custom CV, .vcf, .ics, World Clock, Dossier .md, 64-Repo CSV)
  const recModal = document.getElementById('recruiter-modal');
  document.getElementById('open-recruiter-btn')?.addEventListener('click', () => {
    recModal?.classList.remove('hidden');
    updateWorldClocks();
  });
  document.getElementById('close-recruiter')?.addEventListener('click', () => recModal?.classList.add('hidden'));

  function updateWorldClocks() {
    const el = document.getElementById('world-clock-strip');
    if (!el) return;
    const fmt = (tz) => new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
    el.textContent = `IST ${fmt('Asia/Kolkata')} · GMT ${fmt('Europe/London')} · EST ${fmt('America/New_York')} · SGT ${fmt('Asia/Singapore')}`;
  }

  document.getElementById('run-jd-match-btn')?.addEventListener('click', () => {
    const txt = (document.getElementById('jd-input')?.value || '').toLowerCase();
    const matrix = [
      ['sql', 'BigQuery / Postgres SQL'],
      ['dbt', 'dbt Core & Schema Tests'],
      ['python', 'Python · Pandas · SciPy'],
      ['power bi', 'Microsoft PL-300 / DAX'],
      ['tableau', 'Tableau Public Dashboards'],
      ['excel', 'PowerQuery M / Control-Total MIS'],
      ['experiment', 'CUPED & mSPRT A/B'],
      ['a/b', 'A/B Causal Uplift'],
      ['etl', 'Zero-Cost Automated ETL'],
      ['kpi', 'Semantic KPI Governance']
    ];
    const matched = matrix.filter(([k]) => txt.includes(k));
    const score = txt.trim() ? Math.min(99, 58 + matched.length * 5) : 94;
    const out = document.getElementById('jd-match-out');
    if (out) {
      out.innerHTML = `<strong style="color:#34d399;font-size:1rem">${score}% Fit Score</strong> · Matched: ${matched.map((m) => m[1]).join(', ') || 'SQL, Python, BI, Experimentation, ETL Core Stack'}`;
    }
    obs.playCyberTone?.(860, 0.06);
  });

  document.getElementById('dl-vcf-btn')?.addEventListener('click', () => {
    const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:Pritam Palit\nTITLE:Analytics Engineer & BI Architect\nEMAIL:pritam.palit.official@gmail.com\nURL:https://pritampalit-official.github.io/\nNOTE:Microsoft PL-300 | Python | SQL | dbt | Power BI\nEND:VCARD`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
    a.download = 'Pritam_Palit.vcf';
    a.click();
    obs.showCoreToast?.('Downloaded Pritam_Palit.vcf');
  });

  document.getElementById('dl-ics-btn')?.addEventListener('click', () => {
    const dt = new Date(Date.now() + 86400000).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${dt}\nDURATION:PT30M\nSUMMARY:Technical Analytics Interview - Pritam Palit\nDESCRIPTION:Live architecture walkthrough: https://pritampalit-official.github.io/\nEND:VEVENT\nEND:VCALENDAR`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'Pritam_Palit_Interview.ics';
    a.click();
    obs.showCoreToast?.('Downloaded 30m Interview Invite (.ics)');
  });

  document.getElementById('dl-dossier-btn')?.addEventListener('click', () => {
    const track = document.getElementById('cv-track-select')?.value || 'Analytics Engineer';
    const md = `# Pritam Palit — ${track} Dossier\n- Location: Bangalore, IN\n- Credential: Microsoft Certified Power BI Data Analyst Associate (PL-300)\n- Flagships: GA4 dbt Mart (92.38% bytes pruned), Clinical Care-Gap Cockpit, Banking NIM (+200bps at 302.9k rows/s), CUPED A/B (48.8% variance cut), Control-Total MIS Pack (18 files).\n- Live Observatory: https://pritampalit-official.github.io/\n- Aesthetic Portfolio 2.0: https://pritampalit-official.github.io/portfolio-2.0/`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    a.download = `Pritam_Palit_${track.replace(/\s+/g, '_')}.md`;
    a.click();
    obs.showCoreToast?.(`Downloaded ${track} Dossier (.md)`);
  });

  document.getElementById('dl-repos-csv-btn')?.addEventListener('click', () => {
    const repos = obs.getAllRepos?.() || [];
    const lines = ['name,description,url,homepageUrl'];
    repos.forEach((r) => {
      const esc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
      lines.push([esc(r.name), esc(r.description), esc(r.url), esc(r.homepageUrl)].join(','));
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    a.download = 'pritam_64_repos_catalog.csv';
    a.click();
    obs.showCoreToast?.(`Exported ${repos.length} repositories (.csv)`);
  });

  // 6. Telemetry HUD (Press V), Matrix Rain (M), Swiss Grid (G), High-Contrast AAA Toggle
  const telemHud = document.getElementById('telemetry-hud');
  let telemOn = false;
  let fpsCount = 0;
  let fpsLast = performance.now();
  let currentFps = 60;

  function tickTelemetry(now) {
    requestAnimationFrame(tickTelemetry);
    fpsCount++;
    if (now - fpsLast >= 600) {
      currentFps = Math.round((fpsCount * 1000) / (now - fpsLast));
      fpsCount = 0;
      fpsLast = now;
      if (telemOn && telemHud && obs.camera) {
        const sh = obs.shaders?.getTelemetry?.() || {};
        telemHud.textContent = `FPS ${currentFps} · STARS 2400 · CAM (${obs.camera.position.x.toFixed(1)}, ${obs.camera.position.y.toFixed(1)}, ${obs.camera.position.z.toFixed(1)}) · SHIFT ${(sh.shift || 0).toFixed(4)} · FLIGHT ${sh.flightMode ? 'ON' : 'OFF'}`;
      }
    }
  }
  requestAnimationFrame(tickTelemetry);

  function toggleTelemetry() {
    telemOn = !telemOn;
    telemHud?.classList.toggle('hidden', !telemOn);
    document.getElementById('toggle-telemetry-btn')?.classList.toggle('btn-active-pill', telemOn);
  }
  document.getElementById('toggle-telemetry-btn')?.addEventListener('click', toggleTelemetry);

  // Matrix Rain Overlay
  let matrixCanvas = document.getElementById('matrix-rain-canvas');
  let matrixOn = false;
  let matrixRaf = 0;
  function toggleMatrix() {
    matrixOn = !matrixOn;
    if (!matrixCanvas) return;
    matrixCanvas.classList.toggle('hidden', !matrixOn);
    if (matrixOn) {
      matrixCanvas.width = window.innerWidth;
      matrixCanvas.height = window.innerHeight;
      const ctx = matrixCanvas.getContext('2d');
      const cols = Math.floor(matrixCanvas.width / 16);
      const drops = new Array(cols).fill(1);
      const glyphs = '01SQLDBTDEXNIM%R1R6';
      const step = () => {
        if (!matrixOn) return;
        ctx.fillStyle = 'rgba(3, 6, 12, 0.09)';
        ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        ctx.fillStyle = '#10b981';
        ctx.font = '13px JetBrains Mono, monospace';
        for (let i = 0; i < drops.length; i++) {
          const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
          ctx.fillText(ch, i * 16, drops[i] * 16);
          if (drops[i] * 16 > matrixCanvas.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
        matrixRaf = requestAnimationFrame(step);
      };
      step();
      obs.showCoreToast?.('Matrix Telemetry Rain ON (Press M to exit)');
    } else {
      cancelAnimationFrame(matrixRaf);
      obs.showCoreToast?.('Matrix Rain OFF');
    }
  }

  document.getElementById('toggle-aaa-btn')?.addEventListener('click', (e) => {
    const cur = document.documentElement.getAttribute('data-contrast') === 'aaa' ? 'standard' : 'aaa';
    document.documentElement.setAttribute('data-contrast', cur);
    try { localStorage.setItem('obs-contrast', cur); } catch {}
    e.currentTarget.classList.toggle('btn-active-pill', cur === 'aaa');
    obs.showCoreToast?.(cur === 'aaa' ? 'WCAG AAA High-Contrast Mode ON' : 'Standard Hologram Contrast');
  });

  // Global Hotkeys (P=Deck, V=Telemetry, M=Matrix, G=Swiss Grid)
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (k === 'p' && !e.ctrlKey && !e.metaKey) openDeck();
    else if (k === 'v' && !e.ctrlKey && !e.metaKey) toggleTelemetry();
    else if (k === 'm' && !e.ctrlKey && !e.metaKey) toggleMatrix();
    else if (k === 'g' && !e.ctrlKey && !e.metaKey) {
      document.body.classList.toggle('swiss-grid-on');
      obs.showCoreToast?.(document.body.classList.contains('swiss-grid-on') ? 'Swiss Alignment Grid ON' : 'Swiss Alignment Grid OFF');
    } else if (!deckModal?.classList.contains('hidden')) {
      if (e.key === 'ArrowRight') { slideIdx = (slideIdx + 1) % slides.length; renderDeckSlide(); }
      if (e.key === 'ArrowLeft') { slideIdx = (slideIdx - 1 + slides.length) % slides.length; renderDeckSlide(); }
      if (e.key === 'Escape') openDeck(false);
    }
    if (e.key === 'Escape') {
      wbModal?.classList.add('hidden');
      recModal?.classList.add('hidden');
    }
  });
}
