import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const ChromaticVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    uShift: { value: 0.0008 },
    uVignette: { value: 0.32 },
    uScanline: { value: 0.03 },
    uTime: { value: 0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uShift;
    uniform float uVignette;
    uniform float uScanline;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec2 offset = (vUv - 0.5) * uShift;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = vec3(r, g, b);
      float dist = distance(vUv, vec2(0.5));
      col *= smoothstep(0.92, uVignette, dist);
      float scan = sin(vUv.y * 540.0 + uTime * 3.0) * uScanline;
      col += vec3(scan * 0.25);
      gl_FragColor = vec4(col, 1.0);
    }
  `
};

export function initShadersAndFlight(obs) {
  if (!obs || !obs.scene || !obs.camera || !obs.renderer) return;

  const { scene, camera, controls, composer, holoGroup } = obs;

  // 1. Chromatic Aberration + Subtle Cyber Vignette Post-Pass
  let chromaticPass = null;
  if (composer && composer.addPass) {
    try {
      chromaticPass = new ShaderPass(ChromaticVignetteShader);
      composer.addPass(chromaticPass);
    } catch (err) {
      console.warn('Chromatic pass skipped:', err);
    }
  }

  // 2. 4D Rotating Tesseract Wireframe Core + Dipole Magnetic Flux Rings + Asteroid Belt + Comets
  const tesseractGroup = new THREE.Group();
  const outerBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.15, 1.15, 1.15)),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 })
  );
  const innerBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.58, 0.58, 0.58)),
    new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 })
  );
  // 8 corner hypercube struts
  const strutGeo = new THREE.BufferGeometry();
  const cO = 0.575;
  const cI = 0.29;
  const strutVerts = [];
  for (let sx of [-1, 1]) {
    for (let sy of [-1, 1]) {
      for (let sz of [-1, 1]) {
        strutVerts.push(sx * cO, sy * cO, sz * cO, sx * cI, sy * cI, sz * cI);
      }
    }
  }
  strutGeo.setAttribute('position', new THREE.Float32BufferAttribute(strutVerts, 3));
  const struts = new THREE.LineSegments(
    strutGeo,
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
  );
  tesseractGroup.add(outerBox, innerBox, struts);
  if (holoGroup) holoGroup.add(tesseractGroup);

  // Magnetic dipole flux halos
  const dipoleRings = [];
  [0, 1, 2].forEach((idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6 + idx * 0.45, 0.014, 12, 96),
      new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x10b981 : 0x22d3ee,
        transparent: true,
        opacity: 0.28
      })
    );
    ring.rotation.x = Math.PI * (0.28 + idx * 0.22);
    ring.rotation.y = idx * 0.9;
    dipoleRings.push(ring);
    if (holoGroup) holoGroup.add(ring);
  });

  // Space Debris Asteroid Belt (320 shards)
  const ASTEROIDS = 320;
  const astPos = new Float32Array(ASTEROIDS * 3);
  for (let i = 0; i < ASTEROIDS; i++) {
    const ang = (i / ASTEROIDS) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
    const rad = 11.5 + Math.random() * 5.5;
    astPos[i * 3] = Math.cos(ang) * rad;
    astPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
    astPos[i * 3 + 2] = Math.sin(ang) * rad - 4;
  }
  const astGeo = new THREE.BufferGeometry();
  astGeo.setAttribute('position', new THREE.BufferAttribute(astPos, 3));
  const asteroidBelt = new THREE.Points(
    astGeo,
    new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.06, transparent: true, opacity: 0.55 })
  );
  scene.add(asteroidBelt);

  // 2 Shooting Comets
  const comets = [0, 1].map((idx) => {
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 1.4, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x22d3ee : 0xc084fc, transparent: true, opacity: 0.75 })
    );
    tail.rotation.z = Math.PI / 2;
    scene.add(tail);
    return { mesh: tail, phase: idx * Math.PI, speed: 0.42 + idx * 0.19, r: 15 + idx * 4 };
  });

  // 3. 3D CSV Spatial Scatter + K-Means + OLS Fit Plane Group (toggled via War-Room Tab 07 or Telemetry)
  const csvScatterGroup = new THREE.Group();
  csvScatterGroup.visible = false;
  csvScatterGroup.position.set(0, 0.4, 0.5);
  scene.add(csvScatterGroup);

  function renderCSVScatter3D(rows, clusters = 3) {
    while (csvScatterGroup.children.length) {
      const ch = csvScatterGroup.children.pop();
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) ch.material.dispose();
    }
    const palette = [0x10b981, 0x22d3ee, 0xf59e0b, 0xc084fc];
    const pts = rows.slice(0, 240);
    pts.forEach((p) => {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: palette[p.cluster % palette.length] })
      );
      dot.position.set((p.nx - 0.5) * 6.4, (p.ny - 0.5) * 3.8, (p.nz - 0.5) * 6.4);
      csvScatterGroup.add(dot);
    });
    // Translucent OLS plane hint
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.25 })
    );
    plane.rotation.x = -Math.PI / 2 + Math.atan(rows[0]?.slope || 0.22);
    csvScatterGroup.add(plane);
    csvScatterGroup.visible = true;
    obs.showCoreToast?.(`3D Spatial Scatter Synced (${pts.length} pts · ${clusters} K-Means clusters)`);
  }

  // 4. Expanded 5-Theme System (Emerald, Violet, Amber, Crimson, Arctic)
  const EXTRA_THEMES = {
    crimson: { hex: 0xf43f5e, cHex: 0xfb923c, cssE: '#f43f5e', cssC: '#fb923c', fog: 0x0f0409, label: 'Crimson Quantum' },
    arctic: { hex: 0x38bdf8, cHex: 0xa5f3fc, cssE: '#38bdf8', cssC: '#a5f3fc', fog: 0x030b14, label: 'Arctic Horizon' }
  };

  function applyExtendedTheme(themeKey) {
    if (EXTRA_THEMES[themeKey]) {
      const t = EXTRA_THEMES[themeKey];
      document.documentElement.setAttribute('data-theme', themeKey);
      document.body.dataset.theme = themeKey;
      document.documentElement.style.setProperty('--emerald', t.cssE);
      document.documentElement.style.setProperty('--cyan', t.cssC);
      try { localStorage.setItem('obs-theme', themeKey); } catch {}
      if (obs.holoUniforms?.uColorA && obs.holoUniforms?.uColorB) {
        obs.holoUniforms.uColorA.value.setHex(t.hex);
        obs.holoUniforms.uColorB.value.setHex(t.cHex);
      }
      if (obs.terrainMesh?.material?.color) obs.terrainMesh.material.color.setHex(t.hex);
      if (obs.scene?.fog?.color) obs.scene.fog.color.setHex(t.fog);
      document.querySelectorAll('.theme-dot').forEach((d) => d.classList.toggle('active', d.dataset.theme === themeKey));
      obs.showCoreToast?.(`Shader Theme -> ${t.label}`);
      return true;
    }
    return false;
  }

  // Wire extra theme buttons dynamically
  document.querySelectorAll('.theme-dot').forEach((btn) => {
    const key = btn.dataset.theme;
    if (EXTRA_THEMES[key]) {
      btn.addEventListener('click', () => applyExtendedTheme(key));
    }
  });
  if (window.__OBS_BOOT?.theme && EXTRA_THEMES[window.__OBS_BOOT.theme]) {
    applyExtendedTheme(window.__OBS_BOOT.theme);
  }

  // 5. Flight Mode (WASD + Shift Warp + Tab Target Lock + Minimap Radar + Bearing Tape + Quad CAD Inspector)
  let flightMode = false;
  let cadMode = false;
  let targetLockIdx = -1;
  const keysHeld = new Set();
  const savedCamPos = new THREE.Vector3();
  const savedTarget = new THREE.Vector3();

  const canopy = document.getElementById('flight-canopy');
  const radarCanvas = document.getElementById('flight-radar');
  const radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;
  const bearingEl = document.getElementById('flight-bearing');
  const targetHudEl = document.getElementById('flight-target-lock');
  const speedEl = document.getElementById('flight-speed');
  const radialMenu = document.getElementById('radial-menu');

  function setFlightMode(on) {
    flightMode = Boolean(on);
    document.body.classList.toggle('flight-mode', flightMode);
    if (canopy) canopy.classList.toggle('hidden', !flightMode);
    const flyBtn = document.getElementById('flight-mode-btn');
    if (flyBtn) flyBtn.classList.toggle('btn-active-pill', flightMode);
    if (flightMode) {
      if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
      savedCamPos.copy(camera.position);
      if (controls) savedTarget.copy(controls.target);
      obs.showCoreToast?.('Flight Mode ENGAGED · WASD Move · Shift Warp · Tab Target Lock');
    } else {
      camera.fov = 52;
      camera.updateProjectionMatrix();
      keysHeld.clear();
      if (targetHudEl) targetHudEl.textContent = 'LOCK: NONE';
    }
  }

  function toggleCadInspector() {
    cadMode = !cadMode;
    document.body.classList.toggle('cad-inspector', cadMode);
    const btn = document.getElementById('cad-mode-btn');
    if (btn) btn.classList.toggle('btn-active-pill', cadMode);
    if (cadMode) {
      if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
      camera.position.set(0, 14.5, 0.01);
      if (controls) controls.target.set(0, 0, 0);
      camera.fov = 38;
      camera.updateProjectionMatrix();
      if (obs.terrainMesh) obs.terrainMesh.material.opacity = 0.72;
      obs.showCoreToast?.('Orthographic Top-Down CAD Wireframe Lock Enabled');
    } else {
      camera.fov = 52;
      camera.updateProjectionMatrix();
      if (obs.terrainMesh) obs.terrainMesh.material.opacity = 0.25;
      obs.showCoreToast?.('Perspective Spatial Camera Restored');
    }
  }

  function cycleTargetLock() {
    const nodes = obs.monolithNodes || [];
    if (!nodes.length) return;
    targetLockIdx = (targetLockIdx + 1) % nodes.length;
    const node = nodes[targetLockIdx];
    const obj = node.group || node.mesh;
    if (!obj) return;
    const worldPos = new THREE.Vector3();
    obj.getWorldPosition(worldPos);
    if (controls) controls.target.copy(worldPos);
    const title = node.flagship?.title || node.project?.title || `Monolith #${targetLockIdx + 1}`;
    const tag = node.flagship?.kpi || node.project?.badge || 'FLAGSHIP';
    if (targetHudEl) targetHudEl.textContent = `LOCK: ${title.toUpperCase()} (${tag})`;
    obs.playCyberTone?.(920, 0.05);
    obs.showCoreToast?.(`Target Locked -> ${title}`);
  }

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (flightMode) {
      if (['w', 'a', 's', 'd', 'q', 'e', 'shift'].includes(k)) keysHeld.add(k);
      if (e.key === 'Tab') {
        e.preventDefault();
        cycleTargetLock();
      }
    }
    if (k === 'q' && !flightMode && !e.ctrlKey && !e.metaKey) {
      toggleCadInspector();
    }
    if (e.key === 'Escape') {
      if (flightMode) setFlightMode(false);
      if (cadMode) toggleCadInspector();
      if (radialMenu) radialMenu.classList.add('hidden');
    }
  });

  window.addEventListener('keyup', (e) => {
    keysHeld.delete(e.key.toLowerCase());
  });

  // Wire cockpit HUD controls
  document.getElementById('flight-mode-btn')?.addEventListener('click', () => setFlightMode(!flightMode));
  document.getElementById('exit-flight-btn')?.addEventListener('click', () => setFlightMode(false));
  document.getElementById('cad-mode-btn')?.addEventListener('click', toggleCadInspector);
  document.getElementById('flight-lock-btn')?.addEventListener('click', cycleTargetLock);
  document.getElementById('scatter-toggle-btn')?.addEventListener('click', () => {
    if (!csvScatterGroup.children.length) {
      // Seed demo 3D point cloud from Hillstrom/Banking sample
      const demo = Array.from({ length: 72 }, (_, i) => {
        const c = i % 3;
        const base = c * 0.28 + 0.15;
        return {
          nx: Math.min(0.95, Math.max(0.05, base + (Math.random() - 0.5) * 0.22)),
          ny: Math.min(0.95, Math.max(0.05, base * 0.8 + (Math.random() - 0.5) * 0.25)),
          nz: Math.min(0.95, Math.max(0.05, 0.25 + (i % 7) * 0.1 + (Math.random() - 0.5) * 0.18)),
          cluster: c,
          slope: 0.24
        };
      });
      renderCSVScatter3D(demo, 3);
      if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
    } else {
      csvScatterGroup.visible = !csvScatterGroup.visible;
      obs.showCoreToast?.(csvScatterGroup.visible ? '3D Spatial Point Cloud ON' : '3D Spatial Point Cloud OFF');
    }
  });

  // Quick Radial Command Menu on right-click on background canvas
  const canvasEl = document.getElementById('scene-canvas');
  if (radialMenu && canvasEl) {
    window.addEventListener('contextmenu', (e) => {
      if (e.target.closest('input, textarea, a, button')) return;
      e.preventDefault();
      radialMenu.style.left = `${Math.min(window.innerWidth - 220, Math.max(16, e.clientX - 95))}px`;
      radialMenu.style.top = `${Math.min(window.innerHeight - 240, Math.max(16, e.clientY - 95))}px`;
      radialMenu.classList.remove('hidden');
      obs.playCyberTone?.(540, 0.04);
    });
    window.addEventListener('click', (e) => {
      if (!radialMenu.contains(e.target)) radialMenu.classList.add('hidden');
    });
    radialMenu.querySelectorAll('[data-radial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.radial;
        radialMenu.classList.add('hidden');
        if (act === 'shockwave') obs.triggerShockwave?.(1.3);
        if (act === 'flight') setFlightMode(!flightMode);
        if (act === 'cad') toggleCadInspector();
        if (act === 'prism') obs.setPrismParty?.();
        if (act === 'ai') document.getElementById('open-ai-btn')?.click();
        if (act === 'theme') {
          const cycle = ['emerald', 'violet', 'amber', 'crimson', 'arctic'];
          const cur = document.documentElement.getAttribute('data-theme') || 'emerald';
          const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
          if (!applyExtendedTheme(next)) obs.applyHologramTheme?.(next);
        }
      });
    });
  }

  // Expose Flight + Spatial helpers back onto obs
  obs.shaders = {
    applyExtendedTheme,
    renderCSVScatter3D,
    setFlightMode,
    toggleCadInspector,
    pulseAberration: (amount = 0.009) => {
      if (chromaticPass) chromaticPass.uniforms.uShift.value = amount;
    },
    getTelemetry: () => ({
      flightMode,
      cadMode,
      scatterVisible: csvScatterGroup.visible,
      shift: chromaticPass ? chromaticPass.uniforms.uShift.value : 0
    })
  };

  // Frame loop hook
  let lastT = performance.now();
  function tickFlightAndShaders(now) {
    requestAnimationFrame(tickFlightAndShaders);
    const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    lastT = Math.max(lastT, now);
    const t = now * 0.001;

    // Spin 4D Tesseract & Dipole Rings
    outerBox.rotation.x = t * 0.45;
    outerBox.rotation.y = t * 0.62;
    innerBox.rotation.x = -t * 0.72;
    innerBox.rotation.z = t * 0.54;
    struts.rotation.copy(outerBox.rotation);
    dipoleRings.forEach((ring, i) => {
      ring.rotation.z += dt * (0.25 + i * 0.14);
    });
    asteroidBelt.rotation.y += dt * 0.04;
    csvScatterGroup.rotation.y += dt * 0.12;

    comets.forEach((c) => {
      const a = t * c.speed + c.phase;
      c.mesh.position.set(Math.cos(a) * c.r, Math.sin(a * 1.4) * 3.5 + 1.5, Math.sin(a) * c.r);
      c.mesh.lookAt(Math.cos(a + 0.1) * c.r, Math.sin((a + 0.1) * 1.4) * 3.5 + 1.5, Math.sin(a + 0.1) * c.r);
    });

    if (chromaticPass) {
      chromaticPass.uniforms.uTime.value = t;
      const targetShift = keysHeld.has('shift') && flightMode ? 0.0055 : 0.0008;
      chromaticPass.uniforms.uShift.value += (targetShift - chromaticPass.uniforms.uShift.value) * 0.1;
    }

    if (flightMode) {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();
      const warp = keysHeld.has('shift');
      const speed = (warp ? 14 : 6.2) * dt;
      let moved = false;

      if (keysHeld.has('w')) { camera.position.addScaledVector(dir, speed); moved = true; }
      if (keysHeld.has('s')) { camera.position.addScaledVector(dir, -speed); moved = true; }
      if (keysHeld.has('a')) { camera.position.addScaledVector(right, -speed); moved = true; }
      if (keysHeld.has('d')) { camera.position.addScaledVector(right, speed); moved = true; }
      if (keysHeld.has('e')) { camera.position.y += speed * 0.7; moved = true; }
      if (keysHeld.has('q')) { camera.position.y -= speed * 0.7; moved = true; }

      if (moved && controls) {
        controls.target.copy(camera.position).addScaledVector(dir, 6.0);
      }
      const targetFov = warp && moved ? 72 : 52;
      if (Math.abs(camera.fov - targetFov) > 0.15) {
        camera.fov += (targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }

      if (bearingEl) {
        const heading = Math.round(((Math.atan2(dir.x, -dir.z) * 180) / Math.PI + 360) % 360);
        bearingEl.textContent = `HDG ${String(heading).padStart(3, '0')}° · ALT ${(camera.position.y + 4).toFixed(1)}u`;
      }
      if (speedEl) {
        speedEl.textContent = warp && moved ? 'WARP 2.4c' : moved ? 'CRUISE 1.0c' : 'HOVER 0.0c';
      }

      // Update Top-Down Minimap Radar
      if (radarCtx && radarCanvas) {
        const rw = radarCanvas.width;
        const rh = radarCanvas.height;
        radarCtx.clearRect(0, 0, rw, rh);
        radarCtx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
        radarCtx.beginPath();
        radarCtx.arc(rw / 2, rh / 2, rw * 0.42, 0, Math.PI * 2);
        radarCtx.arc(rw / 2, rh / 2, rw * 0.22, 0, Math.PI * 2);
        radarCtx.stroke();

        // Draw monoliths
        (obs.monolithNodes || []).forEach((n, idx) => {
          const obj = n.group || n.mesh;
          if (!obj) return;
          const wp = new THREE.Vector3();
          obj.getWorldPosition(wp);
          const rx = rw / 2 + wp.x * 4.5;
          const ry = rh / 2 + wp.z * 4.5;
          radarCtx.fillStyle = idx === targetLockIdx ? '#fbbf24' : '#10b981';
          radarCtx.beginPath();
          radarCtx.arc(rx, ry, idx === targetLockIdx ? 4.2 : 2.8, 0, Math.PI * 2);
          radarCtx.fill();
        });

        // Draw camera marker + forward vector
        const cx = Math.max(8, Math.min(rw - 8, rw / 2 + camera.position.x * 3.8));
        const cy = Math.max(8, Math.min(rh - 8, rh / 2 + camera.position.z * 3.8));
        radarCtx.fillStyle = '#38bdf8';
        radarCtx.beginPath();
        radarCtx.arc(cx, cy, 4, 0, Math.PI * 2);
        radarCtx.fill();
        radarCtx.strokeStyle = '#38bdf8';
        radarCtx.beginPath();
        radarCtx.moveTo(cx, cy);
        radarCtx.lineTo(cx + dir.x * 16, cy + dir.z * 16);
        radarCtx.stroke();
      }
    }
  }
  requestAnimationFrame(tickFlightAndShaders);
}
