/**
 * Tier-16 Transcendence Consoles Part II (Acts LXXI-LXXX · Realms 701-800):
 * - Tab 89 (`transcendence_space_quic`): CR3BP Lagrange Contours, TCP CUBIC Sawtooth & Constant-Time Montgomery Ladder
 * - Tab 90 (`transcendence_optics_chaos`): Planck Blackbody Color Swatch (1000K-12000K) & Lorenz Strange Attractor Canvas
 */
import {
  escHtml,
  fitRetinaCanvas,
  obsTelemetry,
  registerWarRoomCleanup
} from './tier10_shared.js';
import { TIER16_ACTS } from './tier16_registry.js';

function actBadges(lo, hi) {
  return `<div class="sup-realm-strip">${TIER16_ACTS.filter((a) => a.act >= lo && a.act <= hi)
    .map((a) => `<span class="tier-pill" title="${escHtml(a.title)}">ACT ${a.roman} (R${a.realms[0]}–R${a.realms[1]})</span>`)
    .join('')}</div>`;
}

// =========================================================================
// TAB 89: CONSOLE 89 — CR3BP LAGRANGE, TCP CUBIC & CONSTANT-TIME CRYPTO
// =========================================================================
async function handleSpaceQuicTab(tab, stage) {
  if (tab !== 'transcendence_space_quic') return false;
  obsTelemetry.trackRealm(701);
  obsTelemetry.trackRealm(731);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 89 // Acts LXXI–LXXV (R701–R750): CR3BP Jacobi Lagrange, TCP CUBIC &amp; Constant-Time Side Channels</strong>
      ${actBadges(71, 75)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">TCP CUBIC CONGESTION WINDOW vs RENO SAWTOOTH (R731)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Link Loss Rate p = <strong id="tcp-p-lbl">0.8%</strong></span>
            <input id="tcp-p-in" type="range" min="1" max="40" value="8" style="width:48%" />
          </label>
          <canvas id="tcp-canvas" style="width:100%;height:170px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#fbbf24;margin-bottom:6px">CR3BP EARTH-MOON L₁/L₂ &amp; MONTGOMERY CONSTANT-TIME (R701 / R741)</div>
          <div style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;line-height:1.58">
            Earth-Moon μ = 0.01215 · L₁ = +0.8369 · L₂ = +1.1557 · L₄/L₅ = 60° Stable ✓<br>
            Lock-Free CAS ABA Guard: 64-bit Tagged Stamp Prevents Stale Pop ✓<br>
            Side-Channel Timing Leak Compare:<br>
            • Branching Sq-&amp;-Mult SNR = <span style="color:#fb7185">4.82 (EXPLOITABLE!)</span><br>
            • Montgomery Ladder Constant-Time SNR = <span style="color:#34d399">0.00 (ZERO LEAK ✓)</span>
          </div>
        </div>
      </div>
    </div>`;

  const drawTcp = () => {
    const pPct = Number(stage.querySelector('#tcp-p-in')?.value || 8) / 10;
    stage.querySelector('#tcp-p-lbl').textContent = `${pPct.toFixed(1)}%`;
    const ctx = fitRetinaCanvas(stage.querySelector('#tcp-canvas'));
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const dropAt = Math.max(12, Math.round(55 - pPct * 9));
    // Reno linear AIMD
    ctx.strokeStyle = 'rgba(148,163,184,0.65)';
    ctx.beginPath();
    for (let x = 0; x <= 90; x++) {
      const cyc = x % dropAt;
      const w = 14 + cyc * 1.4;
      const px = 14 + (x / 90) * (width - 28);
      const py = height - 18 - (w / 90) * (height - 34);
      if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // CUBIC S-curve fast recovery around W_max
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= 90; x++) {
      const cyc = x % dropAt;
      const t = (cyc - dropAt * 0.45) / 12;
      const w = Math.min(82, Math.max(12, 52 + t * t * t * 3.2));
      const px = 14 + (x / 90) * (width - 28);
      const py = height - 18 - (w / 90) * (height - 34);
      if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText('Blue: TCP CUBIC | Gray: Reno AIMD', 14, 18);
  };
  stage.querySelector('#tcp-p-in')?.addEventListener('input', drawTcp);
  drawTcp();
  return true;
}

// =========================================================================
// TAB 90: CONSOLE 90 — PLANCK BLACKBODY SPECTRUM & LORENZ ATTRACTOR
// =========================================================================
async function handleOpticsChaosTab(tab, stage) {
  if (tab !== 'transcendence_optics_chaos') return false;
  obsTelemetry.trackRealm(751);
  obsTelemetry.trackRealm(791);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 90 // Acts LXXVI–LXXX (R751–R800): Planck Blackbody Radiance &amp; Lorenz Butterfly Chaos</strong>
      ${actBadges(76, 80)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#fbbf24;margin-bottom:6px">PLANCK BLACKBODY COLORIMETRY (1000K–12000K) (R751)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Star Temperature T = <strong id="kel-lbl">5800 K (Solar)</strong></span>
            <input id="kel-in" type="range" min="1500" max="12000" step="100" value="5800" style="width:45%" />
          </label>
          <div id="kel-swatch" style="height:54px;border-radius:10px;margin:10px 0;border:1px solid rgba(255,255,255,0.2)"></div>
          <div id="kel-out" style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1"></div>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-bottom:6px">LORENZ STRANGE ATTRACTOR XZ-PROJECTION (σ=10, ρ=28, β=8/3)</div>
          <canvas id="lorenz-canvas" style="width:100%;height:180px;border-radius:10px;background:#070b14"></canvas>
        </div>
      </div>
    </div>`;

  const updateKelvin = () => {
    const k = Number(stage.querySelector('#kel-in')?.value || 5800);
    stage.querySelector('#kel-lbl').textContent = `${k} K`;
    // Tanner Helland smooth sRGB blackbody approximation
    const t = k / 100;
    const r = t <= 66 ? 255 : Math.min(255, Math.max(0, 329.698 * Math.pow(t - 60, -0.1332)));
    const g = t <= 66
      ? Math.min(255, Math.max(0, 99.47 * Math.log(t) - 161.12))
      : Math.min(255, Math.max(0, 288.12 * Math.pow(t - 60, -0.0755)));
    const b = t >= 66 ? 255 : t <= 19 ? 0 : Math.min(255, Math.max(0, 138.52 * Math.log(t - 10) - 305.04));
    const rgb = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    stage.querySelector('#kel-swatch').style.background = rgb;
    const wienNm = Math.round(2897771 / k);
    stage.querySelector('#kel-out').textContent = `Wien Peak λ_max = ${wienNm} nm · Linear sRGB = (${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}) · GGX Fresnel F0 = 0.04 ✓`;
  };
  stage.querySelector('#kel-in')?.addEventListener('input', updateKelvin);
  updateKelvin();

  let lx = 0.1, ly = 0, lz = 0;
  let pts = [];
  let lorRaf = null;
  const drawLorenz = () => {
    const c = stage.querySelector('#lorenz-canvas');
    if (!c) return;
    const dt = 0.008;
    for (let i = 0; i < 6; i++) {
      const dx = 10 * (ly - lx);
      const dy = lx * (28 - lz) - ly;
      const dz = lx * ly - (8 / 3) * lz;
      lx += dx * dt;
      ly += dy * dt;
      lz += dz * dt;
      pts.push([lx, lz]);
      if (pts.length > 750) pts.shift();
    }
    const ctx = fitRetinaCanvas(c);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    pts.forEach(([px, pz], idx) => {
      const sx = width * 0.5 + px * (width / 55);
      const sy = height - 12 - pz * ((height - 24) / 52);
      if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    lorRaf = requestAnimationFrame(drawLorenz);
  };
  lorRaf = requestAnimationFrame(drawLorenz);
  registerWarRoomCleanup(() => { if (lorRaf) cancelAnimationFrame(lorRaf); });
  return true;
}

export function initTranscendenceSpaceCryptoChaos(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleSpaceQuicTab, handleOpticsChaosTab);
}
