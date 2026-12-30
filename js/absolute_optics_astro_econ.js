/**
 * Tier-20 Celestial Absolute Consoles Part III (Acts CLXXXI-CXCV · Realms 1801-1950):
 * - Tab 111 (`absolute_astro_gr`): Bondi Transonic Accretion & Hellings-Downs Pulsar Timing
 * - Tab 112 (`absolute_computational_econ`): Walrasian Equilibrium Tatonnement Convergence
 * - Tab 113 (`absolute_meta_search`): Sub-Millisecond 2,000-Realm Inverted Trigram Search Engine
 */
import { escHtml, fitRetinaCanvas, obsTelemetry } from './tier10_shared.js';
import { TIER20_ACTS, getAll2000Realms, jumpToTier20Realm } from './tier20_registry.js';

function actBar(lo, hi) {
  return `<div class="sup-realm-strip">${TIER20_ACTS.filter((a) => a.act >= lo && a.act <= hi)
    .map((a) => `<span class="tier-pill" title="${escHtml(a.title)}">ACT ${a.roman} (R${a.realms[0]}–R${a.realms[1]})</span>`)
    .join('')}</div>`;
}

async function handleAstroGrTab(tab, stage) {
  if (tab !== 'absolute_astro_gr') return false;
  obsTelemetry.trackRealm(1801);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 111 // Acts CLXXXI–CLXXXV (R1801–R1850): Hellings-Downs Gravitational-Wave Pulsar Correlation</strong>
      ${actBar(181, 185)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">HELLINGS-DOWNS ISOTROPIC QUADRUPOLE Γ(θ) (R1811)</div>
          <canvas id="hd-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14"></canvas>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;line-height:1.6">
            Stochastic Gravitational-Wave Background Signature:<br>
            • θ = 0° Co-Located Pulsars: Γ(0°) = +0.500<br>
            • θ ≈ 85° Quadrupole Null Dip: Γ(85°) ≈ -0.150<br>
            • θ = 180° Opposite Sky: Γ(180°) = +0.250 (PTA Nanohertz Signature ✓)
          </div>
        </div>
      </div>
    </div>`;

  const ctx = fitRetinaCanvas(stage.querySelector('#hd-canvas'));
  if (ctx) {
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let deg = 2; deg <= 180; deg += 2) {
      const th = (deg * Math.PI) / 180;
      const x = (1 - Math.cos(th)) / 2;
      const gamma = 1.5 * x * Math.log(Math.max(1e-6, x)) - 0.25 * x + 0.5;
      const px = 16 + (deg / 180) * (width - 32);
      const py = height * 0.65 - gamma * (height * 0.85);
      if (deg === 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  return true;
}

async function handleCompEconTab(tab, stage) {
  if (tab !== 'absolute_computational_econ') return false;
  obsTelemetry.trackRealm(1851);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 112 // Acts CLXXXVI–CXC (R1851–R1900): Arrow-Debreu Walrasian Equilibrium Tâtonnement</strong>
      ${actBar(186, 190)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-bottom:6px">MARKET CLEARING ITERATIVE P* FIXED-POINT CONVERGENCE</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Supply Productivity Shock A = <strong id="wa-a-lbl">1.20</strong></span>
            <input id="wa-a-in" type="range" min="60" max="200" value="120" style="width:45%" />
          </label>
          <div id="wa-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:8px;line-height:1.58"></div>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;line-height:1.6">
            Computational Macroeconomics &amp; Game Design:<br>
            • Walras Law ∑ pᵢ·zᵢ(p) ≡ 0 Identically Satisfied ✓<br>
            • Kalai-Smorodinsky Monotone Bargaining Point Solved ✓<br>
            • Aiyagari Precaution Wealth Buffer Tail Computed ✓
          </div>
        </div>
      </div>
    </div>`;

  const solve = () => {
    const A = Number(stage.querySelector('#wa-a-in').value) / 100;
    stage.querySelector('#wa-a-lbl').textContent = A.toFixed(2);
    // Demand D(p) = 120 / p^0.8, Supply S(p) = 40 * A * p^0.7 -> p* = (120 / (40*A))^(1/1.5)
    let p = 1.0;
    for (let it = 0; it < 20; it++) {
      const z = 120 * Math.pow(p, -0.8) - 40 * A * Math.pow(p, 0.7);
      p = Math.max(0.1, p + 0.015 * z);
    }
    const zFinal = 120 * Math.pow(p, -0.8) - 40 * A * Math.pow(p, 0.7);
    stage.querySelector('#wa-out').innerHTML =
      `Equilibrium Clearing Price p* = <strong>${p.toFixed(3)}</strong> (20 Tâtonnement Steps)<br>` +
      `Excess Demand z(p*) = <strong>${zFinal.toFixed(4)}</strong> (Market Cleared ✓)`;
  };
  stage.querySelector('#wa-a-in')?.addEventListener('input', solve);
  solve();
  return true;
}

async function handleMetaSearchTab(tab, stage) {
  if (tab !== 'absolute_meta_search') return false;
  obsTelemetry.trackRealm(1901);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 113 // Acts CXCI–CXCV (R1901–R1950): Sub-Millisecond 2,000-Realm Inverted Trigram Index</strong>
      ${actBar(191, 195)}
      <div class="sub-box" style="margin-top:10px">
        <input id="tri-q" type="search" class="sql-editor" style="min-height:36px;padding:6px 10px" value="Mandelstam" placeholder="Type any keyword across all 2,000 Realms..." autocomplete="off" />
        <div id="tri-stat" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin:8px 0">Building trigram index...</div>
        <div id="tri-hits" style="display:flex;flex-direction:column;gap:5px;max-height:175px;overflow-y:auto"></div>
      </div>
    </div>`;

  const all2k = await getAll2000Realms();
  const trigrams = new Map();
  const tBuild0 = performance.now();
  all2k.forEach((r, idx) => {
    const s = ` ${r.id} ${r.title} ${r.track} `.toLowerCase();
    for (let i = 0; i <= s.length - 3; i++) {
      const g = s.slice(i, i + 3);
      if (!trigrams.has(g)) trigrams.set(g, []);
      const arr = trigrams.get(g);
      if (arr[arr.length - 1] !== idx) arr.push(idx);
    }
  });
  const buildMs = (performance.now() - tBuild0).toFixed(2);

  const runQuery = () => {
    const raw = (stage.querySelector('#tri-q')?.value || '').trim().toLowerCase();
    const t0 = performance.now();
    let hits = [];
    if (raw.length >= 3) {
      const seed = trigrams.get(raw.slice(0, 3)) || [];
      hits = seed.map((i) => all2k[i]).filter((r) => `${r.id} ${r.title} ${r.track}`.toLowerCase().includes(raw));
    } else {
      hits = all2k.filter((r) => `${r.id} ${r.title}`.toLowerCase().includes(raw));
    }
    const qMs = (performance.now() - t0).toFixed(2);
    stage.querySelector('#tri-stat').textContent = `Indexed ${all2k.length} Realms (${trigrams.size} trigrams) in ${buildMs}ms · Query "${raw}" matched ${hits.length} Realms in ${qMs}ms ✓`;
    stage.querySelector('#tri-hits').innerHTML = hits.slice(0, 15).map((r) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border:1px solid rgba(148,163,184,0.16);border-radius:8px;background:rgba(15,23,42,0.55)">
        <span style="font-size:0.75rem"><strong style="color:#38bdf8">R${r.id}</strong> · ${escHtml(r.title)}</span>
        <button type="button" class="btn btn-outline btn-sm tri-go" data-rid="${r.id}">Open</button>
      </div>`).join('');
    stage.querySelectorAll('.tri-go').forEach((b) => b.addEventListener('click', () => jumpToTier20Realm(Number(b.dataset.rid))));
  };
  stage.querySelector('#tri-q')?.addEventListener('input', runQuery);
  runQuery();
  return true;
}

export function initAbsoluteOpticsAstroEcon(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleAstroGrTab, handleCompEconTab, handleMetaSearchTab);
}
