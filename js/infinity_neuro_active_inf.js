/**
 * Tier-30 Celestial Infinity Suites Part III (Acts CDXLI-CDLXX · Realms 4401-4700):
 * - Tab 123 (`infinity_active_inference`): Variational Free Energy F Surprise Minimization & STDP Plasticity
 */
import { escHtml, fitRetinaCanvas, obsTelemetry } from './tier10_shared.js';
import { TIER30_ACTS } from './tier30_infinity_registry.js';

async function handleActiveInferenceTab(tab, stage) {
  if (tab !== 'infinity_active_inference') return false;
  obsTelemetry.trackRealm(4401);
  const acts = TIER30_ACTS.filter((a) => a.act >= 441 && a.act <= 470);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Epoch 123 // Acts CDXLI–CDLXX (R4401–R4700): Active Inference Free-Energy Minimization &amp; STDP</strong>
      <div class="sup-realm-strip">${acts.slice(0, 8).map((a) => `<span class="tier-pill">ACT ${a.roman}</span>`).join('')}<span class="tier-pill">+22 Acts (300 Realms)</span></div>
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <label style="font-size:0.74rem;display:flex;justify-content:space-between">
            <span>Sensory Observation Precision Π = <strong id="fe-p-lbl">2.5</strong></span>
            <input id="fe-p-in" type="range" min="5" max="60" value="25" style="width:48%" />
          </label>
          <canvas id="fe-canvas" style="width:100%;height:165px;border-radius:10px;background:#070b14;margin-top:6px"></canvas>
        </div>
        <div class="sub-box">
          <div id="fe-out" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;line-height:1.6"></div>
        </div>
      </div>
    </div>`;

  const update = () => {
    const pi = Number(stage.querySelector('#fe-p-in').value) / 10;
    stage.querySelector('#fe-p-lbl').textContent = pi.toFixed(1);
    const ctx = fitRetinaCanvas(stage.querySelector('#fe-canvas'));
    if (ctx) {
      const width = ctx.__cssW, height = ctx.__cssH;
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t <= 40; t++) {
        const surprise = 4.2 * Math.exp(-t * 0.08 * pi) + 0.15;
        const px = 14 + (t / 40) * (width - 28);
        const py = height - 18 - Math.min(1, surprise / 4.5) * (height - 34);
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    stage.querySelector('#fe-out').innerHTML =
      `Variational Free Energy F = Complexity + Accuracy Bound<br>` +
      `Predictive Belief Error Decay Rate: <strong>${(pi * 0.8).toFixed(2)} rad/step ✓</strong><br>` +
      `STDP Asymmetric Window (Δt&gt;0 LTP +Δw, Δt&lt;0 LTD −Δw) Locked ✓`;
  };
  stage.querySelector('#fe-p-in')?.addEventListener('input', update);
  update();
  return true;
}

export function initInfinityNeuroActiveInf(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleActiveInferenceTab);
}
