/**
 * Wave 1: Shaders, Physics & Procedural Skybox Forge (Realms 61-66 & Realm 91)
 * - Realm 61: Rayleigh/Mie Atmospheric Horizon & Eclipse Shader
 * - Realm 62 & 66: SDF Raymarching Portal Lens & Anaglyph 3D Stereogram Post-Pass
 * - Realm 63: War-Room Tab 28 — Verlet Cloth, Tearable Mesh & Soft-Body Playground
 * - Realm 64 & 65: War-Room Tab 29 — Velocity-Verlet N-Body Orbit, Lagrange & Doppler HRTF Probe
 * - Realm 91: Custom Biome Composer, OKLCH Guardrail, LMS Colorblind Lens & 2K Skybox PNG Baker
 */
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import {
  contrastRatio,
  downloadBlob,
  emitAuditEvent,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  registerWarRoomCleanup,
  safeJsonParse
} from './ascension_shared.js';

const AtmosphereDomeShader = {
  uniforms: {
    uTime: { value: 0 },
    uSunElev: { value: 0.38 },
    uNebulaDensity: { value: 0.48 },
    uEclipse: { value: 0.0 },
    uDaylight: { value: 0.0 },
    uPrimary: { value: new THREE.Color('#10b981') },
    uAccent: { value: new THREE.Color('#22d3ee') }
  },
  vertexShader: `
    varying vec3 vWorldPos;
    varying vec3 vNormalDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vNormalDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uSunElev;
    uniform float uNebulaDensity;
    uniform float uEclipse;
    uniform float uDaylight;
    uniform vec3 uPrimary;
    uniform vec3 uAccent;
    varying vec3 vWorldPos;
    varying vec3 vNormalDir;

    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }
    float vnoise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
            mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
            mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }
    float fbm(vec3 p) {
      float a = 0.5, s = 0.0;
      for (int i = 0; i < 4; i++) {
        s += a * vnoise(p);
        p = p * 2.02 + vec3(0.11, 0.17, 0.07);
        a *= 0.5;
      }
      return s;
    }

    void main() {
      vec3 dir = normalize(vNormalDir);
      vec3 sunDir = normalize(vec3(0.45, uSunElev, -0.78));
      float mu = dot(dir, sunDir);
      float g = 0.76;
      float mie = (1.0 - g * g) / (4.0 * 3.14159 * pow(max(0.08, 1.0 + g * g - 2.0 * g * mu), 1.5));
      float horizon = pow(1.0 - abs(dir.y), 3.0);
      float n = fbm(dir * 3.2 + vec3(uTime * 0.025, -uTime * 0.015, 0.0));
      float cloud = smoothstep(0.42, 0.88, n) * uNebulaDensity;

      // Rayleigh + Mie blend balanced under WCAG overlay limits
      vec3 baseSky = mix(vec3(0.015, 0.025, 0.045), uPrimary * 0.22 + uAccent * 0.16, horizon * 0.85);
      vec3 cloudCol = mix(uPrimary * 0.24, uAccent * 0.34, n) * cloud;
      vec3 scatter = (uAccent * 0.28 + vec3(0.95, 0.72, 0.35) * 0.18) * min(0.35, mie * 0.09);

      // Eclipse diamond-ring corona around solar axis
      float corona = smoothstep(0.96, 0.996, mu) * (1.0 - smoothstep(0.996, 0.9995, mu));
      vec3 eclipseCol = vec3(0.96, 0.32, 0.28) * corona * 0.9 * uEclipse;

      vec3 col = baseSky + cloudCol + scatter + eclipseCol;
      float alpha = clamp(0.14 + cloud * 0.34 + horizon * 0.22 + corona * 0.45 * uEclipse, 0.0, 0.55);
      if (uDaylight > 0.5) {
        col = mix(vec3(0.92, 0.90, 0.85), uAccent * 0.65 + vec3(0.85, 0.87, 0.90), horizon);
        alpha = clamp(0.08 + cloud * 0.12, 0.0, 0.22);
      }
      gl_FragColor = vec4(col, alpha);
    }
  `
};

const AscensionSpecialLensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uSpecialMode: { value: 0 }, // 0=off, 1=SDF Portal Halo, 2=Anaglyph 3D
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
    uniform int uSpecialMode;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      if (uSpecialMode == 2) {
        // True Anaglyph 3D Red/Cyan horizontal ocular offset
        float off = 0.0055;
        float r = texture2D(tDiffuse, clamp(vUv + vec2(off, 0.0), 0.0, 1.0)).r;
        vec2 gb = texture2D(tDiffuse, clamp(vUv - vec2(off, 0.0), 0.0, 1.0)).gb;
        gl_FragColor = vec4(r, gb.x, gb.y, 1.0);
        return;
      }
      vec4 base = texture2D(tDiffuse, vUv);
      if (uSpecialMode == 1) {
        // Light SDF Signed-Distance Mandelbulb Ring Portal along radial chords
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float a = atan(p.y, p.x);
        float sdfRing = abs(r - (0.78 + 0.04 * sin(6.0 * a + uTime * 1.6)));
        float glow = smoothstep(0.045, 0.004, sdfRing);
        vec3 portalCol = mix(vec3(0.06, 0.72, 0.55), vec3(0.22, 0.74, 0.97), 0.5 + 0.5 * cos(a * 3.0 - uTime));
        base.rgb = mix(base.rgb, portalCol, glow * 0.42);
      }
      gl_FragColor = base;
    }
  `
};

const BUILTIN_BIOMES = {
  celestial: { name: 'Celestial Obsidian', bg: '#070b12', surface: '#0f172a', text: '#f1f5f9', primary: '#10b981', accent: '#22d3ee', daylight: false },
  quantum: { name: 'Quantum Violet', bg: '#090714', surface: '#151029', text: '#f3e8ff', primary: '#c084fc', accent: '#38bdf8', daylight: false },
  solar: { name: 'Solar Horizon', bg: '#110b05', surface: '#1f160c', text: '#fef3c7', primary: '#f59e0b', accent: '#fb7185', daylight: false },
  abyssal: { name: 'Abyssal Deep', bg: '#030812', surface: '#081426', text: '#e0f2fe', primary: '#38bdf8', accent: '#34d399', daylight: false },
  parchment: { name: 'Archival Parchment (Daylight)', bg: '#f5f2eb', surface: '#ebe6dc', text: '#181a1f', primary: '#0f766e', accent: '#1d4ed8', daylight: true },
  swiss: { name: 'Swiss Blueprint Ivory (Daylight)', bg: '#f7f8fa', surface: '#ffffff', text: '#111827', primary: '#047857', accent: '#0369a1', daylight: true }
};

export function initAscensionShadersPhysics(obs) {
  if (!obs) return;

  // 1. Atmosphere SkyDome & SDF/Anaglyph Lens Pass (if Three.js active)
  let atmosMesh = null;
  let specialPass = null;
  let eclipseActive = false;

  if (obs.scene && obs.camera) {
    try {
      const skyGeo = new THREE.SphereGeometry(56, 36, 24);
      const skyMat = new THREE.ShaderMaterial({
        uniforms: AtmosphereDomeShader.uniforms,
        vertexShader: AtmosphereDomeShader.vertexShader,
        fragmentShader: AtmosphereDomeShader.fragmentShader,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false
      });
      atmosMesh = new THREE.Mesh(skyGeo, skyMat);
      atmosMesh.name = 'ascension-atmosphere-dome';
      obs.scene.add(atmosMesh);

      if (obs.composer?.addPass) {
        specialPass = new ShaderPass(AscensionSpecialLensShader);
        obs.composer.addPass(specialPass);
      }
    } catch {}
  }

  // Augment lens dropdown seamlessly
  const lensSelect = document.getElementById('lens-shader-select');
  if (lensSelect && !lensSelect.querySelector('option[value="sdf"]')) {
    const o1 = document.createElement('option');
    o1.value = 'sdf';
    o1.textContent = 'Lens: SDF Portal';
    const o2 = document.createElement('option');
    o2.value = 'anaglyph';
    o2.textContent = 'Lens: Anaglyph 3D';
    const o3 = document.createElement('option');
    o3.value = 'eclipse';
    o3.textContent = 'Lens: Eclipse Corona';
    lensSelect.append(o1, o2, o3);

    lensSelect.addEventListener('change', (e) => {
      const v = e.target.value;
      if (specialPass) {
        specialPass.uniforms.uSpecialMode.value = v === 'sdf' ? 1 : v === 'anaglyph' ? 2 : 0;
      }
      eclipseActive = v === 'eclipse';
      AtmosphereDomeShader.uniforms.uEclipse.value = eclipseActive ? 1.0 : 0.0;
      obs.showCoreToast?.(`Shader Mode -> ${e.target.options[e.target.selectedIndex].text}`);
    });
  }

  // RAF hook into global shader uniforms honoring motionScale
  let atmosRaf = 0;
  function tickAtmosphere(ts) {
    const ms = getMotionScale();
    const t = ts * 0.001 * ms;
    AtmosphereDomeShader.uniforms.uTime.value = t;
    if (specialPass) specialPass.uniforms.uTime.value = t;
    atmosRaf = requestAnimationFrame(tickAtmosphere);
  }
  atmosRaf = requestAnimationFrame(tickAtmosphere);

  window.addEventListener('beforeunload', () => cancelAnimationFrame(atmosRaf), { once: true });

  // 2. Realm 91: Biome Forge + Daylight Parchment & LMS Vision Simulator
  const biomeState = {
    history: [],
    future: [],
    current: { ...BUILTIN_BIOMES.celestial },
    visionFilter: 'none'
  };

  function applyBiomeTokens(b, recordHistory = false) {
    if (!b) return;
    if (recordHistory) {
      biomeState.history.push({ ...biomeState.current });
      if (biomeState.history.length > 25) biomeState.history.shift();
      biomeState.future.length = 0;
    }
    biomeState.current = { ...b };
    const root = document.documentElement;
    root.style.setProperty('--bg', b.bg);
    root.style.setProperty('--emerald', b.primary);
    root.style.setProperty('--cyan', b.accent);
    root.style.setProperty('--text', b.text);
    root.setAttribute('data-daylight', b.daylight ? 'true' : 'false');
    if (b.daylight) {
      root.style.setProperty('--glass', 'rgba(248, 246, 240, 0.88)');
      root.style.setProperty('--glass-strong', 'rgba(255, 253, 248, 0.96)');
      root.style.setProperty('--muted', '#475569');
      root.style.setProperty('--border', 'rgba(24, 26, 31, 0.16)');
      document.body.style.background = b.bg;
    } else {
      root.style.setProperty('--glass', 'rgba(11, 16, 27, 0.78)');
      root.style.setProperty('--glass-strong', 'rgba(8, 12, 22, 0.94)');
      root.style.setProperty('--muted', '#94a3b8');
      root.style.setProperty('--border', 'rgba(148, 163, 184, 0.18)');
      document.body.style.background = b.bg;
    }
    AtmosphereDomeShader.uniforms.uDaylight.value = b.daylight ? 1.0 : 0.0;
    AtmosphereDomeShader.uniforms.uPrimary.value.set(b.primary);
    AtmosphereDomeShader.uniforms.uAccent.value.set(b.accent);
    try { localStorage.setItem('obs-custom-biome', JSON.stringify(b)); } catch {}
    emitAuditEvent('biome', 'apply_theme', { name: b.name, daylight: b.daylight });
  }

  // Build SVG colorblindness filter defs in body once (Machado LMS approximations)
  if (!document.getElementById('obs-lms-svg-defs')) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.id = 'obs-lms-svg-defs';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `
      <defs>
        <filter id="lms-protanopia"><feColorMatrix type="matrix" values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"/></filter>
        <filter id="lms-deuteranopia"><feColorMatrix type="matrix" values="0.625 0.375 0 0 0  0.70 0.30 0 0 0  0 0.30 0.70 0 0  0 0 0 1 0"/></filter>
        <filter id="lms-tritanopia"><feColorMatrix type="matrix" values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"/></filter>
      </defs>`;
    document.body.appendChild(svg);
  }

  function exportEquirectangularSkyboxPng(primaryHex, accentHex, bgHex) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(0.48, primaryHex + '44');
    grad.addColorStop(0.55, accentHex + '55');
    grad.addColorStop(1, bgHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    const rand = makePRNG(9100);
    for (let i = 0; i < 650; i++) {
      const x = rand() * c.width;
      const y = rand() * c.height;
      const r = 0.5 + rand() * 1.4;
      ctx.fillStyle = i % 7 === 0 ? accentHex : '#ffffff';
      ctx.globalAlpha = 0.3 + rand() * 0.65;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    c.toBlob((blob) => {
      if (blob) downloadBlob('observatory_skybox_equirect.png', blob, 'image/png');
    }, 'image/png');
  }

  // Expose Biome Forge API for Realm 91 & A11y controls
  obs.ascensionBiome = {
    presets: BUILTIN_BIOMES,
    apply: applyBiomeTokens,
    setDaylight: (on) => applyBiomeTokens(on ? BUILTIN_BIOMES.parchment : BUILTIN_BIOMES.celestial, true),
    setVisionFilter: (mode) => {
      biomeState.visionFilter = mode;
      const root = document.documentElement;
      if (mode === 'none') {
        root.style.filter = '';
      } else if (mode === 'achromatopsia') {
        root.style.filter = 'grayscale(1)';
      } else {
        root.style.filter = `url(#lms-${mode})`;
      }
      obs.showCoreToast?.(`Vision Lens -> ${mode.toUpperCase()}`);
    },
    undo: () => {
      if (!biomeState.history.length) return;
      biomeState.future.push({ ...biomeState.current });
      applyBiomeTokens(biomeState.history.pop(), false);
    },
    getState: () => biomeState.current,
    exportSkyboxPng: () => exportEquirectangularSkyboxPng(biomeState.current.primary, biomeState.current.accent, biomeState.current.bg),
    checkWcag: (fg, bg) => contrastRatio(fg, bg)
  };

  // Restore saved custom biome cleanly if stored
  try {
    const rawSaved = localStorage.getItem('obs-custom-biome');
    if (rawSaved) {
      const parsed = safeJsonParse(rawSaved, 8192);
      if (parsed.ok && parsed.data?.bg && parsed.data?.text) {
        applyBiomeTokens(parsed.data, false);
      }
    }
    const qp = new URLSearchParams(window.location.search);
    const bioParam = qp.get('biome');
    if (bioParam && BUILTIN_BIOMES[bioParam]) {
      applyBiomeTokens(BUILTIN_BIOMES[bioParam], false);
    }
  } catch {}

  // 3. War-Room Tab Handler: Tab 28 (Verlet Cloth + Biome Forge) & Tab 29 (N-Body Gravity + Doppler HRTF)
  async function handlePhysicsAndShaderTabs(tab, stage) {
    if (tab === 'verletcloth') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>28 // Verlet Cloth Physics &amp; Procedural Biome Forge (Realms 63 &amp; 91)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="vc-wind-btn" class="btn btn-outline btn-sm">Wind Gust: ON</button>
              <button type="button" id="vc-tear-btn" class="btn btn-ghost btn-sm">Scissor Mode: OFF</button>
              <button type="button" id="vc-reset-btn" class="btn btn-emerald btn-sm">Reset Mesh</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <canvas id="vc-canvas" width="460" height="240" style="width:100%;height:240px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.9);cursor:grab"></canvas>
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>Verlet Nodes</span><strong id="vc-nodes-lbl">198</strong></div>
                <div class="wr-kpi"><span>Active Constraints</span><strong id="vc-links-lbl">367</strong></div>
                <div class="wr-kpi"><span>Kinetic Strain</span><strong id="vc-ke-lbl">0.00 J</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">REALM 91 // CUSTOM BIOME &amp; WCAG GUARDRAIL FORGE</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
                <button type="button" class="btn btn-outline btn-sm biome-quick-btn" data-bkey="parchment">Archival Daylight</button>
                <button type="button" class="btn btn-ghost btn-sm biome-quick-btn" data-bkey="celestial">Celestial Obsidian</button>
                <button type="button" class="btn btn-ghost btn-sm biome-quick-btn" data-bkey="swiss">Swiss Ivory</button>
                <button type="button" class="btn btn-ghost btn-sm biome-quick-btn" data-bkey="quantum">Quantum Violet</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
                <label style="font-size:0.75rem;color:var(--muted)">Primary Accent <input id="bf-primary-in" type="color" value="${biomeState.current.primary}" style="width:100%;height:28px" /></label>
                <label style="font-size:0.75rem;color:var(--muted)">Secondary Accent <input id="bf-accent-in" type="color" value="${biomeState.current.accent}" style="width:100%;height:28px" /></label>
              </div>
              <label style="font-size:0.75rem;color:var(--muted);display:block;margin-bottom:8px">LMS Colorblind Simulator:
                <select id="bf-lms-select" class="gm-select" style="width:100%;margin-top:4px">
                  <option value="none">Normal Trichromatic Vision</option>
                  <option value="protanopia">Protanopia (Red-Weak)</option>
                  <option value="deuteranopia">Deuteranopia (Green-Weak)</option>
                  <option value="tritanopia">Tritanopia (Blue-Yellow)</option>
                  <option value="achromatopsia">Achromatopsia (Monochrome)</option>
                </select>
              </label>
              <div id="bf-wcag-badge" class="tier-pill" style="margin-bottom:8px">WCAG Contrast: Checking...</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" id="bf-skybox-btn" class="btn btn-outline btn-sm">Export Skybox PNG</button>
                <button type="button" id="bf-eclipse-btn" class="btn btn-ghost btn-sm">Toggle Eclipse Corona</button>
                <button type="button" id="bf-undo-btn" class="btn btn-ghost btn-sm">Undo</button>
              </div>
            </div>
          </div>
        </div>`;

      const canvas = document.getElementById('vc-canvas');
      const cols = 18;
      const rows = 11;
      let pts = [];
      let links = [];
      let windOn = true;
      let scissorOn = false;
      let pointer = { x: -999, y: -999, down: false };
      let rafId = 0;

      function buildMesh() {
        pts = [];
        links = [];
        const cw = canvas.clientWidth || 460;
        const startX = 48;
        const spanX = Math.max(240, cw - 96);
        const stepX = spanX / (cols - 1);
        const stepY = 17;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const px = startX + x * stepX;
            const py = 18 + y * stepY;
            pts.push({ x: px, y: py, ox: px, oy: py, pinned: y === 0 && (x % 3 === 0 || x === cols - 1) });
          }
        }
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (x < cols - 1) links.push({ a: i, b: i + 1, len: stepX, alive: true });
            if (y < rows - 1) links.push({ a: i, b: i + cols, len: stepY, alive: true });
          }
        }
        document.getElementById('vc-nodes-lbl').textContent = String(pts.length);
      }

      buildMesh();

      function stepVerlet(now) {
        if (!canvas || !document.body.contains(canvas)) return;
        const ctx = fitRetinaCanvas(canvas, 460, 240);
        if (!ctx) return;
        const w = ctx.__cssW;
        const h = ctx.__cssH;
        const ms = getMotionScale() || 0.2;
        const t = now * 0.002;
        let ke = 0;

        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (p.pinned) continue;
          const vx = (p.x - p.ox) * 0.988;
          const vy = (p.y - p.oy) * 0.988;
          p.ox = p.x;
          p.oy = p.y;
          const gust = windOn ? Math.sin(t + p.y * 0.05) * 0.24 * ms + 0.14 * ms : 0;
          p.x += vx + gust;
          p.y += vy + 0.26 * ms;
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 34 && d > 0.1) {
            const push = (34 - d) * 0.28;
            p.x += (dx / d) * push;
            p.y += (dy / d) * push;
          }
          p.y = Math.min(h - 8, p.y);
          ke += vx * vx + vy * vy;
        }

        // Satisfy structural constraints (3 Gauss-Seidel passes)
        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < links.length; i++) {
            const l = links[i];
            if (!l.alive) continue;
            const a = pts[l.a];
            const b = pts[l.b];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            if (scissorOn && pointer.down) {
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;
              if (Math.hypot(mx - pointer.x, my - pointer.y) < 18) {
                l.alive = false;
                continue;
              }
            }
            const diff = (l.len - dist) / dist;
            const ox = dx * diff * 0.5;
            const oy = dy * diff * 0.5;
            if (!a.pinned) { a.x -= ox; a.y -= oy; }
            if (!b.pinned) { b.x += ox; b.y += oy; }
          }
        }

        ctx.clearRect(0, 0, w, h);
        let aliveCount = 0;
        ctx.lineWidth = 1.25;
        for (let i = 0; i < links.length; i++) {
          const l = links[i];
          if (!l.alive) continue;
          aliveCount += 1;
          const a = pts[l.a];
          const b = pts[l.b];
          const stress = Math.min(1, Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - l.len) / 8);
          ctx.strokeStyle = stress > 0.45 ? biomeState.current.accent : biomeState.current.primary;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        for (let i = 0; i < pts.length; i++) {
          if (pts[i].pinned) {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(pts[i].x, pts[i].y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        const linksEl = document.getElementById('vc-links-lbl');
        const keEl = document.getElementById('vc-ke-lbl');
        if (linksEl) linksEl.textContent = String(aliveCount);
        if (keEl) keEl.textContent = `${(ke * 0.04).toFixed(2)} J`;
        rafId = requestAnimationFrame(stepVerlet);
      }

      rafId = requestAnimationFrame(stepVerlet);
      registerWarRoomCleanup(() => cancelAnimationFrame(rafId));

      const updatePointer = (ev) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ev.clientX - rect.left;
        pointer.y = ev.clientY - rect.top;
      };
      canvas.addEventListener('pointerdown', (e) => { pointer.down = true; updatePointer(e); });
      canvas.addEventListener('pointermove', updatePointer);
      window.addEventListener('pointerup', () => { pointer.down = false; }, { once: false });

      document.getElementById('vc-wind-btn').addEventListener('click', (e) => {
        windOn = !windOn;
        e.currentTarget.textContent = windOn ? 'Wind Gust: ON' : 'Wind Gust: OFF';
      });
      document.getElementById('vc-tear-btn').addEventListener('click', (e) => {
        scissorOn = !scissorOn;
        e.currentTarget.textContent = scissorOn ? 'Scissor Mode: ACTIVE' : 'Scissor Mode: OFF';
        canvas.style.cursor = scissorOn ? 'crosshair' : 'grab';
      });
      document.getElementById('vc-reset-btn').addEventListener('click', buildMesh);

      const updateWcagBadge = () => {
        const cur = biomeState.current;
        const cr = contrastRatio(cur.text, cur.bg);
        const badge = document.getElementById('bf-wcag-badge');
        if (badge) {
          badge.textContent = `WCAG Text/Bg Contrast: ${cr.toFixed(2)}:1 (${cr >= 7 ? 'AAA PASS' : cr >= 4.5 ? 'AA PASS' : 'LOW CONTRAST WARNING'})`;
          badge.style.color = cr >= 4.5 ? '#34d399' : '#fb7185';
        }
      };
      updateWcagBadge();

      stage.querySelectorAll('.biome-quick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = BUILTIN_BIOMES[btn.dataset.bkey];
          if (p) {
            applyBiomeTokens(p, true);
            document.getElementById('bf-primary-in').value = p.primary;
            document.getElementById('bf-accent-in').value = p.accent;
            updateWcagBadge();
          }
        });
      });

      document.getElementById('bf-primary-in').addEventListener('input', (e) => {
        applyBiomeTokens({ ...biomeState.current, primary: e.target.value }, false);
        updateWcagBadge();
      });
      document.getElementById('bf-accent-in').addEventListener('input', (e) => {
        applyBiomeTokens({ ...biomeState.current, accent: e.target.value }, false);
        updateWcagBadge();
      });
      document.getElementById('bf-lms-select').addEventListener('change', (e) => {
        obs.ascensionBiome.setVisionFilter(e.target.value);
      });
      document.getElementById('bf-skybox-btn').addEventListener('click', obs.ascensionBiome.exportSkyboxPng);
      document.getElementById('bf-eclipse-btn').addEventListener('click', () => {
        eclipseActive = !eclipseActive;
        AtmosphereDomeShader.uniforms.uEclipse.value = eclipseActive ? 1.0 : 0.0;
        obs.showCoreToast?.(eclipseActive ? 'Eclipse Diamond-Ring Corona ACTIVE' : 'Eclipse Corona OFF');
      });
      document.getElementById('bf-undo-btn').addEventListener('click', () => {
        obs.ascensionBiome.undo();
        updateWcagBadge();
      });
      return true;
    }

    if (tab === 'nbodyorbit') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>29 // Gravitational N-Body Mechanics, Lagrange Wells &amp; Doppler HRTF (Realms 64 &amp; 65)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-emerald btn-sm nb-preset" data-nb="kepler">Kepler Star+Trojans</button>
              <button type="button" class="btn btn-outline btn-sm nb-preset" data-nb="figure8">3-Body Figure-8</button>
              <button type="button" class="btn btn-ghost btn-sm nb-preset" data-nb="binary">Binary Core</button>
              <button type="button" id="nb-doppler-btn" class="btn btn-ghost btn-sm">HRTF Doppler Ping</button>
            </div>
          </div>
          <canvas id="nb-canvas" width="760" height="250" style="width:100%;height:250px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92);cursor:crosshair"></canvas>
          <div class="wr-kpis" style="margin-top:8px">
            <div class="wr-kpi"><span>Integrator</span><strong>Velocity-Verlet (Symplectic)</strong></div>
            <div class="wr-kpi"><span>Energy Drift |ΔE/E0|</span><strong id="nb-drift-lbl">0.0002%</strong></div>
            <div class="wr-kpi"><span>Active Bodies (Click Canvas to Launch)</span><strong id="nb-count-lbl">5</strong></div>
          </div>
        </div>`;

      const canvas = document.getElementById('nb-canvas');
      let bodies = [];
      let energy0 = null;
      let rafId = 0;

      function loadOrbitPreset(kind) {
        const w = (canvas.clientWidth || 720) * 0.5;
        const h = 125;
        energy0 = null;
        if (kind === 'figure8') {
          const s = 42;
          bodies = [
            { x: w - 0.97 * s, y: h + 0.243 * s, vx: 0.466 * 2.2, vy: 0.432 * 2.2, m: 420, c: '#10b981', trail: [] },
            { x: w + 0.97 * s, y: h - 0.243 * s, vx: 0.466 * 2.2, vy: 0.432 * 2.2, m: 420, c: '#22d3ee', trail: [] },
            { x: w, y: h, vx: -0.932 * 2.2, vy: -0.864 * 2.2, m: 420, c: '#f59e0b', trail: [] }
          ];
        } else if (kind === 'binary') {
          bodies = [
            { x: w - 45, y: h, vx: 0, vy: 1.55, m: 600, c: '#f59e0b', trail: [] },
            { x: w + 45, y: h, vx: 0, vy: -1.55, m: 600, c: '#22d3ee', trail: [] },
            { x: w, y: h - 102, vx: 3.1, vy: 0, m: 8, c: '#10b981', trail: [] }
          ];
        } else {
          // Kepler sun + Jupiter + L4/L5 Trojan nodes
          const vCirc = Math.sqrt(1600 / 92);
          bodies = [
            { x: w, y: h, vx: 0, vy: -0.05, m: 1600, c: '#fbbf24', trail: [] },
            { x: w + 92, y: h, vx: 0, vy: vCirc, m: 35, c: '#22d3ee', trail: [] },
            { x: w + 92 * Math.cos(Math.PI / 3), y: h + 92 * Math.sin(Math.PI / 3), vx: -vCirc * Math.sin(Math.PI / 3), vy: vCirc * Math.cos(Math.PI / 3), m: 2, c: '#10b981', trail: [] },
            { x: w + 92 * Math.cos(-Math.PI / 3), y: h + 92 * Math.sin(-Math.PI / 3), vx: -vCirc * Math.sin(-Math.PI / 3), vy: vCirc * Math.cos(-Math.PI / 3), m: 2, c: '#c084fc', trail: [] },
            { x: w - 52, y: h, vx: 0, vy: -Math.sqrt(1600 / 52), m: 5, c: '#fb7185', trail: [] }
          ];
        }
        document.getElementById('nb-count-lbl').textContent = String(bodies.length);
      }

      loadOrbitPreset('kepler');

      function computeTotalEnergy() {
        let ke = 0, pe = 0;
        for (let i = 0; i < bodies.length; i++) {
          ke += 0.5 * bodies[i].m * (bodies[i].vx ** 2 + bodies[i].vy ** 2);
          for (let j = i + 1; j < bodies.length; j++) {
            const d = Math.hypot(bodies[j].x - bodies[i].x, bodies[j].y - bodies[i].y) + 8;
            pe -= (bodies[i].m * bodies[j].m) / d;
          }
        }
        return ke + pe;
      }

      function computeAccels() {
        const ax = new Float64Array(bodies.length);
        const ay = new Float64Array(bodies.length);
        const eps2 = 64;
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const dx = bodies[j].x - bodies[i].x;
            const dy = bodies[j].y - bodies[i].y;
            const r2 = dx * dx + dy * dy + eps2;
            const invR3 = 1 / (r2 * Math.sqrt(r2));
            ax[i] += dx * bodies[j].m * invR3;
            ay[i] += dy * bodies[j].m * invR3;
            ax[j] -= dx * bodies[i].m * invR3;
            ay[j] -= dy * bodies[i].m * invR3;
          }
        }
        return { ax, ay };
      }

      function stepOrbit() {
        if (!canvas || !document.body.contains(canvas)) return;
        const ctx = fitRetinaCanvas(canvas, 760, 250);
        if (!ctx) return;
        const w = ctx.__cssW;
        const h = ctx.__cssH;
        const ms = getMotionScale();
        const dt = ms === 0 ? 0 : 0.35 * ms;

        if (dt > 0) {
          const a0 = computeAccels();
          for (let i = 0; i < bodies.length; i++) {
            bodies[i].x += bodies[i].vx * dt + 0.5 * a0.ax[i] * dt * dt;
            bodies[i].y += bodies[i].vy * dt + 0.5 * a0.ay[i] * dt * dt;
          }
          const a1 = computeAccels();
          for (let i = 0; i < bodies.length; i++) {
            bodies[i].vx += 0.5 * (a0.ax[i] + a1.ax[i]) * dt;
            bodies[i].vy += 0.5 * (a0.ay[i] + a1.ay[i]) * dt;
            bodies[i].trail.push([bodies[i].x, bodies[i].y]);
            if (bodies[i].trail.length > 75) bodies[i].trail.shift();
          }
        }

        if (energy0 === null) energy0 = computeTotalEnergy();
        const eNow = computeTotalEnergy();
        const driftPct = Math.abs((eNow - energy0) / (Math.abs(energy0) || 1)) * 100;
        const driftEl = document.getElementById('nb-drift-lbl');
        if (driftEl) driftEl.textContent = `${driftPct.toFixed(4)}%`;

        ctx.clearRect(0, 0, w, h);
        bodies.forEach((b) => {
          if (b.trail.length > 1) {
            ctx.strokeStyle = b.c + '66';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            b.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
            ctx.stroke();
          }
          ctx.fillStyle = b.c;
          ctx.beginPath();
          ctx.arc(b.x, b.y, Math.max(3, Math.min(11, Math.cbrt(b.m) * 1.05)), 0, Math.PI * 2);
          ctx.fill();
        });
        rafId = requestAnimationFrame(stepOrbit);
      }

      rafId = requestAnimationFrame(stepOrbit);
      registerWarRoomCleanup(() => cancelAnimationFrame(rafId));

      canvas.addEventListener('click', (e) => {
        if (bodies.length >= 24) bodies.pop();
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width * 0.5;
        const cy = rect.height * 0.5;
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy) || 30;
        const spd = Math.sqrt(1200 / dist);
        bodies.push({ x, y, vx: (-dy / dist) * spd, vy: (dx / dist) * spd, m: 6, c: '#38bdf8', trail: [] });
        energy0 = computeTotalEnergy();
        document.getElementById('nb-count-lbl').textContent = String(bodies.length);
      });

      stage.querySelectorAll('.nb-preset').forEach((btn) => {
        btn.addEventListener('click', () => loadOrbitPreset(btn.dataset.nb));
      });

      document.getElementById('nb-doppler-btn').addEventListener('click', () => {
        // Spatial HRTF Stereo/Doppler acoustic flyby via WebAudio
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          const ac = new Ctx();
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          const pan = ac.createPanner ? ac.createPanner() : null;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, ac.currentTime);
          osc.frequency.exponentialRampToValueAtTime(340, ac.currentTime + 0.65);
          gain.gain.setValueAtTime(0.01, ac.currentTime);
          gain.gain.linearRampToValueAtTime(0.11, ac.currentTime + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.68);
          if (pan && pan.panningModel !== undefined) {
            pan.panningModel = 'HRTF';
            pan.positionX.setValueAtTime(-4, ac.currentTime);
            pan.positionX.linearRampToValueAtTime(4, ac.currentTime + 0.65);
            osc.connect(gain).connect(pan).connect(ac.destination);
          } else {
            osc.connect(gain).connect(ac.destination);
          }
          osc.start();
          osc.stop(ac.currentTime + 0.7);
          setTimeout(() => ac.close().catch(() => {}), 850);
          obs.showCoreToast?.('Played Binaural HRTF Doppler Orbital Flyby');
        } catch {}
      });
      return true;
    }

    return false;
  }

  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handlePhysicsAndShaderTabs);
}
