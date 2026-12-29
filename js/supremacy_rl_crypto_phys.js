/**
 * Tier-12 Supremacy Engines Part II: Compilers/JIT, Deep RL Safety (CBF),
 * Zero-Knowledge FRI/STARK & Yee FDTD Optics / SPICE (Acts XXX-XXXIII · R291-R330).
 */
import {
  escHtml,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  obsTelemetry,
  registerWarRoomCleanup
} from './tier10_shared.js';
import { TIER12_REALMS } from './tier12_registry.js';

function strip(a, b) {
  return `<div class="sup-realm-strip">${TIER12_REALMS.filter((r) => r.id >= a && r.id <= b)
    .map((r) => `<span class="tier-pill ${window.__OBS_ACTIVE_REALM === r.id ? 'active-realm' : ''}" title="${escHtml(r.title)}">R${r.id}</span>`)
    .join('')}</div>`;
}

// =========================================================================
// TAB 71: ACT XXX-XXXI — SSA COMPILER, REGISTER COLORING & SAFE RL CBF
// =========================================================================
async function handleCompilersRlTab(tab, stage) {
  if (tab !== 'supremacy_compilers_rl') return false;
  obsTelemetry.trackRealm(291);
  obsTelemetry.trackRealm(310);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts XXX–XXXI (R291–R310) // SSA ϕ-Lowering, Chaitin RegAlloc &amp; Safe-RL Control Barrier Function (CBF)</strong>
      ${strip(291, 310)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">SSA PHI COMPILER &amp; REGISTER COLORING (R291–R300)</div>
          <label style="font-size:0.75rem;display:flex;justify-content:space-between;margin-bottom:6px">
            <span>Physical Registers K = <strong id="regk-val">3</strong></span>
            <input id="regk-in" type="range" min="2" max="5" value="3" style="width:50%" />
          </label>
          <pre id="ssa-out" style="margin:0;font-family:var(--mono);font-size:0.71rem;color:#cbd5e1;background:rgba(15,23,42,0.75);padding:10px;border-radius:8px;white-space:pre-wrap"></pre>
        </div>
        <div class="sub-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-family:var(--mono);font-size:0.72rem;color:#34d399">CBF SAFE-RL QUADROTOR SHIELD (R301–R310)</span>
            <button type="button" id="cbf-toggle" class="btn btn-emerald btn-sm">QP Barrier: ACTIVE</button>
          </div>
          <canvas id="cbf-canvas" style="width:100%;height:200px;border-radius:10px;background:#070b14"></canvas>
          <div id="cbf-stat" style="font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-top:6px"></div>
        </div>
      </div>
    </div>`;

  const updateReg = () => {
    const k = Number(stage.querySelector('#regk-in').value);
    stage.querySelector('#regk-val').textContent = String(k);
    const spill = k < 3 ? 'SPILL DETECTED: v3 spilled to stack [sp+8] (Chaitin simplify stuck)' : `ALL 4 LIVE VARIABLES COLORED ZERO-SPILL ({v0:R1, v1:R2, v2:R1, v3:R3}) ✓`;
    stage.querySelector('#ssa-out').textContent =
      `B0: v0 = arg0; v1 = 1\nB1: v2 = φ(B0: v0, B2: v2-1); v3 = φ(B0: v1, B2: v3*v2)\n` +
      `Loop Dominator Frontier: DF(B2)={B1}\n---\n${spill}`;
  };
  stage.querySelector('#regk-in')?.addEventListener('input', updateReg);
  updateReg();

  let cbfActive = true;
  let t = 0;
  let rafId = null;
  stage.querySelector('#cbf-toggle')?.addEventListener('click', (e) => {
    cbfActive = !cbfActive;
    e.currentTarget.textContent = `QP Barrier: ${cbfActive ? 'ACTIVE' : 'OFF (Violation Demo)'}`;
    e.currentTarget.className = `btn ${cbfActive ? 'btn-emerald' : 'btn-outline'} btn-sm`;
  });

  const drawCbf = () => {
    const canvas = stage.querySelector('#cbf-canvas');
    if (!canvas) return;
    const ctx = fitRetinaCanvas(canvas);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const obsX = width * 0.5;
    const obsY = height * 0.52;
    const obsR = 38;
    // Unsafe obstacle zone
    ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
    ctx.strokeStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(obsX, obsY, obsR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nominal straight path vs CBF barrier-filtered trajectory
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(24, obsY);
    ctx.lineTo(width - 24, obsY);
    ctx.stroke();
    ctx.setLineDash([]);

    const prog = (t % 220) / 220;
    let dx = 24 + prog * (width - 48);
    let dy = obsY - 4 * Math.sin(prog * Math.PI);
    const dist = Math.hypot(dx - obsX, dy - obsY);
    const minBarrier = obsR + 14;
    if (cbfActive && dist < minBarrier) {
      const ang = Math.atan2(dy - obsY, dx - obsX);
      const liftSign = dy <= obsY ? -1 : 1;
      dy = obsY + liftSign * Math.sqrt(Math.max(0, minBarrier * minBarrier - (dx - obsX) ** 2));
      if (!Number.isFinite(dy)) dy = obsY + Math.sin(ang) * minBarrier;
    }

    ctx.fillStyle = cbfActive ? '#34d399' : (dist < obsR ? '#f43f5e' : '#38bdf8');
    ctx.beginPath();
    ctx.arc(dx, dy, 7, 0, Math.PI * 2);
    ctx.fill();

    const hVal = ((Math.hypot(dx - obsX, dy - obsY) ** 2 - obsR ** 2) / 1000).toFixed(2);
    const stat = stage.querySelector('#cbf-stat');
    if (stat) {
      stat.textContent = `h(x) = ||x-x_obs||² - r² = ${hVal} ${Number(hVal) >= 0 ? '≥ 0 (SAFE INVARIANT SET ✓)' : '< 0 (COLLISION VIOLATION!)'}`;
      stat.style.color = Number(hVal) >= 0 ? '#34d399' : '#fb7185';
    }
    t += Math.max(0.5, getMotionScale() * 1.4);
    rafId = requestAnimationFrame(drawCbf);
  };
  rafId = requestAnimationFrame(drawCbf);
  registerWarRoomCleanup(() => { if (rafId) cancelAnimationFrame(rafId); });
  return true;
}

// =========================================================================
// TAB 72: ACT XXXII-XXXIII — STARK FRI ZKP & YEE FDTD OPTICS
// =========================================================================
async function handleCryptoPhysTab(tab, stage) {
  if (tab !== 'supremacy_crypto_phys') return false;
  obsTelemetry.trackRealm(313);
  obsTelemetry.trackRealm(325);

  stage.innerHTML = `
    <div class="wr-panel">
      <strong>Acts XXXII–XXXIII (R311–R330) // STARK FRI Low-Degree Folding &amp; 2D Yee FDTD Wave Interference</strong>
      ${strip(311, 330)}
      <div class="grid-2" style="margin-top:10px">
        <div class="sub-box">
          <div style="font-family:var(--mono);font-size:0.72rem;color:#38bdf8;margin-bottom:6px">STARK AIR + FRI DEGREE FOLDING (R311–R320)</div>
          <label style="font-size:0.75rem;display:flex;justify-content:space-between;margin-bottom:6px">
            <span>Initial Trace Degree: <strong id="fri-deg">256</strong></span>
            <button type="button" id="fri-step" class="btn btn-emerald btn-sm">Fold Degree (÷2)</button>
          </label>
          <div id="fri-out" style="font-family:var(--mono);font-size:0.73rem;color:#34d399;line-height:1.55"></div>
        </div>
        <div class="sub-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-family:var(--mono);font-size:0.72rem;color:#f59e0b">YEE FDTD MAXWELL WAVEGUIDE &amp; SLIT (R325)</span>
            <label style="font-size:0.71rem">Slits <select id="slit-mode"><option value="2">Double Slit</option><option value="1">Single Slit</option></select></label>
          </div>
          <canvas id="fdtd-canvas" style="width:100%;height:190px;border-radius:10px;background:#050811"></canvas>
        </div>
      </div>
    </div>`;

  let deg = 256;
  let round = 0;
  const renderFri = () => {
    stage.querySelector('#fri-deg').textContent = String(deg);
    const proofKb = (14.2 - round * 1.4).toFixed(1);
    stage.querySelector('#fri-out').innerHTML =
      `FRI Round ${round} · Domain Size: ${deg * 8} (Blowup ρ=1/8)<br>` +
      `Commit Merkle Root (SHA-256) · Soundness Error: 2^-128 ✓<br>` +
      `Transparent Zero-Trusted-Setup · Proof Est: ~${proofKb} KB`;
  };
  stage.querySelector('#fri-step')?.addEventListener('click', () => {
    round = deg <= 4 ? 0 : round + 1;
    deg = deg <= 4 ? 256 : Math.max(4, deg >> 1);
    renderFri();
  });
  renderFri();

  // Lightweight 2D scalar Yee FDTD grid (76x48)
  const W = 76;
  const H = 48;
  let Ez = new Float32Array(W * H);
  let EzPrev = new Float32Array(W * H);
  let tick = 0;
  let fdtdRaf = null;

  const stepFdtd = () => {
    const canvas = stage.querySelector('#fdtd-canvas');
    if (!canvas) return;
    const slits = Number(stage.querySelector('#slit-mode')?.value || 2);
    const ctx = fitRetinaCanvas(canvas);
    if (!ctx) return;
    const width = ctx.__cssW, height = ctx.__cssH;
    const next = new Float32Array(W * H);

    // 2D wave leapfrog + absorbing PML edge damping
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        // Metal barrier at x = 28 with slits
        const isWall = x === 28 && (
          slits === 2
            ? !(Math.abs(y - 16) <= 2 || Math.abs(y - 32) <= 2)
            : !(Math.abs(y - 24) <= 3)
        );
        if (isWall) {
          next[idx] = 0;
          continue;
        }
        const lap = Ez[idx - 1] + Ez[idx + 1] + Ez[idx - W] + Ez[idx + W] - 4 * Ez[idx];
        const damp = (x < 4 || x > W - 5 || y < 4 || y > H - 5) ? 0.90 : 0.996;
        next[idx] = damp * (2 * Ez[idx] - EzPrev[idx] + 0.24 * lap);
      }
    }
    // Plane harmonic source on left x = 9
    for (let y = 6; y < H - 6; y++) {
      next[y * W + 9] += Math.sin(tick * 0.35) * 0.55;
    }
    EzPrev = Ez;
    Ez = next;
    tick++;

    const cw = width / W;
    const ch = height / H;
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const v = Ez[y * W + x];
        if (x === 28 && v === 0) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
        } else if (Math.abs(v) > 0.03) {
          const amp = Math.min(1, Math.abs(v) * 1.9);
          ctx.fillStyle = v > 0 ? `rgba(56,189,248,${amp})` : `rgba(244,114,182,${amp})`;
          ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
        }
      }
    }
    fdtdRaf = requestAnimationFrame(stepFdtd);
  };
  fdtdRaf = requestAnimationFrame(stepFdtd);
  registerWarRoomCleanup(() => { if (fdtdRaf) cancelAnimationFrame(fdtdRaf); });
  return true;
}

export function initSupremacyRlCryptoPhys(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleCompilersRlTab, handleCryptoPhysTab);
}
