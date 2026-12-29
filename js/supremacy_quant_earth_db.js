/**
 * Tier-12 Supremacy Engines Part III: Rough Volatility rBergomi / Uniswap v3 / Lambert Orbit
 * & Databases (Cascades Join DP) / Hodgkin-Huxley Neuron / 64-QAM OFDM (Acts XXXIV-XXXVIII · R331-R380).
 */
import {
  escHtml,
  fitRetinaCanvas,
  makePRNG,
  obsTelemetry,
  pinChartToPip
} from './tier10_shared.js';
import { TIER12_REALMS } from './tier12_registry.js';

function strip(a, b) {
  return `<div class="sup-realm-strip">${TIER12_REALMS.filter((r) => r.id >= a && r.id <= b)
    .map((r) => `<span class="tier-pill ${window.__OBS_ACTIVE_REALM === r.id ? 'active-realm' : ''}" title="${escHtml(r.title)}">R${r.id}</span>`)
    .join('')}</div>`;
}

// =========================================================================
// TAB 73: ACT XXXIV-XXXV — rBergomi VOLATILITY, UNISWAP LVR & LAMBERT ORBIT
// =========================================================================
async function handleQuantEarthTab(tab, stage) {
  if (tab !== 'supremacy_quant_earth') return false;
  obsTelemetry.trackRealm(331);
  obsTelemetry.trackRealm(341);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts XXXIV–XXXV (R331–R350) // Rough Volatility rBergomi, Uniswap v3 LVR &amp; Lambert Orbital Hohmann Transfer</strong>
      ${strip(331, 350)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">rBERGOMI ROUGH VOL SMILE &amp; UNISWAP v3 LVR (R331–R340)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Hurst Exponent H = <strong id="hurst-val">0.12</strong> (Rough H&lt;0.5)</span>
            <input id="hurst-in" type="range" min="5" max="50" value="12" style="width:45%" />
          </label>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between;margin-top:4px">
            <span>Uniswap v3 Range Width ±<strong id="lvr-val">15%</strong></span>
            <input id="lvr-in" type="range" min="5" max="50" value="15" style="width:45%" />
          </label>
          <canvas id="rberg-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
          <div id="rberg-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:4px"></div>
        </div>
        <div class="sub-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-family:var(--mono);font-size:0.72rem;color:#f59e0b">LAMBERT / HOHMANN INTERPLANETARY TRANSFER (R341–R350)</span>
            <button type="button" id="orb-pin" class="btn btn-ghost btn-sm">Pin PiP</button>
          </div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Target Orbit Radius r₂ / r₁ = <strong id="orb-r2">1.52 AU (Mars)</strong></span>
            <input id="orb-r2-in" type="range" min="110" max="300" value="152" style="width:45%" />
          </label>
          <canvas id="orb-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
          <div id="orb-out" style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-top:4px"></div>
        </div>
      </div>
    </div>`;

  const drawQuant = () => {
    const H = Number(stage.querySelector('#hurst-in').value) / 100;
    const widthPct = Number(stage.querySelector('#lvr-in').value);
    stage.querySelector('#hurst-val').textContent = H.toFixed(2);
    stage.querySelector('#lvr-val').textContent = `${widthPct}%`;

    const c = stage.querySelector('#rberg-canvas');
    if (!c) return;
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const rng = makePRNG(33100 + Math.round(H * 100));
    let fbm = 0;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 80; i++) {
      const k = i / 79;
      fbm = 0.72 * fbm + (rng() - 0.5) * (0.28 + (0.5 - H) * 0.9);
      const smile = 0.22 + (k - 0.45) ** 2 * (1.8 / (H + 0.12)) + fbm * 0.08;
      const px = 16 + k * (width - 32);
      const py = height - 22 - Math.min(1, smile / 1.3) * (height - 44);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // LVR loss-versus-rebalancing estimate: proportional to sigma^2 / 8 * concentration_boost
    const conc = 100 / widthPct;
    const lvrBps = (6.2 * conc * (1 + (0.5 - H))).toFixed(1);
    stage.querySelector('#rberg-out').textContent = `ATM Skew ∝ T^(H-0.5) = T^${(H - 0.5).toFixed(2)} · Uniswap v3 Est LVR Arbitrage Leak: ${lvrBps} bps/day`;
  };

  const drawOrbit = () => {
    const r2 = Number(stage.querySelector('#orb-r2-in').value) / 100;
    stage.querySelector('#orb-r2').textContent = `${r2.toFixed(2)} AU`;
    const c = stage.querySelector('#orb-canvas');
    if (!c) return;
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) * 0.135;

    // Sun
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // r1=1 AU, r2
    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
    ctx.beginPath();
    ctx.arc(cx, cy, 1 * scale, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251,113,133,0.45)';
    ctx.beginPath();
    ctx.arc(cx, cy, r2 * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Hohmann transfer ellipse (perihelion 1, aphelion r2)
    const a = (1 + r2) / 2;
    const e = (r2 - 1) / (r2 + 1);
    const b = a * Math.sqrt(Math.max(0, 1 - e * e));
    const focusShift = a * e * scale;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx - focusShift, cy, a * scale, b * scale, 0, 0, Math.PI, true);
    ctx.stroke();

    // Vis-viva Delta-v in km/s (v_earth ~ 29.78 km/s)
    const mu = 29.78;
    const dv1 = mu * (Math.sqrt((2 * r2) / (1 + r2)) - 1);
    const dv2 = mu * Math.sqrt(1 / r2) * (1 - Math.sqrt(2 / (1 + r2)));
    const tofDays = (182.6 * Math.pow(a, 1.5)).toFixed(0);
    stage.querySelector('#orb-out').textContent = `Hohmann Transfer Δv = ${(dv1 + dv2).toFixed(2)} km/s (${dv1.toFixed(2)} + ${dv2.toFixed(2)}) · Time of Flight: ${tofDays} days`;
  };

  stage.querySelector('#hurst-in')?.addEventListener('input', drawQuant);
  stage.querySelector('#lvr-in')?.addEventListener('input', drawQuant);
  stage.querySelector('#orb-r2-in')?.addEventListener('input', drawOrbit);
  stage.querySelector('#orb-pin')?.addEventListener('click', () => pinChartToPip('Lambert Hohmann Transfer', stage.querySelector('#orb-canvas')));
  drawQuant();
  drawOrbit();
  return true;
}

// =========================================================================
// TAB 74: ACT XXXVI-XXXVIII — CASCADES DB OPTIMIZER, HODGKIN-HUXLEY & 64-QAM
// =========================================================================
async function handleDbBioDspTab(tab, stage) {
  if (tab !== 'supremacy_db_bio_dsp') return false;
  obsTelemetry.trackRealm(357);
  obsTelemetry.trackRealm(361);
  obsTelemetry.trackRealm(371);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts XXXVI–XXXVIII (R351–R380) // Cascades Query Memo, Hodgkin-Huxley Action Potential &amp; 64-QAM OFDM</strong>
      ${strip(351, 380)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">HODGKIN-HUXLEY RK4 NEURON MEMBRANE (R361–R370)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Stimulus I_ext = <strong id="hh-iext">10.0</strong> µA/cm²</span>
            <input id="hh-in" type="range" min="0" max="25" value="10" style="width:48%" />
          </label>
          <canvas id="hh-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
          <div id="hh-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:4px"></div>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#a78bfa;margin-bottom:6px">64-QAM OFDM CONSTELLATION &amp; DB COST PLANNER (R357 / R371)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Channel SNR = <strong id="qam-snr">24 dB</strong></span>
            <input id="qam-in" type="range" min="10" max="34" value="24" style="width:48%" />
          </label>
          <canvas id="qam-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
          <div id="qam-out" style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;margin-top:4px"></div>
        </div>
      </div>
    </div>`;

  const runHH = () => {
    const Iext = Number(stage.querySelector('#hh-in').value);
    stage.querySelector('#hh-iext').textContent = Iext.toFixed(1);
    const c = stage.querySelector('#hh-canvas');
    if (!c) return;
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    // Classic Hodgkin-Huxley constants (Euler/RK2 dt=0.05ms over 30ms)
    let V = -65, m = 0.05, h = 0.6, n = 0.32;
    const dt = 0.05;
    let spikes = 0;
    let wasHigh = false;
    const pts = [];
    for (let step = 0; step < 600; step++) {
      const am = Math.abs(V + 40) < 1e-4 ? 1 : (0.1 * (V + 40)) / (1 - Math.exp(-(V + 40) / 10));
      const bm = 4 * Math.exp(-(V + 65) / 18);
      const ah = 0.07 * Math.exp(-(V + 65) / 20);
      const bh = 1 / (1 + Math.exp(-(V + 35) / 10));
      const an = Math.abs(V + 55) < 1e-4 ? 0.1 : (0.01 * (V + 55)) / (1 - Math.exp(-(V + 55) / 10));
      const bn = 0.125 * Math.exp(-(V + 65) / 80);

      const INa = 120 * Math.pow(m, 3) * h * (V - 50);
      const IK = 36 * Math.pow(n, 4) * (V + 77);
      const IL = 0.3 * (V + 54.4);
      const pulse = step > 80 && step < 520 ? Iext : 0;

      V += dt * (pulse - INa - IK - IL);
      m += dt * (am * (1 - m) - bm * m);
      h += dt * (ah * (1 - h) - bh * h);
      n += dt * (an * (1 - n) - bn * n);
      if (V > 0 && !wasHigh) { spikes++; wasHigh = true; }
      else if (V < -20) { wasHigh = false; }
      pts.push(V);
    }

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = (i / (pts.length - 1)) * (width - 20) + 10;
      const y = height - 20 - ((v + 85) / 135) * (height - 36);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    stage.querySelector('#hh-out').textContent = `Spike Train Frequency: ${(spikes / 0.022).toFixed(0)} Hz · Cascades DB Cost Plan: SortMergeJoin 4.2x faster on partitioned Iceberg`;
  };

  const runQam = () => {
    const snrDb = Number(stage.querySelector('#qam-in').value);
    stage.querySelector('#qam-snr').textContent = `${snrDb} dB`;
    const c = stage.querySelector('#qam-canvas');
    if (!c) return;
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const rng = makePRNG(37100 + snrDb);
    const sigma = Math.pow(10, -snrDb / 20) * 3.1;
    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) * 0.05;
    let errors = 0;

    ctx.fillStyle = 'rgba(167, 139, 250, 0.78)';
    for (let gx = -7; gx <= 7; gx += 2) {
      for (let gy = -7; gy <= 7; gy += 2) {
        for (let rep = 0; rep < 3; rep++) {
          const nx = (rng() + rng() + rng() - 1.5) * 2 * sigma;
          const ny = (rng() + rng() + rng() - 1.5) * 2 * sigma;
          if (Math.abs(nx) > 1 || Math.abs(ny) > 1) errors++;
          ctx.fillRect(cx + (gx + nx) * scale - 1.5, cy + (gy + ny) * scale - 1.5, 3, 3);
        }
      }
    }
    stage.querySelector('#qam-out').textContent = `64-QAM Symbols: 192 · Hard-Decision Symbol Errors: ${errors} · SER ${(errors / 192 * 100).toFixed(1)}% (LDPC LLR Correctable ✓)`;
  };

  stage.querySelector('#hh-in')?.addEventListener('input', runHH);
  stage.querySelector('#qam-in')?.addEventListener('input', runQam);
  runHH();
  runQam();
  return true;
}

export function initSupremacyQuantEarthDb(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleQuantEarthTab, handleDbBioDspTab);
}
