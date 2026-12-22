/**
 * Empyrean Neural Rendering, Optical Physics, Cosmology & Fluid Dynamics Engine
 * Covers Acts XI (101-110), XII (111-120), & XXI (201-210).
 */
import {
  fitRetinaCanvas,
  getMotionScale,
  halton,
  makePRNG,
  obsTelemetry,
  pinChartToPip,
  registerWarRoomCleanup
} from './tier10_shared.js';

// =========================================================================
// TAB 1: neural_holography (Act XXI Tier-9 Realms 201-210)
// =========================================================================
async function handleNeuralHolographyTab(tab, stage) {
  if (tab !== 'neural_holography') return false;
  obsTelemetry.trackRealm(201);

  stage.innerHTML = `
    <div class="empyrean-subnav" role="tablist" aria-label="Act XXI Tier-9 Neural & Optical Labs">
      <button type="button" class="btn btn-emerald btn-sm neu-sub active" data-sub="gs3d">201 // 3D Gaussian Splatting</button>
      <button type="button" class="btn btn-ghost btn-sm neu-sub" data-sub="taa">202 // TAA &amp; Halton Jitter</button>
      <button type="button" class="btn btn-ghost btn-sm neu-sub" data-sub="sdfs">203+204 // Caustics &amp; smin SDF</button>
      <button type="button" class="btn btn-ghost btn-sm neu-sub" data-sub="levitate">205+206 // Phased Array &amp; Aurora</button>
      <button type="button" class="btn btn-ghost btn-sm neu-sub" data-sub="pbr">207+208 // Iridescence &amp; SSS Jade</button>
      <button type="button" class="btn btn-ghost btn-sm neu-sub" data-sub="vertigo">209+210 // Geode Shatter &amp; Dolly-Zoom</button>
    </div>
    <div id="neu-sub-stage" style="margin-top:12px"></div>
  `;

  const subStage = stage.querySelector('#neu-sub-stage');
  let localCleanup = () => {};

  const mountSub = (sub) => {
    localCleanup(); localCleanup = () => {};
    stage.querySelectorAll('.neu-sub').forEach((b) => {
      const act = b.dataset.sub === sub;
      b.className = `btn ${act ? 'btn-emerald' : 'btn-ghost'} btn-sm neu-sub${act ? ' active' : ''}`;
    });

    if (sub === 'gs3d') {
      obsTelemetry.trackRealm(201);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 201 // Depth-Sorted Anisotropic 3D Gaussian Splatting</strong>
            <label class="sim-row" style="margin-top:8px"><span>Splat Anisotropy Stretch: <strong id="gs-an-val">2.4x</strong></span></label>
            <input id="gs-an-in" class="wr-slider" type="range" min="1.0" max="4.5" step="0.1" value="2.4" />
            <label class="sim-row"><span>Bokeh Focal Plane Z: <strong id="gs-foc-val">0.0</strong></span></label>
            <input id="gs-foc-in" class="wr-slider" type="range" min="-1.5" max="1.5" step="0.1" value="0.0" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" id="gs-mode-btn" class="btn btn-outline btn-sm">View: Gaussian Ellipses</button>
              <button type="button" id="gs-pip-btn" class="btn btn-ghost btn-sm">📌 PiP Cloud</button>
            </div>
            <div id="gs-stats" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:8px"></div>
          </div>
          <div class="wr-panel">
            <canvas id="gs-canvas" height="240" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#gs-canvas');
      const anIn = subStage.querySelector('#gs-an-in');
      const focIn = subStage.querySelector('#gs-foc-in');
      let renderMode = 'splat'; // 'splat' | 'points' | 'overdraw'
      const rng = makePRNG(201);
      // Generate torus-knot 3D anisotropic splat cloud
      const splats = Array.from({ length: 240 }, (_, i) => {
        const u = (i / 240) * Math.PI * 2;
        const p = 2; const q = 3;
        const r = 1.0 + 0.42 * Math.cos(q * u);
        return {
          x: r * Math.cos(p * u) + (rng() - 0.5) * 0.22,
          y: r * Math.sin(p * u) + (rng() - 0.5) * 0.22,
          z: 0.48 * Math.sin(q * u) + (rng() - 0.5) * 0.22,
          hue: 160 + ((u / (Math.PI * 2)) * 160),
          theta: u * 2.2
        };
      });
      let angle = 0; let raf = 0;
      const draw = () => {
        if (!canvas.isConnected) return;
        const an = Number(anIn.value); const fZ = Number(focIn.value);
        subStage.querySelector('#gs-an-val').textContent = `${an.toFixed(1)}x`;
        subStage.querySelector('#gs-foc-val').textContent = fZ.toFixed(1);
        if (getMotionScale() > 0) angle += 0.014;
        const ca = Math.cos(angle); const sa = Math.sin(angle);

        // Project & sort back-to-front (Radix/Z-depth order)
        const projected = splats.map((s) => {
          const rx = s.x * ca - s.z * sa;
          const rz = s.x * sa + s.z * ca;
          const ry = s.y * 0.85 - rz * 0.3;
          return { sx: rx, sy: ry, z: rz, hue: s.hue, rot: s.theta + angle };
        }).sort((a, b) => a.z - b.z);

        const ctx = fitRetinaCanvas(canvas, 440, 240);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#060c14'; ctx.fillRect(0, 0, w, h);
          const scale = Math.min(w, h) * 0.28;
          for (const p of projected) {
            const persp = 3.2 / (3.2 - p.z);
            const px = w * 0.5 + p.sx * scale * persp;
            const py = h * 0.5 + p.sy * scale * persp;
            const coc = Math.abs(p.z - fZ) * 4.5;
            if (renderMode === 'points') {
              ctx.fillStyle = `hsl(${p.hue}, 82%, 65%)`;
              ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
            } else {
              const rx = (5.5 + coc) * persp * (an * 0.55);
              const ry = (5.5 + coc) * persp / Math.max(1, an * 0.45);
              const alpha = renderMode === 'overdraw' ? 0.14 : Math.max(0.18, 0.72 - coc * 0.06);
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(p.rot);
              const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
              if (renderMode === 'overdraw') {
                grad.addColorStop(0, `rgba(245, 158, 11, ${alpha})`);
                grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
              } else {
                grad.addColorStop(0, `hsla(${p.hue}, 85%, 64%, ${alpha})`);
                grad.addColorStop(1, `hsla(${p.hue}, 85%, 64%, 0)`);
              }
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          }
          subStage.querySelector('#gs-stats').textContent = `240 Sorted Gaussians · View=${renderMode.toUpperCase()} · Z-Sorted Premul Blend`;
        }
        if (getMotionScale() > 0) raf = requestAnimationFrame(draw);
      };
      draw();
      subStage.querySelector('#gs-mode-btn').addEventListener('click', (e) => {
        renderMode = renderMode === 'splat' ? 'overdraw' : renderMode === 'overdraw' ? 'points' : 'splat';
        e.currentTarget.textContent = `View: ${renderMode === 'splat' ? 'Gaussian Ellipses' : renderMode === 'overdraw' ? 'Overdraw Heat' : 'Raw Points'}`;
        if (getMotionScale() === 0) draw();
      });
      [anIn, focIn].forEach((el) => el.addEventListener('input', () => { if (getMotionScale() === 0) draw(); }));
      subStage.querySelector('#gs-pip-btn').addEventListener('click', () => pinChartToPip('3D Gaussian Splat Cloud', canvas, { metricSummary: 'Covariance Bokeh 3DGS' }));
      localCleanup = () => cancelAnimationFrame(raf);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'taa') {
      obsTelemetry.trackRealm(202);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 202 // Sub-Pixel Halton(2,3) TAA Upscaler</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="taa-clamp-btn" class="btn btn-emerald btn-sm">Variance Clamp: ON (Anti-Ghost)</button>
              <button type="button" id="taa-jit-btn" class="btn btn-outline btn-sm">Halton Jitter: ON</button>
            </div>
            <label class="sim-row"><span>Temporal History Weight α: <strong id="taa-a-val">0.88</strong></span></label>
            <input id="taa-a-in" class="wr-slider" type="range" min="0.1" max="0.96" step="0.02" value="0.88" />
            <p style="font-size:0.76rem;color:var(--muted);margin-top:8px">Turn Variance Clamp OFF while the crisp wire sweeps across to witness classic TAA Ghosting Trails—then snap Variance Clamp ON to banish ghosts while smoothing stair-step aliasing.</p>
          </div>
          <div class="wr-panel">
            <canvas id="taa-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#taa-canvas');
      const aIn = subStage.querySelector('#taa-a-in');
      let clampOn = true; let jitterOn = true; let frame = 0; let raf = 0;
      const offCur = document.createElement('canvas'); offCur.width = 220; offCur.height = 110;
      const offHist = document.createElement('canvas'); offHist.width = 220; offHist.height = 110;
      const cCtx = offCur.getContext('2d'); const hCtx = offHist.getContext('2d');

      const tick = () => {
        if (!canvas.isConnected) return;
        frame += 1;
        const alpha = Number(aIn.value);
        subStage.querySelector('#taa-a-val').textContent = alpha.toFixed(2);
        const jx = jitterOn ? (halton((frame % 16) + 1, 2) - 0.5) * 1.4 : 0;
        const jy = jitterOn ? (halton((frame % 16) + 1, 3) - 0.5) * 1.4 : 0;

        cCtx.fillStyle = '#070e18'; cCtx.fillRect(0, 0, 220, 110);
        cCtx.save();
        cCtx.translate(110 + Math.sin(frame * 0.045) * 48 + jx, 55 + jy);
        cCtx.rotate(frame * 0.03);
        cCtx.strokeStyle = '#22d3ee'; cCtx.lineWidth = 1.6;
        cCtx.strokeRect(-32, -32, 64, 64);
        cCtx.beginPath(); cCtx.arc(0, 0, 22, 0, Math.PI * 2); cCtx.stroke();
        cCtx.restore();

        // History blend (if clampOn, clear sharper velocity history damping simulating neighborhood AABB clip)
        if (clampOn) {
          hCtx.globalCompositeOperation = 'source-over';
          hCtx.fillStyle = `rgba(7,14,24,${(1 - alpha * 0.45).toFixed(2)})`;
          hCtx.fillRect(0, 0, 220, 110);
        }
        hCtx.globalAlpha = clampOn ? 0.55 : (1 - alpha);
        hCtx.drawImage(offCur, 0, 0);
        hCtx.globalAlpha = 1;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(offCur, 0, 0, w * 0.49, h);
          ctx.drawImage(offHist, w * 0.51, 0, w * 0.49, h);
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(w * 0.495, 0, 2, h);
          ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText('RAW HALF-RES (Aliased)', 12, 20);
          ctx.fillText(`HALTON TAA (${clampOn ? 'CLAMP ON' : 'GHOST TRAILS!'})`, w * 0.53, 20);
        }
        if (getMotionScale() > 0) raf = requestAnimationFrame(tick);
      };
      tick();
      subStage.querySelector('#taa-clamp-btn').addEventListener('click', (e) => {
        clampOn = !clampOn;
        e.currentTarget.textContent = `Variance Clamp: ${clampOn ? 'ON (Anti-Ghost)' : 'OFF (Ghosting!)'}`;
      });
      subStage.querySelector('#taa-jit-btn').addEventListener('click', (e) => {
        jitterOn = !jitterOn;
        e.currentTarget.textContent = `Halton Jitter: ${jitterOn ? 'ON' : 'OFF'}`;
      });
      localCleanup = () => cancelAnimationFrame(raf);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'sdfs') {
      obsTelemetry.trackRealm(203);
      obsTelemetry.trackRealm(204);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 203+204 // Cauchy Prism Caustics &amp; Smooth-Min SDF Slicer</strong>
            <label class="sim-row" style="margin-top:8px"><span>SDF Smooth-Min Blend (k): <strong id="sdf-k-val">0.35</strong></span></label>
            <input id="sdf-k-in" class="wr-slider" type="range" min="0.0" max="0.85" step="0.05" value="0.35" />
            <label class="sim-row"><span>Prism Dispersion IOR: <strong id="sdf-ior-val">1.62</strong></span></label>
            <input id="sdf-ior-in" class="wr-slider" type="range" min="1.20" max="2.42" step="0.04" value="1.62" />
            <p style="font-size:0.75rem;color:var(--muted);margin-top:8px">Left half visualizes real-time Signed Distance Isoline contours with polynomial <code>smin(a,b,k)</code> liquid fusion; right half shoots continuous spectral dispersion rays across a Cauchy glass prism.</p>
          </div>
          <div class="wr-panel">
            <canvas id="sdf-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#sdf-canvas');
      const kIn = subStage.querySelector('#sdf-k-in');
      const iorIn = subStage.querySelector('#sdf-ior-in');
      const smin = (a, b, k) => {
        if (k <= 0.001) return Math.min(a, b);
        const h = Math.max(k - Math.abs(a - b), 0) / k;
        return Math.min(a, b) - h * h * k * 0.25;
      };
      const render = () => {
        const k = Number(kIn.value); const ior = Number(iorIn.value);
        subStage.querySelector('#sdf-k-val').textContent = k.toFixed(2);
        subStage.querySelector('#sdf-ior-val').textContent = ior.toFixed(2);
        const ctx = fitRetinaCanvas(canvas, 440, 230);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        // Left: 2D SDF isoline cross-section slice
        const halfW = Math.floor(w * 0.5);
        for (let py = 0; py < h; py += 4) {
          for (let px = 0; px < halfW; px += 4) {
            const x = ((px / halfW) - 0.5) * 3.0;
            const y = ((py / h) - 0.5) * 2.4;
            const d1 = Math.hypot(x + 0.45, y) - 0.55;
            const d2 = Math.hypot(x - 0.45, y - 0.1) - 0.5;
            const d = smin(d1, d2, k);
            if (Math.abs(d) < 0.03) ctx.fillStyle = '#ffffff';
            else if (d < 0) ctx.fillStyle = `rgba(34, 211, 238, ${Math.min(0.85, 0.25 + Math.abs(d))})`;
            else {
              const band = Math.sin(d * 28) > 0.7 ? 0.32 : 0.08;
              ctx.fillStyle = `rgba(245, 158, 11, ${band})`;
            }
            ctx.fillRect(px, py, 4, 4);
          }
        }
        // Right: Spectral Cauchy Dispersion Rays through glass prism
        const px0 = halfW + 40; const cx = w * 0.75; const cy = h * 0.54;
        ctx.strokeStyle = 'rgba(226,232,240,0.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.lineTo(cx + 56, cy + 44); ctx.lineTo(cx - 56, cy + 44); ctx.closePath(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px0, cy + 10); ctx.lineTo(cx - 26, cy - 4); ctx.stroke();
        const wavelengths = [
          [700, '#ef4444'], [600, '#f59e0b'], [530, '#22c55e'], [470, '#06b6d4'], [410, '#a855f7']
        ];
        wavelengths.forEach(([wl, col], idx) => {
          const n = ior + (700 - wl) * 0.0006;
          const bend = (n - 1.0) * 28;
          ctx.strokeStyle = col; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx - 26, cy - 4);
          ctx.lineTo(cx + 26, cy - 2 + idx * 3.5);
          ctx.lineTo(w - 10, cy + 6 + bend + idx * 6);
          ctx.stroke();
        });
      };
      render();
      [kIn, iorIn].forEach((el) => el.addEventListener('input', render));
    }

    if (sub === 'levitate') {
      obsTelemetry.trackRealm(205);
      obsTelemetry.trackRealm(206);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 205+206 // Ultrasonic Gor'kov Levitation &amp; Aurora Dipole</strong>
            <label class="sim-row" style="margin-top:8px"><span>Carrier Frequency (kHz): <strong id="ac-f-val">40</strong> kHz</span></label>
            <input id="ac-f-in" class="wr-slider" type="range" min="20" max="80" step="2" value="40" />
            <label class="sim-row"><span>Focal Trap Height Y: <strong id="ac-y-val">50%</strong></span></label>
            <input id="ac-y-in" class="wr-slider" type="range" min="25" max="75" value="50" />
            <div class="sim-row" style="margin-top:8px"><span>Trapped Bead Equilibrium: <strong id="ac-lam-out">λ = 8.58 mm (Node 4)</strong></span></div>
          </div>
          <div class="wr-panel">
            <canvas id="ac-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#ac-canvas');
      const fIn = subStage.querySelector('#ac-f-in');
      const yIn = subStage.querySelector('#ac-y-in');
      let t = 0; let raf = 0;
      const tick = () => {
        if (!canvas.isConnected) return;
        if (getMotionScale() > 0) t += 0.06;
        const fK = Number(fIn.value); const fyPct = Number(yIn.value) / 100;
        const lambdaMm = (343 / fK).toFixed(2);
        subStage.querySelector('#ac-f-val').textContent = String(fK);
        subStage.querySelector('#ac-y-val').textContent = `${yIn.value}%`;
        subStage.querySelector('#ac-lam-out').textContent = `λ = ${lambdaMm} mm · Standing Nodes`;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          const halfW = w * 0.5;
          // Left: Standing acoustic pressure nodes trapping micro-beads
          const freqVisual = fK * 0.14;
          for (let py = 20; py < h - 20; py += 4) {
            const p = Math.cos(((py - h * fyPct) / h) * Math.PI * freqVisual) * Math.cos(t);
            const g = Math.abs(p);
            ctx.fillStyle = `rgba(34, 211, 238, ${(g * 0.55).toFixed(2)})`;
            ctx.fillRect(16, py, halfW - 32, 4);
          }
          // Opposed Transducer bars + floating bead at target nodal pressure minimum
          ctx.fillStyle = '#64748b';
          ctx.fillRect(24, 8, halfW - 48, 8);
          ctx.fillRect(24, h - 16, halfW - 48, 8);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(halfW * 0.5, h * fyPct + Math.sin(t * 2) * 1.2, 6.5, 0, Math.PI * 2); ctx.fill();

          // Right: Magnetic Dipole Aurora Borealis field shells
          const ax = w * 0.75; const ay = h * 0.54;
          [32, 48, 66].forEach((r, idx) => {
            ctx.strokeStyle = idx === 1 ? 'rgba(52,211,153,0.65)' : 'rgba(168,85,247,0.45)';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(ax - r * 0.55, ay, r * 0.55, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(ax + r * 0.55, ay, r * 0.55, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
          });
          ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(ax, ay, 18, 0, Math.PI * 2); ctx.fill();
        }
        if (getMotionScale() > 0) raf = requestAnimationFrame(tick);
      };
      tick();
      [fIn, yIn].forEach((el) => el.addEventListener('input', () => { if (getMotionScale() === 0) tick(); }));
      localCleanup = () => cancelAnimationFrame(raf);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'pbr') {
      obsTelemetry.trackRealm(207);
      obsTelemetry.trackRealm(208);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 207+208 // Airy Thin-Film Pearl &amp; Subsurface Jade</strong>
            <label class="sim-row" style="margin-top:8px"><span>Thin-Film Thickness (nm): <strong id="pbr-nm-val">420</strong> nm</span></label>
            <input id="pbr-nm-in" class="wr-slider" type="range" min="40" max="950" step="10" value="420" />
            <label class="sim-row"><span>SSS Mean-Free-Path (mm): <strong id="sss-d-val">6.5</strong> mm</span></label>
            <input id="sss-d-in" class="wr-slider" type="range" min="0.5" max="16.0" step="0.5" value="6.5" />
            <p style="font-size:0.75rem;color:var(--muted);margin-top:8px">Left sphere shifts structural interference color cleanly across Newton orders (<code>n*d*cosθ</code>); right sphere wraps warm amber/emerald Burley diffusion glow through jade edges.</p>
          </div>
          <div class="wr-panel">
            <canvas id="pbr-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#pbr-canvas');
      const nmIn = subStage.querySelector('#pbr-nm-in');
      const dIn = subStage.querySelector('#sss-d-in');
      const render = () => {
        const dNm = Number(nmIn.value); const mfp = Number(dIn.value);
        subStage.querySelector('#pbr-nm-val').textContent = String(dNm);
        subStage.querySelector('#sss-d-val').textContent = mfp.toFixed(1);
        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);

        // Left: Iridescent Pearl Thin-Film Sphere
        const cx1 = w * 0.28; const cy = h * 0.5; const R = 64;
        for (let py = -R; py <= R; py += 3) {
          for (let px = -R; px <= R; px += 3) {
            const rr = (px * px + py * py) / (R * R);
            if (rr > 1) continue;
            const nz = Math.sqrt(1 - rr);
            const opd = 2 * 1.38 * dNm * nz;
            const rCol = Math.round(128 + 127 * Math.cos((2 * Math.PI * opd) / 650));
            const gCol = Math.round(128 + 127 * Math.cos((2 * Math.PI * opd) / 530));
            const bCol = Math.round(128 + 127 * Math.cos((2 * Math.PI * opd) / 460));
            const diff = Math.max(0.15, (px / R) * -0.4 + (py / R) * -0.4 + nz * 0.7);
            ctx.fillStyle = `rgb(${Math.round(rCol * diff)},${Math.round(gCol * diff)},${Math.round(bCol * diff)})`;
            ctx.fillRect(cx1 + px, cy + py, 3, 3);
          }
        }
        // Right: Burley SSS Jade Sphere with Backlight Bleeding Through Rim
        const cx2 = w * 0.72;
        const grad = ctx.createRadialGradient(cx2 + 24, cy + 20, 8, cx2, cy, R);
        grad.addColorStop(0, `rgba(16, 185, 129, ${Math.min(0.95, 0.4 + mfp * 0.04)})`);
        grad.addColorStop(0.65, '#065f46');
        grad.addColorStop(1, '#022c22');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx2, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(cx2 - 22, cy - 22, 8, 0, Math.PI * 2); ctx.fill();
      };
      render();
      [nmIn, dIn].forEach((el) => el.addEventListener('input', render));
    }

    if (sub === 'vertigo') {
      obsTelemetry.trackRealm(209);
      obsTelemetry.trackRealm(210);
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realms 209+210 // Hitchcock Dolly-Zoom &amp; Geode Shatter</strong>
            <label class="sim-row" style="margin-top:8px"><span>Cinema Focal Length: <strong id="dz-mm-val">50</strong> mm (Constant Subject!)</span></label>
            <input id="dz-mm-in" class="wr-slider" type="range" min="16" max="180" value="50" />
            <label class="sim-row"><span>Voronoi Geode Exploded Expansion: <strong id="geo-ex-val">25%</strong></span></label>
            <input id="geo-ex-in" class="wr-slider" type="range" min="0" max="100" value="25" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Locked Camera Dist (d)</span><strong id="dz-d-val">5.0 m</strong></div>
              <div class="wr-kpi"><span>Subject Height Drift</span><strong>0.00% Exact</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="dz-canvas" height="220" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const canvas = subStage.querySelector('#dz-canvas');
      const mmIn = subStage.querySelector('#dz-mm-in');
      const exIn = subStage.querySelector('#geo-ex-in');
      const rng = makePRNG(209);
      const shards = Array.from({ length: 18 }, (_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        return { ang, r: 16 + rng() * 18, vx: Math.cos(ang), vy: Math.sin(ang) };
      });
      const render = () => {
        const focal = Number(mmIn.value); const exp = Number(exIn.value) / 100;
        const distM = (focal / 10).toFixed(1);
        subStage.querySelector('#dz-mm-val').textContent = String(focal);
        subStage.querySelector('#dz-d-val').textContent = `${distM} m`;
        subStage.querySelector('#geo-ex-val').textContent = `${exIn.value}%`;

        const ctx = fitRetinaCanvas(canvas, 440, 220);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
        // Background architectural pillars compress/stretch by focal length while foreground stays exact height!
        const bgScale = 0.35 + (focal / 180) * 1.35;
        ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.lineWidth = 2;
        [-3, -2, -1, 1, 2, 3].forEach((col) => {
          const px = w * 0.5 + col * 42 * bgScale;
          const ph = 72 * bgScale;
          ctx.strokeRect(px - 6 * bgScale, h * 0.5 - ph * 0.5, 12 * bgScale, ph);
        });
        // Subject crystal geode ALWAYS constant screen size!
        shards.forEach((s, idx) => {
          const sx = w * 0.5 + s.vx * (8 + exp * 46);
          const sy = h * 0.5 + s.vy * (8 + exp * 38);
          ctx.fillStyle = idx % 2 === 0 ? '#a855f7' : '#c084fc';
          ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = 'rgba(52,211,153,0.45)'; ctx.setLineDash([4, 4]);
        ctx.strokeRect(w * 0.5 - 32, h * 0.5 - 32, 64, 64);
        ctx.setLineDash([]);
      };
      render();
      [mmIn, exIn].forEach((el) => el.addEventListener('input', render));
    }
  };

  stage.querySelectorAll('.neu-sub').forEach((b) => b.addEventListener('click', () => mountSub(b.dataset.sub)));
  const r = window.__OBS_ACTIVE_REALM;
  mountSub(r === 202 ? 'taa' : (r === 203 || r === 204) ? 'sdfs' : (r === 205 || r === 206) ? 'levitate' : (r === 207 || r === 208) ? 'pbr' : (r === 209 || r === 210) ? 'vertigo' : 'gs3d');
  return true;
}

// =========================================================================
// TAB 2: cosmos_empyrean (Act XI Realms 101-110)
// =========================================================================
async function handleCosmosTab(tab, stage) {
  if (tab !== 'cosmos_empyrean') return false;
  obsTelemetry.trackRealm(101);
  stage.innerHTML = `
    <div class="wr-grid">
      <div class="wr-panel">
        <strong>Act XI (Realms 101–110) // Kerr Singularity, Gray-Scott &amp; Poincaré Disk</strong>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
          <button type="button" class="btn btn-emerald btn-sm cos-m-btn active" data-m="kerr">101 Kerr Black Hole</button>
          <button type="button" class="btn btn-ghost btn-sm cos-m-btn" data-m="gs">106 Morphogenesis</button>
          <button type="button" class="btn btn-ghost btn-sm cos-m-btn" data-m="escher">107 Hyperbolic Disk</button>
        </div>
        <label class="sim-row"><span>Kerr Spin (a*) / Morph Feed: <strong id="cos-p-val">0.85</strong></span></label>
        <input id="cos-p-in" class="wr-slider" type="range" min="0.05" max="0.99" step="0.02" value="0.85" />
        <p style="font-size:0.75rem;color:var(--muted);margin-top:8px">Simulate asymmetric Doppler-beamed accretion rings, biological Turing spots, or Poincaré conformal geodesics cleanly at 60fps.</p>
      </div>
      <div class="wr-panel">
        <canvas id="cos-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
      </div>
    </div>
  `;
  const canvas = stage.querySelector('#cos-canvas');
  const pIn = stage.querySelector('#cos-p-in');
  let mode = 'kerr'; let t = 0; let raf = 0;

  const tick = () => {
    if (!canvas.isConnected) return;
    if (getMotionScale() > 0) t += 0.03;
    const p = Number(pIn.value);
    stage.querySelector('#cos-p-val').textContent = p.toFixed(2);
    const ctx = fitRetinaCanvas(canvas, 440, 230);
    if (ctx) {
      const w = ctx.__cssW; const h = ctx.__cssH;
      const cx = w * 0.5; const cy = h * 0.5;
      ctx.fillStyle = '#040810'; ctx.fillRect(0, 0, w, h);
      if (mode === 'kerr') {
        for (let r = 82; r > 32; r -= 2.5) {
          const beam = 0.5 + 0.5 * p;
          ctx.strokeStyle = r < 46 ? `rgba(56,189,248,${0.4 + beam * 0.35})` : `rgba(245,158,11,${0.12 + (82 - r) * 0.008})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(cx + p * 6, cy, r * 1.35, r * 0.36, 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
      } else if (mode === 'gs') {
        for (let i = 0; i < 42; i++) {
          const x = ((i * 73) % w); const y = ((i * 41) % h);
          const rad = 10 + Math.sin(t + i * p) * 6;
          ctx.fillStyle = 'rgba(52,211,153,0.45)';
          ctx.beginPath(); ctx.arc(x, y, Math.max(2, rad), 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const R = 92;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 + t * 0.25 * p;
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(52,211,153,0.6)' : 'rgba(192,132,252,0.6)';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * R * 1.15, cy + Math.sin(a) * R * 1.15, R * 0.62, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    if (getMotionScale() > 0) raf = requestAnimationFrame(tick);
  };
  tick();
  stage.querySelectorAll('.cos-m-btn').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.m;
    stage.querySelectorAll('.cos-m-btn').forEach((x) => x.className = `btn ${x === b ? 'btn-emerald' : 'btn-ghost'} btn-sm cos-m-btn`);
    if (getMotionScale() === 0) tick();
  }));
  registerWarRoomCleanup(() => cancelAnimationFrame(raf));
  return true;
}

// =========================================================================
// TAB 3: fluids_optics (Act XII Realms 111-120)
// =========================================================================
async function handleFluidsOpticsTab(tab, stage) {
  if (tab !== 'fluids_optics') return false;
  obsTelemetry.trackRealm(114);
  stage.innerHTML = `
    <div class="wr-grid">
      <div class="wr-panel">
        <strong>Act XII (Realms 111–120) // Chladni Standing Plates &amp; Double Pendulum</strong>
        <label class="sim-row" style="margin-top:8px"><span>Chladni Mode N: <strong id="ch-n-val">3</strong></span><span>Mode M: <strong id="ch-m-val">5</strong></span></label>
        <input id="ch-n-in" class="wr-slider" type="range" min="1" max="8" value="3" />
        <input id="ch-m-in" class="wr-slider" type="range" min="1" max="8" value="5" />
        <p style="font-size:0.75rem;color:var(--muted);margin-top:8px">Resonant sand grains flee high vibration antinodes and settle naturally along true standing nodal lines cos(nπx)cos(mπy) − cos(mπx)cos(nπy) = 0.</p>
      </div>
      <div class="wr-panel">
        <canvas id="ch-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
      </div>
    </div>
  `;
  const canvas = stage.querySelector('#ch-canvas');
  const nIn = stage.querySelector('#ch-n-in');
  const mIn = stage.querySelector('#ch-m-in');
  const rng = makePRNG(114);
  const sand = Array.from({ length: 1200 }, () => ({ x: rng(), y: rng() }));
  let raf = 0;

  const step = () => {
    if (!canvas.isConnected) return;
    const n = Number(nIn.value); const m = Number(mIn.value);
    stage.querySelector('#ch-n-val').textContent = String(n);
    stage.querySelector('#ch-m-val').textContent = String(m);
    const ctx = fitRetinaCanvas(canvas, 440, 230);
    if (ctx) {
      const w = ctx.__cssW; const h = ctx.__cssH;
      ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
      const size = Math.min(w, h) - 24;
      const ox = (w - size) * 0.5; const oy = (h - size) * 0.5;
      ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.strokeRect(ox, oy, size, size);
      ctx.fillStyle = '#fef08a';
      for (const p of sand) {
        const amp = Math.abs(Math.cos(n * Math.PI * p.x) * Math.cos(m * Math.PI * p.y) - Math.cos(m * Math.PI * p.x) * Math.cos(n * Math.PI * p.y));
        if (amp > 0.04) {
          p.x = Math.min(1, Math.max(0, p.x + (rng() - 0.5) * amp * 0.06));
          p.y = Math.min(1, Math.max(0, p.y + (rng() - 0.5) * amp * 0.06));
        }
        ctx.fillRect(ox + p.x * size, oy + p.y * size, 1.5, 1.5);
      }
    }
    if (getMotionScale() > 0) raf = requestAnimationFrame(step);
  };
  step();
  [nIn, mIn].forEach((el) => el.addEventListener('input', () => {
    sand.forEach((p) => { p.x = rng(); p.y = rng(); });
    if (getMotionScale() === 0) step();
  }));
  registerWarRoomCleanup(() => cancelAnimationFrame(raf));
  return true;
}

export function initEmpyreanPhysicsNeural(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleNeuralHolographyTab, handleCosmosTab, handleFluidsOpticsTab);
}
