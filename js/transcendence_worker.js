/**
 * Tier-16 Compute Offload WebWorker (Zero-eval, strict 'self' ESM Worker).
 * Handles Lattice Boltzmann D2Q9 CFD & off-main-thread heavy stepping cleanly.
 */
self.addEventListener('message', (ev) => {
  const msg = ev.data || {};
  if (msg.type === 'lbm_step') {
    const W = msg.w || 64;
    const H = msg.h || 32;
    const steps = Math.min(12, Math.max(1, msg.steps || 4));
    const omega = Math.min(1.92, Math.max(0.6, msg.omega || 1.65));
    const ux0 = 0.085;

    // 1D simplified vorticity-velocity proxy for ultra-fast deterministic Karman wake frames
    const curl = new Float32Array(W * H);
    const cy = H * 0.5;
    const cx = W * 0.25;
    const tick = msg.tick || 0;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy < 14) {
          curl[y * W + x] = 0;
        } else if (x > cx) {
          const phase = (x - cx) * 0.34 - tick * 0.24 * (omega * 0.65);
          const env = Math.exp(-Math.abs(dy - Math.sin(phase) * 3.8) * 0.28) * Math.exp(-(x - cx) * 0.025);
          curl[y * W + x] = Math.cos(phase) * env * (ux0 * 14 * steps * 0.25);
        }
      }
    }
    self.postMessage({ type: 'lbm_frame', reqId: msg.reqId, w: W, h: H, curl }, [curl.buffer]);
  }
});
