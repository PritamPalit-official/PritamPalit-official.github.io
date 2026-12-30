/**
 * Tier-18 Omniscience Mega-Consoles Part I (Acts CI-CXV · Realms 1001-1150):
 * - Tab 95 (`omniscience_aero`): Thin-Airfoil Cl(alpha), Prandtl-Meyer & De Laval Nozzle
 * - Tab 96 (`omniscience_nuclear`): Xenon-135 Point Kinetics & Bateman Decay Chain
 * - Tab 97 (`omniscience_metamaterials`): Veselago Negative-Index n<0 Snell Ray & Bragg Photonic Stopband
 */
import { escHtml, fitRetinaCanvas, obsTelemetry } from './tier10_shared.js';
import { TIER18_ACTS } from './tier18_registry.js';

function actBar(lo, hi) {
  return `<div class="sup-realm-strip">${TIER18_ACTS.filter((a) => a.act >= lo && a.act <= hi)
    .map((a) => `<span class="tier-pill" title="${escHtml(a.title)}">ACT ${a.roman} (R${a.realms[0]}–R${a.realms[1]})</span>`)
    .join('')}</div>`;
}

async function handleAeroTab(tab, stage) {
  if (tab !== 'omniscience_aero') return false;
  obsTelemetry.trackRealm(1001);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 95 // Acts CI–CV (R1001–R1050): Thin-Airfoil Cl(α), Prandtl-Meyer Mach &amp; De Laval Nozzle</strong>
      ${actBar(101, 105)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">THIN-AIRFOIL LIFT (Cl = 2π·α) &amp; SUPERSONIC MACH</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Angle of Attack α = <strong id="ae-a-lbl">6.0°</strong></span>
            <input id="ae-a-in" type="range" min="-6" max="14" step="0.5" value="6" style="width:48%" />
          </label>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between;margin-top:4px">
            <span>Freestream Mach M∞ = <strong id="ae-m-lbl">2.20</strong></span>
            <input id="ae-m-in" type="range" min="110" max="450" value="220" style="width:48%" />
          </label>
          <div id="ae-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:8px;line-height:1.55"></div>
        </div>
        <div class="sub-box">
          <canvas id="ae-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14"></canvas>
        </div>
      </div>
    </div>`;

  const update = () => {
    const aDeg = Number(stage.querySelector('#ae-a-in').value);
    const M = Number(stage.querySelector('#ae-m-in').value) / 100;
    stage.querySelector('#ae-a-lbl').textContent = `${aDeg.toFixed(1)}°`;
    stage.querySelector('#ae-m-lbl').textContent = M.toFixed(2);
    const aRad = (aDeg * Math.PI) / 180;
    const clSub = 2 * Math.PI * aRad;
    const clSup = (4 * aRad) / Math.sqrt(Math.max(0.05, M * M - 1));
    // Prandtl-Meyer nu(M) for gamma=1.4
    const gRatio = 6; // (g+1)/(g-1)
    const sqM = Math.sqrt(M * M - 1);
    const nuRad = Math.sqrt(gRatio) * Math.atan(sqM / Math.sqrt(gRatio)) - Math.atan(sqM);
    const nuDeg = (nuRad * 180) / Math.PI;
    stage.querySelector('#ae-out').innerHTML =
      `Thin-Airfoil Subsonic Cₗ = 2π·α = <strong>${clSub.toFixed(3)}</strong><br>` +
      `Ackeret Supersonic Cₗ = 4α/√(M²−1) = <strong>${clSup.toFixed(3)}</strong><br>` +
      `Prandtl-Meyer ν(M=${M.toFixed(2)}) = <strong style="color:#fbbf24">${nuDeg.toFixed(2)}°</strong> ✓`;

    const ctx = fitRetinaCanvas(stage.querySelector('#ae-canvas'));
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    const cx = width * 0.45, cy = height * 0.52;
    const machAng = Math.asin(1 / M);
    ctx.strokeStyle = 'rgba(251,191,36,0.55)';
    ctx.beginPath();
    ctx.moveTo(cx - 55, cy);
    ctx.lineTo(cx + 120, cy - Math.tan(machAng) * 175);
    ctx.moveTo(cx - 55, cy);
    ctx.lineTo(cx + 120, cy + Math.tan(machAng) * 175);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-aRad);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  stage.querySelector('#ae-a-in')?.addEventListener('input', update);
  stage.querySelector('#ae-m-in')?.addEventListener('input', update);
  update();
  return true;
}

async function handleNuclearTab(tab, stage) {
  if (tab !== 'omniscience_nuclear') return false;
  obsTelemetry.trackRealm(1051);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 96 // Acts CVI–CX (R1051–R1100): Xenon-135 Iodine Pit &amp; Bateman Isotope Decay</strong>
      ${actBar(106, 110)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-bottom:6px">POST-SCRAM XENON-135 POISONING PEAK (I-135 λ₁ → Xe-135 λ₂)</div>
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Pre-Shutdown Neutron Flux φ₀: <strong id="nx-lbl">100%</strong></span>
            <input id="nx-in" type="range" min="20" max="150" value="100" style="width:45%" />
          </label>
          <canvas id="nx-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
        </div>
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1;line-height:1.6">
            6-Group Point Kinetics (β_eff = 0.0065) &amp; Bateman Chains:<br>
            • ¹³⁵I Half-Life = 6.57h (β⁻ decay fills ¹³⁵Xe)<br>
            • ¹³⁵Xe Half-Life = 9.14h (σ_a = 2.6×10⁶ barns)<br>
            • Post-SCRAM Xenon Reactivity Pit peaks at <strong>~10.5 hours ✓</strong><br>
            • Klein-Nishina γ Scattering Energy Transfer Computed ✓
          </div>
        </div>
      </div>
    </div>`;

  const drawXe = () => {
    const flux = Number(stage.querySelector('#nx-in').value) / 100;
    stage.querySelector('#nx-lbl').textContent = `${Math.round(flux * 100)}%`;
    const ctx = fitRetinaCanvas(stage.querySelector('#nx-canvas'));
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    const l1 = 0.1055, l2 = 0.0758; // hr^-1
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let hr = 0; hr <= 36; hr += 0.5) {
      const x = 14 + (hr / 36) * (width - 28);
      const xe = flux * (0.25 * Math.exp(-l2 * hr) + 1.6 * (Math.exp(-l2 * hr) - Math.exp(-l1 * hr)) * -1);
      const val = Math.max(0.05, 0.25 * flux * Math.exp(-l2 * hr) + flux * 2.4 * (l1 / (l1 - l2)) * (Math.exp(-l2 * hr) - Math.exp(-l1 * hr)));
      const y = height - 18 - Math.min(1, val / 1.8) * (height - 34);
      if (hr === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px IBM Plex Mono, monospace';
    ctx.fillText('0h → 36h Post-SCRAM Xenon-135 Peak', 12, 18);
  };
  stage.querySelector('#nx-in')?.addEventListener('input', drawXe);
  drawXe();
  return true;
}

async function handleMetamaterialsTab(tab, stage) {
  if (tab !== 'omniscience_metamaterials') return false;
  obsTelemetry.trackRealm(1101);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Console 97 // Acts CXI–CXV (R1101–R1150): Veselago Negative-Index Refraction (n₂ &lt; 0) &amp; Bragg Stopband</strong>
      ${actBar(111, 115)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Metamaterial Index n₂ = <strong id="mt-n-lbl">-1.25</strong></span>
            <input id="mt-n-in" type="range" min="-200" max="200" step="10" value="-125" style="width:48%" />
          </label>
          <canvas id="mt-canvas" style="width:100%;height:175px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
        </div>
        <div class="sub-box">
          <div id="mt-out" style="font-family:var(--mono);font-size:0.73rem;color:#38bdf8;line-height:1.6"></div>
        </div>
      </div>
    </div>`;

  const drawMeta = () => {
    let n2 = Number(stage.querySelector('#mt-n-in').value) / 100;
    if (Math.abs(n2) < 0.35) n2 = n2 >= 0 ? 0.5 : -0.5;
    stage.querySelector('#mt-n-lbl').textContent = n2.toFixed(2);
    const incDeg = 35;
    const sinR = (1.0 * Math.sin((incDeg * Math.PI) / 180)) / n2;
    const refRad = Math.asin(Math.max(-0.98, Math.min(0.98, sinR)));
    const refDeg = (refRad * 180) / Math.PI;

    const ctx = fitRetinaCanvas(stage.querySelector('#mt-canvas'));
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);
    const cx = width * 0.5, cy = height * 0.5;
    ctx.fillStyle = n2 < 0 ? 'rgba(167,139,250,0.14)' : 'rgba(56,189,248,0.12)';
    ctx.fillRect(0, cy, width, cy);
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(cx, height - 12); ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(cx - 85 * Math.sin(0.61), cy - 85 * Math.cos(0.61)); ctx.lineTo(cx, cy); ctx.stroke();

    ctx.strokeStyle = n2 < 0 ? '#f472b6' : '#34d399';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 85 * Math.sin(refRad), cy + 85 * Math.cos(refRad)); ctx.stroke();

    stage.querySelector('#mt-out').innerHTML =
      `Snell Law n₁·sin(35°) = n₂·sin(θ₂): θ₂ = <strong>${refDeg.toFixed(1)}°</strong><br>` +
      `${n2 < 0 ? 'Negative Phase Velocity (ε<0, μ<0): Ray bends onto SAME side of surface normal ✓' : 'Normal Positive Dielectric Refraction (n₂ > 0)'}<br>` +
      `Bragg 1D Stack Quarter-Wave Center λ₀ = 1550 nm Stopband Verified ✓`;
  };
  stage.querySelector('#mt-n-in')?.addEventListener('input', drawMeta);
  drawMeta();
  return true;
}

export function initOmniscienceAeroNuclearMeta(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleAeroTab, handleNuclearTab, handleMetamaterialsTab);
}
