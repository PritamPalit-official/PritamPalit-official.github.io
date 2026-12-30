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
holoSphere.userData = { isCore: true };
holoGroup.add(holoSphere);

const holoWire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.38, 1),
  new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.25 })
);
holoWire.userData = { isCore: true };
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

// WebGL Raycast Tooltip & Monolith / 64-Star Click in Free-Orbit Mode
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('webgl-tooltip');
const constellationGroup = new THREE.Group();
holoGroup.add(constellationGroup);
const repoStarMeshes = [];

function openRepoInDrawer(r) {
  openDrawer({
    id: r.name,
    pin: '64-STAR GALAXY // LIVE NODE',
    title: r.name,
    metric: r.homepageUrl ? 'LIVE STREAMLIT APP DEPLOYED' : 'PRODUCTION GITHUB REPOSITORY',
    summary: r.description || 'Deployed Data Analytics & BI production repository.',
    stack: ['Python', 'Live Portal', 'GitHub'],
    hex: '#22d3ee',
    links: {
      streamlit: r.homepageUrl || '',
      repo: r.url,
    },
  });
}

window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  if (!freeOrbitMode) {
    tooltip.classList.add('hidden');
    return;
  }
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([holoSphere, holoWire, ...interactiveMeshes, ...repoStarMeshes], false);
  if (hits.length > 0) {
    const ud = hits[0].object.userData;
    if (ud.isCore) {
      tooltip.innerHTML = '<strong>⚡ GLSL HOLOGRAM CORE</strong><br/>Click to BOOP &amp; fire particle shockwave!';
    } else if (ud.flagship) {
      tooltip.innerHTML = `<strong>${ud.flagship.title}</strong><br/>${ud.flagship.metric}`;
    } else if (ud.repo) {
      tooltip.innerHTML = `<strong>★ ${ud.repo.name}</strong><br/>Click to inspect &amp; launch Live App`;
    }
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
  const hits = raycaster.intersectObjects([holoSphere, holoWire, ...interactiveMeshes, ...repoStarMeshes], false);
  if (hits.length > 0) {
    const ud = hits[0].object.userData;
    if (ud.isCore) {
      triggerShockwave();
      return;
    }
    playCyberTone(640, 0.08);
    if (ud.flagship) openDrawer(ud.flagship);
    else if (ud.repo) openRepoInDrawer(ud.repo);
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

document.getElementById('close-drawer-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  drawer.classList.add('hidden');
  playCyberTone(320, 0.05);
});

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
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = FLAGSHIPS.find((x) => x.id === btn.dataset.id);
      if (f) openDrawer(f);
    });
  });

  flagshipsGrid.querySelectorAll('.flagship-card').forEach((card, idx) => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      if (FLAGSHIPS[idx]) openDrawer(FLAGSHIPS[idx]);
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

function build3DRepoConstellation(repos) {
  const starGeo = new THREE.OctahedronGeometry(0.18, 0);
  const catColors = { flagship: 0x10b981, warehouse: 0x22d3ee, bi: 0xf59e0b, causal: 0xc084fc, ml: 0x38bdf8 };
  repos.forEach((r, idx) => {
    const cat = classifyRepo(r.name);
    const col = catColors[cat] || 0x38bdf8;
    const angle = (idx / repos.length) * Math.PI * 2;
    const radius = 9.4 + (idx % 4) * 1.1;
    const y = Math.sin(idx * 0.85) * 1.9;
    const star = new THREE.Mesh(
      starGeo,
      new THREE.MeshBasicMaterial({ color: col })
    );
    star.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    star.userData = { repo: r };
    constellationGroup.add(star);
    repoStarMeshes.push(star);
  });
}

fetch('./data/repos_catalog.json')
  .then((r) => r.json())
  .then((data) => {
    allRepos = data;
    renderCatalog();
    build3DRepoConstellation(data);
  })
  .catch((err) => console.warn('Could not load repos_catalog.json:', err));

catalogSearch.addEventListener('input', renderCatalog);
toggleAllBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  showAllCards = !showAllCards;
  renderCatalog();
  playCyberTone(520, 0.06);
});

document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === chip));
    renderCatalog();
  });
});

function focusCatalogSearch() {
  const om = document.getElementById('omnibar-modal');
  if (om) return;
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
let arcadeCleanup = null;

queueMicrotask(async () => {
  const obs = {
    scene,
    camera,
    controls,
    composer,
    renderer,
    holoGroup,
    holoUniforms,
    terrainMesh,
    monolithNodes,
    particleGeo,
    formations,
    FLAGSHIPS,
    triggerShockwave,
    setPrismParty,
    applyHologramTheme,
    setFreeOrbit,
    showCoreToast,
    playCyberTone,
    renderWarRoom,
    isFreeOrbit: () => freeOrbitMode,
    isAudioEnabled: () => audioEnabled,
    getAllRepos: () => allRepos,
    getSkylineCache: () => skylineCache,
    setSkylineCache: (d) => { skylineCache = d; },
    setFormation: (idx) => { activeFormation = idx; }
  };
  window.__OBS = obs;

  const drawerEl = document.getElementById('project-drawer');
  const drawerTitleEl = document.getElementById('drawer-title');
  const emitDrawerOpened = () => {
    if (!drawerEl || drawerEl.classList.contains('hidden')) return;
    const title = drawerTitleEl?.textContent || '';
    const match = FLAGSHIPS.find((f) => title.includes(f.title)) || { title, kpi: 'Audited Release', stack: ['SQL', 'Python', 'BI'] };
    window.dispatchEvent(new CustomEvent('obs:drawer-opened', { detail: match }));
  };
  if (drawerEl) {
    new MutationObserver(emitDrawerOpened).observe(drawerEl, { attributes: true, attributeFilter: ['class'] });
  }
  if (drawerTitleEl) {
    new MutationObserver(emitDrawerOpened).observe(drawerTitleEl, { childList: true, characterData: true, subtree: true });
  }

  document.getElementById('toggle-audio-btn')?.addEventListener('click', () => {
    setTimeout(() => window.dispatchEvent(new CustomEvent('obs:audio-toggled', { detail: { enabled: audioEnabled } })), 0);
  });

  setInterval(() => {
    const scoreEl = document.getElementById('arc-score');
    if (scoreEl) {
      const s = parseInt(scoreEl.textContent || '0', 10);
      const prev = parseInt(localStorage.getItem('obs-arcade-best') || '0', 10);
      if (s > prev) localStorage.setItem('obs-arcade-best', String(s));
    }
  }, 1500);

  const aiFormEl = document.getElementById('ai-form');
  const aiInputEl = document.getElementById('ai-input');
  const aiLogEl = document.getElementById('ai-log');
  if (aiFormEl && aiInputEl && aiLogEl) {
    aiFormEl.addEventListener(
      'submit',
      (ev) => {
        const q = aiInputEl.value.trim();
        if (!q || typeof window.GODMODE_AI_EXT !== 'function') return;
        const ext = window.GODMODE_AI_EXT(q);
        if (ext) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          aiInputEl.value = '';
          aiLogEl.insertAdjacentHTML('beforeend', `<div class="ai-msg ai-user">${q.replace(/</g, '&lt;')}</div><div class="ai-msg ai-bot">${ext}</div>`);
          aiLogEl.scrollTop = aiLogEl.scrollHeight;
        }
      },
      true
    );
  }

  try {
    const loaders = [
      ['godmode_shaders_flight', () => import('./js/godmode_shaders_flight.js?v=17'), (m) => m.initShadersAndFlight(obs)],
      ['godmode_skyline_ml', () => import('./js/godmode_skyline_ml.js?v=17'), (m) => m.initSkylineAndML(obs)],
      ['godmode_ai_audio_recruiter', () => import('./js/godmode_ai_audio_recruiter.js?v=17'), (m) => m.initAIAudioRecruiter(obs)],
      ['omniverse_shaders_physics', () => import('./js/omniverse_shaders_physics.js?v=17'), (m) => m.initOmniverseShadersPhysics(obs)],
      ['omniverse_labs_arcade', () => import('./js/omniverse_labs_arcade.js?v=17'), (m) => m.initOmniverseLabs(obs)],
      ['omniverse_studio_a11y', () => import('./js/omniverse_studio_a11y.js?v=17'), (m) => m.initOmniverseStudioA11y(obs)],
      ['ultimatum_webgpu_director', () => import('./js/ultimatum_webgpu_director.js?v=17'), (m) => m.initUltimatumWebGPUDirector(obs)],
      ['ultimatum_warroom_deep', () => import('./js/ultimatum_warroom_deep.js?v=17'), (m) => m.initUltimatumWarRoomDeep(obs)],
      ['ultimatum_labs_verticals', () => import('./js/ultimatum_labs_verticals.js?v=17'), (m) => m.initUltimatumVerticalLabs(obs)],
      ['ultimatum_swarm_storage_fed', () => import('./js/ultimatum_swarm_storage_fed.js?v=17'), (m) => m.initUltimatumSwarmStorageFed(obs)],
      ['ascension_shared', () => import('./js/ascension_shared.js?v=17'), (m) => { obs.__runWarRoomCleanups = m.runAllWarRoomCleanups; }],
      ['ascension_shaders_physics', () => import('./js/ascension_shaders_physics.js?v=17'), (m) => m.initAscensionShadersPhysics(obs)],
      ['ascension_compute_core', () => import('./js/ascension_compute_core.js?v=17'), (m) => m.initAscensionComputeCore(obs)],
      ['ascension_ml_science', () => import('./js/ascension_ml_science.js?v=17'), (m) => m.initAscensionMLScience(obs)],
      ['ascension_verticals_biz', () => import('./js/ascension_verticals_biz.js?v=17'), (m) => m.initAscensionVerticalsBiz(obs)],
      ['ascension_verticals_ops', () => import('./js/ascension_verticals_ops.js?v=17'), (m) => m.initAscensionVerticalsOps(obs)],
      ['ascension_data_eng_arcade', () => import('./js/ascension_data_eng_arcade.js?v=17'), (m) => m.initAscensionDataEngArcade(obs)],
      ['ascension_infra_trust', () => import('./js/ascension_infra_trust.js?v=17'), (m) => m.initAscensionInfraTrust(obs)],
      ['ascension_sovereign_codex', () => import('./js/ascension_sovereign_codex.js?v=25'), (m) => m.initAscensionSovereignCodex(obs)],
      ['empyrean_design_os', () => import('./js/empyrean_design_os.js?v=25'), (m) => m.initEmpyreanDesignOS(obs)],
      ['empyrean_infra_suites', () => import('./js/empyrean_infra_suites.js?v=25'), (m) => m.initEmpyreanInfraSuites(obs)],
      ['empyrean_physics_neural', () => import('./js/empyrean_physics_neural.js?v=27'), (m) => m.initEmpyreanPhysicsNeural(obs)],
      ['empyrean_causal_ml', () => import('./js/empyrean_causal_ml.js?v=25'), (m) => m.initEmpyreanCausalML(obs)],
      ['empyrean_systems_twins', () => import('./js/empyrean_systems_twins.js?v=25'), (m) => m.initEmpyreanSystemsTwins(obs)],
      ['supremacy_quantum_compilers', () => import('./js/supremacy_quantum_compilers.js?v=45'), (m) => m.initSupremacyQuantumCompilers(obs)],
      ['supremacy_rl_crypto_phys', () => import('./js/supremacy_rl_crypto_phys.js?v=45'), (m) => m.initSupremacyRlCryptoPhys(obs)],
      ['supremacy_quant_earth_db', () => import('./js/supremacy_quant_earth_db.js?v=45'), (m) => m.initSupremacyQuantEarthDb(obs)],
      ['supremacy_geom_mech_res', () => import('./js/supremacy_geom_mech_res.js?v=45'), (m) => m.initSupremacyGeomMechRes(obs)],
      ['supremacy_resilience_apex', () => import('./js/supremacy_resilience_apex.js?v=45'), (m) => m.initSupremacyResilienceApex(obs)],
      ['zenith_robotics_ca_cat', () => import('./js/zenith_robotics_ca_cat.js?v=60'), (m) => m.initZenithRoboticsCaCat(obs)],
      ['zenith_relativity_cv_os', () => import('./js/zenith_relativity_cv_os.js?v=60'), (m) => m.initZenithRelativityCvOs(obs)],
      ['zenith_ising_games_worlds', () => import('./js/zenith_ising_games_worlds.js?v=60'), (m) => m.initZenithIsingGamesWorlds(obs)],
      ['zenith_meta_60k', () => import('./js/zenith_meta_60k.js?v=60'), (m) => m.initZenithMeta60k(obs)],
      ['transcendence_cfd_fem_plasma', () => import('./js/transcendence_cfd_fem_plasma.js?v=100'), (m) => m.initTranscendenceCfdFemPlasma(obs)],
      ['transcendence_space_crypto_chaos', () => import('./js/transcendence_space_crypto_chaos.js?v=100'), (m) => m.initTranscendenceSpaceCryptoChaos(obs)],
      ['transcendence_math_qec_museum', () => import('./js/transcendence_math_qec_museum.js?v=100'), (m) => m.initTranscendenceMathQecMuseum(obs)],
      ['transcendence_100k_crown', () => import('./js/transcendence_100k_crown.js?v=100'), (m) => m.initTranscendence100kCrown(obs)],
      ['omniscience_aero_nuclear_meta', () => import('./js/omniscience_aero_nuclear_meta.js?v=150'), (m) => m.initOmniscienceAeroNuclearMeta(obs)],
      ['omniscience_hott_soft_bio', () => import('./js/omniscience_hott_soft_bio.js?v=150'), (m) => m.initOmniscienceHottSoftBio(obs)],
      ['omniscience_geodesy_vsa_formal', () => import('./js/omniscience_geodesy_vsa_formal.js?v=150'), (m) => m.initOmniscienceGeodesyVsaFormal(obs)],
      ['omniscience_150k_crown', () => import('./js/omniscience_150k_crown.js?v=150'), (m) => m.initOmniscience150kCrown(obs)],
      ['absolute_qed_acoustics_topo', () => import('./js/absolute_qed_acoustics_topo.js?v=200'), (m) => m.initAbsoluteQedAcousticsTopo(obs)],
      ['absolute_dynamo_compiler_mhd', () => import('./js/absolute_dynamo_compiler_mhd.js?v=200'), (m) => m.initAbsoluteDynamoCompilerMhd(obs)],
      ['absolute_optics_astro_econ', () => import('./js/absolute_optics_astro_econ.js?v=200'), (m) => m.initAbsoluteOpticsAstroEcon(obs)],
      ['absolute_200k_crown', () => import('./js/absolute_200k_crown.js?v=200'), (m) => m.initAbsolute200kCrown(obs)],
      ['infinity_gauge_topo_optics', () => import('./js/infinity_gauge_topo_optics.js?v=500'), (m) => m.initInfinityGaugeTopoOptics(obs)],
      ['infinity_climate_byz_turbulence', () => import('./js/infinity_climate_byz_turbulence.js?v=500'), (m) => m.initInfinityClimateByzTurbulence(obs)],
      ['infinity_neuro_active_inf', () => import('./js/infinity_neuro_active_inf.js?v=500'), (m) => m.initInfinityNeuroActiveInf(obs)],
      ['infinity_500k_crown', () => import('./js/infinity_500k_crown.js?v=500'), (m) => m.initInfinity500kCrown(obs)]
    ];
    window.__OBS_LOAD_ERRORS = [];
    const results = await Promise.allSettled(loaders.map(([, fn]) => fn()));
    results.forEach((res, idx) => {
      const [name, , initFn] = loaders[idx];
      if (res.status === 'rejected') {
        const msg = `${name}: ${res.reason?.message || res.reason}`;
        window.__OBS_LOAD_ERRORS.push(msg);
        console.error('Module import failed:', msg);
      } else {
        try {
          initFn(res.value);
        } catch (initErr) {
          const msg = `${name} init: ${initErr?.message || initErr}`;
          window.__OBS_LOAD_ERRORS.push(msg);
          console.error('Module init failed:', msg);
        }
      }
    });

    document.getElementById('daylight-toggle-btn')?.addEventListener('click', (e) => {
      const nextDay = document.documentElement.getAttribute('data-daylight') !== 'true';
      obs.ascensionBiome?.setDaylight?.(nextDay);
      e.currentTarget.textContent = nextDay ? '☾ Obsidian' : '☀ Daylight';
    });
    if (window.__OBS_BOOT?.warroom) {
      const targetTab = document.querySelector(`.wr-tab[data-wr="${window.__OBS_BOOT.warroom}"]`);
      targetTab?.click();
    }
  } catch (err) {
    console.warn('God-Mode modules partial load:', err);
  }
});

async function renderWarRoom(tab) {
  if (arcadeCleanup) {
    arcadeCleanup();
    arcadeCleanup = null;
  }
  window.__OBS?.__runWarRoomCleanups?.();
  if (Array.isArray(window.__OBS?.warRoomHandlers)) {
    for (const handler of window.__OBS.warRoomHandlers) {
      const handledAsc = await handler(tab, warroomStage);
      if (handledAsc) return;
    }
  }
  if (window.__OBS?.ultimatumWarRoom1) {
    const handled3 = await window.__OBS.ultimatumWarRoom1(tab, warroomStage);
    if (handled3) return;
  }
  if (window.__OBS?.omniverseWarRoom) {
    const handled2 = await window.__OBS.omniverseWarRoom(tab, warroomStage);
    if (handled2) return;
  }
  if (window.__OBS?.godmodeWarRoom) {
    const handled = await window.__OBS.godmodeWarRoom(tab, warroomStage);
    if (handled) return;
  }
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
  } else if (tab === 'sql') {
    const factSample = [
      { Region: 'UK', Layout: 'Layout A (CSV)', Revenue: 205941.43, Returns: 11551.37, Orders: 794 },
      { Region: 'Europe', Layout: 'Layout B (SAP)', Revenue: 118574.94, Returns: 2342.84, Orders: 468 },
      { Region: 'Rest of World', Layout: 'Layout C (GBP 000)', Revenue: 77867.65, Returns: 1328.50, Orders: 300 },
    ];
    const presets = {
      region_summary: `SELECT Region, Layout, ROUND(SUM(Revenue), 2) AS Gross_GBP,\n       ROUND(SUM(Revenue) - SUM(Returns), 2) AS Net_GBP, SUM(Orders) AS Orders\nFROM fact_sales\nGROUP BY Region, Layout\nORDER BY Gross_GBP DESC;`,
      ga4_pruning: `SELECT device_category, COUNT(*) AS sessions,\n       ROUND(AVG(reached_purchase) * 100, 2) AS conv_pct\nFROM ecommerce_mart.fct_ga4_sessions\nWHERE _TABLE_SUFFIX BETWEEN '20201101' AND '20210131'\nGROUP BY device_category;`,
      cuped_eval: `SELECT variant, COUNT(*) AS users, ROUND(AVG(spend), 3) AS mean_spend,\n       '48.8% variance cut (rho=0.70)' AS cuped_effect\nFROM ab_hillstrom_experiment\nGROUP BY variant;`,
    };
    warroomStage.innerHTML = `
      <div class="wr-panel">
        <div class="sql-presets">
          <button class="btn btn-outline btn-sm sql-pre" data-sql="region_summary" type="button">1. Multi-Layout MIS Rollup</button>
          <button class="btn btn-ghost btn-sm sql-pre" data-sql="ga4_pruning" type="button">2. GA4 Partition Pruning</button>
          <button class="btn btn-ghost btn-sm sql-pre" data-sql="cuped_eval" type="button">3. CUPED Experiment Split</button>
        </div>
        <textarea id="sql-editor" class="sql-editor">${presets.region_summary}</textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0">
          <button id="run-sql-btn" class="btn btn-emerald btn-sm" type="button">Execute Query ▶</button>
          <span id="sql-timing" style="font-family:var(--mono);font-size:0.7rem;color:#34d399">Engine: DuckDB Web Sim · Ready</span>
        </div>
        <div id="sql-output"></div>
      </div>`;

    const execQuery = () => {
      const q = document.getElementById('sql-editor').value.toLowerCase();
      const outEl = document.getElementById('sql-output');
      const timingEl = document.getElementById('sql-timing');
      playCyberTone(780, 0.06);
      if (q.includes('ga4') || q.includes('_table_suffix')) {
        timingEl.textContent = 'Scanned 7.62% bytes (92.38% pruned) · 1.2 ms';
        outEl.innerHTML = `<table class="mis-table"><thead><tr><th>device_category</th><th>sessions</th><th>conv_pct</th><th>pruning_status</th></tr></thead><tbody><tr><td>desktop</td><td>31,420</td><td>48.92%</td><td><span class="status-badge st-pass">PRUNED 92.4%</span></td></tr><tr><td>mobile</td><td>28,580</td><td>9.03%</td><td><span class="status-badge st-fail">-39.89 pp GAP</span></td></tr></tbody></table>`;
      } else if (q.includes('cuped') || q.includes('hillstrom')) {
        timingEl.textContent = '64,000 rows · CUPED theta=0.70 · 1.8 ms';
        outEl.innerHTML = `<table class="mis-table"><thead><tr><th>variant</th><th>users</th><th>mean_spend</th><th>cuped_effect</th></tr></thead><tbody><tr><td>Email Campaign</td><td>42,613</td><td>$1.142</td><td><span class="status-badge st-pass">+$0.130 LIFT</span></td></tr><tr><td>Control Holdout</td><td>21,387</td><td>$0.653</td><td><span class="status-badge st-miss">QINI AUC 187.77</span></td></tr></tbody></table>`;
      } else {
        timingEl.textContent = '18 files reconciled · Rules R1–R6 · 0.9 ms';
        outEl.innerHTML = `<table class="mis-table"><thead><tr><th>Region</th><th>Layout</th><th>Gross_GBP</th><th>Net_GBP</th><th>Orders</th></tr></thead><tbody>${factSample
          .map((r) => `<tr><td>${r.Region}</td><td>${r.Layout}</td><td>£${r.Revenue.toLocaleString()}</td><td>£${(r.Revenue - r.Returns).toLocaleString(undefined, { maximumFractionDigits: 2 })}</td><td>${r.Orders}</td></tr>`)
          .join('')}</tbody></table>`;
      }
    };
    warroomStage.querySelectorAll('.sql-pre').forEach((b) => {
      b.addEventListener('click', () => {
        document.getElementById('sql-editor').value = presets[b.dataset.sql];
        execQuery();
      });
    });
    document.getElementById('run-sql-btn').addEventListener('click', execQuery);
    execQuery();
  } else if (tab === 'arcade') {
    warroomStage.innerHTML = `
      <div class="wr-panel arcade-shell">
        <div class="arcade-hud">
          <div class="arcade-stats">
            <span>SCORE: <strong id="arc-score">0</strong></span>
            <span>CLEANED: <strong id="arc-cleaned">0</strong></span>
            <span>BOARDROOM HP: <strong id="arc-hp">100%</strong></span>
            <span>TIME: <strong id="arc-time">20s</strong></span>
          </div>
          <button id="arc-restart-btn" class="btn btn-emerald btn-sm" type="button">Restart Run ▶</button>
        </div>
        <div class="arcade-canvas-wrap">
          <canvas id="arcade-canvas" width="760" height="290"></canvas>
        </div>
        <p id="arc-status" style="font-size:0.78rem;color:#cbd5e1">Move mouse or use <code>←</code> / <code>→</code> keys to steer the <strong>PowerQuery M Filter</strong>. Catch dirty rows (<code>NULL</code>, <code>#REF!</code>, <code>NaN</code>, <code>DUPE</code>) for <strong>+10 pts</strong> — dodge <code>DROP TABLE</code> hazards!</p>
      </div>`;

    const c = document.getElementById('arcade-canvas');
    const ctx = c.getContext('2d');
    const scoreEl = document.getElementById('arc-score');
    const cleanedEl = document.getElementById('arc-cleaned');
    const hpEl = document.getElementById('arc-hp');
    const timeEl = document.getElementById('arc-time');
    const statusEl = document.getElementById('arc-status');

    let score = 0;
    let cleaned = 0;
    let hp = 100;
    let timeLeft = 20;
    let running = true;
    let paddleX = c.width / 2 - 58;
    const paddleW = 116;
    const paddleH = 14;
    let drops = [];
    let bursts = [];
    let lastSpawn = 0;
    let lastSecTick = performance.now();
    let rafId = 0;

    const badTokens = ['NULL', '#REF!', 'NaN', 'DUPE', 'BAD_DATE'];
    const hazardTokens = ['DROP TABLE', 'HARDCODE'];

    const resetGame = () => {
      score = 0;
      cleaned = 0;
      hp = 100;
      timeLeft = 20;
      running = true;
      drops = [];
      bursts = [];
      lastSecTick = performance.now();
      scoreEl.textContent = '0';
      cleanedEl.textContent = '0';
      hpEl.textContent = '100%';
      timeEl.textContent = '20s';
      statusEl.innerHTML = 'PowerQuery M Filter active! Zap dirty tokens (+10) &amp; dodge <code>DROP TABLE</code> (-20% HP).';
      playCyberTone(640, 0.08);
    };

    const onPointerMove = (e) => {
      const rect = c.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * c.width;
      paddleX = Math.max(8, Math.min(c.width - paddleW - 8, relX - paddleW / 2));
    };
    const onKeyDown = (e) => {
      if (!running) return;
      if (e.key === 'ArrowLeft') paddleX = Math.max(8, paddleX - 28);
      if (e.key === 'ArrowRight') paddleX = Math.min(c.width - paddleW - 8, paddleX + 28);
    };

    c.addEventListener('pointermove', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    document.getElementById('arc-restart-btn').addEventListener('click', resetGame);

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, c.width, c.height);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < c.width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, c.height);
        ctx.stroke();
      }

      if (running) {
        if (now - lastSecTick >= 1000) {
          lastSecTick = now;
          timeLeft = Math.max(0, timeLeft - 1);
          timeEl.textContent = `${timeLeft}s`;
          if (timeLeft === 0 || hp <= 0) {
            running = false;
            const verdict = score >= 100
              ? `🏆 BOARDROOM READY! Cleaned ${cleaned} dirty rows (${score} pts) — Hire Pritam Immediately!`
              : `Run Complete! Cleaned ${cleaned} dirty rows (${score} pts) — Click Restart Run to beat 100 pts!`;
            statusEl.innerHTML = `<strong style="color:#6ee7b7">${verdict}</strong>`;
            playCyberTone(score >= 100 ? 880 : 340, 0.14);
          }
        }

        if (now - lastSpawn > 520) {
          lastSpawn = now;
          const isHazard = Math.random() < 0.24;
          const label = isHazard
            ? hazardTokens[Math.floor(Math.random() * hazardTokens.length)]
            : badTokens[Math.floor(Math.random() * badTokens.length)];
          drops.push({
            x: 34 + Math.random() * (c.width - 120),
            y: -16,
            vy: 2.1 + Math.random() * 1.9,
            label,
            isHazard,
            w: isHazard ? 90 : 72,
          });
        }

        const paddleY = c.height - 26;
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.y += d.vy;
          const hit = d.y + 20 >= paddleY && d.y <= paddleY + paddleH && d.x + d.w >= paddleX && d.x <= paddleX + paddleW;
          if (hit) {
            if (d.isHazard) {
              score = Math.max(0, score - 15);
              hp = Math.max(0, hp - 20);
              playCyberTone(180, 0.12);
              bursts.push({ x: d.x + d.w / 2, y: paddleY, text: '-15!', color: '#fb7185', life: 1 });
            } else {
              score += 10;
              cleaned += 1;
              playCyberTone(740 + (cleaned % 5) * 45, 0.05);
              bursts.push({ x: d.x + d.w / 2, y: paddleY, text: '+10 CLEAN', color: '#34d399', life: 1 });
            }
            scoreEl.textContent = String(score);
            cleanedEl.textContent = String(cleaned);
            hpEl.textContent = `${hp}%`;
            drops.splice(i, 1);
            continue;
          }
          if (d.y > c.height + 24) {
            if (!d.isHazard) {
              hp = Math.max(0, hp - 5);
              hpEl.textContent = `${hp}%`;
            }
            drops.splice(i, 1);
          }
        }
      }

      // Draw falling tokens
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drops.forEach((d) => {
        ctx.fillStyle = d.isHazard ? 'rgba(244, 63, 94, 0.25)' : 'rgba(16, 185, 129, 0.22)';
        ctx.strokeStyle = d.isHazard ? '#fb7185' : '#22d3ee';
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = d.isHazard ? '#fecdd3' : '#ecfeff';
        ctx.fillText(d.label, d.x + d.w / 2, d.y + 11);
      });

      // Draw paddle
      const grad = ctx.createLinearGradient(paddleX, 0, paddleX + paddleW, 0);
      grad.addColorStop(0, '#10b981');
      grad.addColorStop(1, '#22d3ee');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(paddleX, c.height - 26, paddleW, paddleH, 7);
      ctx.fill();
      ctx.fillStyle = '#04120e';
      ctx.font = '800 9.5px "JetBrains Mono", monospace';
      ctx.fillText('M_QUERY_FILTER', paddleX + paddleW / 2, c.height - 19);

      // Draw bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.y -= 1.1;
        b.life -= 0.035;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = b.life;
        ctx.fillStyle = b.color;
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.fillText(b.text, b.x, b.y);
        ctx.globalAlpha = 1;
      }
    };
    rafId = requestAnimationFrame(loop);

    arcadeCleanup = () => {
      cancelAnimationFrame(rafId);
      c.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
    };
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
let coreBoopPulse = 0;
let shockwaveForce = 0;
let gravityMode = false;
let prismParty = false;
const gravityWorld = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const dt = Math.min(0.05, t - prevT);
  prevT = t;

  coreBoopPulse = Math.max(0, coreBoopPulse - dt * 1.4);
  shockwaveForce = Math.max(0, shockwaveForce - dt * 2.2);

  if (prismParty) {
    holoUniforms.uColorA.value.setHSL((t * 0.18) % 1, 0.85, 0.56);
    holoUniforms.uColorB.value.setHSL((t * 0.18 + 0.42) % 1, 0.9, 0.62);
    holoWire.material.color.setHSL((t * 0.22 + 0.2) % 1, 0.85, 0.65);
  }

  const coreScale = 1 + Math.sin(t * 28) * coreBoopPulse * 0.22;
  holoSphere.scale.setScalar(coreScale);
  holoWire.scale.setScalar(1 + Math.cos(t * 24) * coreBoopPulse * 0.16);

  holoUniforms.uTime.value = t;
  holoSphere.rotation.y = t * (prismParty ? 0.85 : 0.28);
  holoWire.rotation.y = -t * (prismParty ? 0.72 : 0.2);
  holoWire.rotation.x = Math.sin(t * 0.35) * 0.25;
  const ringMult = prismParty ? 3.1 : 1.0;
  gimbalRings[0].rotation.z = t * 0.55 * ringMult;
  gimbalRings[1].rotation.x = -0.7 + t * 0.45 * ringMult;
  gimbalRings[2].rotation.y = -0.4 + t * 0.65 * ringMult;

  // Dynamic Terrain Wave
  for (let i = 0; i < terrainAttr.count; i++) {
    const tx = terrainAttr.getX(i);
    const tz = terrainAttr.getZ(i);
    terrainAttr.setY(i, Math.sin(tx * 0.2 + t * 1.1) * 0.38 + Math.cos(tz * 0.2 + t * 0.9) * 0.32);
  }
  terrainAttr.needsUpdate = true;

  // Morph 2,400 Particles + Shockwave Blast + Cursor Gravity Well
  const targetArr = formations[activeFormation];
  const posArr = particleGeo.attributes.position.array;
  const lerpRate = Math.min(1, dt * 2.8);
  if (gravityMode) {
    gravityWorld.set(pointer.x * 8.5, pointer.y * 5.2, 0).applyQuaternion(camera.quaternion);
  }
  for (let i = 0; i < P_COUNT; i++) {
    const i3 = i * 3;
    let px = posArr[i3] + (targetArr[i3] - posArr[i3]) * lerpRate;
    let py = posArr[i3 + 1] + (targetArr[i3 + 1] - posArr[i3 + 1]) * lerpRate;
    let pz = posArr[i3 + 2] + (targetArr[i3 + 2] - posArr[i3 + 2]) * lerpRate;

    if (shockwaveForce > 0.01) {
      const len = Math.hypot(px, py, pz) || 1;
      const blast = shockwaveForce * 0.55;
      px += (px / len) * blast;
      py += (py / len) * blast;
      pz += (pz / len) * blast;
    }

    if (gravityMode) {
      const dx = gravityWorld.x - px;
      const dy = gravityWorld.y - py;
      const dz = gravityWorld.z - pz;
      const distSq = dx * dx + dy * dy + dz * dz + 0.5;
      if (distSq < 42) {
        const pull = (1 - distSq / 42) * dt * 6.5;
        px += (dx - dz * 0.35) * pull;
        py += dy * pull;
        pz += (dz + dx * 0.35) * pull;
      }
    }

    posArr[i3] = px;
    posArr[i3 + 1] = py;
    posArr[i3 + 2] = pz;
  }
  particleGeo.attributes.position.needsUpdate = true;
  morphCloud.rotation.y = t * (prismParty ? 0.24 : 0.08);
  constellationGroup.rotation.y = -t * (prismParty ? 0.16 : 0.05);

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


// =========================================================================
// 8. WEBAUDIO CYBER SYNTH & DYNAMIC GLSL THEME SWITCHER
// =========================================================================
let audioEnabled = false;
let audioCtx = null;

function playCyberTone(freq = 520, duration = 0.06) {
  if (!audioEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    /* ignore audio policy restrictions */
  }
}

const toggleAudioBtn = document.getElementById('toggle-audio-btn');
toggleAudioBtn?.addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  toggleAudioBtn.textContent = audioEnabled ? '🔊 Audio' : '🔇 Audio';
  toggleAudioBtn.setAttribute('aria-pressed', String(audioEnabled));
  if (audioEnabled) playCyberTone(660, 0.09);
});

const THEME_PALETTES = {
  emerald: { colorA: 0x10b981, colorB: 0x22d3ee, wire: 0x34d399, terrain: 0x10b981, light: 0x34d399 },
  violet: { colorA: 0xa855f7, colorB: 0x38bdf8, wire: 0xc084fc, terrain: 0xa855f7, light: 0xc084fc },
  amber: { colorA: 0xf59e0b, colorB: 0xfb7185, wire: 0xfbbf24, terrain: 0xf59e0b, light: 0xfbbf24 },
  crimson: { colorA: 0xf43f5e, colorB: 0xfb923c, wire: 0xfb7185, terrain: 0xf43f5e, light: 0xfb7185 },
  arctic: { colorA: 0x38bdf8, colorB: 0xa5f3fc, wire: 0x7dd3fc, terrain: 0x38bdf8, light: 0x7dd3fc },
};

function applyHologramTheme(themeKey) {
  if (typeof prismParty !== 'undefined' && prismParty) {
    prismParty = false;
    const pb = document.getElementById('orbit-prism-btn');
    if (pb) {
      pb.textContent = '🌈 Prism: OFF';
      pb.classList.remove('btn-active-pill');
    }
  }
  const palette = THEME_PALETTES[themeKey] || THEME_PALETTES.emerald;
  if (themeKey === 'emerald') {
    delete document.body.dataset.theme;
  } else {
    document.body.dataset.theme = themeKey;
  }
  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.theme === themeKey);
  });
  holoUniforms.uColorA.value.setHex(palette.colorA);
  holoUniforms.uColorB.value.setHex(palette.colorB);
  holoWire.material.color.setHex(palette.wire);
  terrainMesh.material.color.setHex(palette.terrain);
  dirLight1.color.setHex(palette.light);
  playCyberTone(580, 0.07);
}

document.querySelectorAll('.theme-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    applyHologramTheme(dot.dataset.theme || 'emerald');
  });
});

// =========================================================================
// 9. ASK PRITAM.AI INTERACTIVE RECRUITER TERMINAL
// =========================================================================
const aiModal = document.getElementById('ai-modal');
const openAiBtn = document.getElementById('open-ai-btn');
const dockAiBtn = document.getElementById('dock-ai-btn');
const closeAiBtn = document.getElementById('close-ai-btn');
const aiForm = document.getElementById('ai-form');
const aiInput = document.getElementById('ai-input');
const aiLog = document.getElementById('ai-log');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function appendAiMessage(role, html) {
  if (!aiLog) return;
  const div = document.createElement('div');
  div.className = `ai-msg ${role === 'user' ? 'ai-user' : 'ai-bot'}`;
  div.innerHTML = role === 'user'
    ? `<strong>RECRUITER &gt;</strong> ${escapeHtml(html)}`
    : `<strong>PRITAM.AI &gt;</strong> ${html}`;
  aiLog.appendChild(div);
  aiLog.scrollTop = aiLog.scrollHeight;
}

function openAiModal() {
  if (!aiModal) return;
  aiModal.classList.remove('hidden');
  playCyberTone(640, 0.07);
  setTimeout(() => aiInput?.focus(), 60);
}

function closeAiModal() {
  if (!aiModal) return;
  aiModal.classList.add('hidden');
  playCyberTone(380, 0.05);
}

openAiBtn?.addEventListener('click', openAiModal);
dockAiBtn?.addEventListener('click', openAiModal);
closeAiBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeAiModal();
});
aiModal?.addEventListener('click', (e) => {
  if (e.target === aiModal) closeAiModal();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
    e.preventDefault();
    if (aiModal?.classList.contains('hidden')) openAiModal();
    else closeAiModal();
  } else if (e.key === 'Escape' && aiModal && !aiModal.classList.contains('hidden')) {
    closeAiModal();
  }
});

function navigateToWarRoom(tabKey) {
  closeAiModal();
  document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
  const targetTab = document.querySelector(`.wr-tab[data-wr="${tabKey}"]`);
  if (targetTab) {
    targetTab.click();
  } else {
    renderWarRoom(tabKey);
  }
}

function answerRecruiterQuery(rawQuery) {
  const q = rawQuery.trim().toLowerCase();

  // Direct Portal Action Commands
  if (q === 'warroom' || q === 'war-room' || q === 'cuped') {
    navigateToWarRoom('cuped');
    return 'Launching <strong>War-Room OS // A/B CUPED Engine</strong> in Chapter 04.';
  }
  if (q === 'sql' || q === 'sandbox') {
    navigateToWarRoom('sql');
    return 'Opening <strong>War-Room OS // Live SQL Sandbox</strong> so you can execute DuckDB & BigQuery queries live.';
  }
  if (q === 'arcade' || q === 'game' || q === 'play') {
    navigateToWarRoom('arcade');
    return 'Booted <strong>06 // 🎮 Dirty-Data Arcade</strong>! Steer the PowerQuery M paddle to zap <code>NULL</code> &amp; <code>#REF!</code> rows before they hit the boardroom.';
  }
  if (q === 'party' || q === 'prism' || q === 'disco') {
    closeAiModal();
    setFreeOrbit(true);
    setPrismParty(true);
    triggerShockwave('🌈 PRISM PARTY MODE ACTIVATED! 64 stars in rainbow overdrive.');
    return 'Activated <strong>🌈 Prism Party Overdrive</strong> inside 3D Orbit!';
  }
  if (q === 'shockwave' || q === 'boom' || q === 'boop') {
    closeAiModal();
    triggerShockwave();
    return 'Fired radial shockwave across <strong>2,400 GPU particles</strong>!';
  }
  if (q.includes('chai') || q.includes('coffee') || q.includes('fuel')) {
    return '<strong>Fuel Telemetry:</strong> 99.4% Filter Coffee &amp; Masala Chai · 0.6% pure stubbornness debugging Power Query circular refs · 0% hardcoded VLOOKUPs.';
  }
  if (q.includes('roast') || q.includes('joke') || q.includes('fun')) {
    return '<strong>Analyst Self-Roast:</strong> Writes automated <code>pytest</code> &amp; <code>dbt</code> reconciliation gates because trusting raw corporate Excel files is an extreme sport. Also boops his own 3D hologram sphere for dopamine.';
  }
  if (q === 'alm' || q === 'nim') {
    navigateToWarRoom('alm');
    return 'Opening <strong>War-Room OS // Banking NIM Shock Simulator</strong>.';
  }
  if (q === 'orbit' || q === '3d') {
    closeAiModal();
    setFreeOrbit(true);
    return 'Activated <strong>3D Free-Orbit Mode</strong>. Drag to inspect the 6 Flagship Monoliths and 64-Star Repo Constellation.';
  }
  if (q === 'galaxy' || q === '64' || q === 'apps') {
    closeAiModal();
    document.getElementById('chapter-galaxy')?.scrollIntoView({ behavior: 'smooth' });
    return `Scrolled to <strong>Chapter 03 // All ${allRepos.length || 64} Live Analytics & BI Applications</strong>.`;
  }
  if (q === 'resume' || q === 'cv') {
    window.open('./assets/Pritam_Palit_Resume.pdf', '_blank', 'noopener,noreferrer');
    return 'Opened <strong>Pritam_Palit_Resume.pdf</strong> in a new tab (<a href="./assets/Pritam_Palit_Resume.pdf" download="Pritam_Palit_Resume.pdf">Download PDF ↓</a>).';
  }
  if (q === 'violet' || q === 'amber' || q === 'emerald') {
    applyHologramTheme(q);
    return `Switched GLSL Hologram Core palette to <strong>${q.toUpperCase()}</strong>.`;
  }

  // Interview & Technical Q&A
  if (q.includes('hire') || q.includes('why') || q.includes('stand out') || q.includes('summary')) {
    return (
      '<strong>3 reasons Pritam stands out for Data / Business / MIS Analyst roles:</strong><br/>' +
      '1) <strong>1+ yr real industry experience</strong> across BFSI (HDFC Life) and EdTech growth (Coding Ninjas), not just classroom notebooks.<br/>' +
      '2) <strong>Certified BI Governance:</strong> Microsoft Certified Power BI Data Analyst Associate (<strong>PL-300</strong>) + Google Data Analytics.<br/>' +
      `3) <strong>64/64 Live Cloud Apps:</strong> Every GitHub project ships interactive Streamlit, Tableau Public, Power BI, or dbt/BigQuery pipelines—verified with pytest & CI.`
    );
  }
  if (q.includes('hdfc') || q.includes('experience') || q.includes('coding ninjas') || q.includes('bfsi')) {
    return (
      'At <strong>HDFC Life</strong> (BFSI), Pritam built automated KPI & branch persistency MIS packs, reconciled multi-sheet policy reporting with zero-discrepancy checks, and cut manual Excel prep overhead.<br/>' +
      'At <strong>Coding Ninjas</strong>, he analyzed funnel conversion, lead-to-enrollment drop-offs, and campaign cohort ROI.<br/>' +
      '<em>Tip:</em> Try <code>warroom</code> or click the <strong>Banking NIM Shock</strong> & <strong>Control-Total MIS Gate</strong> tabs to test his BFSI logic live.'
    );
  }
  if (q.includes('powerquery') || q.includes('control-total') || q.includes('mis') || q.includes('excel')) {
    return (
      '<strong>PowerQuery Control-Total MIS Pack (Pin 06):</strong> Unifies 18 fragmented raw monthly sheets using <strong>Power Query M</strong> transformations and enforces a hard <strong>Control-Total Gate</strong> (Debit = Credit, Revenue & Headcount tie-out before executive pack export via OpenPyXL). ' +
      '<a href="https://pritampalit-powerquery-control-total-mis-pack.streamlit.app/" target="_blank" rel="noreferrer">Open Live Streamlit App ↗</a>'
    );
  }
  if (q.includes('bigquery') || q.includes('dbt') || q.includes('ga4') || q.includes('warehouse') || q.includes('sql')) {
    return (
      '<strong>GA4 dbt Clickstream Warehouse (Pin 01):</strong> Models nested Google Analytics 4 event arrays using <code>UNNEST()</code> scalar subqueries, <code>_TABLE_SUFFIX</code> partition pruning (~68-70% query scan reduction), incremental <code>dbt</code> marts, and <code>pytest</code>/<code>dbt test</code> schema contracts. Type <code>sql</code> to run live queries in the War-Room Sandbox!'
    );
  }
  if (q.includes('power bi') || q.includes('pl-300') || q.includes('pl300') || q.includes('tableau') || q.includes('dax') || q.includes('lod')) {
    return (
      'Pritam is <strong>Microsoft Certified (PL-300)</strong> and maintains live <strong>Tableau Public</strong> cockpits: <br/>' +
      '• <strong>Banking ALM Treasury Cockpit:</strong> Deposit Beta modeling & +100/+200 bps NIM shock sensitivity.<br/>' +
      '• <strong>Synthea Clinical Care-Gap Cockpit:</strong> Nested Tableau <code>{FIXED}</code> / <code>{INCLUDE}</code> LOD expressions & nurse-outreach What-If parameters.'
    );
  }
  if (q.includes('a/b') || q.includes('ab ') || q.includes('cuped') || q.includes('causal') || q.includes('python') || q.includes('ml')) {
    return (
      '<strong>A/B Experimentation & Causal Uplift Kit (Pin 04):</strong> Implements <strong>CUPED variance reduction</strong>, Sample Ratio Mismatch (SRM) Chi-Square checks, Welch t-tests, and sequential peeking guardrails in Python (<code>SciPy</code>, <code>Statsmodels</code>, <code>Pytest</code>). Type <code>cuped</code> to adjust sample size & pre-metric correlation live!'
    );
  }

  // Dynamic Search across Top 6 Flagships + all 64 Repositories
  const tokens = q.split(/\s+/).filter((t) => t.length > 2);
  const flagshipMatch = FLAGSHIPS.find((f) => {
    const hay = `${f.title} ${f.summary} ${f.metric} ${f.stack.join(' ')}`.toLowerCase();
    return tokens.some((t) => hay.includes(t));
  });
  const repoMatches = allRepos
    .filter((r) => {
      const hay = `${r.name} ${r.description || ''}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 3);

  if (flagshipMatch || repoMatches.length) {
    const parts = [];
    if (flagshipMatch) {
      parts.push(`<strong>Flagship Match — ${escapeHtml(flagshipMatch.title)}:</strong> ${escapeHtml(flagshipMatch.metric)} (${flagshipMatch.stack.join(', ')})`);
    }
    if (repoMatches.length) {
      const list = repoMatches
        .map((r) => `• <a href="${r.homepageUrl || r.url}" target="_blank" rel="noreferrer">${escapeHtml(r.name)}</a>`)
        .join('<br/>');
      parts.push(`<strong>Matching Live Repos (${repoMatches.length}):</strong><br/>${list}`);
    }
    return parts.join('<br/><br/>');
  }

  return (
    `I searched across Pritam's <strong>${allRepos.length || 64} repositories</strong>, Microsoft PL-300 BI projects, HDFC Life / Coding Ninjas experience, and SQL/Python stacks. ` +
    'Try asking about <em>"HDFC Life"</em>, <em>"BigQuery dbt"</em>, <em>"PowerQuery MIS"</em>, <em>"CUPED A/B testing"</em>, or run <code>sql</code> / <code>orbit</code> / <code>resume</code>.'
  );
}

aiForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = aiInput?.value.trim();
  if (!q) return;
  appendAiMessage('user', q);
  aiInput.value = '';
  playCyberTone(740, 0.05);
  const reply = answerRecruiterQuery(q);
  setTimeout(() => appendAiMessage('bot', reply), 120);
});

document.querySelectorAll('.ai-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const q = chip.dataset.q || chip.textContent;
    if (!q) return;
    appendAiMessage('user', q);
    playCyberTone(740, 0.05);
    const reply = answerRecruiterQuery(q);
    setTimeout(() => appendAiMessage('bot', reply), 120);
  });
});


// =========================================================================
// 10. 3D REACTOR PHYSICS, CORE BOOP, GRAVITY WELL & KONAMI OVERDRIVE
// =========================================================================
const coreToast = document.getElementById('core-toast');
const coreQuips = [
  '⚡ BOOP! 99.9% clean rows, 0.1% pure masala chai.',
  '⚡ SELECT joy FROM career WHERE candidate = "Pritam";',
  '⚡ Careful — you just scattered 2,400 GPU particles!',
  '⚡ 0 NULLs detected in this Fresnel shader sphere.',
  '⚡ Fun fact: Try War-Room Tab 06 to zap dirty CSV bugs!',
];
let toastTimer = null;

function showCoreToast(message) {
  if (!coreToast) return;
  coreToast.textContent = message;
  coreToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => coreToast.classList.add('hidden'), 2800);
}

function triggerShockwave(customMsg) {
  shockwaveForce = 1.65;
  coreBoopPulse = 1.0;
  playCyberTone(220, 0.14);
  setTimeout(() => playCyberTone(660, 0.08), 55);
  const msg = customMsg || coreQuips[Math.floor(Math.random() * coreQuips.length)];
  showCoreToast(msg);
}

const gravityBtn = document.getElementById('orbit-gravity-btn');
const prismBtn = document.getElementById('orbit-prism-btn');

function setPrismParty(on) {
  prismParty = on;
  if (prismBtn) {
    prismBtn.textContent = on ? '🌈 Prism: ON' : '🌈 Prism: OFF';
    prismBtn.classList.toggle('btn-active-pill', on);
  }
  if (!on) {
    const activeTheme = document.body.dataset.theme || 'emerald';
    applyHologramTheme(activeTheme);
  }
}

document.getElementById('orbit-shockwave-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerShockwave();
});

gravityBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  gravityMode = !gravityMode;
  gravityBtn.textContent = gravityMode ? '🌀 Gravity: ON' : '🌀 Gravity: OFF';
  gravityBtn.classList.toggle('btn-active-pill', gravityMode);
  playCyberTone(gravityMode ? 720 : 420, 0.07);
  showCoreToast(gravityMode ? '🌀 Cursor 3D Gravity Well ON — sweep mouse across particles!' : '🌀 Gravity Well OFF — particles snapping back to geometry.');
});

prismBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setPrismParty(!prismParty);
  playCyberTone(prismParty ? 860 : 440, 0.09);
  if (prismParty) showCoreToast('🌈 Prism Spectrum Overdrive ENGAGED!');
});

// Spacebar Shockwave + Konami Code Easter Egg (↑↑↓↓←→←→BA)
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIdx = 0;

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA';

  if (!typing && e.code === 'Space' && freeOrbitMode) {
    e.preventDefault();
    triggerShockwave();
  }

  const keyNorm = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (keyNorm === KONAMI[konamiIdx]) {
    konamiIdx += 1;
    if (konamiIdx === KONAMI.length) {
      konamiIdx = 0;
      setFreeOrbit(true);
      setPrismParty(true);
      triggerShockwave('🕹️ KONAMI OVERDRIVE UNLOCKED: 64-STAR PRISM MODE!');
    }
  } else {
    konamiIdx = keyNorm === KONAMI[0] ? 1 : 0;
  }
});
