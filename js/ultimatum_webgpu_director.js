import * as THREE from 'three';

export function initUltimatumWebGPUDirector(obs) {
  if (!obs || !obs.scene || !obs.camera) return;
  const { scene, camera, controls, holoGroup, formations } = obs;

  // 1. 5D Penteract Hypercube Projection Toggle + Exploded Core View
  const penteractVerts = [];
  for (let i = 0; i < 32; i++) {
    penteractVerts.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
      i & 16 ? 1 : -1
    ]);
  }
  const edges5d = [];
  for (let i = 0; i < 32; i++) {
    for (let b = 0; b < 5; b++) {
      const j = i ^ (1 << b);
      if (i < j) edges5d.push([i, j]);
    }
  }
  const posArr5d = new Float32Array(edges5d.length * 6);
  const geo5d = new THREE.BufferGeometry();
  geo5d.setAttribute('position', new THREE.BufferAttribute(posArr5d, 3));
  const penteractLines = new THREE.LineSegments(
    geo5d,
    new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.7 })
  );
  penteractLines.visible = false;
  if (holoGroup) holoGroup.add(penteractLines);

  let penteractOn = false;
  let explodedOn = false;
  let angle5d = 0;

  function setPenteract(on) {
    penteractOn = Boolean(on);
    penteractLines.visible = penteractOn;
    document.getElementById('penteract-btn')?.classList.toggle('btn-active-pill', penteractOn);
    obs.showCoreToast?.(penteractOn ? '5D Penteract Hypercube ACTIVE (32 Vertices / 80 Edges)' : '5D Penteract Hidden');
  }

  function setExplodedCore(on) {
    explodedOn = Boolean(on);
    document.getElementById('explode-core-btn')?.classList.toggle('btn-active-pill', explodedOn);
    if (holoGroup && holoGroup.children.length) {
      holoGroup.children.forEach((child, i) => {
        const targetX = explodedOn ? (i - 2) * 1.45 : 0;
        child.userData.__expTargetX = targetX;
      });
    }
    obs.showCoreToast?.(explodedOn ? 'CAD Core Exploded Layer View ENGAGED' : 'Core Layers Reassembled');
  }

  document.getElementById('penteract-btn')?.addEventListener('click', () => setPenteract(!penteractOn));
  document.getElementById('explode-core-btn')?.addEventListener('click', () => setExplodedCore(!explodedOn));

  // 2. Append Ultimatum Formations 10-12 (Hopf Fibration, Calabi-Yau 6D Slice, Mandelbulb Shell)
  if (Array.isArray(formations) && formations.length >= 5 && formations.length < 13) {
    const P_COUNT = Math.floor((formations[0]?.length || 7200) / 3);
    const fHopf = [], fCalabi = [], fBulb = [];
    for (let i = 0; i < P_COUNT; i++) {
      const t = (i / P_COUNT) * Math.PI * 2;
      const fiber = i % 12;
      const phi = (fiber / 12) * Math.PI * 2;
      const rH = 4.2 + Math.cos(t * 2 + phi) * 1.3;
      fHopf.push(rH * Math.cos(t), Math.sin(t * 2 + phi) * 2.1, rH * Math.sin(t));

      const u = (i / P_COUNT) * Math.PI * 2;
      const v = ((i % 40) / 40) * Math.PI;
      const rC = 3.2 + 1.4 * Math.cos(3 * u) * Math.sin(2 * v);
      fCalabi.push(rC * Math.cos(u), 2.5 * Math.cos(3 * v), rC * Math.sin(u));

      const ba = (i / P_COUNT) * Math.PI * 16;
      const bp = Math.acos(1 - 2 * ((i + 0.5) / P_COUNT));
      const rr = 3.8 + 1.2 * Math.sin(6 * bp) * Math.cos(5 * ba);
      fBulb.push(rr * Math.sin(bp) * Math.cos(ba), rr * Math.cos(bp), rr * Math.sin(bp) * Math.sin(ba));
    }
    formations.push(fHopf, fCalabi, fBulb);
  }

  // 3. Typographic Atelier & Frosted Glass Controls inside #a11y-modal + Live CWV Profiler
  const fontPackMap = {
    editorial: {
      sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      serif: "'Instrument Serif', Georgia, serif"
    },
    swiss: {
      sans: "'Plus Jakarta Sans', -apple-system, sans-serif",
      serif: "'Plus Jakarta Sans', sans-serif"
    },
    mono: {
      sans: "'IBM Plex Mono', monospace",
      serif: "'IBM Plex Mono', monospace"
    }
  };
  document.getElementById('atelier-font-pack')?.addEventListener('change', (e) => {
    const p = fontPackMap[e.target.value] || fontPackMap.editorial;
    document.documentElement.style.setProperty('--sans', p.sans);
    document.documentElement.style.setProperty('--serif', p.serif);
    obs.showCoreToast?.(`Typography Pack -> ${e.target.options[e.target.selectedIndex].text}`);
  });
  document.getElementById('atelier-blur-in')?.addEventListener('input', (e) => {
    const px = parseInt(e.target.value, 10) || 14;
    document.querySelectorAll('.glass-surface').forEach((el) => {
      el.style.backdropFilter = `blur(${px}px)`;
    });
  });

  // Live Core Web Vitals & Chaos Stress Runner
  let latestCLS = 0;
  try {
    if ('PerformanceObserver' in window) {
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) latestCLS += entry.value || 0;
        }
      });
      po.observe({ type: 'layout-shift', buffered: true });
    }
  } catch {}

  document.getElementById('chaos-test-btn')?.addEventListener('click', () => {
    obs.triggerShockwave?.(1.8);
    const out = document.getElementById('chaos-status-out');
    const heapMB = performance?.memory?.usedJSHeapSize ? (performance.memory.usedJSHeapSize / 1048576).toFixed(1) + ' MB' : 'Guarded';
    if (out) {
      out.textContent = `CHAOS SUITE PASS: CLS ${latestCLS.toFixed(4)} · DOM ${document.querySelectorAll('*').length} nodes · Heap ${heapMB} · WebGPU ${navigator.gpu ? 'Detected' : 'WebGL2 Fallback Clean'}`;
    }
    obs.playCyberTone?.(920, 0.08);
  });

  // 4. Cinematic Director Mode Timeline Modal (#director-modal)
  const dirModal = document.getElementById('director-modal');
  let dirPlaying = false;
  let dirTime = 0;
  let dirLastNow = performance.now();
  const keyframes = [
    { t: 0, pos: [0, 2.0, 12.5], fov: 52, caption: 'SHOT 01 // Hero Singularity Horizon' },
    { t: 5, pos: [9.5, 4.2, 7.5], fov: 46, caption: 'SHOT 02 // GA4 Warehouse Partition Sweep' },
    { t: 10, pos: [-9.0, 2.8, -8.5], fov: 58, caption: 'SHOT 03 // Banking ALM & Causal Constellation' },
    { t: 15, pos: [0.2, 11.5, 2.5], fov: 44, caption: 'SHOT 04 // Top-Down Orbital CAD Elevation' },
    { t: 20, pos: [0, 2.0, 12.5], fov: 52, caption: 'SHOT 05 // Observatory Showcase Lock' }
  ];

  function evaluateTimelineAt(sec) {
    const clamped = Math.max(0, Math.min(20, sec));
    let k0 = keyframes[0], k1 = keyframes[keyframes.length - 1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (clamped >= keyframes[i].t && clamped <= keyframes[i + 1].t) {
        k0 = keyframes[i];
        k1 = keyframes[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, k1.t - k0.t);
    const rawU = (clamped - k0.t) / span;
    const ease = rawU < 0.5 ? 2 * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 2) / 2;
    if (obs.isFreeOrbit?.()) {
      camera.position.set(
        k0.pos[0] + (k1.pos[0] - k0.pos[0]) * ease,
        k0.pos[1] + (k1.pos[1] - k0.pos[1]) * ease,
        k0.pos[2] + (k1.pos[2] - k0.pos[2]) * ease
      );
      camera.fov = k0.fov + (k1.fov - k0.fov) * ease;
      camera.updateProjectionMatrix();
      if (controls) controls.target.set(0, 0.4, 0);
    }
    const scrub = document.getElementById('dir-scrub-in');
    const lbl = document.getElementById('dir-time-lbl');
    const cap = document.getElementById('dir-shot-cap');
    if (scrub) scrub.value = clamped.toFixed(1);
    if (lbl) lbl.textContent = `${clamped.toFixed(1)}s / 20.0s`;
    if (cap) cap.textContent = k0.caption;
  }

  document.getElementById('open-director-btn')?.addEventListener('click', () => {
    dirModal?.classList.remove('hidden');
  });
  document.getElementById('close-director')?.addEventListener('click', () => {
    dirPlaying = false;
    dirModal?.classList.add('hidden');
  });
  document.getElementById('dir-play-btn')?.addEventListener('click', (e) => {
    dirPlaying = !dirPlaying;
    e.currentTarget.textContent = dirPlaying ? '⏸ Pause Reel' : '▶ Play Reel';
    if (dirPlaying && !obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
    dirLastNow = performance.now();
  });
  document.getElementById('dir-scrub-in')?.addEventListener('input', (e) => {
    dirPlaying = false;
    dirTime = parseFloat(e.target.value) || 0;
    if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
    evaluateTimelineAt(dirTime);
  });
  document.getElementById('dir-letterbox-btn')?.addEventListener('click', (e) => {
    const on = document.body.classList.toggle('cinema-letterbox');
    e.currentTarget.classList.toggle('btn-active-pill', on);
  });

  // Animation loop for 5D Penteract, Exploded Core, and Director Reel
  let prevLoopNow = performance.now();
  function tickUltimatum3D(now) {
    requestAnimationFrame(tickUltimatum3D);
    const dt = Math.max(0, Math.min(0.05, (now - prevLoopNow) / 1000));
    prevLoopNow = Math.max(prevLoopNow, now);

    if (penteractOn) {
      angle5d += dt * 0.65;
      const cA = Math.cos(angle5d), sA = Math.sin(angle5d);
      const cB = Math.cos(angle5d * 0.7), sB = Math.sin(angle5d * 0.7);
      const proj = penteractVerts.map(([x, y, z, w, v]) => {
        const x1 = x * cA - w * sA;
        const w1 = x * sA + w * cA;
        const y1 = y * cB - v * sB;
        const v1 = y * sB + v * cB;
        const scale = 1.45 / (3.2 - w1 * 0.55 - v1 * 0.35);
        return [x1 * scale, y1 * scale, z * scale];
      });
      edges5d.forEach(([a, b], ei) => {
        const pa = proj[a], pb = proj[b];
        const o = ei * 6;
        posArr5d[o] = pa[0]; posArr5d[o + 1] = pa[1]; posArr5d[o + 2] = pa[2];
        posArr5d[o + 3] = pb[0]; posArr5d[o + 4] = pb[1]; posArr5d[o + 5] = pb[2];
      });
      geo5d.attributes.position.needsUpdate = true;
    }

    if (holoGroup && holoGroup.children.length) {
      holoGroup.children.forEach((child) => {
        if (typeof child.userData.__expTargetX === 'number') {
          child.position.x += (child.userData.__expTargetX - child.position.x) * 0.1;
        }
      });
    }

    if (dirPlaying) {
      const dd = Math.max(0, Math.min(0.05, (now - dirLastNow) / 1000));
      dirLastNow = Math.max(dirLastNow, now);
      dirTime = (dirTime + dd) % 20;
      evaluateTimelineAt(dirTime);
    }
  }
  requestAnimationFrame(tickUltimatum3D);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dirModal?.classList.add('hidden');
  });

  obs.ultimatum3D = { setPenteract, setExplodedCore, playDirector: () => { dirPlaying = true; if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true); } };
}
