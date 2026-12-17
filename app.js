import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FLAGSHIPS = [
  {
    id: 'ga4',
    pin: 'PIN 01 // DATA ENGINEERING',
    short: '01 GA4 Warehouse (-92.4%)',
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
    simType: 'ga4',
  },
  {
    id: 'synthea',
    pin: 'PIN 02 // CLINICAL BI & LODs',
    short: '02 Synthea EHR ($4.76M)',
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
    simType: 'synthea',
  },
  {
    id: 'banking',
    pin: 'PIN 03 // POWER BI PL-300',
    short: '03 Banking ALM (+59.5 bps)',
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
    simType: 'banking',
  },
  {
    id: 'abkit',
    pin: 'PIN 04 // CAUSAL & UPLIFT ML',
    short: '04 A/B CUPED (187.8 Qini)',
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
    simType: 'abkit',
  },
  {
    id: 'misclose',
    pin: 'PIN 05 // FINANCE CLOSE API',
    short: '05 MIS Close (0.0 Residual)',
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
    simType: 'misclose',
  },
  {
    id: 'pqpack',
    pin: 'PIN 06 // EXCEL & POWER QUERY',
    short: '06 PowerQuery Pack (18/18 PASS)',
    title: 'PowerQuery Control-Total MIS Pack',
    metric: '18 Regional Files · Rules R1–R6 · 8-Tab Formula Excel Pack',
    summary:
      'Reconciles UK CSV, SAP EU XLSX & ROW GBP\'000 drops across 5 Power Query M modules and an 8-tab OpenPyXL workbook (SUMIFS, INDEX/MATCH, charts) gated against external control totals & unlisted-file checks.',
    stack: ['Power Query M', 'Excel MIS', 'OpenPyXL', 'Tableau Hyper', 'Pytest'],
    color: 0xfb7185,
    hex: '#fb7185',
    height: 2.7,
    links: {
      streamlit: 'https://pritampalit-powerquery-control-total-mis-pack.streamlit.app/',
      tableau: 'https://public.tableau.com/app/profile/pritam.palit/vizzes',
      repo: 'https://github.com/PritamPalit-official/powerquery-control-total-mis-pack',
    },
    simType: 'pqpack',
  },
];

// ----- Scene Setup -----
const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x04070d, 0.022);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 160);
const DEFAULT_CAM_POS = new THREE.Vector3(0, 6.2, 16.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.6, 0);
camera.position.copy(DEFAULT_CAM_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 5.5;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI * 0.485;
controls.target.copy(DEFAULT_TARGET);

// Lights
scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));
const keyLight = new THREE.DirectionalLight(0x6ee7b7, 1.8);
keyLight.position.set(8, 16, 10);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xc084fc, 1.4);
rimLight.position.set(-10, 10, -8);
scene.add(rimLight);

// Perspective Wireframe Horizon Grid
const grid = new THREE.GridHelper(64, 48, 0x10b981, 0x1e293b);
grid.position.y = -1.6;
grid.material.transparent = true;
grid.material.opacity = 0.28;
scene.add(grid);

// Ambient Starfield / Data Particles
const starCount = 420;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 46;
  starPos[i * 3 + 1] = Math.random() * 20 - 1;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 46;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0x22d3ee, size: 0.09, transparent: true, opacity: 0.65 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ----- Mode 1 Group: Architecture Core & 6 Monoliths -----
const archGroup = new THREE.Group();
scene.add(archGroup);

// Central Dual-Core Crystal Tesseract
const coreOuter = new THREE.Mesh(
  new THREE.OctahedronGeometry(1.75, 0),
  new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45, wireframe: true })
);
coreOuter.position.y = 1.25;
archGroup.add(coreOuter);

const coreInner = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 1.1, 1.1),
  new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.65, metalness: 0.7, roughness: 0.2 })
);
coreInner.position.y = 1.25;
archGroup.add(coreInner);

const orbitRing = new THREE.Mesh(
  new THREE.TorusGeometry(6.8, 0.025, 8, 96),
  new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.3 })
);
orbitRing.rotation.x = Math.PI / 2;
orbitRing.position.y = -1.55;
archGroup.add(orbitRing);

function makeLabelSprite(title, metric, hexColor) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
  ctx.strokeStyle = hexColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 132, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = hexColor;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(title, 28, 52);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 21px "Space Grotesk", sans-serif';
  ctx.fillText(metric.slice(0, 36), 28, 94);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('[ CLICK TOWER TO FLY & SIMULATE ]', 28, 124);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(3.9, 1.12, 1);
  return sp;
}

const interactiveMeshes = [];
const conduits = [];
const RADIUS = 6.8;

FLAGSHIPS.forEach((f, idx) => {
  const angle = (idx / FLAGSHIPS.length) * Math.PI * 2 - Math.PI * 0.25;
  const mx = Math.cos(angle) * RADIUS;
  const mz = Math.sin(angle) * RADIUS;

  // Monolith Tower
  const towerGeo = new THREE.BoxGeometry(1.35, f.height, 1.35);
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: f.color,
    emissiveIntensity: 0.28,
    metalness: 0.65,
    roughness: 0.25,
  });
  const tower = new THREE.Mesh(towerGeo, towerMat);
  tower.position.set(mx, -1.55 + f.height / 2, mz);
  tower.userData = { kind: 'flagship', flagship: f, worldCenter: new THREE.Vector3(mx, -0.5 + f.height * 0.55, mz) };
  archGroup.add(tower);
  interactiveMeshes.push(tower);

  // Glowing Crown Cap
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.14, 1.42),
    new THREE.MeshBasicMaterial({ color: f.color })
  );
  cap.position.set(mx, -1.55 + f.height + 0.08, mz);
  archGroup.add(cap);

  // Holographic Sprite Nameplate
  const label = makeLabelSprite(f.pin.split('//')[0].trim() + ' // ' + f.title.split(' ')[0], f.metric.split('·')[0].trim(), f.hex);
  label.position.set(mx, -1.55 + f.height + 1.1, mz);
  label.userData = tower.userData;
  archGroup.add(label);
  interactiveMeshes.push(label);

  // Bezier Conduit to Central Crystal
  const start = new THREE.Vector3(0, 1.25, 0);
  const mid = new THREE.Vector3(mx * 0.52, f.height * 0.8 + 1.1, mz * 0.52);
  const end = new THREE.Vector3(mx, -1.55 + f.height + 0.08, mz);
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.03, 6, false),
    new THREE.MeshBasicMaterial({ color: f.color, transparent: true, opacity: 0.5 })
  );
  archGroup.add(tube);

  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  archGroup.add(pulse);
  conduits.push({ curve, pulse, speed: 0.25 + idx * 0.03, offset: idx * 0.16 });
});

// ----- Mode 2 Group: Live 53x7 3D Contribution Skyline -----
const skylineGroup = new THREE.Group();
skylineGroup.visible = false;
scene.add(skylineGroup);
const skylineMeshes = [];

async function loadContributionSkyline() {
  try {
    const res = await fetch('./data/contributions_3d.json');
    const data = await res.json();
    const weeks = data.weeks || [];
    const step = 0.42;
    const ox = -((weeks.length - 1) * step) / 2;
    const oz = -(6 * step) / 2;
    const unitGeo = new THREE.BoxGeometry(0.32, 1, 0.32);

    weeks.forEach((week, wi) => {
      week.forEach((day, di) => {
        const cnt = day.c || 0;
        const h = cnt === 0 ? 0.12 : Math.min(5.2, 0.45 + 0.65 * Math.log1p(cnt) + cnt * 0.018);
        let col = 0x131d2c;
        if (cnt > 0 && cnt <= 4) col = 0x10b981;
        else if (cnt <= 15) col = 0x22d3ee;
        else if (cnt <= 45) col = 0x38bdf8;
        else if (cnt > 45) col = 0xc084fc;

        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: cnt > 0 ? col : 0x000000,
          emissiveIntensity: cnt > 0 ? 0.35 : 0,
          metalness: 0.4,
          roughness: 0.35,
        });
        const bar = new THREE.Mesh(unitGeo, mat);
        bar.scale.y = h;
        bar.position.set(ox + wi * step, -1.55 + h / 2, oz + di * step);
        bar.userData = { kind: 'day', date: day.d, count: cnt };
        skylineGroup.add(bar);
        skylineMeshes.push(bar);
      });
    });
  } catch (err) {
    console.warn('Could not load 3D contribution skyline JSON:', err);
  }
}
loadContributionSkyline();

// ----- Camera Lerp State -----
let currentMode = 'architecture';
let camDesired = null;
let targetDesired = null;
let autopilotEnabled = false;

controls.addEventListener('start', () => {
  camDesired = null;
  targetDesired = null;
});

function resetCamera() {
  camDesired = DEFAULT_CAM_POS.clone();
  targetDesired = DEFAULT_TARGET.clone();
}

function flyToFlagship(flagship) {
  if (currentMode !== 'architecture') {
    setSceneMode('architecture');
  }
  const idx = FLAGSHIPS.findIndex((f) => f.id === flagship.id);
  const angle = (idx / FLAGSHIPS.length) * Math.PI * 2 - Math.PI * 0.25;
  const dist = RADIUS + 5.8;
  camDesired = new THREE.Vector3(Math.cos(angle) * dist, 3.2, Math.sin(angle) * dist);
  targetDesired = new THREE.Vector3(Math.cos(angle) * RADIUS, 0.4, Math.sin(angle) * RADIUS);
  openDrawer(flagship);
}

// ----- Mode Switcher -----
const modeBtns = document.querySelectorAll('.mode-btn');
const sceneHint = document.getElementById('scene-hint');
function setSceneMode(mode) {
  currentMode = mode;
  modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  if (mode === 'architecture') {
    archGroup.visible = true;
    skylineGroup.visible = false;
    autopilotEnabled = false;
    sceneHint.innerHTML = 'DRAG TO ORBIT · SCROLL TO ZOOM<br/>CLICK ANY 3D MONOLITH TO INSPECT &amp; SIMULATE';
  } else if (mode === 'skyline') {
    archGroup.visible = false;
    skylineGroup.visible = true;
    autopilotEnabled = false;
    closeDrawer();
    camDesired = new THREE.Vector3(0, 7.8, 15.2);
    targetDesired = new THREE.Vector3(0, -0.4, 0);
    sceneHint.innerHTML = '53×7 REAL GITHUB CONTRIBUTION SKYLINE<br/>HOVER ANY VOXEL TOWER FOR DATE &amp; COMMIT COUNT';
  } else {
    archGroup.visible = true;
    skylineGroup.visible = false;
    autopilotEnabled = true;
    resetCamera();
    sceneHint.innerHTML = 'AUTOPILOT CINEMA ACTIVE<br/>DRAG ANYTIME TO TAKE MANUAL ORBIT CONTROL';
  }
}
modeBtns.forEach((btn) => btn.addEventListener('click', () => setSceneMode(btn.dataset.mode)));
document.getElementById('reset-cam-btn').addEventListener('click', resetCamera);

// ----- Bottom Dock -----
const dock = document.getElementById('flagship-dock');
FLAGSHIPS.forEach((f) => {
  const btn = document.createElement('button');
  btn.className = 'flagship-chip';
  btn.type = 'button';
  btn.textContent = f.short;
  btn.dataset.id = f.id;
  btn.addEventListener('click', () => flyToFlagship(f));
  dock.appendChild(btn);
});

// ----- Right Inspector Drawer & Live Micro-Simulators -----
const drawer = document.getElementById('project-drawer');
const drawerSim = document.getElementById('drawer-sim');

function renderSimulator(simType) {
  if (simType === 'ga4') {
    drawerSim.innerHTML = `
      <div class="sim-row"><span>Partition Pruning (_TABLE_SUFFIX)</span><button id="sim-toggle" class="btn btn-emerald" type="button" style="padding:4px 8px">ON</button></div>
      <div class="sim-kpis">
        <div class="sim-kpi"><span>Bytes Scanned</span><strong id="sim-k1">7.62%</strong></div>
        <div class="sim-kpi"><span>Pruning Cost Saved</span><strong id="sim-k2">92.38%</strong></div>
      </div>`;
    let on = true;
    document.getElementById('sim-toggle').addEventListener('click', (e) => {
      on = !on;
      e.target.textContent = on ? 'ON' : 'OFF (Full Scan)';
      document.getElementById('sim-k1').textContent = on ? '7.62%' : '100.0%';
      document.getElementById('sim-k2').textContent = on ? '92.38%' : '0.00%';
    });
  } else if (simType === 'abkit') {
    drawerSim.innerHTML = `
      <div class="sim-row"><span>Pre-Experiment Covariate Corr (ρ)</span><strong id="sim-rho">0.70</strong></div>
      <input id="sim-range" class="sim-slider" type="range" min="0" max="0.90" step="0.05" value="0.70" />
      <div class="sim-kpis">
        <div class="sim-kpi"><span>CUPED Variance Cut</span><strong id="sim-k1">49.0%</strong></div>
        <div class="sim-kpi"><span>Hillstrom Qini AUC</span><strong>187.77</strong></div>
      </div>`;
    document.getElementById('sim-range').addEventListener('input', (e) => {
      const rho = parseFloat(e.target.value);
      document.getElementById('sim-rho').textContent = rho.toFixed(2);
      document.getElementById('sim-k1').textContent = `${(rho * rho * 100).toFixed(1)}%`;
    });
  } else if (simType === 'banking') {
    drawerSim.innerHTML = `
      <div class="sim-row"><span>Parallel Yield Curve Shock</span><strong id="sim-bps">+200 bps</strong></div>
      <input id="sim-range" class="sim-slider" type="range" min="-100" max="300" step="25" value="200" />
      <div class="sim-kpis">
        <div class="sim-kpi"><span>Retail-CASA NII</span><strong id="sim-k1">+59.45 bps</strong></div>
        <div class="sim-kpi"><span>Wholesale Deposit</span><strong id="sim-k2" style="color:#fb7185">-25.93 bps</strong></div>
      </div>`;
    document.getElementById('sim-range').addEventListener('input', (e) => {
      const bps = parseInt(e.target.value, 10);
      document.getElementById('sim-bps').textContent = `${bps >= 0 ? '+' : ''}${bps} bps`;
      const scale = bps / 200;
      document.getElementById('sim-k1').textContent = `${scale >= 0 ? '+' : ''}${(59.45 * scale).toFixed(2)} bps`;
      document.getElementById('sim-k2').textContent = `${(-25.93 * scale) >= 0 ? '+' : ''}${(-25.93 * scale).toFixed(2)} bps`;
    });
  } else if (simType === 'synthea') {
    drawerSim.innerHTML = `
      <div class="sim-row"><span>LOD Aggregation Mode</span><button id="sim-toggle" class="btn btn-outline" type="button" style="padding:4px 8px">Nested {FIXED}</button></div>
      <div class="sim-kpis">
        <div class="sim-kpi"><span>Uncontrolled HbA1c</span><strong id="sim-k1">29.06%</strong></div>
        <div class="sim-kpi"><span>Est. Savings (1,705.8 ER)</span><strong>$4.76M</strong></div>
      </div>`;
    let nested = true;
    document.getElementById('sim-toggle').addEventListener('click', (e) => {
      nested = !nested;
      e.target.textContent = nested ? 'Nested {FIXED}' : 'Naive Repeat-Visit';
      document.getElementById('sim-k1').textContent = nested ? '29.06% (True)' : '47.62% (+18.6 pp Bias)';
    });
  } else if (simType === 'pqpack') {
    drawerSim.innerHTML = `
      <div class="sim-row"><span>Close Gate Scenario</span><button id="sim-toggle" class="btn btn-emerald" type="button" style="padding:4px 8px">Clean (18/18)</button></div>
      <div class="sim-kpis">
        <div class="sim-kpi"><span>Validation Gate</span><strong id="sim-k1">ALL PASS</strong></div>
        <div class="sim-kpi"><span>FAIL / MISSING / Rogue</span><strong id="sim-k2">0 / 0 / 0</strong></div>
      </div>`;
    let clean = true;
    document.getElementById('sim-toggle').addEventListener('click', (e) => {
      clean = !clean;
      e.target.textContent = clean ? 'Clean (18/18)' : 'Defect Sandbox';
      e.target.className = clean ? 'btn btn-emerald' : 'btn btn-outline';
      document.getElementById('sim-k1').textContent = clean ? 'ALL PASS' : 'CHECK FAILED';
      document.getElementById('sim-k1').style.color = clean ? '#34d399' : '#fb7185';
      document.getElementById('sim-k2').textContent = clean ? '0 / 0 / 0' : '2 / 1 / 1';
    });
  } else {
    drawerSim.innerHTML = `
      <div class="sim-kpis">
        <div class="sim-kpi"><span>PVM Bridge Residual</span><strong>0.00 INR</strong></div>
        <div class="sim-kpi"><span>3-Way Breaks Flagged</span><strong>112 (INR 1.26L)</strong></div>
      </div>`;
  }
}

function openDrawer(f) {
  document.querySelectorAll('.flagship-chip').forEach((c) => c.classList.toggle('active', c.dataset.id === f.id));
  document.getElementById('drawer-tag').textContent = f.pin;
  document.getElementById('drawer-title').textContent = f.title;
  document.getElementById('drawer-metric').textContent = f.metric;
  document.getElementById('drawer-summary').textContent = f.summary;

  const stackEl = document.getElementById('drawer-stack');
  stackEl.innerHTML = f.stack.map((s) => `<span class="stack-pill">${s}</span>`).join('');

  renderSimulator(f.simType);

  const linksEl = document.getElementById('drawer-links');
  const btns = [];
  if (f.links.streamlit) {
    btns.push(`<a class="btn btn-emerald" href="${f.links.streamlit}" target="_blank" rel="noreferrer">Open Live Streamlit App ↗</a>`);
  }
  if (f.links.tableau) {
    btns.push(`<a class="btn btn-outline" href="${f.links.tableau}" target="_blank" rel="noreferrer">Open Tableau Public ↗</a>`);
  }
  if (f.links.portal) {
    btns.push(`<a class="btn btn-ghost" href="${f.links.portal}" target="_blank" rel="noreferrer">Open Project Portal ↗</a>`);
  }
  btns.push(`<a class="btn btn-ghost" href="${f.links.repo}" target="_blank" rel="noreferrer">Inspect GitHub Repository ↗</a>`);
  linksEl.innerHTML = btns.join('');

  drawer.classList.remove('hidden');
  document.body.classList.add('drawer-open');
}

function closeDrawer() {
  drawer.classList.add('hidden');
  document.body.classList.remove('drawer-open');
  document.querySelectorAll('.flagship-chip').forEach((c) => c.classList.remove('active'));
}
document.getElementById('close-drawer-btn').addEventListener('click', closeDrawer);

// ----- Raycasting (Hover Tooltip & Click Monolith) -----
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tooltip = document.getElementById('webgl-tooltip');
let pointerDownPos = { x: 0, y: 0 };

window.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (e.target !== canvas) {
    tooltip.classList.add('hidden');
    return;
  }
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (currentMode === 'skyline') {
    const hits = raycaster.intersectObjects(skylineMeshes, false);
    if (hits.length > 0) {
      const { date, count } = hits[0].object.userData;
      tooltip.textContent = `${date} · ${count} contribution${count === 1 ? '' : 's'}`;
      tooltip.style.left = `${e.clientX + 14}px`;
      tooltip.style.top = `${e.clientY + 14}px`;
      tooltip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
      return;
    }
  } else {
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const f = hits[0].object.userData.flagship;
      tooltip.innerHTML = `<strong>${f.title}</strong><br/>${f.metric}`;
      tooltip.style.left = `${e.clientX + 14}px`;
      tooltip.style.top = `${e.clientY + 14}px`;
      tooltip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
      return;
    }
  }
  tooltip.classList.add('hidden');
  canvas.style.cursor = 'grab';
});

window.addEventListener('pointerup', (e) => {
  if (e.target !== canvas) return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6 || currentMode === 'skyline') return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, false);
  if (hits.length > 0) {
    flyToFlagship(hits[0].object.userData.flagship);
  }
});

// ----- 64-Project Catalog Modal & Ctrl+K -----
const catalogModal = document.getElementById('catalog-modal');
const credsModal = document.getElementById('creds-modal');
const catalogGrid = document.getElementById('catalog-grid');
const catalogSearch = document.getElementById('catalog-search');
const catalogCount = document.getElementById('catalog-count');
let allRepos = [];
let activeCategory = 'all';

const FLAGSHIP_NAMES = new Set(FLAGSHIPS.map((f) => f.links.repo.split('/').pop()));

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
    const cat = classifyRepo(r.name);
    if (activeCategory !== 'all' && cat !== activeCategory) return false;
    if (!q) return true;
    return r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
  });
  catalogCount.textContent = `Showing ${filtered.length} of ${allRepos.length} live repositories`;
  catalogGrid.innerHTML = filtered
    .map(
      (r) => `
      <div class="repo-card">
        <h4>${r.name}</h4>
        <p>${r.description || 'Interactive Python & Analytics production repository.'}</p>
        <div class="repo-actions">
          ${r.homepageUrl ? `<a class="btn btn-emerald" href="${r.homepageUrl}" target="_blank" rel="noreferrer">Live App ↗</a>` : ''}
          <a class="btn btn-ghost" href="${r.url}" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </div>`
    )
    .join('');
}

async function initCatalog() {
  try {
    const res = await fetch('./data/repos_catalog.json');
    allRepos = await res.json();
    renderCatalog();
  } catch (err) {
    console.warn('Could not load repos_catalog.json:', err);
  }
}
initCatalog();

document.getElementById('open-catalog-btn').addEventListener('click', () => {
  catalogModal.classList.remove('hidden');
  catalogSearch.focus();
});
document.getElementById('close-catalog-btn').addEventListener('click', () => catalogModal.classList.add('hidden'));
catalogSearch.addEventListener('input', renderCatalog);

document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === chip));
    renderCatalog();
  });
});

document.getElementById('open-creds-btn').addEventListener('click', () => credsModal.classList.remove('hidden'));
document.getElementById('close-creds-btn').addEventListener('click', () => credsModal.classList.add('hidden'));

[catalogModal, credsModal].forEach((m) => {
  m.addEventListener('click', (e) => {
    if (e.target === m) m.classList.add('hidden');
  });
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    catalogModal.classList.toggle('hidden');
    if (!catalogModal.classList.contains('hidden')) catalogSearch.focus();
  } else if (e.key === 'Escape') {
    catalogModal.classList.add('hidden');
    credsModal.classList.add('hidden');
    closeDrawer();
  }
});

// ----- Resize & Render Loop -----
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  coreOuter.rotation.y = t * 0.32;
  coreOuter.rotation.x = Math.sin(t * 0.25) * 0.2;
  coreInner.rotation.y = -t * 0.55;
  coreInner.rotation.z = t * 0.35;
  stars.rotation.y = t * 0.015;

  conduits.forEach((c) => {
    const u = (t * c.speed + c.offset) % 1;
    c.curve.getPointAt(u, c.pulse.position);
  });

  if (autopilotEnabled && !camDesired) {
    const radius = 16.5;
    camera.position.x = Math.sin(t * 0.22) * radius;
    camera.position.z = Math.cos(t * 0.22) * radius;
    camera.position.y = 5.4 + Math.sin(t * 0.4) * 1.4;
  }

  if (camDesired && targetDesired) {
    camera.position.lerp(camDesired, 0.08);
    controls.target.lerp(targetDesired, 0.08);
    if (camera.position.distanceTo(camDesired) < 0.06) {
      camDesired = null;
      targetDesired = null;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
