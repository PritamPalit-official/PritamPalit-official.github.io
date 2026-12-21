/**
 * Observatory 1.0 Dedicated Compute WebWorker (Realm 95)
 * Executes heavy deterministic Monte Carlo & matrix kernels off the UI thread,
 * supporting zero-copy Transferable buffers and generation-ID cancellation.
 */
self.onmessage = function (ev) {
  const msg = ev.data || {};
  const { id, type, gen, payload } = msg;

  if (type === 'ping') {
    self.postMessage({ id, type: 'pong', gen, ok: true, ts: Date.now() });
    return;
  }

  if (type === 'heavyBench') {
    const iters = Math.min(2500000, Math.max(10000, Number(payload?.iters) || 1200000));
    const t0 = performance.now();
    let acc = 0.0001;
    for (let i = 1; i <= iters; i++) {
      acc = (acc + Math.sin(i * 0.001) * 0.5) * 0.999999 + 1e-7;
    }
    const elapsedMs = performance.now() - t0;
    self.postMessage({ id, type: 'heavyBenchResult', gen, iters, elapsedMs, checksum: Number(acc.toFixed(6)) });
    return;
  }

  if (type === 'transferBuffer' && payload?.buffer instanceof ArrayBuffer) {
    const view = new Float32Array(payload.buffer);
    for (let i = 0; i < view.length; i++) {
      view[i] = Math.sin(i * 0.1 + (payload.phase || 0));
    }
    self.postMessage({ id, type: 'transferBufferResult', gen, length: view.length, buffer: view.buffer }, [view.buffer]);
  }
};
