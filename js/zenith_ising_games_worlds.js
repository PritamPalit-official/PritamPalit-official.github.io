/**
 * Tier-14 Zenith Suites Part III (Acts LIV-LVIII · Realms 531-580):
 * - Tab 83 (`zenith_ising_games`): 2D Metropolis Ising Spin Lattice (Tc=2.269) + Shapley-Shubik Coalition Power
 * - Tab 84 (`zenith_shaders_arch_neuro`): Vogel Golden-Angle Phyllotaxis + Fitts Law Throughput & Opt-In Shepard Synth
 */
import {
  escHtml,
  fitRetinaCanvas,
  makePRNG,
  obsTelemetry,
  registerWarRoomCleanup
} from './tier10_shared.js';
import { TIER14_REALMS } from './tier14_registry.js';

function strip(a, b) {
  return `<div class="sup-realm-strip">${TIER14_REALMS.filter((r) => r.id >= a && r.id <= b)
    .map((r) => `<span class="tier-pill ${window.__OBS_ACTIVE_REALM === r.id ? 'active-realm' : ''}" title="${escHtml(r.title)}">R${r.id}</span>`)
    .join('')}</div>`;
}

// =========================================================================
// TAB 83: ACT LIV-LV — 2D ISING PHASE TRANSITION & SHAPLEY-SHUBIK POWER
// =========================================================================
async function handleIsingGamesTab(tab, stage) {
  if (tab !== 'zenith_ising_games') return false;
  obsTelemetry.trackRealm(531);
  obsTelemetry.trackRealm(544);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts LIV–LV (R531–R550) // 2D Ising Critical Phase Transition (T_c = 2.269) &amp; Shapley-Shubik Power</strong>
      ${strip(531, 550)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">METROPOLIS 2D ISING LATTICE (R531)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Temperature T = <strong id="is-t-lbl">2.27</strong> (Onsager T_c = 2.269)</span>
            <input id="is-t-in" type="range" min="100" max="420" value="227" style="width:45%" />
          </label>
          <canvas id="ising-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
          <div id="is-out" style="font-family:var(--mono);font-size:0.71rem;color:#34d399;margin-top:4px"></div>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#f59e0b;margin-bottom:6px">SHAPLEY-SHUBIK VOTING POWER &amp; HAWK-DOVE ESS (R544 / R550)</div>
          <p style="font-size:0.74rem;color:var(--muted);margin:0 0 8px">Quota = 5 votes across 3 coalition voters [4, 3, 2]:</p>
          <div id="shapley-out" style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;line-height:1.6"></div>
        </div>
      </div>
    </div>`;

  // Exact Shapley-Shubik permutation computation for [4, 3, 2], quota 5
  const w = [4, 3, 2], q = 5;
  const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  const pivots = [0, 0, 0];
  perms.forEach((p) => {
    let acc = 0;
    for (const v of p) {
      acc += w[v];
      if (acc >= q) { pivots[v]++; break; }
    }
  });
  stage.querySelector('#shapley-out').innerHTML =
    `Voter A (4 votes): Power <strong>${(pivots[0] / 6 * 100).toFixed(1)}%</strong> (${pivots[0]}/6 pivotal)<br>` +
    `Voter B (3 votes): Power <strong>${(pivots[1] / 6 * 100).toFixed(1)}%</strong> (${pivots[1]}/6 pivotal)<br>` +
    `Voter C (2 votes): Power <strong>${(pivots[2] / 6 * 100).toFixed(1)}%</strong> (${pivots[2]}/6 pivotal)<br>` +
    `Notice [4,3,2] yields exact equal 33.3% Banzhaf/Shapley symmetry despite unequal weights! ✓`;

  const N = 36;
  const rng = makePRNG(53100);
  const spins = new Int8Array(N * N);
  for (let i = 0; i < spins.length; i++) spins[i] = rng() > 0.25 ? 1 : -1;
  let rafId = null;

  const stepIsing = () => {
    const c = stage.querySelector('#ising-canvas');
    if (!c) return;
    const T = Number(stage.querySelector('#is-t-in').value) / 100;
    stage.querySelector('#is-t-lbl').textContent = T.toFixed(2);
    for (let sweep = 0; sweep < 650; sweep++) {
      const i = Math.floor(rng() * N);
      const j = Math.floor(rng() * N);
      const idx = i * N + j;
      const nb = spins[((i - 1 + N) % N) * N + j] + spins[((i + 1) % N) * N + j] + spins[i * N + ((j - 1 + N) % N)] + spins[i * N + ((j + 1) % N)];
      const dE = 2 * spins[idx] * nb;
      if (dE <= 0 || rng() < Math.exp(-dE / T)) spins[idx] = -spins[idx];
    }
    let mSum = 0;
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const cw = ctx.__cssW / N, ch = ctx.__cssH / N;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const s = spins[y * N + x];
        mSum += s;
        ctx.fillStyle = s > 0 ? '#38bdf8' : '#0f172a';
        ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
      }
    }
    stage.querySelector('#is-out').textContent = `|Magnetization M| = ${(Math.abs(mSum) / spins.length).toFixed(3)} · ${T < 2.27 ? 'Ferromagnetic Ordered Phase' : 'Paramagnetic Disordered Phase'}`;
    rafId = requestAnimationFrame(stepIsing);
  };
  rafId = requestAnimationFrame(stepIsing);
  registerWarRoomCleanup(() => { if (rafId) cancelAnimationFrame(rafId); });
  return true;
}

// =========================================================================
// TAB 84: ACT LVI-LVIII — VOGEL PHYLLOTAXIS, FITTS LAW & OPT-IN SHEPARD
// =========================================================================
async function handleShadersArchNeuroTab(tab, stage) {
  if (tab !== 'zenith_shaders_arch_neuro') return false;
  obsTelemetry.trackRealm(565);
  obsTelemetry.trackRealm(571);
  obsTelemetry.trackRealm(576);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts LVI–LVIII (R551–R580) // Vogel Golden-Angle CAD, Fitts Law Bandwidth &amp; Zero-Autoplay Shepard Illusion</strong>
      ${strip(551, 580)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">VOGEL GOLDEN-ANGLE PHYLLOTAXIS (137.508°) (R565)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Divergence Angle θ = <strong id="phy-lbl">137.51°</strong></span>
            <input id="phy-in" type="range" min="13500" max="14000" value="13751" style="width:45%" />
          </label>
          <canvas id="phy-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#f472b6;margin-bottom:6px">FITTS LAW INDEX &amp; SHEPARD OPT-IN SYNTH (ZERO AUTOPLAY)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <button type="button" id="fitts-btn" class="btn btn-outline btn-sm">Hit Fitts Target (+1 Trial)</button>
            <button type="button" id="shepard-btn" class="btn btn-emerald btn-sm">Play Opt-In Shepard Pulse (2s)</button>
          </div>
          <div id="neuro-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;line-height:1.55">Index of Difficulty ID = log₂(D/W + 1) = 4.09 bits · AudioContext idle (Zero Autoplay ✓)</div>
        </div>
      </div>
    </div>`;

  const drawVogel = () => {
    const deg = Number(stage.querySelector('#phy-in').value) / 100;
    stage.querySelector('#phy-lbl').textContent = `${deg.toFixed(2)}°`;
    const ctx = fitRetinaCanvas(stage.querySelector('#phy-canvas'));
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    const cx = width / 2, cy = height / 2;
    const radAngle = (deg * Math.PI) / 180;
    for (let n = 0; n < 260; n++) {
      const r = 4.4 * Math.sqrt(n);
      const th = n * radAngle;
      ctx.fillStyle = `hsl(${(n * 1.1) % 360}, 78%, 62%)`;
      ctx.beginPath();
      ctx.arc(cx + r * Math.cos(th), cy + r * Math.sin(th), 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  stage.querySelector('#phy-in')?.addEventListener('input', drawVogel);
  drawVogel();

  let lastHit = performance.now();
  let actx = null;
  stage.querySelector('#fitts-btn')?.addEventListener('click', () => {
    const now = performance.now();
    const mt = Math.max(80, now - lastHit);
    lastHit = now;
    const tp = (4.09 / (mt / 1000)).toFixed(2);
    stage.querySelector('#neuro-out').textContent = `Measured MT = ${mt.toFixed(0)}ms · Throughput = ${tp} bits/sec (Shannon-MacKenzie Fitts Formulation ✓)`;
  });
  stage.querySelector('#shepard-btn')?.addEventListener('click', () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!actx) actx = new Ctx();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime;
    [110, 220, 440, 880].forEach((f) => {
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 2, t0 + 1.8);
      gain.gain.setValueAtTime(0.03, t0);
      gain.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.85);
      osc.connect(gain).connect(actx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.9);
    });
    stage.querySelector('#neuro-out').textContent = 'Opt-In Octave-Stacked Shepard Glide (1.9s auto-stop ✓)';
  });
  registerWarRoomCleanup(() => { if (actx) { actx.close().catch(() => {}); actx = null; } });
  return true;
}

export function initZenithIsingGamesWorlds(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleIsingGamesTab, handleShadersArchNeuroTab);
}
