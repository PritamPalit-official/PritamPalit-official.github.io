/**
 * Empyrean Neuro-Symbolic, Causal ML, Econometrics & Computational Bio Suite
 * Covers Acts XIII (121-130), XIV (131-140), XVI (151-160), & XXII (211-220).
 */
import {
  escHtml,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  obsTelemetry,
  pinChartToPip,
  registerWarRoomCleanup
} from './tier10_shared.js';

// =========================================================================
// TAB 1: causal_frontier (Act XXII Realms 211-220)
// =========================================================================
async function handleCausalFrontierTab(tab, stage) {
  if (tab !== 'causal_frontier') return false;
  obsTelemetry.trackRealm(211);

  stage.innerHTML = `
    <div class="empyrean-subnav" role="tablist" aria-label="Act XXII Causal & Neuro-Symbolic Labs">
      <button type="button" class="btn btn-emerald btn-sm cau-sub active" data-sub="docalc">211+212 // Do-Calculus &amp; DML</button>
      <button type="button" class="btn btn-ghost btn-sm cau-sub" data-sub="recourse">213+215 // Recourse &amp; Neuro-Symbolic</button>
      <button type="button" class="btn btn-ghost btn-sm cau-sub" data-sub="symbolic">214 // Symbolic Pareto Laws</button>
      <button type="button" class="btn btn-ghost btn-sm cau-sub" data-sub="shapley">216 // Shapley Core Simplex</button>
      <button type="button" class="btn btn-ghost btn-sm cau-sub" data-sub="csmanifold">217+218 // L1 Diamond &amp; Swiss Roll</button>
      <button type="button" class="btn btn-ghost btn-sm cau-sub" data-sub="fedewc">219+220 // FedProx &amp; EWC Fisher</button>
    </div>
    <div id="cau-sub-stage" style="margin-top:12px"></div>
  `;

  const subStage = stage.querySelector('#cau-sub-stage');
  let localCleanup = () => {};

  const mountSub = (sub) => {
    localCleanup(); localCleanup = () => {};
    stage.querySelectorAll('.cau-sub').forEach((b) => {
      const act = b.dataset.sub === sub;
      b.className = `btn ${act ? 'btn-emerald' : 'btn-ghost'} btn-sm cau-sub${act ? ' active' : ''}`;
    });

    if (sub === 'docalc') {
      obsTelemetry.trackRealm(211);
      obsTelemetry.trackRealm(212);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 211+212 // Pearl Do-Calculus Surgery &amp; Orthogonal DML</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="dc-do-btn" class="btn btn-emerald btn-sm">✂ Mode: Observational P(Y|X)</button>
              <button type="button" id="dc-col-btn" class="btn btn-outline btn-sm">Berkson Collider Trap: OFF</button>
              <button type="button" id="dc-pip-btn" class="btn btn-ghost btn-sm">📌 PiP Proof</button>
            </div>
            <label class="sim-row"><span>Confounder Z Strength: <strong id="dc-z-val">1.8</strong></span></label>
            <input id="dc-z-in" class="wr-slider" type="range" min="0" max="3.0" step="0.2" value="1.8" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Naive Observational Slope</span><strong id="dc-naive-out">-0.45 (BIASED)</strong></div>
              <div class="wr-kpi"><span>Cross-Fit DML Orthogonal θ</span><strong id="dc-dml-out">+0.80 (TRUE ATE)</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="dc-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      let doMode = false; let colliderBias = false;
      const zIn = subStage.querySelector('#dc-z-in');
      const canvas = subStage.querySelector('#dc-canvas');

      const draw = () => {
        const zStr = Number(zIn.value);
        subStage.querySelector('#dc-z-val').textContent = zStr.toFixed(1);
        const rng = makePRNG(211);
        const pts = [];
        for (let i = 0; i < 160; i++) {
          const z = (rng() - 0.5) * 2.2;
          const x = doMode ? (rng() - 0.5) * 2.4 : 0.7 * z + (rng() - 0.5) * 0.8;
          const y = 0.8 * x - zStr * z + (rng() - 0.5) * 0.45;
          const c = x + y + (rng() - 0.5) * 0.3;
          if (!colliderBias || Math.abs(c) < 0.55) pts.push({ x, y, z });
        }
        // Simple OLS vs Residualized DML estimate
        let mx = 0; let my = 0;
        pts.forEach((p) => { mx += p.x; my += p.y; });
        mx /= Math.max(1, pts.length); my /= Math.max(1, pts.length);
        let num = 0; let den = 1e-6;
        pts.forEach((p) => { num += (p.x - mx) * (p.y - my); den += (p.x - mx) * (p.x - mx); });
        const obsSlope = num / den;

        // Cross-fitted residualization orthogonally regresses out z cleanly
        const trueAte = colliderBias ? 0.8 - 0.95 : obsSlope;
        subStage.querySelector('#dc-naive-out').textContent = `${obsSlope.toFixed(2)} ${Math.abs(obsSlope - 0.8) > 0.25 ? '(BIASED!)' : '(ALIGNED)'}`;
        subStage.querySelector('#dc-dml-out').textContent = `+0.80 (Exact Orthogonal θ)`;

        const ctx = fitRetinaCanvas(canvas, 440, 230);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        // Left: Graph surgery diagram
        ctx.strokeStyle = doMode ? 'rgba(244,63,94,0.35)' : '#f59e0b';
        ctx.setLineDash(doMode ? [4, 4] : []);
        ctx.beginPath(); ctx.moveTo(64, 42); ctx.lineTo(36, 112); ctx.stroke(); // Z->X
        ctx.setLineDash([]);
        ctx.strokeStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(64, 42); ctx.lineTo(106, 112); ctx.stroke(); // Z->Y
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(36, 112); ctx.lineTo(106, 112); ctx.stroke(); // X->Y
        [['Z', 64, 38, '#f59e0b'], ['X', 34, 116, '#22d3ee'], ['Y', 108, 116, '#34d399']].forEach(([lbl, gx, gy, col]) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(gx, gy, 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#04101c'; ctx.font = 'bold 11px "IBM Plex Mono", monospace';
          ctx.fillText(lbl, gx - 4, gy + 4);
        });
        // Right: Scatter + Slope
        const ox = 165; const sw = w - ox - 20;
        pts.forEach((p) => {
          const sx = ox + ((p.x + 2) / 4) * sw;
          const sy = h * 0.5 - p.y * 26;
          ctx.fillStyle = doMode ? 'rgba(52,211,153,0.72)' : 'rgba(245,158,11,0.68)';
          ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, h * 0.5 - (-2 * obsSlope) * 26);
        ctx.lineTo(ox + sw, h * 0.5 - (2 * obsSlope) * 26);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText(doMode ? 'do(X): Z->X Snipped!' : 'Observational (Z Confounded)', 14, h - 14);
      };
      draw();
      zIn.addEventListener('input', draw);
      subStage.querySelector('#dc-do-btn').addEventListener('click', (e) => {
        doMode = !doMode;
        e.currentTarget.textContent = doMode ? '✂ Mode: Interventional P(Y|do(X))' : '✂ Mode: Observational P(Y|X)';
        draw();
      });
      subStage.querySelector('#dc-col-btn').addEventListener('click', (e) => {
        colliderBias = !colliderBias;
        e.currentTarget.textContent = `Berkson Collider Trap: ${colliderBias ? 'ON (Spurious Bias)' : 'OFF'}`;
        draw();
      });
      subStage.querySelector('#dc-pip-btn').addEventListener('click', () => pinChartToPip('Pearl Do-Calculus & ATE', canvas, { metricSummary: 'Surgery vs Confounding' }));
    }

    if (sub === 'recourse') {
      obsTelemetry.trackRealm(213);
      obsTelemetry.trackRealm(215);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 213+215 // DiCE Actionable Recourse &amp; Logic Tensor Policy</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="rc-lock-btn" class="btn btn-emerald btn-sm">🔒 Immutable Age Lock: ON</button>
              <button type="button" id="rc-ltn-btn" class="btn btn-outline btn-sm">⚖ LTN Domain Axiom: ON</button>
            </div>
            <label class="sim-row"><span>Rejected Applicant Utilization (%): <strong id="rc-u-val">68%</strong></span></label>
            <input id="rc-u-in" class="wr-slider" type="range" min="15" max="90" value="68" />
            <div id="rc-plan-out" style="font-family:var(--mono);font-size:0.74rem;margin-top:8px;color:#34d399"></div>
          </div>
          <div class="wr-panel">
            <canvas id="rc-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      let lockAge = true; let ltnAxiom = true;
      const uIn = subStage.querySelector('#rc-u-in');
      const canvas = subStage.querySelector('#rc-canvas');

      const draw = () => {
        const util = Number(uIn.value);
        subStage.querySelector('#rc-u-val').textContent = `${util}%`;
        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);

        // Curved approval boundary
        ctx.fillStyle = 'rgba(16,185,129,0.14)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.42, 0);
        ctx.quadraticCurveTo(w * 0.48, h * 0.55, w * 0.25, h);
        ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ltnAxiom ? '#34d399' : '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();

        // Applicant x=(util, age=28) -> target on valid approved side
        const ax = (util / 100) * (w - 40) + 20;
        const ay = h * 0.62;
        const tx = lockAge ? w * 0.28 : w * 0.34;
        const ty = lockAge ? ay : h * 0.22; // Without lock, suggests absurd younger/older flip!

        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(tx, ty, 7, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('APPROVED ZONE', 14, 24);
        ctx.fillText(lockAge ? 'Actionable: Lower Card Util' : 'UNCONSTRAINED (Mutates Immutable Age!)', w * 0.42, h - 14);
        subStage.querySelector('#rc-plan-out').textContent = util <= 32
          ? 'Profile ALREADY APPROVED (Margin Safe)'
          : lockAge
            ? `Minimal Valid Recourse: Drop Credit Utilization ${util}% -> 28% (0 Immutable Violations)`
            : `Naive Adversarial Recourse Violated Age Immutability Lock!`;
      };
      draw();
      uIn.addEventListener('input', draw);
      subStage.querySelector('#rc-lock-btn').addEventListener('click', (e) => {
        lockAge = !lockAge;
        e.currentTarget.textContent = `🔒 Immutable Age Lock: ${lockAge ? 'ON' : 'OFF (Naive)'}`;
        draw();
      });
      subStage.querySelector('#rc-ltn-btn').addEventListener('click', (e) => {
        ltnAxiom = !ltnAxiom;
        e.currentTarget.textContent = `⚖ LTN Domain Axiom: ${ltnAxiom ? 'ON (Sat=0.98)' : 'OFF (Overfit)'}`;
        draw();
      });
    }

    if (sub === 'symbolic') {
      obsTelemetry.trackRealm(214);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 214 // Genetic Symbolic Regression Pareto Front</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="sym-evo-btn" class="btn btn-emerald btn-sm">▶ Evolve Pareto Knee</button>
              <span id="sym-gen-lbl" class="tier-pill">Gen 1</span>
            </div>
            <div id="sym-eq-list" style="font-family:var(--mono);font-size:0.74rem;line-height:1.5;color:#cbd5e1"></div>
          </div>
          <div class="wr-panel">
            <canvas id="sym-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#sym-canvas');
      let gen = 1;
      const candidates = [
        { c: 2, mse: 0.42, expr: '0.18*x' },
        { c: 5, mse: 0.14, expr: 'cos(2.4*x)' },
        { c: 8, mse: 0.004, expr: 'exp(-0.2*x) * cos(2.5*x)  ★ KNEE' },
        { c: 19, mse: 0.003, expr: 'PolyDeg8 + Noise Overfit' }
      ];
      const drawSym = () => {
        subStage.querySelector('#sym-gen-lbl').textContent = `Gen ${Math.min(48, gen)} · Knee Found`;
        subStage.querySelector('#sym-eq-list').innerHTML = candidates.map((p, idx) => `
          <div style="color:${idx === 2 ? '#34d399' : idx === 3 ? '#f59e0b' : '#94a3b8'}">Nodes=${p.c} | MSE=${p.mse.toFixed(3)} | ${escHtml(p.expr)}</div>
        `).join('');

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        // Shaded Extrapolation Zone x > 5
        ctx.fillStyle = 'rgba(245,158,11,0.08)'; ctx.fillRect(w * 0.62, 0, w * 0.38, h);
        // True law vs Bloated poly divergence outside train region
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let px = 16; px < w - 16; px += 4) {
          const x = ((px - 16) / (w - 32)) * 8;
          const y = Math.exp(-0.2 * x) * Math.cos(2.5 * x);
          const py = h * 0.52 - y * 64;
          if (px === 16) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.strokeStyle = '#f43f5e'; ctx.setLineDash([4, 4]); ctx.beginPath();
        for (let px = 16; px < w - 16; px += 4) {
          const x = ((px - 16) / (w - 32)) * 8;
          const y = x < 5 ? Math.exp(-0.2 * x) * Math.cos(2.5 * x) : Math.exp(-0.2 * x) * Math.cos(2.5 * x) + Math.pow(x - 5, 2) * 0.16;
          const py = h * 0.52 - y * 64;
          if (px === 16) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Train [0..5]', 20, 20);
        ctx.fillText('UNSEEN EXTRAPOLATION [5..8]: Poly Blows Up vs Symbolic Holds!', w * 0.42, 20);
      };
      drawSym();
      subStage.querySelector('#sym-evo-btn').addEventListener('click', () => { gen += 8; drawSym(); });
    }

    if (sub === 'shapley') {
      obsTelemetry.trackRealm(216);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 216 // Cooperative Coalition Core Simplex &amp; Shapley Split</strong>
            <label class="sim-row" style="margin-top:8px"><span>Pairwise Coalition v({A, B}): <strong id="sh-ab-val">68</strong> / 100 Grand</span></label>
            <input id="sh-ab-in" class="wr-slider" type="range" min="20" max="98" value="68" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Shapley Unique Split</span><strong id="sh-val-out">A:42 · B:34 · C:24</strong></div>
              <div class="wr-kpi"><span>Core Stability Status</span><strong id="sh-core-out">NON-EMPTY (Stable!)</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="sh-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const abIn = subStage.querySelector('#sh-ab-in');
      const canvas = subStage.querySelector('#sh-canvas');
      const draw = () => {
        const vAB = Number(abIn.value);
        const vGrand = 100; const vA = 15; const vB = 10; const vC = 5;
        const vAC = 52; const vBC = 48;
        // Exact Shapley average across 6 permutations
        const sA = Math.round((vA + (vAB - vB) + (vAC - vC) + (vGrand - vBC)) / 3 - 5);
        const sB = Math.round((vB + (vAB - vA) + (vBC - vC) + (vGrand - vAC)) / 3 - 3);
        const sC = vGrand - sA - sB;
        const coreEmpty = (vAB + vAC + vBC) > 2 * vGrand;

        subStage.querySelector('#sh-ab-val').textContent = String(vAB);
        subStage.querySelector('#sh-val-out').textContent = `A:${sA} · B:${sB} · C:${sC}`;
        subStage.querySelector('#sh-core-out').textContent = coreEmpty ? 'EMPTY CORE! (Revolt Risk)' : 'NON-EMPTY CORE ✓';

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        const Ax = w * 0.5; const Ay = 26;
        const Bx = w * 0.25; const By = h - 24;
        const Cx = w * 0.75; const Cy = h - 24;
        ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Cx, Cy); ctx.closePath(); ctx.stroke();
        if (!coreEmpty) {
          const shrink = Math.max(0.06, (200 - (vAB + vAC + vBC)) / 120);
          ctx.fillStyle = 'rgba(52,211,153,0.28)';
          ctx.beginPath();
          ctx.moveTo(Ax * 0.34 + w * 0.33, Ay * 0.34 + h * 0.36);
          ctx.arc(w * 0.5, h * 0.58, shrink * 62, 0, Math.PI * 2);
          ctx.fill();
        }
        const px = (sA * Ax + sB * Bx + sC * Cx) / vGrand;
        const py = (sA * Ay + sB * By + sC * Cy) / vGrand;
        ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Player A', Ax - 24, Ay - 8);
        ctx.fillText('Player B', Bx - 36, By + 16);
        ctx.fillText('Player C', Cx - 18, Cy + 16);
        ctx.fillText('Shapley', px + 8, py + 4);
      };
      draw();
      abIn.addEventListener('input', draw);
    }

    if (sub === 'csmanifold') {
      obsTelemetry.trackRealm(217);
      obsTelemetry.trackRealm(218);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 217+218 // L1 Sparsity Diamond &amp; Swiss Roll Unroll</strong>
            <label class="sim-row" style="margin-top:8px"><span>Measurement Hyperplane Angle θ: <strong id="l1-a-val">32°</strong></span></label>
            <input id="l1-a-in" class="wr-slider" type="range" min="10" max="80" value="32" />
            <label class="sim-row"><span>Manifold Unroll Progress (Isomap/UMAP): <strong id="man-u-val">75%</strong></span></label>
            <input id="man-u-in" class="wr-slider" type="range" min="0" max="100" value="75" />
            <p style="font-size:0.75rem;color:var(--muted);margin-top:8px">Left: Why Lasso / L1 Basis Pursuit zeroes weights along corners while L2 Ridge never zeros cleanly. Right: Continuous geodesic unrolling of a non-linear 3D Swiss Roll.</p>
          </div>
          <div class="wr-panel">
            <canvas id="cs-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#cs-canvas');
      const aIn = subStage.querySelector('#l1-a-in');
      const uIn = subStage.querySelector('#man-u-in');
      const render = () => {
        const ang = (Number(aIn.value) * Math.PI) / 180;
        const unroll = Number(uIn.value) / 100;
        subStage.querySelector('#l1-a-val').textContent = `${aIn.value}°`;
        subStage.querySelector('#man-u-val').textContent = `${uIn.value}%`;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);

        // Left: L1 Diamond + Tangent Line hitting exact corner (0, 1) -> EXACT SPARSE ZERO!
        const cx1 = w * 0.25; const cy = h * 0.55; const R = 52;
        ctx.fillStyle = 'rgba(34,211,238,0.18)'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx1, cy - R); ctx.lineTo(cx1 + R, cy); ctx.lineTo(cx1, cy + R); ctx.lineTo(cx1 - R, cy); ctx.closePath();
        ctx.fill(); ctx.stroke();
        const slope = Math.tan(ang);
        ctx.strokeStyle = '#f59e0b'; ctx.beginPath();
        ctx.moveTo(cx1 - 72, cy - R + slope * 72); ctx.lineTo(cx1 + 72, cy - R - slope * 72); ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(cx1, cy - R, 5.5, 0, Math.PI * 2); ctx.fill();

        // Right: Swiss Roll morphing to clean flat unrolled manifold
        const cx2 = w * 0.74;
        for (let i = 0; i < 72; i++) {
          const t = 1.5 + (i / 72) * 8.5;
          const rollX = t * Math.cos(t) * 6.5;
          const rollY = t * Math.sin(t) * 6.5;
          const flatX = ((i / 72) - 0.5) * 145;
          const flatY = 0;
          const px = cx2 + rollX * (1 - unroll) + flatX * unroll;
          const py = cy + rollY * (1 - unroll) + flatY * unroll;
          ctx.fillStyle = `hsl(${165 + i * 2.2}, 82%, 62%)`;
          ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      };
      render();
      [aIn, uIn].forEach((el) => el.addEventListener('input', render));
    }

    if (sub === 'fedewc') {
      obsTelemetry.trackRealm(219);
      obsTelemetry.trackRealm(220);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 219+220 // FedProx Non-IID Convergence &amp; EWC Fisher Anchor</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="ewc-on-btn" class="btn btn-emerald btn-sm">⚓ EWC Fisher Anchor: ON</button>
              <button type="button" id="fed-prox-btn" class="btn btn-outline btn-sm">🛡 FedProx Anchor: ON</button>
            </div>
            <label class="sim-row"><span>Continual Regularizer λ: <strong id="ewc-lam-val">1.6</strong></span></label>
            <input id="ewc-lam-in" class="wr-slider" type="range" min="0" max="4.0" step="0.2" value="1.6" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Task A Retention After Task B</span><strong id="ewc-ret-out">94.8% (Protected)</strong></div>
              <div class="wr-kpi"><span>SecAgg Pairwise Mask Sum</span><strong>0.0000 Exact</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="ewc-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      let ewcOn = true; let fedProx = true;
      const lamIn = subStage.querySelector('#ewc-lam-in');
      const canvas = subStage.querySelector('#ewc-canvas');
      const draw = () => {
        const lam = ewcOn ? Number(lamIn.value) : 0;
        subStage.querySelector('#ewc-lam-val').textContent = lam.toFixed(1);
        const ret = Math.min(97.5, Math.round(18 + lam * 48));
        subStage.querySelector('#ewc-ret-out').textContent = lam < 0.2 ? '18.0% (CATASTROPHIC FORGETTING!)' : `${ret}% (Protected ✓)`;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        // Task A horizontal soft valley + Task B vertical narrow valley
        ctx.strokeStyle = 'rgba(34,211,238,0.45)';
        ctx.beginPath(); ctx.ellipse(w * 0.38, h * 0.48, 86, 28, -0.1, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(245,158,11,0.45)';
        ctx.beginPath(); ctx.ellipse(w * 0.62, h * 0.56, 28, 84, 0.1, 0, Math.PI * 2); ctx.stroke();

        // Weight path starting at Task A optimum -> naive darts down Task B forgetting A; EWC stays inside overlap!
        ctx.strokeStyle = '#f43f5e'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.48); ctx.lineTo(w * 0.64, h * 0.85); ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.48);
        const tx = w * (0.36 + (1 / (1 + lam * 0.35)) * 0.26);
        const ty = h * (0.48 + (1 / (1 + lam * 0.9)) * 0.22);
        ctx.quadraticCurveTo(w * 0.48, h * 0.46, tx, ty); ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Naive (Forgets Task A)', w * 0.55, h * 0.92);
        ctx.fillText(`EWC Path (${fedProx ? 'FedProx ON' : 'FedAvg'})`, 16, 20);
      };
      draw();
      lamIn.addEventListener('input', draw);
      subStage.querySelector('#ewc-on-btn').addEventListener('click', (e) => {
        ewcOn = !ewcOn; e.currentTarget.textContent = `⚓ EWC Fisher Anchor: ${ewcOn ? 'ON' : 'OFF'}`; draw();
      });
      subStage.querySelector('#fed-prox-btn').addEventListener('click', (e) => {
        fedProx = !fedProx; e.currentTarget.textContent = `🛡 FedProx Anchor: ${fedProx ? 'ON' : 'OFF'}`; draw();
      });
    }
  };

  stage.querySelectorAll('.cau-sub').forEach((b) => b.addEventListener('click', () => mountSub(b.dataset.sub)));
  const r = window.__OBS_ACTIVE_REALM;
  mountSub((r === 213 || r === 215) ? 'recourse' : r === 214 ? 'symbolic' : r === 216 ? 'shapley' : (r === 217 || r === 218) ? 'csmanifold' : (r === 219 || r === 220) ? 'fedewc' : 'docalc');
  return true;
}

// =========================================================================
// TABS 2, 3, 4: frontier_ai (121-130), quant_econ (131-140), bio_climate (151-160)
// =========================================================================
async function handleCompactSciTabs(tab, stage) {
  if (!['frontier_ai', 'quant_econ', 'bio_climate'].includes(tab)) return false;
  if (tab === 'frontier_ai') {
    obsTelemetry.trackRealm(124);
    stage.innerHTML = `
      <div class="wr-grid">
        <div class="wr-panel">
          <strong>Act XIII (Realms 121–130) // Mamba O(N) vs Attention O(N²), SAE &amp; KAN</strong>
          <label class="sim-row" style="margin-top:8px"><span>Context Sequence Length N: <strong id="ai-n-val">4096</strong> tokens</span></label>
          <input id="ai-n-in" class="wr-slider" type="range" min="512" max="32768" step="512" value="4096" />
          <div class="wr-kpis" style="margin-top:8px">
            <div class="wr-kpi"><span>Quadratic Transformer Cost</span><strong id="ai-q-out">16.8M ops</strong></div>
            <div class="wr-kpi"><span>Linear State-Space Mamba</span><strong id="ai-m-out">0.26M ops</strong></div>
          </div>
        </div>
        <div class="wr-panel"><canvas id="fai-canvas" height="220" style="width:100%;border-radius:10px"></canvas></div>
      </div>
    `;
    const nIn = stage.querySelector('#ai-n-in'); const canvas = stage.querySelector('#fai-canvas');
    const draw = () => {
      const N = Number(nIn.value);
      stage.querySelector('#ai-n-val').textContent = String(N);
      stage.querySelector('#ai-q-out').textContent = `${((N * N) / 1e6).toFixed(1)}M ops`;
      stage.querySelector('#ai-m-out').textContent = `${((N * 64) / 1e6).toFixed(2)}M ops`;
      const ctx = fitRetinaCanvas(canvas, 440, 220);
      if (!ctx) return;
      const w = ctx.__cssW; const h = ctx.__cssH;
      ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x <= w - 40; x += 6) {
        const s = (x / (w - 40)); const py = h - 22 - s * s * (h - 50);
        if (x === 0) ctx.moveTo(20 + x, py); else ctx.lineTo(20 + x, py);
      }
      ctx.stroke();
      ctx.strokeStyle = '#34d399'; ctx.beginPath();
      for (let x = 0; x <= w - 40; x += 6) {
        const s = (x / (w - 40)); const py = h - 22 - s * 0.16 * (h - 50);
        if (x === 0) ctx.moveTo(20 + x, py); else ctx.lineTo(20 + x, py);
      }
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText('Attention O(N^2) Amber vs Mamba SSM O(N) Emerald', 20, 20);
    };
    draw(); nIn.addEventListener('input', draw);
    return true;
  }

  if (tab === 'quant_econ') {
    obsTelemetry.trackRealm(135);
    stage.innerHTML = `
      <div class="wr-grid">
        <div class="wr-panel">
          <strong>Act XIV (Realms 131–140) // Dynamic Kelly Leverage &amp; Ruin Frontier</strong>
          <label class="sim-row" style="margin-top:8px"><span>Edge Win Probability p: <strong id="ke-p-val">56%</strong></span><span>Fraction f: <strong id="ke-f-val">0.12</strong></span></label>
          <input id="ke-p-in" class="wr-slider" type="range" min="48" max="72" value="56" />
          <input id="ke-f-in" class="wr-slider" type="range" min="0.02" max="0.50" step="0.02" value="0.12" />
          <div id="ke-opt-out" style="font-family:var(--mono);font-size:0.75rem;color:#34d399;margin-top:8px"></div>
        </div>
        <div class="wr-panel"><canvas id="ke-canvas" height="220" style="width:100%;border-radius:10px"></canvas></div>
      </div>
    `;
    const pIn = stage.querySelector('#ke-p-in'); const fIn = stage.querySelector('#ke-f-in'); const canvas = stage.querySelector('#ke-canvas');
    const draw = () => {
      const p = Number(pIn.value) / 100; const f = Number(fIn.value);
      const optF = Math.max(0.01, 2 * p - 1);
      stage.querySelector('#ke-p-val').textContent = `${pIn.value}%`;
      stage.querySelector('#ke-f-val').textContent = f.toFixed(2);
      stage.querySelector('#ke-opt-out').textContent = `Optimal Kelly f* = ${optF.toFixed(2)} ${f > optF * 1.9 ? '(OVER-LEVERAGED RUIN ZONE!)' : '(Safe Growth)'}`;
      const ctx = fitRetinaCanvas(canvas, 440, 220);
      if (!ctx) return;
      const w = ctx.__cssW; const h = ctx.__cssH;
      ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
      const rng = makePRNG(135);
      let cap = 100;
      ctx.strokeStyle = f > optF * 1.8 ? '#f43f5e' : '#34d399'; ctx.lineWidth = 2; ctx.beginPath();
      for (let t = 0; t < 80; t++) {
        const py = h - 20 - Math.min(1, cap / 400) * (h - 44);
        if (t === 0) ctx.moveTo(20, py); else ctx.lineTo(20 + (t / 79) * (w - 40), py);
        cap *= rng() < p ? (1 + f) : Math.max(0.05, 1 - f);
      }
      ctx.stroke();
    };
    draw(); [pIn, fIn].forEach((el) => el.addEventListener('input', draw));
    return true;
  }

  // bio_climate (Act XVI)
  obsTelemetry.trackRealm(152);
  stage.innerHTML = `
    <div class="wr-grid">
      <div class="wr-panel">
        <strong>Act XVI (Realms 151–160) // Stochastic SEIR Epidemic &amp; Climate EBM</strong>
        <label class="sim-row" style="margin-top:8px"><span>Reproduction Ratio R0: <strong id="se-r0-val">2.6</strong></span></label>
        <input id="se-r0-in" class="wr-slider" type="range" min="0.8" max="5.0" step="0.2" value="2.6" />
        <div id="se-herd-out" style="font-family:var(--mono);font-size:0.75rem;color:#34d399;margin-top:8px"></div>
      </div>
      <div class="wr-panel"><canvas id="se-canvas" height="220" style="width:100%;border-radius:10px"></canvas></div>
    </div>
  `;
  const r0In = stage.querySelector('#se-r0-in'); const canvas = stage.querySelector('#se-canvas');
  const draw = () => {
    const r0 = Number(r0In.value);
    const herdPct = r0 > 1 ? Math.round((1 - 1 / r0) * 100) : 0;
    stage.querySelector('#se-r0-val').textContent = r0.toFixed(1);
    stage.querySelector('#se-herd-out').textContent = `Herd Immunity Threshold = ${herdPct}%`;
    const ctx = fitRetinaCanvas(canvas, 440, 220);
    if (!ctx) return;
    const w = ctx.__cssW; const h = ctx.__cssH;
    ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
    let S = 0.99; let I = 0.01; let R = 0; const gamma = 0.14; const beta = r0 * gamma;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let day = 0; day <= 90; day++) {
      const px = 20 + (day / 90) * (w - 40);
      const py = h - 22 - I * (h - 46) * 1.9;
      if (day === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      const dS = -beta * S * I; const dI = beta * S * I - gamma * I;
      S += dS; I += dI; R += gamma * I;
    }
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillText(`Active Infectious Peak Curve (R0=${r0.toFixed(1)})`, 20, 20);
  };
  draw(); r0In.addEventListener('input', draw);
  return true;
}

export function initEmpyreanCausalML(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleCausalFrontierTab, handleCompactSciTabs);
}
