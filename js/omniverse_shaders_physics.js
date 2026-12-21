import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Mulberry32 deterministic seeded PRNG (?seed=42)
function makePRNG(seedVal) {
  let a = seedVal >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OmniverseLensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uMode: { value: 0 }, // 0=normal, 1=thermal, 2=blueprint, 3=retro-crt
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
    uniform int uMode;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec2 uv = vUv;
      if (uMode == 3) {
        uv = floor(uv * vec2(320.0, 180.0)) / vec2(320.0, 180.0);
      }
      vec4 tex = texture2D(tDiffuse, uv);
      if (uMode == 0) {
        gl_FragColor = tex;
        return;
      }
      float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      if (uMode == 1) {
        // Thermal FLIR palette
        vec3 cold = vec3(0.05, 0.04, 0.35);
        vec3 mid = vec3(0.88, 0.18, 0.42);
        vec3 hot = vec3(1.0, 0.94, 0.42);
        vec3 col = luma < 0.45 ? mix(cold, mid, luma / 0.45) : mix(mid, hot, (luma - 0.45) / 0.55);
        gl_FragColor = vec4(col, 1.0);
      } else if (uMode == 2) {
        // Blueprint cyanotype
        float edge = clamp(luma * 2.1, 0.0, 1.0);
        vec3 col = mix(vec3(0.02, 0.11, 0.32), vec3(0.82, 0.95, 1.0), edge);
        gl_FragColor = vec4(col, 1.0);
      } else {
        // Retro phosphor vignette
        float scan = 0.85 + 0.15 * sin(vUv.y * 480.0 + uTime * 4.0);
        gl_FragColor = vec4(tex.rgb * vec3(0.75, 1.08, 0.85) * scan, 1.0);
      }
    }
  `
};

export function initOmniverseShadersPhysics(obs) {
  if (!obs || !obs.scene || !obs.camera || !obs.renderer) return;
  const { scene, camera, controls, composer, renderer, holoGroup, monolithNodes, formations } = obs;

  const urlParams = new URLSearchParams(window.location.search);
  const seedRaw = parseInt(urlParams.get('seed') || '3000', 10);
  const rand = makePRNG(Number.isFinite(seedRaw) ? seedRaw : 3000);

  // 1. Custom Switchable GLSL Lens Pass (Standard / Thermal / Blueprint / Retro)
  let lensPass = null;
  if (composer?.addPass) {
    try {
      lensPass = new ShaderPass(OmniverseLensShader);
      composer.addPass(lensPass);
    } catch {}
  }

  // 2. Append 5 Mathematical Formations (5..9) to obs.formations
  if (Array.isArray(formations) && formations.length === 5) {
    const P_COUNT = Math.floor((formations[0]?.length || 7200) / 3);
    const fLorenz = [];
    const fMobius = [];
    const fKlein = [];
    const fKnot = [];
    const fFractal = [];

    // Lorenz RK4 integration
    let lx = 0.1, ly = 0, lz = 0;
    const dt = 0.0065;
    for (let i = 0; i < P_COUNT; i++) {
      const dx = 10 * (ly - lx);
      const dy = lx * (28 - lz) - ly;
      const dz = lx * ly - (8 / 3) * lz;
      lx += dx * dt;
      ly += dy * dt;
      lz += dz * dt;
      fLorenz.push(lx * 0.24, (lz - 24) * 0.22, ly * 0.24);

      const u = (i / P_COUNT) * Math.PI * 2;
      const v = ((i % 24) / 24 - 0.5) * 2.1;
      const half = u / 2;
      const mr = 4.6 + v * Math.cos(half);
      fMobius.push(mr * Math.cos(u), v * Math.sin(half) * 1.4, mr * Math.sin(u));

      const ku = (i / P_COUNT) * Math.PI * 2;
      const kv = ((i % 32) / 32) * Math.PI * 2;
      const kr = 3.1 + Math.cos(ku / 2) * Math.sin(kv) - Math.sin(ku / 2) * Math.sin(2 * kv);
      fKlein.push(kr * Math.cos(ku) * 1.1, (Math.sin(ku / 2) * Math.sin(kv) + Math.cos(ku / 2) * Math.sin(2 * kv)) * 1.6, kr * Math.sin(ku) * 1.1);

      const kt = (i / P_COUNT) * Math.PI * 2;
      const p = 3, q = 5;
      const rKnot = 4.0 + 1.5 * Math.cos(q * kt);
      fKnot.push(rKnot * Math.cos(p * kt), 1.6 * Math.sin(q * kt), rKnot * Math.sin(p * kt));
    }

    // Sierpinski Tetrahedron IFS
    const corners = [
      [0, 5.2, 0],
      [-5.2, -3.4, 4.4],
      [5.2, -3.4, 4.4],
      [0, -3.4, -5.0]
    ];
    let sx = 0, sy = 0, sz = 0;
    for (let i = 0; i < P_COUNT; i++) {
      const c = corners[Math.floor(rand() * 4)];
      sx = (sx + c[0]) * 0.5;
      sy = (sy + c[1]) * 0.5;
      sz = (sz + c[2]) * 0.5;
      fFractal.push(sx, sy, sz);
    }

    formations.push(fLorenz, fMobius, fKlein, fKnot, fFractal);
  }

  // 3. Catmull-Rom Energy Conduits Linking Flagships + Animated Data Packet Beads + Reynolds Boids
  const conduitGroup = new THREE.Group();
  const conduitPackets = [];
  if (monolithNodes && monolithNodes.length >= 3) {
    const pts = monolithNodes.map((n, i) => {
      const ang = typeof n.baseAngle === 'number' ? n.baseAngle : (i / monolithNodes.length) * Math.PI * 2;
      const rad = 6.2;
      return new THREE.Vector3(Math.cos(ang) * rad, 1.8 + (i % 2) * 0.4, Math.sin(ang) * rad);
    });
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 96, 0.025, 6, true),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.3 })
    );
    conduitGroup.add(tube);

    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x10b981 : 0xfbbf24 })
      );
      conduitGroup.add(bead);
      conduitPackets.push({ mesh: bead, curve, phase: i / 6 });
    }
    scene.add(conduitGroup);
  }

  // Boids sub-swarm (84 crystal gliders)
  const BOIDS = 84;
  const boidPos = new Float32Array(BOIDS * 3);
  const boids = Array.from({ length: BOIDS }, (_, i) => {
    const ang = (i / BOIDS) * Math.PI * 2;
    const rad = 5.2 + rand() * 3.5;
    boidPos[i * 3] = Math.cos(ang) * rad;
    boidPos[i * 3 + 1] = (rand() - 0.5) * 3;
    boidPos[i * 3 + 2] = Math.sin(ang) * rad;
    return {
      vx: -Math.sin(ang) * 0.04,
      vy: (rand() - 0.5) * 0.02,
      vz: Math.cos(ang) * 0.04
    };
  });
  const boidGeo = new THREE.BufferGeometry();
  boidGeo.setAttribute('position', new THREE.BufferAttribute(boidPos, 3));
  const boidCloud = new THREE.Points(
    boidGeo,
    new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.08, transparent: true, opacity: 0.72 })
  );
  scene.add(boidCloud);

  // 4. Spatial HUD Avionics: Screen-Space Brackets, Autopilot Spline Tour, Freeze-Time [K], Ghost HUD [Shift+H], 4K PNG [Ctrl+Shift+S], Gamepad Flight
  const bracketsEl = document.getElementById('monolith-brackets');
  const horizonSvg = document.getElementById('flight-horizon-line');
  const rangeEl = document.getElementById('flight-range-readout');
  const autopilotBanner = document.getElementById('autopilot-caption');
  const gpuProbeEl = document.getElementById('hud-gpu-probe');

  let autopilot = false;
  let autopilotT = 0;
  let freezeTime = false;
  let ghostHud = false;
  let currentShaderMode = 0;

  if (gpuProbeEl) {
    gpuProbeEl.textContent = navigator.gpu ? 'WebGL2 + WebGPU' : 'WebGL2 Active';
  }

  function setShaderMode(modeName) {
    const map = { standard: 0, normal: 0, reset: 0, thermal: 1, blueprint: 2, retro: 3 };
    const idx = map[(modeName || '').toLowerCase()] ?? 0;
    currentShaderMode = idx;
    if (lensPass) lensPass.uniforms.uMode.value = idx;
    const names = ['Standard Bloom', 'Thermal FLIR', 'Blueprint Cyanotype', 'Retro CRT'];
    obs.showCoreToast?.(`Lens Shader -> ${names[idx]}`);
    return names[idx];
  }

  function setAutopilot(on) {
    autopilot = Boolean(on);
    document.getElementById('autopilot-btn')?.classList.toggle('btn-active-pill', autopilot);
    autopilotBanner?.classList.toggle('hidden', !autopilot);
    if (autopilot && !obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
    obs.showCoreToast?.(autopilot ? 'Autopilot Spline Tour ENGAGED' : 'Autopilot Disengaged');
  }

  function capture4KSnapshot() {
    try {
      composer?.render?.();
      const url = renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `observatory_omniverse_${Date.now()}.png`;
      a.click();
      obs.showCoreToast?.('WebGL Snapshot PNG Saved');
    } catch {
      obs.showCoreToast?.('Snapshot blocked by canvas state');
    }
  }

  document.getElementById('autopilot-btn')?.addEventListener('click', () => setAutopilot(!autopilot));
  document.getElementById('capture-webgl-btn')?.addEventListener('click', capture4KSnapshot);
  document.getElementById('lens-shader-select')?.addEventListener('change', (e) => setShaderMode(e.target.value));

  // Click on Tactical Minimap Radar to swing camera smoothly toward clicked sector
  document.getElementById('flight-radar')?.addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const nz = (e.clientY - r.top) / r.height - 0.5;
    if (controls) controls.target.set(nx * 24, 0.5, nz * 24);
    obs.playCyberTone?.(780, 0.04);
  });

  // Gamepad API Dual-Stick Flight Support
  let activeGamepad = null;
  window.addEventListener('gamepadconnected', (e) => {
    activeGamepad = e.gamepad.index;
    obs.showCoreToast?.(`🎮 Controller Connected: ${e.gamepad.id.slice(0, 28)}`);
  });
  window.addEventListener('gamepaddisconnected', () => {
    activeGamepad = null;
  });

  // Hotkeys: K = Freeze Physics, Shift+H = HUD Ghost Mode, Ctrl+Shift+S = Snapshot
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (k === 'k' && !e.ctrlKey && !e.metaKey) {
      freezeTime = !freezeTime;
      obs.showCoreToast?.(freezeTime ? 'Time-Lock Freeze ON [K]' : 'Physics Resumed');
    } else if (k === 'h' && e.shiftKey) {
      ghostHud = !ghostHud;
      document.body.classList.toggle('hud-ghost-mode', ghostHud);
      obs.showCoreToast?.(ghostHud ? 'Pure Void Ghost HUD ON [Shift+H]' : 'HUD Restored');
    } else if (k === 's' && e.ctrlKey && e.shiftKey) {
      e.preventDefault();
      capture4KSnapshot();
    }
  });

  // PID Frame-Budget Governor & Telemetry Update
  let smoothedFt = 16.6;
  let lastNow = performance.now();
  const tourCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 2.5, 13),
      new THREE.Vector3(9.5, 3.8, 7),
      new THREE.Vector3(7.5, 1.4, -8.5),
      new THREE.Vector3(-8.5, 4.2, -7.5),
      new THREE.Vector3(-10, 2.0, 5.5)
    ],
    true
  );
  const projVec = new THREE.Vector3();
  const tourNotes = [
    'WAYPOINT 01 // GA4 Clickstream & 92.38% BigQuery Pruning',
    'WAYPOINT 02 // Synthea Clinical Care-Gap Cockpit',
    'WAYPOINT 03 // Banking NIM +200bps ALM Stress Engine',
    'WAYPOINT 04 // Hillstrom CUPED 48.8% Variance Cut',
    'WAYPOINT 05 // 18-File Control-Total R1–R6 MIS Gate'
  ];

  // Build Screen-Space Brackets once
  const bracketNodes = (monolithNodes || []).map((n, idx) => {
    if (!bracketsEl) return null;
    const div = document.createElement('div');
    div.className = 'omni-bracket';
    div.innerHTML = `<span>[0${idx + 1}]</span> ${n.flagship?.title?.split(' ')[0] || 'NODE'}`;
    bracketsEl.appendChild(div);
    return { div, node: n };
  }).filter(Boolean);

  function frameTick(now) {
    requestAnimationFrame(frameTick);
    const rawDt = Math.max(0, Math.min(80, now - lastNow));
    lastNow = Math.max(lastNow, now);
    smoothedFt += (rawDt - smoothedFt) * 0.08;

    // Gentle PID DPR tuning
    if (smoothedFt > 34 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1);
    }

    if (lensPass) lensPass.uniforms.uTime.value = now * 0.001;

    if (!freezeTime) {
      const dt = Math.max(0, Math.min(0.05, rawDt * 0.001));
      // Animate Conduit Packets
      conduitPackets.forEach((p) => {
        p.phase = ((p.phase + dt * 0.14) % 1 + 1) % 1;
        p.curve.getPointAt(Math.max(0, Math.min(0.9999, p.phase)), p.mesh.position);
      });

      // Animate Boids Swarm
      const bArr = boidGeo.attributes.position.array;
      for (let i = 0; i < BOIDS; i++) {
        const ix = i * 3;
        const x = bArr[ix], y = bArr[ix + 1], z = bArr[ix + 2];
        const dist = Math.hypot(x, y, z) || 1;
        const pull = (6.8 - dist) * 0.0025;
        boids[i].vx += (x / dist) * pull - z * 0.0005;
        boids[i].vy += (-y) * 0.0015;
        boids[i].vz += (z / dist) * pull + x * 0.0005;
        const spd = Math.hypot(boids[i].vx, boids[i].vy, boids[i].vz) || 1;
        const cap = 0.065;
        if (spd > cap) {
          boids[i].vx = (boids[i].vx / spd) * cap;
          boids[i].vy = (boids[i].vy / spd) * cap;
          boids[i].vz = (boids[i].vz / spd) * cap;
        }
        bArr[ix] += boids[i].vx;
        bArr[ix + 1] += boids[i].vy;
        bArr[ix + 2] += boids[i].vz;
      }
      boidGeo.attributes.position.needsUpdate = true;
    }

    // Autopilot Spline Camera Tour
    if (autopilot && obs.isFreeOrbit?.()) {
      autopilotT = ((autopilotT + 0.0012) % 1 + 1) % 1;
      const pos = tourCurve.getPointAt(Math.max(0, Math.min(0.9999, autopilotT)));
      camera.position.lerp(pos, 0.08);
      if (controls) controls.target.lerp(new THREE.Vector3(0, 0.4, 0), 0.1);
      if (autopilotBanner) {
        const ni = Math.floor(autopilotT * tourNotes.length) % tourNotes.length;
        autopilotBanner.textContent = tourNotes[ni];
      }
    }

    // Gamepad Dual-Stick Polling
    if (activeGamepad !== null) {
      const gp = navigator.getGamepads?.()[activeGamepad];
      if (gp && gp.axes.length >= 2) {
        const dead = (v) => (Math.abs(v) > 0.14 ? v : 0);
        const ax0 = dead(gp.axes[0]), ax1 = dead(gp.axes[1]);
        if (ax0 || ax1) {
          const dir = new THREE.Vector3();
          camera.getWorldDirection(dir);
          const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();
          camera.position.addScaledVector(dir, -ax1 * 0.25);
          camera.position.addScaledVector(right, ax0 * 0.25);
          if (controls) controls.target.copy(camera.position).addScaledVector(dir, 5.5);
        }
        if (gp.buttons[0]?.pressed) obs.triggerShockwave?.(1.1);
      }
    }

    // Artificial Horizon & Draw-Call Telemetry & Projected Screen-Space Monolith Brackets
    if (horizonSvg && document.body.classList.contains('flight-mode')) {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const pitchDeg = Math.asin(Math.max(-1, Math.min(1, dir.y))) * 40;
      horizonSvg.setAttribute('transform', `translate(0, ${pitchDeg.toFixed(1)})`);
      if (rangeEl) {
        const rDist = camera.position.length().toFixed(2);
        rangeEl.textContent = `CORE RNG ${rDist} AU · DRAW ${renderer.info?.render?.calls || 0}`;
      }
    }

    if (bracketsEl) {
      const showBrackets = obs.isFreeOrbit?.() && !ghostHud;
      bracketsEl.classList.toggle('hidden', !showBrackets);
      if (showBrackets) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        bracketNodes.forEach(({ div, node }) => {
          const obj = node.group || node.mesh;
          if (!obj) return;
          obj.getWorldPosition(projVec);
          projVec.y += 1.9;
          projVec.project(camera);
          const visible = projVec.z > 0 && projVec.z < 1 && Math.abs(projVec.x) < 0.92 && Math.abs(projVec.y) < 0.88;
          div.style.display = visible ? 'block' : 'none';
          if (visible) {
            div.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
            div.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
          }
        });
      }
    }
  }
  requestAnimationFrame(frameTick);

  obs.omniverseShaders = {
    setShaderMode,
    setAutopilot,
    capture4KSnapshot,
    setFreezeTime: (v) => { freezeTime = Boolean(v); },
    getStats: () => ({
      calls: renderer.info?.render?.calls || 0,
      triangles: renderer.info?.render?.triangles || 0,
      frameMs: smoothedFt.toFixed(1),
      shaderMode: currentShaderMode,
      formationsCount: formations?.length || 5
    })
  };
}
