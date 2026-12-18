import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const FLAGSHIPS = [
  {
    id: 'ga4',
    pin: 'PIN 01 // DATA ENGINEERING',
    title: 'GA4 Clickstream & Funnel Warehouse',
    metric: '92.38% Pruning Savings · 16/16 dbt Tests · $0.00 Diff',
    summary:
      'Modeled 60,000 nested GA4 events across 90 daily shards using scalar UNNEST(event_params) and incremental dbt marts, isolating a 39.89 pp Mobile vs. Desktop checkout gap at 236,304 events/s.',
    stack: ['BigQuery', 'dbt-core', 'DuckDB', 'FastAPI', 'Docker'],
    color: 0x10b981,
    hex: '#10b981',
    height: 3.1,
    links: {
      streamlit: 'https://ga4-dbt-clickstream-warehouse-o7gerpcu53kspldqwbgble.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/viz/ga4_clickstream_cockpit/GA4ClickstreamFunnelWarehouse',
      portal: 'https://pritampalit-official.github.io/ga4-dbt-clickstream-warehouse/',
      repo: 'https://github.com/PritamPalit-official/ga4-dbt-clickstream-warehouse',
    },
  },
  {
    id: 'synthea',
    pin: 'PIN 02 // CLINICAL BI & LODs',
    title: 'Synthea Patient Care-Gap Clinical Cockpit',
    metric: '+18.56 pp Bias Exposed · $4.76M / 1,705.8 ER Avoided',
    summary:
      'Joined 60,000 longitudinal EHR encounters (6,500 patients) in DuckDB with nested {FIXED}/{INCLUDE} Tableau LODs, exposing repeat-visit HbA1c bias and sizing care-coordinator outreach ROI.',
    stack: ['Tableau LODs', 'DuckDB', 'Pydantic v2', 'FastAPI', 'Docker'],
    color: 0x22d3ee,
    hex: '#22d3ee',
    height: 2.9,
    links: {
      streamlit: 'https://le2dmtj8tfqccgaxxspqcb.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/viz/synthea_care_gap_cockpit/SyntheaCare-GapClinicalCockpit',
      portal: 'https://pritampalit-official.github.io/synthea-care-gap-clinical-cockpit/',
      repo: 'https://github.com/PritamPalit-official/synthea-care-gap-clinical-cockpit',
    },
  },
  {
    id: 'banking',
    pin: 'PIN 03 // POWER BI PL-300',
    title: 'Banking Treasury NIM, ALM & RLS Cockpit',
    metric: '+59.45 bps Retail Expansion vs -25.93 bps Wholesale Shock',
    summary:
      'Engineered an 80-bank Star Schema synced with model.bim, Tabular Editor calc groups, live 5-quarter FDIC Call Report ingestion, and USERPRINCIPALNAME() RLS at 302.9k rows/s.',
    stack: ['Power BI TOM', 'DAX Calc Groups', 'Dynamic RLS', 'FDIC API', 'FastAPI'],
    color: 0xf59e0b,
    hex: '#f59e0b',
    height: 3.3,
    links: {
      streamlit: 'https://cwgwpzcv2mvgmgwyrry85n.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/viz/banking_nim_alm_cockpit/BankingTreasuryNIMALMCockpit',
      portal: 'https://pritampalit-official.github.io/banking-nim-alm-rls-cockpit/',
      repo: 'https://github.com/PritamPalit-official/banking-nim-alm-rls-cockpit',
    },
  },
  {
    id: 'abkit',
    pin: 'PIN 04 // CAUSAL & UPLIFT ML',
    title: 'A/B Test, CUPED & Uplift Analytics Platform',
    metric: '-48.8% Variance Cut · 187.77 Qini AUC · 44 Pytest (90%)',
    summary:
      'Audited 64,000 real Hillstrom records with Always-Valid mSPRT sequential boundaries, CUPED variance reduction, Holm/BH multiplicity, Two-Part spend, and T/S-Learner uplift scoring (100k rows in 31.6 ms).',
    stack: ['Python', 'SciPy', 'CUPED / mSPRT', 'Scikit-Learn', 'FastAPI'],
    color: 0xc084fc,
    hex: '#c084fc',
    height: 2.8,
    links: {
      streamlit: 'https://ab-uplift-toolkit-mefrubkacbab6qmllzsltn.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/viz/ab_uplift_cockpit/ABTestmSPRTUpliftCockpit',
      portal: 'https://pritampalit-official.github.io/ab-uplift-toolkit/',
      repo: 'https://github.com/PritamPalit-official/ab-uplift-toolkit',
    },
  },
  {
    id: 'misclose',
    pin: 'PIN 05 // FINANCE CLOSE API',
    title: 'Automated Monthly MIS Close & Audit API',
    metric: '15,600 Orders · 112 Breaks Flagged · 0.0-Residual PVM Bridge',
    summary:
      'Automated 3-way ERP–Gateway–Bank reconciliation at 214.6k orders/s with exact Price-Volume-Mix margin attribution (-INR 19.35L bridge), DuckDB OPEN->CLEARED audit log, and FastAPI endpoints.',
    stack: ['DuckDB SQL', 'OpenPyXL', 'Pydantic v2', 'FastAPI', 'Docker'],
    color: 0x38bdf8,
    hex: '#38bdf8',
    height: 3.0,
    links: {
      streamlit: 'https://automated-mis-reconciliation-engine-ccfkrmycrukztfwptacki6.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/viz/automated_mis_close_cockpit/AutomatedMonthlyMISCloseCockpit',
      portal: 'https://pritampalit-official.github.io/automated-mis-reconciliation-engine/',
      repo: 'https://github.com/PritamPalit-official/automated-mis-reconciliation-engine',
    },
  },
  {
    id: 'pqpack',
    pin: 'PIN 06 // EXCEL & POWER QUERY',
    title: 'PowerQuery Control-Total MIS Pack',
    metric: '18 Regional Files · Rules R1–R6 · 8-Tab Formula Excel Pack',
    summary:
      "Reconciles UK CSV, SAP EU XLSX & ROW GBP'000 drops across 5 Power Query M modules and an 8-tab OpenPyXL workbook (SUMIFS, INDEX/MATCH, charts) gated against external control totals & unlisted-file checks.",
    stack: ['Power Query M', 'Excel MIS', 'OpenPyXL', 'Tableau Hyper', 'Pytest'],
    color: 0xfb7185,
    hex: '#fb7185',
    height: 2.7,
    links: {
      streamlit: 'https://pritampalit-powerquery-control-total-mis-pack.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/vizzes',
      repo: 'https://github.com/PritamPalit-official/powerquery-control-total-mis-pack',
    },
  },
];

// =========================================================================
// 1. THREE.JS + UNREALBLOOMPOST + CUSTOM GLSL HOLOGRAM SHADER + 2,400 MORPHS
// =========================================================================
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03060c, 0.022);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(4.5, 4.2, 16.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enabled = false;
controls.minDistance = 5;
controls.maxDistance = 32;

// Post-Processing Bloom Composer (safe fallback)
let composer = null;
try {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.58,
    0.45,
    0.22
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
} catch (err) {
  console.warn('EffectComposer unavailable, using standard renderer:', err);
  composer = null;
}

// Lights
scene.add(new THREE.AmbientLight(0xdbeafe, 0.8));
const dirLight1 = new THREE.DirectionalLight(0x34d399, 2.0);
dirLight1.position.set(10, 16, 10);
scene.add(dirLight1);
const dirLight2 = new THREE.DirectionalLight(0xc084fc, 1.5);
dirLight2.position.set(-10, 8, -10);
scene.add(dirLight2);

// Undulating Wireframe Horizon Terrain
const terrainGeo = new THREE.PlaneGeometry(76, 76, 40, 40);
terrainGeo.rotateX(-Math.PI / 2);
const terrainAttr = terrainGeo.attributes.position;
const terrainMesh = new THREE.Mesh(
  terrainGeo,
  new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.13 })
);
terrainMesh.position.y = -4.2;
scene.add(terrainMesh);

// Custom GLSL Fresnel + Holographic Scanline Shader Orb Core
const holoUniforms = {
  uTime: { value: 0 },
  uColorA: { value: new THREE.Color(0x10b981) },
  uColorB: { value: new THREE.Color(0x22d3ee) },
};
const holoMat = new THREE.ShaderMaterial({
  uniforms: holoUniforms,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  wireframe: false,
  vertexShader: `
    uniform float uTime;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vWorldPos;
    void main() {
      vec3 pos = position;
      float disp = sin(pos.x * 2.8 + uTime * 2.0) * cos(pos.y * 2.8 + uTime * 1.6) * 0.14;
      pos += normal * disp;
      vec4 worldPos = modelMatrix * vec4(pos, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPos = viewMatrix * worldPos;
      vViewDir = normalize(-mvPos.xyz);
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec3 vWorldPos;
    void main() {
      float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.4);
      float scan = 0.55 + 0.45 * sin(vWorldPos.y * 22.0 - uTime * 5.2);
      vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(vWorldPos.x + uTime));
      float alpha = clamp(fresnel * 0.95 * scan + 0.14, 0.0, 0.95);
      gl_FragColor = vec4(col * (1.2 + fresnel * 0.9), alpha);
    }
  `,
});

const holoGroup = new THREE.Group();
scene.add(holoGroup);

const holoSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, 4), holoMat);
holoGroup.add(holoSphere);

const holoWire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.38, 1),
  new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.25 })
);
holoGroup.add(holoWire);

const gimbalRings = [];
[
  { r: 2.9, color: 0x10b981, rx: 0.5, ry: 0.1 },
  { r: 3.35, color: 0xc084fc, rx: -0.7, ry: 0.6 },
  { r: 3.8, color: 0xf59e0b, rx: 1.1, ry: -0.4 },
].forEach((cfg) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(cfg.r, 0.025, 8, 96),
    new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.58 })
  );
  ring.rotation.set(cfg.rx, cfg.ry, 0);
  holoGroup.add(ring);
  gimbalRings.push(ring);
});

// 6 Orbiting Beveled Flagship Monoliths
const monolithNodes = [];
const interactiveMeshes = [];
const MONO_R = 6.9;

FLAGSHIPS.forEach((f, idx) => {
  const baseAngle = (idx / FLAGSHIPS.length) * Math.PI * 2;
  const g = new THREE.Group();
  holoGroup.add(g);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, f.height, 1.1),
    new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      emissive: f.color,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.2,
    })
  );
  body.position.y = f.height / 2;
  g.add(body);

  const spire = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshBasicMaterial({ color: f.color })
  );
  spire.position.y = f.height + 0.5;
  g.add(spire);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.02, 6, 40),
    new THREE.MeshBasicMaterial({ color: f.color, transparent: true, opacity: 0.65 })
  );
  halo.position.y = f.height * 0.65;
  halo.rotation.x = Math.PI * 0.36;
  g.add(halo);

  body.userData = { flagship: f };
  spire.userData = { flagship: f };
  interactiveMeshes.push(body, spire);
  monolithNodes.push({ flagship: f, idx, baseAngle, group: g, spire, halo });
});

// 2,400 GPU Particles Morphing Across 5 Mathematical Formations
const P_COUNT = 2400;
const formations = [[], [], [], [], []];
const paletteHex = [0x10b981, 0x22d3ee, 0xc084fc, 0xf59e0b, 0x38bdf8];

const curPos = new Float32Array(P_COUNT * 3);
const pColors = new Float32Array(P_COUNT * 3);

for (let i = 0; i < P_COUNT; i++) {
  const frac = i / P_COUNT;
  // Color blend
  const c = new THREE.Color(paletteHex[i % paletteHex.length]);
  pColors[i * 3] = c.r;
  pColors[i * 3 + 1] = c.g;
  pColors[i * 3 + 2] = c.b;

  // F0: Fibonacci Hologram Sphere + Orbital Band
  const phi = Math.acos(1 - 2 * ((i + 0.5) / P_COUNT));
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const r0 = i % 5 === 0 ? 7.2 + (i % 7) * 0.25 : 4.4 + (i % 3) * 0.35;
  const x0 = i % 5 === 0 ? Math.cos(theta) * r0 : r0 * Math.sin(phi) * Math.cos(theta);
  const y0 = i % 5 === 0 ? Math.sin(theta * 3) * 0.45 : r0 * Math.cos(phi);
  const z0 = i % 5 === 0 ? Math.sin(theta) * r0 : r0 * Math.sin(phi) * Math.sin(theta);
  formations[0].push(x0, y0, z0);

  // F1: 3D Double-Helix Career Ribbon
  const hAngle = frac * Math.PI * 10;
  const strand = i % 2 === 0 ? 1 : -1;
  const x1 = Math.cos(hAngle) * 3.8 * strand + (Math.random() - 0.5) * 0.35;
  const y1 = (frac - 0.5) * 12;
  const z1 = Math.sin(hAngle) * 3.8 * strand + (Math.random() - 0.5) * 0.35;
  formations[1].push(x1, y1, z1);

  // F2: 6-Pillar Cathedral Formation
  const pIdx = i % 6;
  const pa = (pIdx / 6) * Math.PI * 2;
  const x2 = Math.cos(pa) * 7.2 + (Math.random() - 0.5) * 1.4;
  const y2 = ((i % 40) / 40) * 6.5 - 2.6;
  const z2 = Math.sin(pa) * 7.2 + (Math.random() - 0.5) * 1.4;
  formations[2].push(x2, y2, z2);

  // F3: 4-Arm Spiral Galaxy (64-Repo Constellation)
  const arm = i % 4;
  const armR = Math.pow(frac, 0.72) * 11.5;
  const armAngle = armR * 0.75 + (arm * Math.PI) / 2 + (Math.random() - 0.5) * 0.45;
  formations[3].push(Math.cos(armAngle) * armR, (Math.random() - 0.5) * (1.8 - armR * 0.1), Math.sin(armAngle) * armR);

  // F4: Undulating Wave Matrix
  const gx = (i % 60) - 30;
  const gz = Math.floor(i / 60) - 20;
  const x4 = gx * 0.38;
  const z4 = gz * 0.42;
  const y4 = Math.sin(x4 * 0.6) * Math.cos(z4 * 0.6) * 1.6;
  formations[4].push(x4, y4, z4);

  curPos[i * 3] = x0;
  curPos[i * 3 + 1] = y0;
  curPos[i * 3 + 2] = z0;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
const particleMat = new THREE.PointsMaterial({
  size: 0.11,
  vertexColors: true,
  transparent: true,
  opacity: 0.88,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const morphCloud = new THREE.Points(particleGeo, particleMat);
scene.add(morphCloud);

// =========================================================================
// 2. SCROLL CHOREOGRAPHY, FREE-ORBIT MODE, SPOTLIGHT & 3D TILT CARDS
// =========================================================================
let activeFormation = 0;
let freeOrbitMode = false;

const CHAPTER_CAMERA = [
  { pos: new THREE.Vector3(4.5, 4.2, 16.5), look: new THREE.Vector3(-1.5, 0.2, 0) },
  { pos: new THREE.Vector3(-5.0, 2.8, 13.8), look: new THREE.Vector3(1.5, 0.0, 0) },
  { pos: new THREE.Vector3(0.0, 6.2, 17.5), look: new THREE.Vector3(0, 0.5, 0) },
  { pos: new THREE.Vector3(0.0, 10.5, 13.5), look: new THREE.Vector3(0, -0.5, 0) },
  { pos: new THREE.Vector3(2.2, 5.0, 14.5), look: new THREE.Vector3(0, -0.4, 0) },
];

// Spotlight Mouse Follow + 3D Card Tilt
window.addEventListener('pointermove', (e) => {
  document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
  document.documentElement.style.setProperty('--my', `${e.clientY}px`);

  const card = e.target.closest?.('.tilt-card');
  if (card) {
    const r = card.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${(-dy * 7).toFixed(2)}deg) rotateY(${(dx * 7).toFixed(2)}deg) translateY(-2px)`;
  }
});

document.addEventListener('pointerout', (e) => {
  const card = e.target.closest?.('.tilt-card');
  if (card && !card.contains(e.relatedTarget)) {
    card.style.transform = '';
  }
});

// IntersectionObserver for Chapters & Animated Count-Up KPIs
const railDots = document.querySelectorAll('.rail-dot');
const navLinks = document.querySelectorAll('.nav-links a');
const chapters = document.querySelectorAll('.chapter');

const chapterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      const formIdx = parseInt(entry.target.dataset.formation || '0', 10);
      activeFormation = Math.min(4, Math.max(0, formIdx));

      railDots.forEach((d) => d.classList.toggle('active', d.getAttribute('href') === `#${id}`));
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    });
  },
  { threshold: 0.4 }
);
chapters.forEach((c) => chapterObserver.observe(c));

function animateCounters() {
  document.querySelectorAll('.kpi-val[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const dur = 1100;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = `${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// 3D Free-Orbit Mode Toggle
const orbitHud = document.getElementById('orbit-hud');
function setFreeOrbit(enable) {
  freeOrbitMode = enable;
  document.body.classList.toggle('free-orbit', enable);
  orbitHud.classList.toggle('hidden', !enable);
  controls.enabled = enable;
  if (enable) {
    activeFormation = 2;
    camera.position.set(0, 6.2, 17.5);
    controls.target.set(0, 0.5, 0);
  }
}
document.getElementById('toggle-3d-focus')?.addEventListener('click', () => setFreeOrbit(!freeOrbitMode));
document.getElementById('dock-3d-btn')?.addEventListener('click', () => setFreeOrbit(!freeOrbitMode));
document.getElementById('exit-3d-focus')?.addEventListener('click', () => setFreeOrbit(false));

// WebGL Raycast Tooltip & Monolith Click in Free-Orbit Mode
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('webgl-tooltip');

window.addEventListener('pointermove', (e) => {
  if (!freeOrbitMode) {
    tooltip.classList.add('hidden');
    return;
  }
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);
  if (hits.length > 0) {
    const f = hits[0].object.userData.flagship;
    tooltip.innerHTML = `<strong>${f.title}</strong><br/>${f.metric}`;
    tooltip.style.left = `${e.clientX + 14}px`;
    tooltip.style.top = `${e.clientY + 14}px`;
    tooltip.classList.remove('hidden');
  } else {
    tooltip.classList.add('hidden');
  }
});

window.addEventListener('click', (e) => {
  if (!freeOrbitMode || e.target !== canvas) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);
  if (hits.length > 0) {
    openDrawer(hits[0].object.userData.flagship);
  }
});

// =========================================================================
// 3. TOP 6 FLAGSHIPS GRID & SLIDE-OUT DRAWER
// =========================================================================
const flagshipsGrid = document.getElementById('flagships-grid');
const drawer = document.getElementById('project-drawer');

function openDrawer(f) {
  document.getElementById('drawer-tag').textContent = f.pin;
  document.getElementById('drawer-title').textContent = f.title;
  document.getElementById('drawer-metric').textContent = f.metric;
  document.getElementById('drawer-summary').textContent = f.summary;
  document.getElementById('drawer-stack').innerHTML = f.stack.map((s) => `<span class="stack-pill">${s}</span>`).join('');
  const links = [];
  if (f.links.streamlit) links.push(`<a class="btn btn-emerald" href="${f.links.streamlit}" target="_blank" rel="noreferrer">Open Live Streamlit App ↗</a>`);
  if (f.links.tableau) links.push(`<a class="btn btn-outline" href="${f.links.tableau}" target="_blank" rel="noreferrer">Open Tableau Public ↗</a>`);
  if (f.links.portal) links.push(`<a class="btn btn-ghost" href="${f.links.portal}" target="_blank" rel="noreferrer">Open Project Portal ↗</a>`);
  links.push(`<a class="btn btn-ghost" href="${f.links.repo}" target="_blank" rel="noreferrer">Inspect GitHub Repository ↗</a>`);
  document.getElementById('drawer-links').innerHTML = links.join('');
  drawer.classList.remove('hidden');
}

document.getElementById('close-drawer-btn')?.addEventListener('click', () => drawer.classList.add('hidden'));

function renderFlagships() {
  flagshipsGrid.innerHTML = FLAGSHIPS.map(
    (f) => `
    <article class="flagship-card glass-surface spotlight-card tilt-card" style="border-top: 2px solid ${f.hex}">
      <span class="sec-kicker" style="color:${f.hex}">${f.pin}</span>
      <h3>${f.title}</h3>
      <div class="metric-banner">${f.metric}</div>
      <p>${f.summary}</p>
      <div class="stack-row">${f.stack.map((s) => `<span class="stack-pill">${s}</span>`).join('')}</div>
      <div class="card-actions">
        <button class="btn btn-emerald btn-sm inspect-btn" data-id="${f.id}" type="button">Inspect Hologram</button>
        ${f.links.streamlit ? `<a class="btn btn-outline btn-sm" href="${f.links.streamlit}" target="_blank" rel="noreferrer">Live App ↗</a>` : ''}
        ${f.links.tableau ? `<a class="btn btn-ghost btn-sm" href="${f.links.tableau}" target="_blank" rel="noreferrer">Tableau ↗</a>` : ''}
      </div>
    </article>`
  ).join('');

  flagshipsGrid.querySelectorAll('.inspect-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = FLAGSHIPS.find((x) => x.id === btn.dataset.id);
      if (f) openDrawer(f);
    });
  });
}
renderFlagships();

// =========================================================================
// 4. 64-APP GALAXY SEARCH & FILTER ENGINE
// =========================================================================
const catalogGrid = document.getElementById('catalog-grid');
const catalogSearch = document.getElementById('catalog-search');
const catalogCount = document.getElementById('catalog-count');
const toggleAllBtn = document.getElementById('toggle-all-64-btn');
const FLAGSHIP_NAMES = new Set(FLAGSHIPS.map((f) => f.links.repo.split('/').pop()));

let allRepos = [];
let activeCategory = 'all';
let showAllCards = false;

function classifyRepo(name) {
  if (FLAGSHIP_NAMES.has(name)) return 'flagship';
  const n = name.toLowerCase();
  if (n.includes('warehouse') || n.includes('monitor') || n.includes('data-quality') || n.includes('delivery-sla')) return 'warehouse';
  if (n.includes('cockpit') || n.includes('powerquery') || n.includes('elasticity') || n.includes('shrinkage') || n.includes('revops') || n.includes('board-model') || n.includes('evm') || n.includes('reconciler') || n.includes('ebitda') || n.includes('westgard')) return 'bi';
  if (n.includes('causal') || n.includes('credit') || n.includes('fraud') || n.includes('complaint') || n.includes('thompson') || n.includes('persistency') || n.includes('restatement') || n.includes('dispatch') || n.includes('geo-lift') || n.includes('markdown') || n.includes('maintenance')) return 'causal';
  return 'ml';
}

function renderCatalog() {
  const q = catalogSearch.value.trim().toLowerCase();
  const filtered = allRepos.filter((r) => {
    if (activeCategory !== 'all' && classifyRepo(r.name) !== activeCategory) return false;
    if (!q) return true;
    return r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
  });

  const isFiltered = q.length > 0 || activeCategory !== 'all' || showAllCards;
  const shown = isFiltered ? filtered : filtered.slice(0, 12);

  catalogCount.textContent = isFiltered
    ? `Showing ${shown.length} of ${allRepos.length} live repositories`
    : `Showing top 12 of ${allRepos.length} live repositories (search or expand to view all 64)`;

  toggleAllBtn.style.display = q || activeCategory !== 'all' ? 'none' : 'inline-flex';
  toggleAllBtn.textContent = showAllCards ? 'Collapse to Top 12' : `Expand All ${allRepos.length} Cards`;

  catalogGrid.innerHTML = shown
    .map(
      (r) => `
      <article class="repo-card spotlight-card tilt-card">
        <h4>${r.name}</h4>
        <p>${r.description || 'Deployed Python & Analytics production repository.'}</p>
        <div class="repo-actions">
          ${r.homepageUrl ? `<a class="btn btn-emerald btn-sm" href="${r.homepageUrl}" target="_blank" rel="noreferrer">Live App ↗</a>` : ''}
          <a class="btn btn-ghost btn-sm" href="${r.url}" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </article>`
    )
    .join('');
}

fetch('./data/repos_catalog.json')
  .then((r) => r.json())
  .then((data) => {
    allRepos = data;
    renderCatalog();
  })
  .catch((err) => console.warn('Could not load repos_catalog.json:', err));

catalogSearch.addEventListener('input', renderCatalog);
toggleAllBtn.addEventListener('click', () => {
  showAllCards = !showAllCards;
  renderCatalog();
});

document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === chip));
    renderCatalog();
  });
});

function focusCatalogSearch() {
  document.getElementById('chapter-galaxy').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => catalogSearch.focus(), 420);
}
document.getElementById('hero-search-btn')?.addEventListener('click', focusCatalogSearch);
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    focusCatalogSearch();
  } else if (e.key === 'Escape') {
    drawer.classList.add('hidden');
    if (freeOrbitMode) setFreeOrbit(false);
  }
});

// =========================================================================
// 5. LIVE ANALYTICS WAR-ROOM OS
// =========================================================================
const warroomStage = document.getElementById('warroom-stage');
let skylineCache = null;

async function renderWarRoom(tab) {
  if (tab === 'cuped') {
    warroomStage.innerHTML = `
      <div class="wr-grid">
        <div class="wr-panel">
          <div class="sim-row"><span>Pre-Experiment Correlation (ρ)</span><strong id="wr-rho">0.70</strong></div>
          <input id="wr-rho-in" class="wr-slider" type="range" min="0" max="0.90" step="0.05" value="0.70" />
          <div class="wr-kpis">
            <div class="wr-kpi"><span>Variance Reduction (ρ²)</span><strong id="wr-varcut">49.0%</strong></div>
            <div class="wr-kpi"><span>Effective Sample Saved</span><strong id="wr-samplesaved">49.0%</strong></div>
          </div>
        </div>
        <div class="wr-panel">
          <div class="wr-bar-row">
            <div class="wr-bar-label"><span>Standard T-Test Variance</span><span>100.0%</span></div>
            <div class="wr-bar-track"><div class="wr-bar-fill" style="width:100%;background:#64748b"></div></div>
          </div>
          <div class="wr-bar-row">
            <div class="wr-bar-label"><span>CUPED Adjusted Variance</span><span id="wr-rem-lbl">51.0%</span></div>
            <div class="wr-bar-track"><div id="wr-rem-bar" class="wr-bar-fill" style="width:51%;background:linear-gradient(90deg,#10b981,#22d3ee)"></div></div>
          </div>
          <p style="font-size:0.78rem;color:#94a3b8;margin-top:10px">Hillstrom 64k benchmark: CUPED cuts variance by <strong>48.8%</strong> at ρ = 0.70 alongside mSPRT early stopping &amp; <strong>187.77</strong> Qini uplift AUC.</p>
        </div>
      </div>`;
    document.getElementById('wr-rho-in').addEventListener('input', (e) => {
      const rho = parseFloat(e.target.value);
      const cut = rho * rho * 100;
      const rem = 100 - cut;
      document.getElementById('wr-rho').textContent = rho.toFixed(2);
      document.getElementById('wr-varcut').textContent = `${cut.toFixed(1)}%`;
      document.getElementById('wr-samplesaved').textContent = `${cut.toFixed(1)}%`;
      document.getElementById('wr-rem-lbl').textContent = `${rem.toFixed(1)}%`;
      document.getElementById('wr-rem-bar').style.width = `${rem}%`;
    });
  } else if (tab === 'alm') {
    warroomStage.innerHTML = `
      <div class="wr-grid">
        <div class="wr-panel">
          <div class="sim-row"><span>Parallel Yield Curve Shock</span><strong id="wr-bps">+200 bps</strong></div>
          <input id="wr-bps-in" class="wr-slider" type="range" min="-100" max="300" step="25" value="200" />
          <div class="wr-kpis">
            <div class="wr-kpi"><span>Retail-CASA Impact</span><strong id="wr-retail">+59.45 bps</strong></div>
            <div class="wr-kpi"><span>Wholesale Deposit Shock</span><strong id="wr-whole" style="color:#fb7185">-25.93 bps</strong></div>
          </div>
        </div>
        <div class="wr-panel">
          <p style="font-size:0.84rem;color:#cbd5e1;margin-bottom:10px">Models Basel III EVE / NII rate shocks across <strong>80 banks</strong> (2,000 FDIC Call Report rows) at <strong>302.9k rows/s</strong> with DAX Calculation Groups &amp; Dynamic <code>USERPRINCIPALNAME()</code> RLS.</p>
          <a class="btn btn-emerald btn-sm" href="https://cwgwpzcv2mvgmgwyrry85n.streamlit.app/" target="_blank" rel="noreferrer">Open Full Banking ALM App ↗</a>
        </div>
      </div>`;
    document.getElementById('wr-bps-in').addEventListener('input', (e) => {
      const bps = parseInt(e.target.value, 10);
      const s = bps / 200;
      document.getElementById('wr-bps').textContent = `${bps >= 0 ? '+' : ''}${bps} bps`;
      document.getElementById('wr-retail').textContent = `${s >= 0 ? '+' : ''}${(59.45 * s).toFixed(2)} bps`;
      document.getElementById('wr-whole').textContent = `${(-25.93 * s) >= 0 ? '+' : ''}${(-25.93 * s).toFixed(2)} bps`;
    });
  } else if (tab === 'misgate') {
    const renderTable = (clean) => {
      const rows = clean
        ? [
            ['UK_2010-10.csv', 'Layout A (CSV)', '£0.00', '0', 'PASS', 'st-pass'],
            ['EU_2010-09.xlsx', 'Layout B (SAP)', '£0.00', '0', 'PASS', 'st-pass'],
            ['ROW_2010-12.xlsx', 'Layout C (GBP 000)', '+£0.42 (R6)', '0', 'PASS', 'st-pass'],
          ]
        : [
            ['UK_2010-10.csv', 'Layout A (CSV)', '-£1,420.50', '0', 'FAIL', 'st-fail'],
            ['EU_2010-09.xlsx', 'Layout B (SAP)', '£0.00', '2 outside mo', 'FAIL', 'st-fail'],
            ['ROW_2010-12.xlsx', 'Layout C (GBP 000)', 'File omitted', 'n/a', 'MISSING', 'st-miss'],
          ];
      warroomStage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <strong>${clean ? 'GATE: ALL CHECKS PASS (18/18)' : 'GATE: CHECK FAILED (15 PASS · 2 FAIL · 1 MISSING · 1 UNLISTED)'}</strong>
            <button id="mis-toggle-btn" class="btn ${clean ? 'btn-amber' : 'btn-emerald'} btn-sm" type="button">${clean ? 'Inject Close Defects ⚡' : 'Restore Clean Close ✓'}</button>
          </div>
          <table class="mis-table">
            <thead><tr><th>SourceFile</th><th>Ingestion Layout</th><th>Money Diff</th><th>Month Guard</th><th>Status</th></tr></thead>
            <tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td><span class="status-badge ${r[5]}">${r[4]}</span></td></tr>`).join('')}</tbody>
          </table>
        </div>`;
      document.getElementById('mis-toggle-btn').addEventListener('click', () => renderTable(!clean));
    };
    renderTable(true);
  } else {
    if (!skylineCache) {
      try {
        skylineCache = await fetch('./data/contributions_3d.json').then((r) => r.json());
      } catch {
        skylineCache = { total: 445, commits: 374, repos: 65 };
      }
    }
    warroomStage.innerHTML = `
      <div class="wr-kpis" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">
        <div class="wr-kpi"><span>1Y Contributions</span><strong>${skylineCache.total}</strong></div>
        <div class="wr-kpi"><span>Commits Shipped</span><strong>${skylineCache.commits}</strong></div>
        <div class="wr-kpi"><span>Public Repos</span><strong>${skylineCache.repos}</strong></div>
        <div class="wr-kpi"><span>2026 YoY Breakout</span><strong>21× Velocity</strong></div>
      </div>
      <p style="margin-top:14px;font-size:0.84rem;color:#94a3b8">Toggle <strong style="color:#6ee7b7">3D Free-Orbit</strong> in the top navbar or bottom dock to inspect the live 3D particle galaxy &amp; glowing GLSL hologram core directly.</p>`;
  }
}

document.querySelectorAll('.wr-tab').forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    document.querySelectorAll('.wr-tab').forEach((b) => b.classList.toggle('active', b === tabBtn));
    renderWarRoom(tabBtn.dataset.wr);
  });
});
renderWarRoom('cuped');

// =========================================================================
// 6. CONTACT FORM & COPY EMAIL
// =========================================================================
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');

document.getElementById('copy-email-btn')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText('pritampalit02@gmail.com');
    btn.textContent = 'Copied pritampalit02@gmail.com ✓';
    setTimeout(() => { btn.textContent = 'Copy pritampalit02@gmail.com'; }, 2400);
  } catch {
    contactStatus.textContent = 'Email: pritampalit02@gmail.com';
  }
});

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('contact-submit-btn');
  btn.disabled = true;
  contactStatus.style.color = '#22d3ee';
  contactStatus.textContent = 'Dispatching inquiry...';
  const fd = new FormData(contactForm);
  fd.append('_subject', 'Portfolio Inquiry from pritampalit-official.github.io');
  fd.append('_captcha', 'false');
  try {
    const resp = await fetch('https://formsubmit.co/ajax/pritampalit02@gmail.com', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fd,
    });
    if (!resp.ok) throw new Error('FormSubmit error');
    contactStatus.style.color = '#34d399';
    contactStatus.textContent = 'Dispatched! Check pritampalit02@gmail.com (first submission sends one activation email).';
    contactForm.reset();
  } catch {
    contactStatus.style.color = '#fde68a';
    contactStatus.textContent = 'Please click "Mail App ↗" or copy pritampalit02@gmail.com.';
  } finally {
    btn.disabled = false;
  }
});

// =========================================================================
// 7. ANIMATION LOOP & BOOT DISMISS
// =========================================================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (composer) composer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let prevT = 0;
let orbitPhase = 0;

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const dt = Math.min(0.05, t - prevT);
  prevT = t;

  holoUniforms.uTime.value = t;
  holoSphere.rotation.y = t * 0.28;
  holoWire.rotation.y = -t * 0.2;
  holoWire.rotation.x = Math.sin(t * 0.35) * 0.25;
  gimbalRings[0].rotation.z = t * 0.55;
  gimbalRings[1].rotation.x = -0.7 + t * 0.45;
  gimbalRings[2].rotation.y = -0.4 + t * 0.65;

  // Dynamic Terrain Wave
  for (let i = 0; i < terrainAttr.count; i++) {
    const tx = terrainAttr.getX(i);
    const tz = terrainAttr.getZ(i);
    terrainAttr.setY(i, Math.sin(tx * 0.2 + t * 1.1) * 0.38 + Math.cos(tz * 0.2 + t * 0.9) * 0.32);
  }
  terrainAttr.needsUpdate = true;

  // Morph 2,400 Particles smoothly toward activeFormation
  const targetArr = formations[activeFormation];
  const posArr = particleGeo.attributes.position.array;
  const lerpRate = Math.min(1, dt * 2.8);
  for (let i = 0; i < P_COUNT * 3; i++) {
    posArr[i] += (targetArr[i] - posArr[i]) * lerpRate;
  }
  particleGeo.attributes.position.needsUpdate = true;
  morphCloud.rotation.y = t * 0.08;

  // Orbit & bob monoliths
  orbitPhase += (freeOrbitMode ? 0.08 : 0.04) * dt;
  monolithNodes.forEach((n) => {
    const a = n.baseAngle + orbitPhase;
    const bob = Math.sin(t * 1.4 + n.idx) * 0.25;
    n.group.position.set(Math.cos(a) * MONO_R, -1.8 + bob, Math.sin(a) * MONO_R);
    n.spire.rotation.y = t * 1.9 + n.idx;
    n.halo.rotation.z = t * 1.1 + n.idx;
  });

  // Scroll-choreographed camera when not in Free-Orbit
  if (!freeOrbitMode) {
    const camCfg = CHAPTER_CAMERA[activeFormation] || CHAPTER_CAMERA[0];
    camera.position.lerp(camCfg.pos, 0.035);
    controls.target.lerp(camCfg.look, 0.035);
  }

  controls.update();
  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}
animate();

// Dismiss Holographic Boot Loader + Run KPI Count-Up
function startPortal() {
  setTimeout(() => {
    document.getElementById('boot-loader')?.classList.add('done');
    animateCounters();
  }, 500);
}
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', startPortal);
} else {
  startPortal();
}
