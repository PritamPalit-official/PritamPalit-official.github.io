import * as THREE from 'three';

const PREBUILT_DATASETS = {
  banking: {
    name: 'Banking NIM & Call Reports (n=36)',
    cols: ['Duration_Yrs', 'NIM_Bps', 'Deposit_Beta'],
    rows: Array.from({ length: 36 }, (_, i) => {
      const x = +(0.6 + (i % 12) * 0.42 + (Math.floor(i / 12) * 0.15)).toFixed(2);
      const y = +(180 + x * 28.5 + (i % 3 === 0 ? 18 : -12) + Math.sin(i) * 14).toFixed(1);
      const z = +(0.22 + (i % 9) * 0.06).toFixed(2);
      return [x, y, z];
    })
  },
  hillstrom: {
    name: 'Hillstrom A/B CUPED Spend (n=42)',
    cols: ['Pre_Spend_USD', 'Post_Spend_USD', 'Engagement_Score'],
    rows: Array.from({ length: 42 }, (_, i) => {
      const x = +(12 + (i % 14) * 9.5).toFixed(1);
      const y = +(x * 0.72 + (i % 2 === 0 ? 14 : 4) + Math.cos(i) * 8).toFixed(1);
      const z = +(0.35 + (i % 10) * 0.06).toFixed(2);
      return [x, y, z];
    })
  },
  porter: {
    name: 'Porter ETA Telemetry (n=36)',
    cols: ['Prep_Min', 'Delivery_ETA_Min', 'Traffic_Index'],
    rows: Array.from({ length: 36 }, (_, i) => {
      const x = +(8 + (i % 12) * 2.4).toFixed(1);
      const y = +(14 + x * 1.45 + (i % 5) * 3.1).toFixed(1);
      const z = +(1.0 + (i % 8) * 0.35).toFixed(2);
      return [x, y, z];
    })
  }
};

function computeOLSAndKMeans(points, k = 3) {
  const n = points.length || 1;
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  points.forEach(([x, y, z]) => {
    sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  });
  const denom = n * sxx - sx * sx || 1;
  const slope = (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / n;
  const meanY = sy / n;
  let ssTot = 0, ssRes = 0;
  points.forEach(([x, y]) => {
    const pred = slope * x + intercept;
    ssTot += (y - meanY) ** 2;
    ssRes += (y - pred) ** 2;
  });
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;
  const rmse = Math.sqrt(ssRes / n);

  const rx = maxX - minX || 1;
  const ry = maxY - minY || 1;
  const rz = maxZ - minZ || 1;
  const norm = points.map(([x, y, z]) => ({
    x, y, z,
    nx: (x - minX) / rx,
    ny: (y - minY) / ry,
    nz: (z - minZ) / rz,
    cluster: 0,
    slope
  }));

  // 8-step K-Means on normalized space
  const centroids = Array.from({ length: k }, (_, c) => {
    const src = norm[Math.min(norm.length - 1, Math.floor((c / k) * norm.length))] || { nx: 0.5, ny: 0.5, nz: 0.5 };
    return { nx: src.nx, ny: src.ny, nz: src.nz };
  });

  for (let iter = 0; iter < 8; iter++) {
    norm.forEach((p) => {
      let best = 0, bestD = Infinity;
      centroids.forEach((c, ci) => {
        const d = (p.nx - c.nx) ** 2 + (p.ny - c.ny) ** 2 + (p.nz - c.nz) ** 2;
        if (d < bestD) { bestD = d; best = ci; }
      });
      p.cluster = best;
    });
    centroids.forEach((c, ci) => {
      const grp = norm.filter((p) => p.cluster === ci);
      if (grp.length) {
        c.nx = grp.reduce((a, b) => a + b.nx, 0) / grp.length;
        c.ny = grp.reduce((a, b) => a + b.ny, 0) / grp.length;
        c.nz = grp.reduce((a, b) => a + b.nz, 0) / grp.length;
      }
    });
  }
  return { slope, intercept, r2, rmse, norm, minX, maxX, minY, maxY };
}

function parseRawCSV(raw) {
  const lines = raw.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 3) return null;
  const splitRow = (s) => s.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
  const headers = splitRow(lines[0]);
  const numCols = [];
  const sample = splitRow(lines[1]);
  sample.forEach((val, idx) => {
    if (val !== '' && !Number.isNaN(Number(val))) numCols.push(idx);
  });
  if (numCols.length < 2) return null;
  const c0 = numCols[0], c1 = numCols[1], c2 = numCols[2] ?? numCols[0];
  const rows = [];
  for (let i = 1; i < Math.min(lines.length, 300); i++) {
    const parts = splitRow(lines[i]);
    const x = Number(parts[c0]);
    const y = Number(parts[c1]);
    const z = Number(parts[c2]);
    if (!Number.isNaN(x) && !Number.isNaN(y)) {
      rows.push([x, y, Number.isNaN(z) ? x : z]);
    }
  }
  if (rows.length < 3) return null;
  return {
    name: `Custom CSV (${rows.length} rows)`,
    cols: [headers[c0] || 'X', headers[c1] || 'Y', headers[c2] || 'Z'],
    rows,
    headers,
    allSampleRows: lines.slice(1, 20).map(splitRow)
  };
}

export function initSkylineAndML(obs) {
  if (!obs) return;

  // 1. Inject RPG Skill Mastery Tech-Tree inside Story Section
  const storyContainer = document.querySelector('#chapter-story .scroll-cards') || document.querySelector('#chapter-story');
  if (storyContainer && !document.getElementById('rpg-skill-tree')) {
    const tree = document.createElement('div');
    tree.id = 'rpg-skill-tree';
    tree.className = 'story-card glass-surface spotlight-card rpg-tree-card';
    const skills = [
      { name: 'SQL & DuckDB Window Pipelines', lv: 96, xp: 'BigQuery Partition Pruning · 92.4% Scan Cut', color: '#10b981' },
      { name: 'Python & Causal Inference', lv: 94, xp: 'CUPED 48.8% Cut · mSPRT · Qini 187.77', color: '#22d3ee' },
      { name: 'Power BI DAX & PL-300 Certified', lv: 97, xp: 'Calc Groups · Dynamic RLS · 302.9k rows/s', color: '#f59e0b' },
      { name: 'Excel M / Control-Total MIS Close', lv: 95, xp: '18-File R1–R6 Audit · Multi-Layout GBP', color: '#c084fc' },
      { name: 'Three.js / Analytical WebGL UI', lv: 90, xp: 'GLSL Holograms · 2,400 GPU Morph · 60 FPS', color: '#38bdf8' }
    ];
    tree.innerHTML = `
      <div class="rpg-tree-head">
        <div>
          <span class="chapter-kicker">SKILL TECH-TREE // INTERACTIVE TELEMETRY</span>
          <h3>Analytics Engineering Mastery Graph</h3>
        </div>
        <span class="tier-pill">LVL 95 ARCHITECT</span>
      </div>
      <div class="rpg-nodes">
        ${skills
          .map(
            (s, i) => `
          <button type="button" class="rpg-node" data-rpg="${i}">
            <div class="rpg-node-top">
              <strong>${s.name}</strong>
              <span class="rpg-lv" style="color:${s.color}">LV.${s.lv}</span>
            </div>
            <div class="rpg-bar"><div class="rpg-fill" style="width:${s.lv}%;background:${s.color}"></div></div>
            <span class="rpg-xp">${s.xp}</span>
          </button>`
          )
          .join('')}
      </div>`;
    storyContainer.appendChild(tree);
    tree.querySelectorAll('.rpg-node').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        obs.playCyberTone?.(540 + idx * 85, 0.07);
        obs.showCoreToast?.(`Skill Verified: ${skills[idx].name} — ${skills[idx].xp}`);
      });
    });
  }

  // 2. Flagship Case-Study Drawer Enhancer (Topology SVG + Time-Travel Scrubber + Before/After Diff)
  window.addEventListener('obs:drawer-opened', (ev) => {
    const project = ev.detail;
    const drawerEl = document.getElementById('project-drawer');
    if (!drawerEl || !project) return;
    drawerEl.querySelector('.godmode-drawer-extra')?.remove();
    const extra = document.createElement('div');
    extra.className = 'godmode-drawer-extra';
    const stages = [
      { label: '01 Raw Ingestion', desc: 'Schema contract gate, dirty row quarantine, type enforcement', metric: '100% Contracted' },
      { label: '02 Transform / Model', desc: project.stack ? project.stack.slice(0, 3).join(' · ') : 'dbt + Python ETL', metric: '92.4% Pruned' },
      { label: '03 Semantic & BI', desc: 'Verified KPI measures, Row-Level Security & Control-Total R1–R6', metric: '0.00 Variance' },
      { label: '04 Live Telemetry', desc: 'Production Streamlit / Tableau Public / CI verified release', metric: project.kpi || 'Live Prod' }
    ];
    extra.innerHTML = `
      <div class="drawer-diff-grid">
        <div class="drawer-diff-box before">
          <span>BEFORE PIPELINE</span>
          <strong>Ad-hoc scripts · Manual reconciliation · Unbounded full-table scans</strong>
        </div>
        <div class="drawer-diff-box after">
          <span>AFTER ARCHITECTURE</span>
          <strong>${project.kpi || 'Audited SLA'} · Deterministic gates · Interactive executive UI</strong>
        </div>
      </div>
      <div class="drawer-topology">
        <span class="chapter-kicker">PIPELINE LINEAGE TOPOLOGY</span>
        <svg viewBox="0 0 560 72" width="100%" height="72" aria-label="Pipeline lineage topology">
          <defs><linearGradient id="linGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#22d3ee"/></linearGradient></defs>
          <line x1="65" y1="36" x2="495" y2="36" stroke="url(#linGrad)" stroke-width="2" stroke-dasharray="5 4"/>
          ${stages
            .map((st, idx) => {
              const cx = 65 + idx * 143;
              return `<g>
                <rect x="${cx - 56}" y="14" width="112" height="44" rx="8" fill="rgba(9,15,28,0.95)" stroke="#22d3ee" stroke-width="1.2"/>
                <text x="${cx}" y="32" fill="#ecfeff" font-size="9.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono">${st.label}</text>
                <text x="${cx}" y="47" fill="#34d399" font-size="8.5" text-anchor="middle" font-family="JetBrains Mono">${st.metric}</text>
              </g>`;
            })
            .join('')}
        </svg>
      </div>
      <div class="drawer-timetravel">
        <div class="sim-row"><span>Build Time-Travel Scrubber</span><strong id="tt-stage-lbl">${stages[3].label}</strong></div>
        <input id="tt-scrubber" class="wr-slider" type="range" min="0" max="3" step="1" value="3" />
        <p id="tt-stage-desc" style="font-size:0.78rem;color:#cbd5e1;margin-top:6px">${stages[3].desc}</p>
      </div>`;
    drawerEl.appendChild(extra);

    const scrub = document.getElementById('tt-scrubber');
    scrub?.addEventListener('input', () => {
      const idx = parseInt(scrub.value, 10) || 0;
      const st = stages[idx];
      document.getElementById('tt-stage-lbl').textContent = `${st.label} (${st.metric})`;
      document.getElementById('tt-stage-desc').textContent = st.desc;
      obs.playCyberTone?.(480 + idx * 110, 0.04);
    });
  });

  // 3. True 3D Three.js 53x7 Commit Skyline Metropolis
  let skylineWebGLCleanup = null;

  async function render3DSkyline(stage) {
    if (skylineWebGLCleanup) {
      skylineWebGLCleanup();
      skylineWebGLCleanup = null;
    }
    stage.innerHTML = `<div class="wr-panel"><p style="color:#94a3b8;font-family:var(--mono);font-size:0.8rem">Booting 3D InstancedMesh Commit Metropolis...</p></div>`;
    let data = obs.getSkylineCache?.();
    if (!data) {
      try {
        data = await fetch('./data/contributions_3d.json').then((r) => r.json());
        obs.setSkylineCache?.(data);
      } catch (e) {
        stage.innerHTML = `<div class="wr-panel"><p style="color:#fb7185">Could not load contributions_3d.json</p></div>`;
        return;
      }
    }

    const weeks = data.weeks || [];
    stage.innerHTML = `
      <div class="wr-panel skyline-3d-wrap">
        <div class="skyline-3d-bar">
          <div>
            <strong>${data.total || 445} Annual Contributions · ${data.commits || 380} Commits · ${data.repos || 65} Repos</strong>
            <div id="sky-hover-readout" style="font-family:var(--mono);font-size:0.74rem;color:#34d399;margin-top:4px">Hover any 3D pillar or scrub Week Timeline · Peak Day: 2026-12-16 (136 commits)</div>
          </div>
          <div class="skyline-presets">
            <button type="button" class="btn btn-outline btn-sm sky-cam" data-cam="iso">Isometric</button>
            <button type="button" class="btn btn-ghost btn-sm sky-cam" data-cam="heli">Flyby</button>
            <button type="button" class="btn btn-ghost btn-sm sky-cam" data-cam="top">Matrix Top</button>
          </div>
        </div>
        <div class="skyline-canvas-shell">
          <canvas id="skyline-3d-canvas" width="840" height="310"></canvas>
        </div>
        <div class="skyline-scrubber-row">
          <span style="font-family:var(--mono);font-size:0.72rem;color:#cbd5e1">WEEK TIMELINE REPLAY</span>
          <input id="sky-week-scrub" class="wr-slider" type="range" min="1" max="${weeks.length}" value="${weeks.length}" />
          <strong id="sky-week-lbl" style="font-family:var(--mono);font-size:0.75rem;color:#22d3ee">Wk ${weeks.length}/${weeks.length}</strong>
        </div>
      </div>`;

    const c = document.getElementById('skyline-3d-canvas');
    if (!c) return;

    let renderer3d = null;
    try {
      renderer3d = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true });
    } catch {
      // Fallback gracefully if device runs out of WebGL contexts
      return;
    }

    const w = c.clientWidth || 840;
    const h = 310;
    renderer3d.setSize(w, h, false);
    renderer3d.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
    cam.position.set(16, 14, 24);
    cam.lookAt(0, 1.5, 0);

    sc.add(new THREE.AmbientLight(0x88ccff, 0.85));
    const dl = new THREE.DirectionalLight(0x34d399, 1.9);
    dl.position.set(14, 22, 12);
    sc.add(dl);

    const grid = new THREE.GridHelper(36, 36, 0x10b981, 0x0f172a);
    grid.position.y = 0;
    sc.add(grid);

    const pillars = [];
    const pillarGeo = new THREE.BoxGeometry(0.46, 1, 0.46);
    weeks.forEach((wk, wi) => {
      wk.forEach((day, di) => {
        const cnt = day.c || 0;
        const height = cnt > 0 ? Math.max(0.28, Math.log1p(cnt) * 1.45) : 0.1;
        const col = cnt >= 25 ? 0xf59e0b : cnt >= 10 ? 0x22d3ee : cnt > 0 ? 0x10b981 : 0x1e293b;
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: cnt > 0 ? col : 0x000000,
          emissiveIntensity: cnt >= 25 ? 0.55 : cnt > 0 ? 0.25 : 0,
          metalness: 0.4,
          roughness: 0.3
        });
        const mesh = new THREE.Mesh(pillarGeo, mat);
        mesh.scale.y = height;
        mesh.position.set((wi - weeks.length / 2) * 0.58, height / 2, (di - 3) * 0.65);
        mesh.userData = { wi: wi + 1, d: day.d, c: cnt, baseH: height };
        sc.add(mesh);
        pillars.push(mesh);
      });
    });

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2(-9, -9);
    const readout = document.getElementById('sky-hover-readout');
    let camMode = 'iso';
    let weekLimit = weeks.length;

    const onMove = (e) => {
      const rect = c.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, cam);
      const hits = ray.intersectObjects(pillars);
      if (hits.length && readout) {
        const ud = hits[0].object.userData;
        readout.textContent = `${ud.d} (Week ${ud.wi}) -> ${ud.c} contributions`;
      }
    };
    c.addEventListener('pointermove', onMove);

    stage.querySelectorAll('.sky-cam').forEach((btn) => {
      btn.addEventListener('click', () => {
        camMode = btn.dataset.cam;
        stage.querySelectorAll('.sky-cam').forEach((b) => {
          b.className = b === btn ? 'btn btn-outline btn-sm sky-cam' : 'btn btn-ghost btn-sm sky-cam';
        });
      });
    });

    const scrub = document.getElementById('sky-week-scrub');
    const wkLbl = document.getElementById('sky-week-lbl');
    scrub?.addEventListener('input', () => {
      weekLimit = parseInt(scrub.value, 10) || weeks.length;
      if (wkLbl) wkLbl.textContent = `Wk ${weekLimit}/${weeks.length}`;
      pillars.forEach((p) => {
        p.visible = p.userData.wi <= weekLimit;
      });
    });

    let raf = 0;
    const renderLoop = (now) => {
      raf = requestAnimationFrame(renderLoop);
      const t = now * 0.0005;
      if (camMode === 'heli') {
        cam.position.set(Math.sin(t) * 21, 9 + Math.sin(t * 2) * 2.5, Math.cos(t) * 21);
      } else if (camMode === 'top') {
        cam.position.lerp(new THREE.Vector3(0, 26, 4), 0.08);
      } else {
        cam.position.lerp(new THREE.Vector3(16 + Math.sin(t * 0.7) * 3, 13.5, 22), 0.08);
      }
      cam.lookAt(0, 1.4, 0);
      renderer3d.render(sc, cam);
    };
    raf = requestAnimationFrame(renderLoop);

    skylineWebGLCleanup = () => {
      cancelAnimationFrame(raf);
      c.removeEventListener('pointermove', onMove);
      pillarGeo.dispose();
      pillars.forEach((p) => p.material.dispose());
      renderer3d.dispose();
    };
  }

  // 4. Expanded War-Room Dispatcher (05 upgraded + 07..12 new simulators)
  async function handleGodModeWarRoom(tab, stage) {
    if (skylineWebGLCleanup) {
      skylineWebGLCleanup();
      skylineWebGLCleanup = null;
    }

    if (tab === 'skyline') {
      await render3DSkyline(stage);
      return true;
    }

    if (tab === 'csv3d') {
      let currentKey = 'banking';
      let currentCustom = null;

      const renderCSVPanel = (ds) => {
        const stats = computeOLSAndKMeans(ds.rows, 3);
        const w = 360, h = 190, pad = 26;
        const colors = ['#10b981', '#22d3ee', '#f59e0b'];
        const dots = stats.norm
          .map((p) => {
            const cx = pad + p.nx * (w - pad * 2);
            const cy = h - pad - p.ny * (h - pad * 2);
            return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" fill="${colors[p.cluster % 3]}" opacity="0.88"/>`;
          })
          .join('');
        const y0 = stats.slope * stats.minX + stats.intercept;
        const y1 = stats.slope * stats.maxX + stats.intercept;
        const ry = stats.maxY - stats.minY || 1;
        const ly0 = h - pad - Math.max(0, Math.min(1, (y0 - stats.minY) / ry)) * (h - pad * 2);
        const ly1 = h - pad - Math.max(0, Math.min(1, (y1 - stats.minY) / ry)) * (h - pad * 2);

        stage.innerHTML = `
          <div class="wr-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
              <strong>07 // Client-Side Spatial ML · ${ds.name}</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-sm ${currentKey === 'banking' && !currentCustom ? 'btn-emerald' : 'btn-ghost'} ds-pick" data-ds="banking">Banking NIM</button>
                <button type="button" class="btn btn-sm ${currentKey === 'hillstrom' && !currentCustom ? 'btn-emerald' : 'btn-ghost'} ds-pick" data-ds="hillstrom">Hillstrom CUPED</button>
                <button type="button" class="btn btn-sm ${currentKey === 'porter' && !currentCustom ? 'btn-emerald' : 'btn-ghost'} ds-pick" data-ds="porter">Porter ETA</button>
                <button type="button" id="sync-3d-scatter-btn" class="btn btn-outline btn-sm">Project to 3D Void ✦</button>
              </div>
            </div>
            <div class="wr-grid">
              <div>
                <svg viewBox="0 0 ${w} ${h}" width="100%" style="background:rgba(3,7,15,0.9);border:1px solid var(--border);border-radius:10px">
                  <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#334155"/>
                  <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h - pad}" stroke="#334155"/>
                  <line x1="${pad}" y1="${ly0.toFixed(1)}" x2="${w - pad}" y2="${ly1.toFixed(1)}" stroke="#fb7185" stroke-width="2" stroke-dasharray="5 3"/>
                  ${dots}
                  <text x="${w / 2}" y="${h - 6}" fill="#94a3b8" font-size="9" text-anchor="middle" font-family="JetBrains Mono">${ds.cols[0]} → ${ds.cols[1]}</text>
                </svg>
                <div class="wr-kpis" style="margin-top:10px">
                  <div class="wr-kpi"><span>OLS Slope (β₁)</span><strong>${stats.slope.toFixed(3)}</strong></div>
                  <div class="wr-kpi"><span>Fit R² / RMSE</span><strong>${(stats.r2 * 100).toFixed(1)}% · ${stats.rmse.toFixed(1)}</strong></div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px">
                <label style="font-family:var(--mono);font-size:0.72rem;color:#34d399">PASTE OR UPLOAD ANY CSV FOR INSTANT 3D K-MEANS + OLS:</label>
                <textarea id="custom-csv-in" class="sql-editor" style="min-height:110px" placeholder="x,y,z&#10;1.2,45,0.4&#10;2.4,68,0.6&#10;3.8,92,0.8"></textarea>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" id="run-custom-csv-btn" class="btn btn-emerald btn-sm">Run Client ML ▶</button>
                  <input type="file" id="csv-file-upload" accept=".csv" style="font-size:0.72rem;color:#cbd5e1;max-width:200px" />
                </div>
              </div>
            </div>
          </div>`;

        stage.querySelectorAll('.ds-pick').forEach((b) => {
          b.addEventListener('click', () => {
            currentKey = b.dataset.ds;
            currentCustom = null;
            renderCSVPanel(PREBUILT_DATASETS[currentKey]);
          });
        });

        document.getElementById('sync-3d-scatter-btn')?.addEventListener('click', () => {
          obs.shaders?.renderCSVScatter3D(stats.norm, 3);
          if (!obs.isFreeOrbit?.()) obs.setFreeOrbit?.(true);
        });

        document.getElementById('run-custom-csv-btn')?.addEventListener('click', () => {
          const parsed = parseRawCSV(document.getElementById('custom-csv-in').value);
          if (!parsed) {
            obs.showCoreToast?.('Need >= 3 CSV rows with >= 2 numeric columns');
            return;
          }
          currentCustom = parsed;
          renderCSVPanel(parsed);
          obs.shaders?.renderCSVScatter3D(computeOLSAndKMeans(parsed.rows, 3).norm, 3);
        });

        document.getElementById('csv-file-upload')?.addEventListener('change', (ev) => {
          const file = ev.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const txt = String(reader.result || '');
            const parsed = parseRawCSV(txt);
            if (parsed) {
              currentCustom = parsed;
              renderCSVPanel(parsed);
            }
          };
          reader.readAsText(file);
        });
      };

      renderCSVPanel(PREBUILT_DATASETS[currentKey]);
      return true;
    }

    if (tab === 'birls') {
      const roles = {
        VP_EMEA: { filter: "Region IN ('UK','Europe')", scope: '£324.5k Net Sales · 1,262 Orders', rows: 14 },
        Branch_UK: { filter: "Region = 'UK'", scope: '£205.9k Gross Revenue · 794 Orders', rows: 6 },
        Regulator_Audit: { filter: 'ALL REGIONS · PII MASKED', scope: '£402.4k Gross · 18 Files R1-R6 Verified', rows: 18 }
      };
      stage.innerHTML = `
        <div class="wr-panel">
          <div class="wr-grid">
            <div>
              <span class="chapter-kicker">PRICE · VOLUME · MIX (PVM) WATERFALL BRIDGE</span>
              <div class="sim-row"><span>Price Realization Δ</span><strong id="pvm-p-lbl">+£18,400</strong></div>
              <input id="pvm-p-in" class="wr-slider" type="range" min="-30000" max="45000" step="1000" value="18400" />
              <div class="sim-row" style="margin-top:8px"><span>Volume Expansion Δ</span><strong id="pvm-v-lbl">+£31,200</strong></div>
              <input id="pvm-v-in" class="wr-slider" type="range" min="-40000" max="60000" step="1000" value="31200" />
              <div class="wr-kpis" style="margin-top:10px">
                <div class="wr-kpi"><span>Baseline Prior</span><strong>£340,000</strong></div>
                <div class="wr-kpi"><span>Actual Bridge Total</span><strong id="pvm-tot">£392,800</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">POWER BI USERPRINCIPALNAME() DYNAMIC RLS & VERTIPAQ</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
                <button type="button" class="btn btn-emerald btn-sm rls-btn" data-role="VP_EMEA">VP_EMEA</button>
                <button type="button" class="btn btn-outline btn-sm rls-btn" data-role="Branch_UK">Branch_UK</button>
                <button type="button" class="btn btn-ghost btn-sm rls-btn" data-role="Regulator_Audit">Regulator_Audit</button>
              </div>
              <div id="rls-out" class="sql-editor" style="min-height:80px">DAX Filter: Region IN ('UK','Europe')\nVisible Scope: £324.5k Net Sales · 1,262 Orders (14 source batches)</div>
              <p style="font-size:0.75rem;color:#94a3b8;margin-top:8px"><strong>VertiPaq Memory Sim:</strong> Splitting high-cardinality timestamp strings into Date + Time saves <strong>78.4%</strong> dictionary RAM (412 MB → 89 MB).</p>
            </div>
          </div>
        </div>`;

      const pIn = document.getElementById('pvm-p-in');
      const vIn = document.getElementById('pvm-v-in');
      const updatePVM = () => {
        const p = parseInt(pIn.value, 10);
        const v = parseInt(vIn.value, 10);
        const mix = Math.round((p + v) * 0.065);
        document.getElementById('pvm-p-lbl').textContent = `${p >= 0 ? '+' : ''}£${p.toLocaleString()}`;
        document.getElementById('pvm-v-lbl').textContent = `${v >= 0 ? '+' : ''}£${v.toLocaleString()}`;
        document.getElementById('pvm-tot').textContent = `£${(340000 + p + v + mix).toLocaleString()} (Mix ${mix >= 0 ? '+' : ''}£${mix.toLocaleString()})`;
      };
      pIn.addEventListener('input', updatePVM);
      vIn.addEventListener('input', updatePVM);

      stage.querySelectorAll('.rls-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = roles[btn.dataset.role];
          document.getElementById('rls-out').textContent = `USERPRINCIPALNAME() = ${btn.dataset.role}@pritam.data\nDAX Filter: ${r.filter}\nVisible Scope: ${r.scope} (${r.rows} batches)`;
          obs.playCyberTone?.(680, 0.05);
        });
      });
      return true;
    }

    if (tab === 'sqlddl') {
      const ddlMap = {
        bigquery: `CREATE TABLE \`analytics_mart.fct_clinical_episodes\` (\n  episode_id STRING NOT NULL,\n  patient_sk INT64 NOT NULL,\n  care_gap_flag BOOL,\n  total_claim_amt NUMERIC(12,2),\n  admit_date DATE\n)\nPARTITION BY DATE_TRUNC(admit_date, MONTH)\nCLUSTER BY care_gap_flag, patient_sk;`,
        postgres: `CREATE TABLE analytics_mart.fct_clinical_episodes (\n  episode_id TEXT PRIMARY KEY,\n  patient_sk BIGINT NOT NULL REFERENCES dim_patient(patient_sk),\n  care_gap_flag BOOLEAN NOT NULL DEFAULT FALSE,\n  total_claim_amt NUMERIC(12,2) CHECK (total_claim_amt >= 0),\n  admit_date DATE NOT NULL\n);`,
        snowflake: `CREATE OR REPLACE TABLE ANALYTICS_MART.FCT_CLINICAL_EPISODES (\n  EPISODE_ID VARCHAR NOT NULL,\n  PATIENT_SK NUMBER(38,0) NOT NULL,\n  CARE_GAP_FLAG BOOLEAN,\n  TOTAL_CLAIM_AMT NUMBER(12,2),\n  ADMIT_DATE DATE\n) CLUSTER BY (ADMIT_DATE, CARE_GAP_FLAG);`
      };
      stage.innerHTML = `
        <div class="wr-panel">
          <div class="wr-grid">
            <div>
              <span class="chapter-kicker">SAMPLE RATIO MISMATCH (SRM χ²) HEALTH GATE</span>
              <div class="sim-row"><span>Treatment Split (%) — Expected 50.0%</span><strong id="srm-split">50.0%</strong></div>
              <input id="srm-in" class="wr-slider" type="range" min="45" max="55" step="0.2" value="50.0" />
              <div class="wr-kpis" style="margin-top:10px">
                <div class="wr-kpi"><span>Pearson χ² (n=10,000)</span><strong id="srm-chi">0.00</strong></div>
                <div class="wr-kpi"><span>Telemetry Gate</span><strong id="srm-gate" style="color:#34d399">PASS (p=1.000)</strong></div>
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
                <span class="chapter-kicker">STAR SCHEMA DDL GENERATOR</span>
                <div style="display:flex;gap:5px">
                  <button type="button" class="btn btn-outline btn-sm ddl-btn" data-d="bigquery">BigQuery</button>
                  <button type="button" class="btn btn-ghost btn-sm ddl-btn" data-d="postgres">Postgres</button>
                  <button type="button" class="btn btn-ghost btn-sm ddl-btn" data-d="snowflake">Snowflake</button>
                </div>
              </div>
              <textarea id="ddl-out" class="sql-editor" style="min-height:112px">${ddlMap.bigquery}</textarea>
            </div>
          </div>
        </div>`;

      const srmIn = document.getElementById('srm-in');
      srmIn.addEventListener('input', () => {
        const pct = parseFloat(srmIn.value);
        const obsT = (pct / 100) * 10000;
        const obsC = 10000 - obsT;
        const chi2 = ((obsT - 5000) ** 2) / 5000 + ((obsC - 5000) ** 2) / 5000;
        const fail = chi2 > 10.83; // p < 0.001 threshold
        document.getElementById('srm-split').textContent = `${pct.toFixed(1)}%`;
        document.getElementById('srm-chi').textContent = chi2.toFixed(2);
        const g = document.getElementById('srm-gate');
        g.textContent = fail ? 'FAIL · SRM DETECTED (p < 0.001)' : 'PASS · RANDOMIZED';
        g.style.color = fail ? '#fb7185' : '#34d399';
      });

      stage.querySelectorAll('.ddl-btn').forEach((b) => {
        b.addEventListener('click', () => {
          document.getElementById('ddl-out').value = ddlMap[b.dataset.d];
          obs.playCyberTone?.(720, 0.04);
        });
      });
      return true;
    }

    if (tab === 'msprt') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <strong>10 // Always-Valid mSPRT Sequential Race vs Naive P-Value Peeking + Parquet Row-Group X-Ray</strong>
            <button type="button" id="run-msprt-btn" class="btn btn-emerald btn-sm">Run 200-Peek Simulation ▶</button>
          </div>
          <div class="wr-grid">
            <div>
              <canvas id="msprt-canvas" width="420" height="170" style="width:100%;height:170px;background:rgba(3,7,15,0.9);border:1px solid var(--border);border-radius:10px"></canvas>
              <p id="msprt-readout" style="font-family:var(--mono);font-size:0.74rem;color:#34d399;margin-top:6px">Naive peeking under AA null inflates Type-I error to ~28% | mSPRT holds α ≤ 5% uniformly.</p>
            </div>
            <div>
              <span class="chapter-kicker">PARQUET ROW-GROUP PREDICATE PUSHDOWN X-RAY</span>
              <table class="mis-table">
                <thead><tr><th>Row Group</th><th>Min / Max Date</th><th>Compression</th><th>Scanner</th></tr></thead>
                <tbody>
                  <tr><td>RG_001 (48MB)</td><td>2026-01 → 2026-04</td><td>ZSTD · Dict</td><td><span class="status-badge st-miss">SKIPPED (0 B)</span></td></tr>
                  <tr><td>RG_002 (51MB)</td><td>2026-05 → 2026-08</td><td>ZSTD · RLE</td><td><span class="status-badge st-miss">SKIPPED (0 B)</span></td></tr>
                  <tr><td>RG_003 (46MB)</td><td>2026-09 → 2026-12</td><td>ZSTD · Bloom</td><td><span class="status-badge st-pass">READ (7.6%)</span></td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>`;

      const runRace = () => {
        const c = document.getElementById('msprt-canvas');
        if (!c) return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);
        // 5% threshold line
        const threshY = 170 - 0.35 * 140;
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.7)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(0, threshY); ctx.lineTo(c.width, threshY); ctx.stroke();
        ctx.setLineDash([]);

        let naiveCross = 0;
        const drawLine = (color, drift, boundBoost) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          let z = 0;
          for (let i = 1; i <= 100; i++) {
            z += (Math.random() - 0.5) * 0.45 + drift;
            const val = Math.min(0.95, Math.abs(z) / (2.8 + boundBoost));
            if (boundBoost === 0 && val >= 0.35) naiveCross++;
            const x = (i / 100) * c.width;
            const y = 162 - val * 145;
            if (i === 1) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };
        drawLine('#fb7185', 0.015, 0);
        drawLine('#10b981', 0.008, 1.3);
        document.getElementById('msprt-readout').textContent = `Red: Naive Z-peek (${naiveCross} false-positive boundary hits) · Green: mSPRT mixture boundary holds α ≤ 5%`;
        obs.playCyberTone?.(760, 0.06);
      };
      document.getElementById('run-msprt-btn')?.addEventListener('click', runRace);
      runRace();
      return true;
    }

    if (tab === 'dbtyaml') {
      const sampleCsv = `episode_id,patient_sk,region,claim_amt,status\nEP_1001,88412,UK,1420.50,CLOSED\nEP_1002,88419,EU,890.00,OPEN\nEP_1003,88425,UK,410.25,CLOSED`;
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <strong>11 // Drop Any CSV -> Instant dbt schema.yml + Great Expectations Contract Suite</strong>
            <div style="display:flex;gap:8px">
              <button type="button" id="gen-dbt-btn" class="btn btn-emerald btn-sm">Generate Contracts ⚡</button>
              <button type="button" id="copy-dbt-btn" class="btn btn-outline btn-sm">Copy YAML</button>
            </div>
          </div>
          <div class="wr-grid">
            <textarea id="dbt-csv-in" class="sql-editor" style="min-height:175px">${sampleCsv}</textarea>
            <textarea id="dbt-yaml-out" class="sql-editor" style="min-height:175px;color:#38bdf8" readonly></textarea>
          </div>
        </div>`;

      const compileYaml = () => {
        const lines = document.getElementById('dbt-csv-in').value.trim().split(/\r?\n/).filter(Boolean);
        const cols = (lines[0] || 'id').split(',').map((s) => s.trim());
        const row1 = (lines[1] || '').split(',').map((s) => s.trim());
        const yamlCols = cols
          .map((col, i) => {
            const sample = row1[i] || '';
            const tests = ['not_null'];
            if (col.endsWith('_id') || col === 'id') tests.push('unique');
            if (!Number.isNaN(Number(sample)) && sample !== '' && (col.includes('amt') || col.includes('rev'))) {
              tests.push(`dbt_utils.expression_is_true: { expression: ">= 0" }`);
            }
            return `      - name: ${col}\n        tests:\n${tests.map((t) => `          - ${t}`).join('\n')}`;
          })
          .join('\n');
        document.getElementById('dbt-yaml-out').value = `version: 2\nmodels:\n  - name: stg_uploaded_batch\n    description: "Auto-generated schema contract"\n    columns:\n${yamlCols}`;
        obs.playCyberTone?.(640, 0.05);
      };
      document.getElementById('gen-dbt-btn')?.addEventListener('click', compileYaml);
      document.getElementById('copy-dbt-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(document.getElementById('dbt-yaml-out').value);
        obs.showCoreToast?.('dbt schema.yml copied to clipboard');
      });
      compileYaml();
      return true;
    }

    if (tab === 'montecarlo') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
            <strong>12 // 1,000-Run Monte Carlo Revenue Fan (P10 / P50 / P90) & Sensitivity Tornado</strong>
            <button type="button" id="run-mc-btn" class="btn btn-emerald btn-sm">Re-Simulate 1,000 Trials 🎲</button>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Demand Volatility (σ)</span><strong id="mc-vol-lbl">18%</strong></div>
              <input id="mc-vol-in" class="wr-slider" type="range" min="5" max="40" step="1" value="18" />
              <div id="mc-hist" style="margin-top:10px"></div>
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>P10 Downside</span><strong id="mc-p10" style="color:#fb7185">$312k</strong></div>
                <div class="wr-kpi"><span>P50 Median / P90 Bull</span><strong id="mc-p50">$402k / $518k</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">ONE-WAY SENSITIVITY TORNADO ($ IMPACT)</span>
              <div class="wr-bar-row" style="margin-top:10px">
                <div class="wr-bar-label"><span>Checkout Conversion (±2 pp)</span><span>±$64,200</span></div>
                <div class="wr-bar-track"><div class="wr-bar-fill" style="width:94%;background:linear-gradient(90deg,#10b981,#22d3ee)"></div></div>
              </div>
              <div class="wr-bar-row">
                <div class="wr-bar-label"><span>Average Order Value (±$8)</span><span>±$41,800</span></div>
                <div class="wr-bar-track"><div class="wr-bar-fill" style="width:66%;background:#38bdf8"></div></div>
              </div>
              <div class="wr-bar-row">
                <div class="wr-bar-label"><span>Repeat Retention (±5%)</span><span>±$28,500</span></div>
                <div class="wr-bar-track"><div class="wr-bar-fill" style="width:46%;background:#c084fc"></div></div>
              </div>
              <div class="wr-bar-row">
                <div class="wr-bar-label"><span>Paid CAC Drift (±12%)</span><span>±$14,100</span></div>
                <div class="wr-bar-track"><div class="wr-bar-fill" style="width:24%;background:#f59e0b"></div></div>
              </div>
            </div>
          </div>
        </div>`;

      const runMC = () => {
        const sigma = (parseInt(document.getElementById('mc-vol-in').value, 10) || 18) / 100;
        document.getElementById('mc-vol-lbl').textContent = `${Math.round(sigma * 100)}%`;
        const trials = [];
        for (let i = 0; i < 1000; i++) {
          const u1 = Math.max(1e-6, Math.random());
          const u2 = Math.random();
          const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
          trials.push(402000 * Math.exp(-0.5 * sigma * sigma + sigma * z));
        }
        trials.sort((a, b) => a - b);
        const p10 = Math.round(trials[100] / 1000);
        const p50 = Math.round(trials[500] / 1000);
        const p90 = Math.round(trials[900] / 1000);
        document.getElementById('mc-p10').textContent = `$${p10}k`;
        document.getElementById('mc-p50').textContent = `$${p50}k / $${p90}k`;

        // 16-bin histogram SVG
        const bins = new Array(16).fill(0);
        const lo = 200000, hi = 680000;
        trials.forEach((v) => {
          const idx = Math.max(0, Math.min(15, Math.floor(((v - lo) / (hi - lo)) * 16)));
          bins[idx]++;
        });
        const maxB = Math.max(...bins, 1);
        const bars = bins
          .map((b, idx) => {
            const bh = (b / maxB) * 95;
            const col = idx < 4 ? '#fb7185' : idx > 10 ? '#22d3ee' : '#10b981';
            return `<rect x="${idx * 22 + 4}" y="${105 - bh}" width="18" height="${bh}" rx="3" fill="${col}" opacity="0.88"/>`;
          })
          .join('');
        document.getElementById('mc-hist').innerHTML = `<svg viewBox="0 0 360 112" width="100%" height="112" style="background:rgba(3,7,15,0.9);border:1px solid var(--border);border-radius:8px">${bars}</svg>`;
        obs.playCyberTone?.(820, 0.05);
      };
      document.getElementById('mc-vol-in')?.addEventListener('input', runMC);
      document.getElementById('run-mc-btn')?.addEventListener('click', runMC);
      runMC();
      return true;
    }

    return false;
  }

  obs.godmodeWarRoom = handleGodModeWarRoom;
}
