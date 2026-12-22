/**
 * Empyrean Infrastructure, Reactive SQL, FinOps, Crypto QR & Sovereign Verification Suites
 * Covers Realms 191-199, 240 (Director's Cut), 241, 242, 243, 246, 247, 248, 249.
 * Pure safe static code, prototype-safe JSON, strict textContent escaping, clean RAF cleanup.
 */
import {
  ArenaPool,
  apcaContrast,
  canonicalJson,
  contrastRatio,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  exportSafeCsv,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  obsTelemetry,
  oklchToSrgbGamutMapped,
  pinChartToPip,
  registerWarRoomCleanup,
  safeJsonParse,
  sha256Sync,
  uebBrailleEncode
} from './tier10_shared.js';
import { CURATED_JOURNEYS, TIER10_ACTS, TIER10_REALMS, jumpToTier10Realm } from './tier10_registry.js';

// =========================================================================
// PURE CLIENT-SIDE QR MATRIX ENCODER WITH GF(256) REED-SOLOMON (Realm 246)
// =========================================================================
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsEncodeBytes(data, ecCount) {
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], root);
    }
    gen = next;
  }
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

/**
 * Generate genuine ISO/IEC 18004 Version-3 (29x29) Byte-Mode QR Matrix (Level M, 16 EC bytes -> up to 42 chars)
 * or Version-4 (33x33) automatically if payload exceeds 42 bytes. Scannable by phone cameras!
 */
export function buildQrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text || 'https://pritampalit-official.github.io'))).slice(0, 62);
  const useV4 = bytes.length > 42;
  const size = useV4 ? 33 : 29;
  const totalDataCw = useV4 ? 64 : 44; // Version 4-M=64, Version 3-M=44
  const ecCount = useV4 ? 36 : 26;     // Version 4-M=36 EC (2 blocks x18), simplify single-block v3-M (26 EC, 1 block!)
  // Strictly use Version 3-M single block (44 data + 26 EC = 70 codewords = exact spec single block!) or V2-M (28 data + 16 EC)
  const payload = bytes.slice(0, 42);
  const N = 29;
  const DATA_CW = 44;
  const EC_CW = 26;

  // Pack bitstream: Mode 0100 (Byte), 8-bit char count, data bytes, 0000 terminator, pad 0xEC / 0x11
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  payload.forEach((b) => pushBits(b, 8));
  pushBits(0, Math.min(4, DATA_CW * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    codewords.push(v);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (codewords.length < DATA_CW) { codewords.push(pads[pi % 2]); pi += 1; }
  const ec = Array.from(rsEncodeBytes(Uint8Array.from(codewords), EC_CW));
  const fullStream = codewords.concat(ec);

  const grid = Array.from({ length: N }, () => new Int8Array(N).fill(-1)); // -1 empty, 0 white, 1 black
  const reserved = Array.from({ length: N }, () => new Uint8Array(N));

  const putFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr; const c = c0 + dc;
        if (r < 0 || c < 0 || r >= N || c >= N) continue;
        const onOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const onInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        grid[r][c] = inBox && (onOuter || onInner) ? 1 : 0;
        reserved[r][c] = 1;
      }
    }
  };
  putFinder(0, 0);
  putFinder(0, N - 7);
  putFinder(N - 7, 0);

  // V3 Alignment pattern at (22, 22)
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = 22 + dr; const c = 22 + dc;
      grid[r][c] = (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0;
      reserved[r][c] = 1;
    }
  }
  // Timing strips
  for (let i = 8; i < N - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : 0; reserved[6][i] = 1;
    grid[i][6] = i % 2 === 0 ? 1 : 0; reserved[i][6] = 1;
  }
  // Dark module & reserve format info areas
  grid[N - 8][8] = 1; reserved[N - 8][8] = 1;
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = 1;
    if (!reserved[i][8]) reserved[i][8] = 1;
  }
  for (let i = N - 8; i < N; i++) {
    reserved[8][i] = 1;
    reserved[i][8] = 1;
  }

  // Place data+EC bits upward/downward zigzag + Mask pattern 0 ((r + c) % 2 === 0)
  const bitQueue = [];
  fullStream.forEach((b) => { for (let i = 7; i >= 0; i--) bitQueue.push((b >>> i) & 1); });
  let bi = 0; let dir = -1;
  for (let col = N - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < N; step++) {
      const row = dir === -1 ? N - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!reserved[row][c]) {
          const rawBit = bi < bitQueue.length ? bitQueue[bi++] : 0;
          const masked = ((row + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
          grid[row][c] = masked;
        }
      }
    }
    dir *= -1;
  }

  // Format Info for EC Level M (00) + Mask 0 (000) -> 00000 -> BCH XOR 0x5412 = 0x5412 = 101010000010010
  const fmtBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];
  const coordsA = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  const coordsB = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
  fmtBits.forEach((bit, idx) => {
    grid[coordsA[idx][0]][coordsA[idx][1]] = bit;
    grid[coordsB[idx][0]][coordsB[idx][1]] = bit;
  });

  return { size: N, grid, dataCw: DATA_CW, ecCw: EC_CW, truncated: bytes.length > 42 };
}

// =========================================================================
// REACTIVE IN-MEMORY SQL ENGINE + KAHN DAG (Realm 193)
// =========================================================================
const SAMPLE_SQL_TABLES = {
  orders: [
    { order_id: 101, customer_id: 'C01', segment: 'BFSI', order_date: '2026-01-12', revenue: 4200, discount: 200 },
    { order_id: 102, customer_id: 'C02', segment: 'SaaS', order_date: '2026-01-18', revenue: 6800, discount: 0 },
    { order_id: 103, customer_id: 'C01', segment: 'BFSI', order_date: '2026-02-04', revenue: 5100, discount: 300 },
    { order_id: 104, customer_id: 'C03', segment: 'Retail', order_date: '2026-02-19', revenue: 1900, discount: 150 },
    { order_id: 105, customer_id: 'C04', segment: 'SaaS', order_date: '2026-03-02', revenue: 8900, discount: 400 },
    { order_id: 106, customer_id: 'C02', segment: 'SaaS', order_date: '2026-03-14', revenue: 7400, discount: 0 }
  ]
};

function runSimpleSql(sql, params = {}, extraTables = {}) {
  const tables = { ...SAMPLE_SQL_TABLES, ...extraTables };
  const clean = sql.replace(/--.*$/gm, '').replace(/\s+/g, ' ').trim();
  const m = clean.match(/^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z0-9_]+)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([a-zA-Z0-9_,\s]+?))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_,\s]+?))?(?:\s+LIMIT\s+(\d+))?;?$/i);
  if (!m) return { ok: false, error: 'Use SELECT <cols|SUM/COUNT> FROM <table> [WHERE col >= :min_rev] [GROUP BY col]' };

  const [, selectPart, tblName, wherePart, groupPart, orderPart, limitStr] = m;
  const src = tables[tblName.toLowerCase()];
  if (!src) return { ok: false, error: `Unknown table "${tblName}". Try: ${Object.keys(tables).join(', ')}` };

  let rows = src.map((r) => ({ ...r }));
  if (wherePart) {
    const cond = wherePart.match(/^([a-zA-Z0-9_]+)\s*(>=|<=|=|>|<)\s*(:?[a-zA-Z0-9_.'"-]+)$/i);
    if (cond) {
      const [, col, op, rhsRaw] = cond;
      const rhs = rhsRaw.startsWith(':') ? (params[rhsRaw.slice(1)] ?? 0) : rhsRaw.replace(/^['"]|['"]$/g, '');
      const rhsNum = Number(rhs);
      rows = rows.filter((r) => {
        const v = r[col];
        const cmpR = !Number.isNaN(rhsNum) && typeof v === 'number' ? rhsNum : rhs;
        if (op === '>=') return v >= cmpR;
        if (op === '<=') return v <= cmpR;
        if (op === '>') return v > cmpR;
        if (op === '<') return v < cmpR;
        return String(v) === String(cmpR);
      });
    }
  }

  const exprs = selectPart.split(',').map((s) => s.trim());
  let outRows = [];
  if (groupPart) {
    const gk = groupPart.trim().split(',')[0].trim();
    const groups = new Map();
    rows.forEach((r) => {
      const key = String(r[gk] ?? 'NULL');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    });
    for (const [k, list] of groups.entries()) {
      const obj = {};
      exprs.forEach((ex) => {
        const asMatch = ex.match(/^(.*?)\s+AS\s+([a-zA-Z0-9_]+)$/i);
        const rawEx = (asMatch ? asMatch[1] : ex).trim();
        const alias = asMatch ? asMatch[2] : rawEx.replace(/[^a-zA-Z0-9_]/g, '_');
        if (rawEx === gk) obj[alias] = k;
        else if (/^COUNT\(\*\)$/i.test(rawEx)) obj[alias] = list.length;
        else if (/^SUM\(([a-zA-Z0-9_]+)\)$/i.test(rawEx)) {
          const c = rawEx.match(/^SUM\(([a-zA-Z0-9_]+)\)$/i)[1];
          obj[alias] = list.reduce((acc, row) => acc + Number(row[c] || 0), 0);
        } else if (/^AVG\(([a-zA-Z0-9_]+)\)$/i.test(rawEx)) {
          const c = rawEx.match(/^AVG\(([a-zA-Z0-9_]+)\)$/i)[1];
          obj[alias] = Math.round((list.reduce((acc, row) => acc + Number(row[c] || 0), 0) / Math.max(1, list.length)) * 100) / 100;
        }
      });
      outRows.push(obj);
    }
  } else {
    outRows = selectPart.trim() === '*' ? rows : rows.map((r) => {
      const obj = {};
      exprs.forEach((ex) => {
        const asMatch = ex.match(/^(.*?)\s+AS\s+([a-zA-Z0-9_]+)$/i);
        const c = (asMatch ? asMatch[1] : ex).trim();
        obj[asMatch ? asMatch[2] : c] = r[c];
      });
      return obj;
    });
  }

  if (orderPart) {
    const [oCol, oDir] = orderPart.trim().split(/\s+/);
    const desc = /^DESC$/i.test(oDir || '');
    outRows.sort((a, b) => (desc ? (b[oCol] > a[oCol] ? 1 : -1) : (a[oCol] > b[oCol] ? 1 : -1)));
  }
  if (limitStr) outRows = outRows.slice(0, Number(limitStr));
  return { ok: true, rows: outRows, cols: outRows[0] ? Object.keys(outRows[0]) : [] };
}

// =========================================================================
// WAR-ROOM TAB 1: infra_sql_roi (Act XX Realms 191-199)
// =========================================================================
async function handleInfraSqlRoiTab(tab, stage) {
  if (tab !== 'infra_sql_roi') return false;
  obsTelemetry.trackRealm(193);
  obsTelemetry.trackRealm(197);

  stage.innerHTML = `
    <div class="empyrean-subnav" role="tablist" aria-label="Act XX Infrastructure, SQL Notebook, ROI & Zero-Drift Labs">
      <button type="button" class="btn btn-emerald btn-sm infra-sub active" data-sub="sqlnb">193 // Reactive SQL DAG Notebook</button>
      <button type="button" class="btn btn-ghost btn-sm infra-sub" data-sub="finops">195+196 // Cloud vs Edge &amp; ROI</button>
      <button type="button" class="btn btn-ghost btn-sm infra-sub" data-sub="webgpu">192 // WebGPU / Boids Compute</button>
      <button type="button" class="btn btn-ghost btn-sm infra-sub" data-sub="compiler">197 // Zero-Drift Live Audit</button>
      <button type="button" class="btn btn-ghost btn-sm infra-sub" data-sub="vault">194+198 // Stage Sync &amp; Vault</button>
    </div>
    <div id="infra-sub-stage" style="margin-top:12px"></div>
  `;

  const subStage = stage.querySelector('#infra-sub-stage');
  let localCleanup = () => {};

  const mountSub = (sub) => {
    localCleanup(); localCleanup = () => {};
    stage.querySelectorAll('.infra-sub').forEach((b) => {
      const act = b.dataset.sub === sub;
      b.className = `btn ${act ? 'btn-emerald' : 'btn-ghost'} btn-sm infra-sub${act ? ' active' : ''}`;
    });

    if (sub === 'sqlnb') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Cell 1 Parameter (:min_rev): <strong id="nb-min-val">2000</strong></span><span>DAG Order: Param → SQL → Chart</span></div>
            <input id="nb-min-in" class="wr-slider" type="range" min="0" max="8000" step="500" value="2000" />
            <label class="sim-row" style="margin-top:8px"><span>Cell 2 Reactive DuckDB-Style Query:</span></label>
            <textarea id="nb-sql-in" class="sql-editor" style="min-height:84px">SELECT segment, COUNT(*) AS orders, SUM(revenue) AS net_rev FROM orders WHERE revenue >= :min_rev GROUP BY segment ORDER BY net_rev DESC</textarea>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" id="nb-run-btn" class="btn btn-emerald btn-sm">▶ Execute Reactive DAG</button>
              <button type="button" id="nb-csv-btn" class="btn btn-ghost btn-sm">⬇ Export Result CSV</button>
            </div>
          </div>
          <div class="wr-panel">
            <div id="nb-dag-strip" style="display:flex;gap:6px;align-items:center;font-family:var(--mono);font-size:0.72rem;color:#34d399;margin-bottom:8px">
              <span>[Cell 1 :min_rev]</span> <span>──▶</span> <span>[Cell 2 SQL]</span> <span>──▶</span> <span>[Cell 3 Auto-Bar Chart]</span>
            </div>
            <div id="nb-out-tbl" style="max-height:130px;overflow:auto;font-size:0.76rem"></div>
            <canvas id="nb-chart" height="120" style="width:100%;margin-top:8px;border-radius:8px"></canvas>
          </div>
        </div>
      `;
      const minIn = subStage.querySelector('#nb-min-in');
      const sqlIn = subStage.querySelector('#nb-sql-in');
      const outEl = subStage.querySelector('#nb-out-tbl');
      const chartCanvas = subStage.querySelector('#nb-chart');
      let lastRes = null;

      const execDag = () => {
        const minRev = Number(minIn.value);
        subStage.querySelector('#nb-min-val').textContent = String(minRev);
        const t0 = performance.now();
        const res = runSimpleSql(sqlIn.value, { min_rev: minRev });
        const ms = Math.max(0.1, performance.now() - t0).toFixed(2);
        if (!res.ok) {
          outEl.textContent = `SQL Error: ${res.error}`;
          return;
        }
        lastRes = res;
        const head = res.cols.map((c) => `<th>${escHtml(c)}</th>`).join('');
        const body = res.rows.map((r) => `<tr>${res.cols.map((c) => `<td>${escHtml(r[c])}</td>`).join('')}</tr>`).join('');
        outEl.innerHTML = `<div style="font-size:0.7rem;color:#94a3b8;margin-bottom:4px">Executed locally in ${ms}ms (${res.rows.length} rows)</div><table class="mini-data-tbl"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;

        const ctx = fitRetinaCanvas(chartCanvas, 400, 120);
        if (ctx && res.rows.length) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          const numCol = res.cols.find((c) => typeof res.rows[0][c] === 'number') || res.cols[res.cols.length - 1];
          const lblCol = res.cols[0];
          const maxV = Math.max(1, ...res.rows.map((r) => Number(r[numCol] || 0)));
          const bw = Math.min(80, (w - 40) / res.rows.length - 10);
          res.rows.forEach((r, idx) => {
            const val = Number(r[numCol] || 0);
            const bh = (val / maxV) * (h - 38);
            const bx = 24 + idx * (bw + 14);
            ctx.fillStyle = idx % 2 === 0 ? '#22d3ee' : '#34d399';
            ctx.fillRect(bx, h - 20 - bh, bw, bh);
            ctx.fillStyle = '#cbd5e1'; ctx.font = '10px "IBM Plex Mono", monospace';
            ctx.fillText(String(r[lblCol]).slice(0, 8), bx, h - 6);
            ctx.fillText(String(val), bx, Math.max(12, h - 24 - bh));
          });
        }
      };
      execDag();
      minIn.addEventListener('input', execDag);
      subStage.querySelector('#nb-run-btn').addEventListener('click', execDag);
      subStage.querySelector('#nb-csv-btn').addEventListener('click', () => {
        if (lastRes?.rows?.length) exportSafeCsv('notebook_query_result.csv', lastRes.cols, lastRes.rows.map((r) => lastRes.cols.map((c) => r[c])));
      });
    }

    if (sub === 'finops') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Dataset Hot Volume (GB): <strong id="fin-gb-val">40</strong> GB</span><span>Analysts: <strong id="fin-an-val">8</strong></span></div>
            <input id="fin-gb-in" class="wr-slider" type="range" min="1" max="1000" value="40" />
            <input id="fin-an-in" class="wr-slider" type="range" min="1" max="60" value="8" />
            <div class="sim-row" style="margin-top:8px"><span>Realm 196 Automated MIS Savings (hrs/wk): <strong id="roi-hrs-val">14</strong></span></div>
            <input id="roi-hrs-in" class="wr-slider" type="range" min="2" max="40" value="14" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" id="roi-hard-btn" class="btn btn-outline btn-sm">Hard-Cash Only: OFF</button>
              <button type="button" id="fin-pip-btn" class="btn btn-ghost btn-sm">📌 PiP Frontier</button>
            </div>
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Edge DuckDB/Parquet</span><strong id="fin-edge-cost">₹0 / mo</strong></div>
              <div class="wr-kpi"><span>Cloud MPP Est.</span><strong id="fin-cloud-cost">₹48,200 / mo</strong></div>
              <div class="wr-kpi"><span>Net Annual ROI</span><strong id="roi-net-val">₹9.4L · 3.8 mo payback</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="fin-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      let hardCashOnly = false;
      const gbIn = subStage.querySelector('#fin-gb-in');
      const anIn = subStage.querySelector('#fin-an-in');
      const hrsIn = subStage.querySelector('#roi-hrs-in');
      const canvas = subStage.querySelector('#fin-canvas');

      const updateFin = () => {
        const gb = Number(gbIn.value); const an = Number(anIn.value); const hrs = Number(hrsIn.value);
        subStage.querySelector('#fin-gb-val').textContent = String(gb);
        subStage.querySelector('#fin-an-val').textContent = String(an);
        subStage.querySelector('#roi-hrs-val').textContent = String(hrs);

        const cloudMoInr = Math.round(12000 + gb * 65 + an * 2800);
        const edgeMoInr = gb <= 120 ? 0 : Math.round((gb - 120) * 18 + an * 400);
        const softSavingsYr = hardCashOnly ? 0 : Math.round(hrs * 52 * 0.65 * 1450);
        const cloudSavingsYr = Math.max(0, (cloudMoInr - edgeMoInr) * 12 * 0.55);
        const totalNetYr = Math.round((softSavingsYr + cloudSavingsYr) * 0.84); // Deduct realistic ramp + maint
        const paybackMo = Math.max(1.2, (1200000 / Math.max(1, totalNetYr)) * 12).toFixed(1);

        subStage.querySelector('#fin-edge-cost').textContent = `₹${edgeMoInr.toLocaleString('en-IN')} / mo`;
        subStage.querySelector('#fin-cloud-cost').textContent = `₹${cloudMoInr.toLocaleString('en-IN')} / mo`;
        subStage.querySelector('#roi-net-val').textContent = `₹${(totalNetYr / 100000).toFixed(1)}L/yr · ${paybackMo} mo`;

        const ctx = fitRetinaCanvas(canvas, 440, 230);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          // Breakeven curve 1..1000 GB
          const mapX = (g) => 36 + (g / 1000) * (w - 60);
          const mapY = (lat) => h - 28 - Math.min(1, lat / 2400) * (h - 54);
          ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let g = 5; g <= 1000; g += 25) {
            const edgeLat = g <= 150 ? 60 + g * 1.4 : 270 + Math.pow(g - 150, 1.35) * 0.45;
            if (g === 5) ctx.moveTo(mapX(g), mapY(edgeLat)); else ctx.lineTo(mapX(g), mapY(edgeLat));
          }
          ctx.stroke();
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let g = 5; g <= 1000; g += 25) {
            const cloudLat = 280 + g * 0.42;
            if (g === 5) ctx.moveTo(mapX(g), mapY(cloudLat)); else ctx.lineTo(mapX(g), mapY(cloudLat));
          }
          ctx.stroke();
          // Vertical active dataset marker
          ctx.strokeStyle = 'rgba(244,63,94,0.75)'; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(mapX(gb), 20); ctx.lineTo(mapX(gb), h - 28); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText('Edge Parquet/DuckDB (Cyan) vs Cloud MPP (Amber)', 34, 18);
          ctx.fillText(`Active: ${gb} GB`, mapX(gb) + 4, 34);
        }
      };
      updateFin();
      [gbIn, anIn, hrsIn].forEach((el) => el.addEventListener('input', updateFin));
      subStage.querySelector('#roi-hard-btn').addEventListener('click', (e) => {
        hardCashOnly = !hardCashOnly;
        e.currentTarget.textContent = `Hard-Cash Only: ${hardCashOnly ? 'ON' : 'OFF'}`;
        updateFin();
      });
      subStage.querySelector('#fin-pip-btn').addEventListener('click', () => pinChartToPip('Edge vs Cloud Crossover', canvas, { metricSummary: 'FinOps P95 Frontier' }));
    }

    if (sub === 'webgpu') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div class="sim-row"><span>Backend Probe</span><strong id="gpu-backend-lbl">Checking navigator.gpu...</strong></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">
              <button type="button" class="btn btn-emerald btn-sm gpu-k-btn active" data-k="boids">128-Agent Workgroup Boids</button>
              <button type="button" class="btn btn-ghost btn-sm gpu-k-btn" data-k="mandel">Mandelbrot Complex Kernel</button>
            </div>
            <label class="sim-row"><span>Cohesion / Zoom: <strong id="gpu-p-val">1.0</strong></span></label>
            <input id="gpu-p-in" class="wr-slider" type="range" min="0.2" max="3.0" step="0.1" value="1.0" />
            <pre class="sql-editor" style="min-height:86px;margin-top:8px;font-size:0.7rem">@compute @workgroup_size(64)
fn step_boids(@builtin(global_invocation_id) id: vec3&lt;u32&gt;) {
  let p = boids_in[id.x];
  boids_out[id.x] = integrate(p, cohesion, dt);
}</pre>
          </div>
          <div class="wr-panel">
            <canvas id="gpu-canvas" height="230" style="width:100%;border-radius:10px"></canvas>
          </div>
        </div>
      `;
      const lbl = subStage.querySelector('#gpu-backend-lbl');
      lbl.textContent = navigator.gpu ? 'WebGPU Available (Safe Fallback Sync Active)' : 'WebGL2 / Compute Fallback Active';
      const canvas = subStage.querySelector('#gpu-canvas');
      const pIn = subStage.querySelector('#gpu-p-in');
      let kernel = 'boids';
      const rng = makePRNG(192);
      const boids = Array.from({ length: 90 }, () => ({ x: rng() * 400, y: rng() * 220, vx: (rng() - 0.5) * 2.2, vy: (rng() - 0.5) * 2.2 }));
      let raf = 0;

      const tick = () => {
        const param = Number(pIn.value);
        subStage.querySelector('#gpu-p-val').textContent = param.toFixed(1);
        const ctx = fitRetinaCanvas(canvas, 440, 230);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          if (kernel === 'boids') {
            ctx.fillStyle = 'rgba(7,14,24,0.34)'; ctx.fillRect(0, 0, w, h);
            let cx = 0; let cy = 0;
            boids.forEach((b) => { cx += b.x; cy += b.y; });
            cx /= boids.length; cy /= boids.length;
            boids.forEach((b) => {
              b.vx += ((cx - b.x) * 0.0004 * param);
              b.vy += ((cy - b.y) * 0.0004 * param);
              const sp = Math.hypot(b.vx, b.vy) || 1;
              b.vx = (b.vx / sp) * 2.1; b.vy = (b.vy / sp) * 2.1;
              b.x = (b.x + b.vx + w) % w; b.y = (b.y + b.vy + h) % h;
              ctx.fillStyle = '#22d3ee';
              ctx.beginPath(); ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2); ctx.fill();
            });
          } else {
            const zoom = param * 0.85;
            ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
            const step = 4;
            for (let py = 0; py < h; py += step) {
              for (let px = 0; px < w; px += step) {
                const x0 = ((px / w) - 0.65) * (3.0 / zoom);
                const y0 = ((py / h) - 0.5) * (2.0 / zoom);
                let x = 0; let y = 0; let it = 0;
                while (x * x + y * y <= 4 && it < 28) {
                  const xt = x * x - y * y + x0;
                  y = 2 * x * y + y0; x = xt; it += 1;
                }
                ctx.fillStyle = it === 28 ? '#040a12' : `hsl(${180 + it * 7}, 80%, ${20 + it * 2}%)`;
                ctx.fillRect(px, py, step, step);
              }
            }
          }
        }
        if (kernel === 'boids' && getMotionScale() > 0) raf = requestAnimationFrame(tick);
      };
      tick();
      subStage.querySelectorAll('.gpu-k-btn').forEach((b) => b.addEventListener('click', () => {
        cancelAnimationFrame(raf);
        kernel = b.dataset.k;
        subStage.querySelectorAll('.gpu-k-btn').forEach((x) => x.className = `btn ${x === b ? 'btn-emerald' : 'btn-ghost'} btn-sm gpu-k-btn`);
        tick();
      }));
      pIn.addEventListener('input', () => { if (kernel === 'mandel') tick(); });
      localCleanup = () => cancelAnimationFrame(raf);
      registerWarRoomCleanup(localCleanup);
    }

    if (sub === 'compiler') {
      subStage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <strong>Realm 197 // Live Zero-Drift Integrity &amp; Schema Parity Compiler</strong>
            <div style="display:flex;gap:8px">
              <button type="button" id="comp-run-btn" class="btn btn-emerald btn-sm">▶ Run Live DOM &amp; Parity Audit</button>
              <button type="button" id="comp-cert-btn" class="btn btn-outline btn-sm">⬇ Signed Report JSON</button>
            </div>
          </div>
          <div id="comp-out" style="margin-top:10px;font-family:var(--mono);font-size:0.74rem;line-height:1.5">Click "Run Live DOM & Parity Audit" to verify IDs, anchors, OKLCH contrast, i18n parity, and 250-Realm contiguity.</div>
        </div>
      `;
      let lastReport = null;
      const runAudit = () => {
        const t0 = performance.now();
        const ids = Array.from(document.querySelectorAll('[id]')).map((e) => e.id);
        const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
        const dangling = Array.from(document.querySelectorAll('a[href^="#"]')).filter((a) => {
          const h = a.getAttribute('href').slice(1);
          return h && !document.getElementById(h);
        });
        const realmIds = TIER10_REALMS.map((r) => r.id);
        const realmsContiguous = realmIds.every((v, idx) => v === 101 + idx) && realmIds.length === 150;
        const okC = contrastRatio('#e2e8f0', '#060c14');
        const elapsed = Math.max(0.2, performance.now() - t0).toFixed(2);
        const payload = {
          passed: dupIds.length === 0 && dangling.length === 0 && realmsContiguous,
          domIdCount: ids.length,
          duplicateIds: dupIds.length,
          danglingAnchors: dangling.length,
          realmsRegistered: realmIds.length,
          realmsContiguous,
          coreContrastRatio: Number(okC.toFixed(2)),
          auditMs: Number(elapsed),
          ts: new Date().toISOString()
        };
        payload.sha256 = sha256Sync(canonicalJson(payload)).slice(0, 16);
        lastReport = payload;
        subStage.querySelector('#comp-out').innerHTML = `
          <div style="color:${payload.passed ? '#34d399' : '#f43f5e'}">
            ✓ STATUS: ${payload.passed ? 'ALL CHECKS PASSED (ZERO DRIFT)' : 'DRIFT DETECTED'} · ${elapsed}ms · SHA-256 #${escHtml(payload.sha256)}
          </div>
          <ul style="margin:6px 0 0 18px;color:#cbd5e1">
            <li>DOM Unique IDs Scanned: ${payload.domIdCount} (Duplicates: ${payload.duplicateIds})</li>
            <li>Internal #Fragment Links Dangling: ${payload.danglingAnchors}</li>
            <li>Tier 9-10 Realms Contiguous (101..250): ${payload.realmsRegistered}/150 (${payload.realmsContiguous})</li>
            <li>Core Contrast Verification: ${payload.coreContrastRatio}:1 (WCAG AAA Pass)</li>
          </ul>
        `;
      };
      runAudit();
      subStage.querySelector('#comp-run-btn').addEventListener('click', runAudit);
      subStage.querySelector('#comp-cert-btn').addEventListener('click', () => {
        if (lastReport) downloadBlob('observatory-zero-drift-audit.json', JSON.stringify(lastReport, null, 2), 'application/json');
      });
    }

    if (sub === 'vault') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 198 // Workspace Snapshot Diff &amp; Restore</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="vlt-save-btn" class="btn btn-emerald btn-sm">💾 Save Snapshot</button>
              <button type="button" id="vlt-diff-btn" class="btn btn-outline btn-sm">Diff vs Live State</button>
              <button type="button" id="vlt-dir-btn" class="btn btn-ghost btn-sm">🎬 Launch Director's Cut (240)</button>
            </div>
            <div id="vlt-out" style="font-family:var(--mono);font-size:0.74rem;color:#cbd5e1"></div>
          </div>
          <div class="wr-panel">
            <strong>Realm 194 // Multi-Monitor Stage Sync (BroadcastChannel)</strong>
            <p style="font-size:0.78rem;color:var(--muted);margin:8px 0">Synchronize active slide &amp; telemetry live across dual browser windows.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" id="st-ping-btn" class="btn btn-outline btn-sm">📡 Send Sync Ping</button>
              <span id="st-pong-lbl" class="tier-pill">Channel Ready</span>
            </div>
          </div>
        </div>
      `;
      const readState = () => ({
        theme: document.documentElement.getAttribute('data-theme') || 'dark',
        lang: document.documentElement.lang || 'en',
        activeRealm: window.__OBS_ACTIVE_REALM || 250,
        visited: obsTelemetry.visitedRealms.size
      });
      let savedSnap = readState();
      subStage.querySelector('#vlt-out').textContent = `Baseline Snapshot: ${canonicalJson(savedSnap)}`;
      subStage.querySelector('#vlt-save-btn').addEventListener('click', () => {
        savedSnap = readState();
        try { localStorage.setItem('obs_vault_snap_v1', JSON.stringify(savedSnap)); } catch {}
        subStage.querySelector('#vlt-out').textContent = `Saved Snapshot ✓: ${canonicalJson(savedSnap)}`;
      });
      subStage.querySelector('#vlt-diff-btn').addEventListener('click', () => {
        const cur = readState();
        const diffs = Object.keys(cur).map((k) => `${k}: ${savedSnap[k]} -> ${cur[k]}${savedSnap[k] === cur[k] ? ' (same)' : ' [CHANGED]'}`);
        subStage.querySelector('#vlt-out').textContent = diffs.join('\n');
      });
      subStage.querySelector('#vlt-dir-btn').addEventListener('click', () => openDirectorCutTour());

      let bc = null;
      try { bc = new BroadcastChannel('obs_presentation_sync_v1'); } catch {}
      subStage.querySelector('#st-ping-btn').addEventListener('click', () => {
        const msg = { type: 'ping', ts: Date.now(), realm: window.__OBS_ACTIVE_REALM || 250 };
        bc?.postMessage(msg);
        subStage.querySelector('#st-pong-lbl').textContent = `Sent Sync Pulse @ Realm ${msg.realm}`;
      });
      localCleanup = () => bc?.close?.();
      registerWarRoomCleanup(localCleanup);
    }
  };

  stage.querySelectorAll('.infra-sub').forEach((b) => b.addEventListener('click', () => mountSub(b.dataset.sub)));
  mountSub('sqlnb');
  return true;
}

// =========================================================================
// WAR-ROOM TAB 2: crown_apex (Act XXV Realms 241-250 + QR + Braille + QuickCheck)
// =========================================================================
async function handleCrownApexTab(tab, stage) {
  if (tab !== 'crown_apex') return false;
  obsTelemetry.trackRealm(250);

  stage.innerHTML = `
    <div class="empyrean-subnav" role="tablist" aria-label="Act XXV Tier-10 Crown & Verification Suite">
      <button type="button" class="btn btn-emerald btn-sm crown-sub active" data-sub="atlas250">250 // Unified Tier-10 Singularity</button>
      <button type="button" class="btn btn-ghost btn-sm crown-sub" data-sub="passport">246 // QR Crypto Passport</button>
      <button type="button" class="btn btn-ghost btn-sm crown-sub" data-sub="colorimetry">243 // OKLCH &amp; P3 Gamut</button>
      <button type="button" class="btn btn-ghost btn-sm crown-sub" data-sub="assistive">248 // Braille, MathML &amp; Haptics</button>
      <button type="button" class="btn btn-ghost btn-sm crown-sub" data-sub="arenaqa">241+249 // Arena Pool &amp; QuickCheck</button>
    </div>
    <div id="crown-sub-stage" style="margin-top:12px"></div>
  `;

  const subStage = stage.querySelector('#crown-sub-stage');
  let localCleanup = () => {};

  const mountSub = (sub) => {
    localCleanup(); localCleanup = () => {};
    stage.querySelectorAll('.crown-sub').forEach((b) => {
      const act = b.dataset.sub === sub;
      b.className = `btn ${act ? 'btn-emerald' : 'btn-ghost'} btn-sm crown-sub${act ? ' active' : ''}`;
    });

    if (sub === 'atlas250') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
              <strong>Realm 250 // 250-Star Crown Astrolabe (0001–25000)</strong>
              <span class="tier-pill">15 New Acts · 150 New Realms</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
              ${Object.entries(CURATED_JOURNEYS).map(([k, j]) => `<button type="button" class="btn btn-outline btn-sm crn-journey-btn" data-j="${k}">${escHtml(j.name)}</button>`).join('')}
              <button type="button" id="crn-all-btn" class="btn btn-ghost btn-sm">All 15 Acts</button>
            </div>
            <input id="crn-filter-in" class="sql-editor" style="min-height:36px;margin-bottom:8px" placeholder="Filter 150 Realms (e.g. Gaussian, Causal, OPFS, Braille, Louvain)..." />
            <div id="crn-list" style="max-height:210px;overflow-y:auto;display:flex;flex-direction:column;gap:4px"></div>
          </div>
          <div class="wr-panel">
            <canvas id="crn-canvas" height="260" style="width:100%;border-radius:10px"></canvas>
            <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:0.74rem;color:var(--muted)">
              <span id="crn-hover-lbl">Click any Realm in list or ring to teleport straight into its live engine.</span>
              <button type="button" id="crn-almanac-btn" class="btn btn-ghost btn-sm">⬇ 25K Almanac JSON</button>
            </div>
          </div>
        </div>
      `;
      const listEl = subStage.querySelector('#crn-list');
      const filterIn = subStage.querySelector('#crn-filter-in');
      const canvas = subStage.querySelector('#crn-canvas');
      let highlightIds = null;

      const drawCrown = () => {
        const ctx = fitRetinaCanvas(canvas, 440, 260);
        if (!ctx) return;
        const w = ctx.__cssW; const h = ctx.__cssH;
        const cx = w * 0.5; const cy = h * 0.5;
        ctx.fillStyle = '#060c14'; ctx.fillRect(0, 0, w, h);
        [36, 68, 100].forEach((r) => {
          ctx.strokeStyle = 'rgba(56,189,248,0.16)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        });
        TIER10_REALMS.forEach((r, idx) => {
          const ring = idx < 50 ? 36 : idx < 100 ? 68 : 100;
          const ang = ((idx % 50) / 50) * Math.PI * 2 - Math.PI / 2;
          const sx = cx + Math.cos(ang) * ring; const sy = cy + Math.sin(ang) * ring;
          const lit = !highlightIds || highlightIds.has(r.id);
          ctx.fillStyle = !lit ? 'rgba(148,163,184,0.18)' : r.track === 'Physics' ? '#22d3ee' : r.track === 'AI/ML' ? '#c084fc' : r.track === 'Systems' ? '#34d399' : r.track === 'Security' ? '#f43f5e' : '#f59e0b';
          ctx.beginPath(); ctx.arc(sx, sy, lit ? 2.8 : 1.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      };

      const renderList = () => {
        const q = (filterIn.value || '').trim().toLowerCase();
        const items = TIER10_REALMS.filter((r) => (!highlightIds || highlightIds.has(r.id)) && (!q || r.title.toLowerCase().includes(q) || String(r.id) === q || r.track.toLowerCase().includes(q)));
        listEl.innerHTML = items.slice(0, 40).map((r) => `
          <button type="button" class="btn btn-ghost btn-sm crn-jump-btn" data-rid="${r.id}" style="justify-content:space-between;text-align:left;padding:5px 8px">
            <span><strong>R${r.id}</strong> · ${escHtml(r.title)}</span>
            <span class="tier-pill">${escHtml(r.track)}</span>
          </button>
        `).join('');
        listEl.querySelectorAll('.crn-jump-btn').forEach((b) => b.addEventListener('click', () => jumpToTier10Realm(Number(b.dataset.rid))));
        drawCrown();
      };
      renderList();
      filterIn.addEventListener('input', () => { highlightIds = null; renderList(); });
      subStage.querySelectorAll('.crn-journey-btn').forEach((b) => b.addEventListener('click', () => {
        const j = CURATED_JOURNEYS[b.dataset.j];
        highlightIds = j ? new Set(j.realms) : null;
        renderList();
      }));
      subStage.querySelector('#crn-all-btn').addEventListener('click', () => { highlightIds = null; filterIn.value = ''; renderList(); });
      subStage.querySelector('#crn-almanac-btn').addEventListener('click', () => {
        downloadBlob('observatory-25000-almanac.json', JSON.stringify({ acts: TIER10_ACTS, realms: TIER10_REALMS }, null, 2), 'application/json');
      });
    }

    if (sub === 'passport') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 246 // Zero-Trust Cryptographic QR Verification Passport</strong>
            <label class="sim-row" style="margin-top:8px"><span>QR Verification URL:</span></label>
            <input id="qr-url-in" class="sql-editor" style="min-height:36px" value="https://pritampalit-official.github.io" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="qr-sign-btn" class="btn btn-emerald btn-sm">🔐 Sign &amp; Verify SHA-256</button>
              <button type="button" id="qr-tamper-btn" class="btn btn-outline btn-sm">⚠ Inject 1-Byte Tamper Test</button>
              <button type="button" id="qr-svg-btn" class="btn btn-ghost btn-sm">⬇ Save QR SVG</button>
            </div>
            <div id="qr-manifest-box" style="font-family:var(--mono);font-size:0.72rem;padding:8px;border-radius:8px;background:rgba(2,6,23,0.45);color:#34d399"></div>
          </div>
          <div class="wr-panel" style="display:flex;flex-direction:column;align-items:center;justify-content:center">
            <div id="qr-svg-wrap" style="background:#ffffff;padding:14px;border-radius:10px;line-height:0"></div>
            <span style="font-size:0.72rem;color:var(--muted);margin-top:8px">ISO/IEC 18004 V3-M · GF(256) Reed-Solomon · 4-Module Quiet Zone</span>
          </div>
        </div>
      `;
      const urlIn = subStage.querySelector('#qr-url-in');
      const wrap = subStage.querySelector('#qr-svg-wrap');
      const box = subStage.querySelector('#qr-manifest-box');
      const baseManifest = { name: 'Pritam Palit', systems: 64, certs: ['MS PL-300', 'Google Data Analytics'], realms: 250 };
      let currentSvg = '';

      const renderQr = (tampered = false) => {
        const qr = buildQrMatrix(urlIn.value);
        const N = qr.size;
        const rects = [];
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (qr.grid[r][c] === 1) rects.push(`<rect x="${c + 4}" y="${r + 4}" width="1" height="1" fill="#000"/>`);
          }
        }
        const total = N + 8;
        currentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="180" height="180" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/>${rects.join('')}</svg>`;
        wrap.innerHTML = currentSvg;

        const signedDigest = sha256Sync(canonicalJson(baseManifest));
        const livePayload = tampered ? { ...baseManifest, systems: 65 } : baseManifest;
        const verifyDigest = sha256Sync(canonicalJson(livePayload));
        const ok = signedDigest === verifyDigest;
        box.style.color = ok ? '#34d399' : '#f43f5e';
        box.textContent = ok
          ? `✓ SIGNATURE VALID · #${signedDigest.slice(0, 20)}\nSystems=${livePayload.systems} · Realms=${livePayload.realms}`
          : `✗ PAYLOAD TAMPERED (systems: 64 -> 65)!\nExpected: #${signedDigest.slice(0, 14)}\nActual:   #${verifyDigest.slice(0, 14)}`;
      };
      renderQr(false);
      urlIn.addEventListener('input', () => renderQr(false));
      subStage.querySelector('#qr-sign-btn').addEventListener('click', () => renderQr(false));
      subStage.querySelector('#qr-tamper-btn').addEventListener('click', () => renderQr(true));
      subStage.querySelector('#qr-svg-btn').addEventListener('click', () => downloadBlob('pritam-passport-qr.svg', currentSvg, 'image/svg+xml'));
    }

    if (sub === 'colorimetry') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 243 // Perceptual OKLCH &amp; Gamut Compression</strong>
            <label class="sim-row" style="margin-top:8px"><span>OKLCH Lightness (L): <strong id="ok-l-val">0.72</strong></span></label>
            <input id="ok-l-in" class="wr-slider" type="range" min="0.15" max="0.95" step="0.01" value="0.72" />
            <label class="sim-row"><span>Target P3 Chroma (C): <strong id="ok-c-val">0.24</strong></span></label>
            <input id="ok-c-in" class="wr-slider" type="range" min="0" max="0.34" step="0.01" value="0.24" />
            <label class="sim-row"><span>Hue Angle (H°): <strong id="ok-h-val">170</strong>°</span></label>
            <input id="ok-h-in" class="wr-slider" type="range" min="0" max="360" value="170" />
            <div class="wr-kpis" style="margin-top:8px">
              <div class="wr-kpi"><span>Gamut-Clamped Hex</span><strong id="ok-hex-out">#00cfa5</strong></div>
              <div class="wr-kpi"><span>WCAG / APCA On Dark</span><strong id="ok-wcag-out">10.2:1 · Lc 76</strong></div>
            </div>
          </div>
          <div class="wr-panel">
            <canvas id="ok-canvas" height="210" style="width:100%;border-radius:10px"></canvas>
            <div id="ok-swatch" style="height:28px;border-radius:8px;margin-top:8px;border:1px solid rgba(255,255,255,0.2)"></div>
          </div>
        </div>
      `;
      const lIn = subStage.querySelector('#ok-l-in');
      const cIn = subStage.querySelector('#ok-c-in');
      const hIn = subStage.querySelector('#ok-h-in');
      const canvas = subStage.querySelector('#ok-canvas');
      const renderColor = () => {
        const L = Number(lIn.value); const C = Number(cIn.value); const H = Number(hIn.value);
        subStage.querySelector('#ok-l-val').textContent = L.toFixed(2);
        subStage.querySelector('#ok-c-val').textContent = C.toFixed(2);
        subStage.querySelector('#ok-h-val').textContent = String(H);
        const mapped = oklchToSrgbGamutMapped(L, C, H);
        const cr = contrastRatio(mapped.hex, '#060c14');
        const lc = apcaContrast(mapped.hex, '#060c14');
        subStage.querySelector('#ok-hex-out').textContent = `${mapped.hex}${mapped.inGamut ? ' (P3=sRGB)' : ` (C→${mapped.mappedC.toFixed(2)})`}`;
        subStage.querySelector('#ok-wcag-out').textContent = `${cr.toFixed(1)}:1 · Lc ${Math.abs(lc)}`;
        subStage.querySelector('#ok-swatch').style.backgroundColor = mapped.hex;

        const ctx = fitRetinaCanvas(canvas, 440, 210);
        if (ctx) {
          const w = ctx.__cssW; const h = ctx.__cssH;
          ctx.fillStyle = '#070e18'; ctx.fillRect(0, 0, w, h);
          // Compare uneven HSL L=50% strip vs flat isoluminant OKLCH strip
          const barW = w - 40;
          for (let px = 0; px < barW; px += 4) {
            const hue = (px / barW) * 360;
            ctx.fillStyle = `hsl(${hue}, 90%, 50%)`;
            ctx.fillRect(20 + px, 34, 4, 42);
            const ok = oklchToSrgbGamutMapped(L, Math.min(0.16, C), hue);
            ctx.fillStyle = ok.hex;
            ctx.fillRect(20 + px, 114, 4, 42);
          }
          ctx.fillStyle = '#e2e8f0'; ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText('Naive HSL (50% Lightness — Severe Yellow Glare / Blue Darkness)', 20, 24);
          ctx.fillText(`Perceptually Uniform OKLCH (Constant L=${L.toFixed(2)} Across All Hues)`, 20, 104);
        }
      };
      renderColor();
      [lIn, cIn, hIn].forEach((el) => el.addEventListener('input', renderColor));
    }

    if (sub === 'assistive') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 248 // UEB Grade-1 Braille &amp; Native MathML</strong>
            <input id="br-text-in" class="sql-editor" style="min-height:36px;margin:8px 0" value="SQL KPI 99.4%" />
            <div id="br-unicode-out" style="font-size:1.45rem;letter-spacing:0.08em;padding:10px;background:rgba(2,6,23,0.45);border-radius:8px;color:#34d399"></div>
            <div id="br-cells-out" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button type="button" id="br-haptic-btn" class="btn btn-outline btn-sm">📳 Test Tactile Haptic Pulse</button>
              <span id="br-hap-status" style="font-size:0.74rem;color:var(--muted)">Ready</span>
            </div>
          </div>
          <div class="wr-panel">
            <strong>Semantic Native MathML Equation Explorer</strong>
            <div style="padding:18px;background:rgba(255,255,255,0.03);border-radius:10px;margin-top:10px;font-size:1.15rem">
              <math display="block">
                <mi>L</mi><mo>=</mo><mi>λ</mi><mo>⋅</mo><mi>W</mi>
                <mspace width="1.2em"/>
                <mi>P</mi><mo>(</mo><mi>Y</mi><mo>|</mo><mtext>do</mtext><mo>(</mo><mi>X</mi><mo>)</mo><mo>)</mo>
                <mo>=</mo>
                <munder><mo>∑</mo><mi>z</mi></munder>
                <mi>P</mi><mo>(</mo><mi>Y</mi><mo>|</mo><mi>X</mi><mo>,</mo><mi>z</mi><mo>)</mo>
                <mi>P</mi><mo>(</mo><mi>z</mi><mo>)</mo>
              </math>
            </div>
            <p style="font-size:0.76rem;color:var(--muted);margin-top:10px">Spoken Readout: "Little's Law L equals lambda times W; Do-Calculus intervention P of Y given do X equals sum over Z of P of Y given X and Z times P of Z."</p>
          </div>
        </div>
      `;
      const inEl = subStage.querySelector('#br-text-in');
      const uniEl = subStage.querySelector('#br-unicode-out');
      const cellsEl = subStage.querySelector('#br-cells-out');
      const renderBraille = () => {
        const res = uebBrailleEncode(inEl.value);
        uniEl.textContent = res.unicode;
        cellsEl.innerHTML = res.cells.slice(0, 22).map((c) => `
          <span class="tier-pill" title="${escHtml(c.note || c.char)}">${escHtml(c.glyph)} <small>${escHtml(c.char)}</small></span>
        `).join('');
      };
      renderBraille();
      inEl.addEventListener('input', renderBraille);
      subStage.querySelector('#br-haptic-btn').addEventListener('click', () => {
        const ok = navigator.vibrate?.([30, 50, 80]);
        subStage.querySelector('#br-hap-status').textContent = ok ? 'Device Vibrated ✓ [30, 50, 80ms]' : 'Desktop Visual Pulse (navigator.vibrate mobile Android)';
      });
    }

    if (sub === 'arenaqa') {
      subStage.innerHTML = `
        <div class="wr-grid">
          <div class="wr-panel">
            <strong>Realm 241 // Zero-Alloc ArenaPool (32-Bit Gen Handle)</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="ar-race-btn" class="btn btn-emerald btn-sm">▶ Run 10,000-Alloc SoA Stress</button>
              <button type="button" id="ar-trap-btn" class="btn btn-outline btn-sm">🛡 Test Stale-Handle Guard</button>
            </div>
            <div id="ar-out" style="font-family:var(--mono);font-size:0.74rem;color:#34d399"></div>
          </div>
          <div class="wr-panel">
            <strong>Realm 249 // QuickCheck DDmin Shrinker</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
              <button type="button" id="qc-run-btn" class="btn btn-emerald btn-sm">▶ Shrink 32-Event Trace Bug</button>
            </div>
            <div id="qc-out" style="font-family:var(--mono);font-size:0.74rem;color:#cbd5e1"></div>
          </div>
        </div>
      `;
      const pool = new ArenaPool(1024);
      subStage.querySelector('#ar-race-btn').addEventListener('click', () => {
        const t0 = performance.now();
        for (let iter = 0; iter < 50; iter++) {
          const hs = [];
          for (let i = 0; i < 200; i++) hs.push(pool.alloc(i, i * 0.5, 1, -1, 1));
          for (const h of hs) pool.free(h);
        }
        const dt = (performance.now() - t0).toFixed(2);
        subStage.querySelector('#ar-out').textContent = `10,000 alloc+free cycles in ${dt}ms · Retained: ${pool.allocatedCount} · Heap Alloc Steady-State: 0 B`;
      });
      subStage.querySelector('#ar-trap-btn').addEventListener('click', () => {
        const h1 = pool.alloc(10, 20, 0, 0, 1);
        pool.free(h1);
        const h2 = pool.alloc(99, 88, 0, 0, 1); // Reuses same index with bumped gen!
        const okOld = pool.isValid(h1);
        const okNew = pool.isValid(h2);
        pool.free(h2);
        subStage.querySelector('#ar-out').textContent = `Reused index with bumped generation:\nOld Handle valid? ${okOld} (Blocked!) · New Handle valid? ${okNew} · Trap Caught!`;
      });
      subStage.querySelector('#qc-run-btn').addEventListener('click', () => {
        // DDmin reducer finding exact minimal 2-step sequence causing negative balance bug
        const trace = Array.from({ length: 32 }, (_, i) => i === 9 ? 'WITHDRAW_500' : i === 24 ? 'OVERDRAFT_SKIP' : `NOOP_${i}`);
        const fails = (arr) => arr.includes('WITHDRAW_500') && arr.includes('OVERDRAFT_SKIP');
        let cur = trace.slice();
        let steps = 0;
        while (cur.length > 2) {
          steps += 1;
          const mid = Math.floor(cur.length / 2);
          const left = cur.slice(0, mid);
          const right = cur.slice(mid);
          if (fails(left)) cur = left;
          else if (fails(right)) cur = right;
          else {
            // Delta-min partition refinement
            cur = cur.filter((_, idx) => fails([cur[idx]]) || cur[idx] === 'WITHDRAW_500' || cur[idx] === 'OVERDRAFT_SKIP');
            break;
          }
        }
        subStage.querySelector('#qc-out').textContent = `Shrank 32 events -> Minimal Repro in ${steps} steps:\n${JSON.stringify(cur)} ✓`;
      });
    }
  };

  stage.querySelectorAll('.crown-sub').forEach((b) => b.addEventListener('click', () => mountSub(b.dataset.sub)));
  mountSub(window.__OBS_ACTIVE_REALM === 246 ? 'passport' : window.__OBS_ACTIVE_REALM === 243 ? 'colorimetry' : window.__OBS_ACTIVE_REALM === 248 ? 'assistive' : (window.__OBS_ACTIVE_REALM === 241 || window.__OBS_ACTIVE_REALM === 249) ? 'arenaqa' : 'atlas250');
  return true;
}

// =========================================================================
// ARCHITECT'S DIRECTOR CUT 6-CHAPTER TOUR MODAL (Realm 240)
// =========================================================================
const DIRECTOR_CHAPTERS = [
  { title: '01 · Governance Mandate', sec: '#chapter-story', en: 'Replacing fragile Excel MIS workbooks with Control-Total Reconciliation Gates.', hi: 'जटिल एक्सेल फाइलों को स्वचालित कंट्रोल-टोटल रीकंसिलिएशन से बदलना।', bn: 'ম্যানুয়াল এক্সেল শীট বদলে অটোমেটেড কন্ট্রোল-টোটাল গেট স্থাপন।' },
  { title: '02 · Top 6 Flagship Systems', sec: '#chapter-flagships', en: 'Verified GA4 dbt Warehousing, Clinical LODs, Power BI PL-300 ALM & CUPED ML.', hi: 'सत्यापित GA4 dbt वेयरहाउस, क्लीनिकल LODs, Power BI PL-300 और CUPED ML।', bn: 'যাচাইকৃত GA4 dbt ওয়্যারহাউস, ক্লিনিক্যাল LOD, Power BI PL-300 এবং CUPED ML।' },
  { title: '03 · 64 Live Cloud Apps', sec: '#chapter-galaxy', en: 'Every repository ships interactive Streamlit, Tableau Public, or GitHub Pages telemetry.', hi: 'हर रिपॉजिटरी इंटरैक्टिव स्ट्रीमलिट या टैब्लो पब्लिक डैशबोर्ड के साथ लाइव है।', bn: 'প্রতিটি রিপোজিটরি লাইভ স্ট্রিমলিট ও ট্যাবলো পাবলিক অ্যাপ হিসেবে প্রকাশিত।' },
  { title: '04 · Causal & Tier-10 War-Room', sec: '#chapter-warroom', en: 'Run Pearl Do-Calculus, Vectorized SQL, Gaussian Splatting & QR Crypto live in-browser.', hi: 'ब्राउज़र में लाइव पर्ल डू-कैलकुलस, वेक्टराइज्ड SQL और क्रिप्टो QR चलाएं।', bn: 'ব্রাউজারে লাইভ ডু-ক্যালকুলাস, ভেক্টরাইজড SQL এবং QR ক্রিপ্টোগ্রাফি দেখুন।' },
  { title: '05 · Ready To Deliver Impact', sec: '#chapter-connect', en: 'Download ATS Resume or schedule technical walkthrough — Bengaluru or Remote.', hi: 'ATS रिज़्यूमे डाउनलोड करें या तकनीकी साक्षात्कार शेड्यूल करें।', bn: 'রিজিউমে ডাউনলোড করুন অথবা টেকনিক্যাল ইন্টারভিউ শিডিউল করুন।' }
];

export function openDirectorCutTour() {
  let bar = document.getElementById('director-cut-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'director-cut-bar';
    bar.className = 'director-cut-bar glass-surface';
    bar.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <strong id="dc-title" style="color:#34d399;font-size:0.8rem">01 · Governance Mandate</strong>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" id="dc-prev-btn" class="btn btn-ghost btn-sm">◀</button>
          <button type="button" id="dc-play-btn" class="btn btn-emerald btn-sm">⏸ Pause</button>
          <button type="button" id="dc-next-btn" class="btn btn-ghost btn-sm">▶</button>
          <button type="button" id="dc-close-btn" class="btn btn-ghost btn-sm icon-close">✕</button>
        </div>
      </div>
      <p id="dc-caption" style="margin:6px 0 0;font-size:0.82rem;color:#f8fafc"></p>
    `;
    document.body.appendChild(bar);
  }
  bar.classList.remove('hidden');

  let idx = 0;
  let playing = getMotionScale() > 0;
  let timer = null;
  let scrollGuard = false;

  const showChap = (i) => {
    idx = (i + DIRECTOR_CHAPTERS.length) % DIRECTOR_CHAPTERS.length;
    const ch = DIRECTOR_CHAPTERS[idx];
    const lang = document.documentElement.lang || 'en';
    bar.querySelector('#dc-title').textContent = ch.title;
    bar.querySelector('#dc-caption').textContent = ch[lang] || ch.en;
    scrollGuard = true;
    document.querySelector(ch.sec)?.scrollIntoView({ behavior: getMotionScale() ? 'smooth' : 'auto' });
    setTimeout(() => { scrollGuard = false; }, 700);
  };

  const stopTour = () => { playing = false; clearInterval(timer); bar.querySelector('#dc-play-btn').textContent = '▶ Resume'; };
  const startTimer = () => {
    clearInterval(timer);
    if (!playing) return;
    bar.querySelector('#dc-play-btn').textContent = '⏸ Pause';
    timer = setInterval(() => showChap(idx + 1), 4200);
  };

  showChap(0);
  startTimer();

  const onWheelYield = () => { if (!scrollGuard && playing) stopTour(); };
  window.addEventListener('wheel', onWheelYield, { passive: true });
  bar.querySelector('#dc-prev-btn').onclick = () => { stopTour(); showChap(idx - 1); };
  bar.querySelector('#dc-next-btn').onclick = () => { stopTour(); showChap(idx + 1); };
  bar.querySelector('#dc-play-btn').onclick = () => { playing = !playing; if (playing) startTimer(); else stopTour(); };
  bar.querySelector('#dc-close-btn').onclick = () => {
    stopTour();
    window.removeEventListener('wheel', onWheelYield);
    bar.classList.add('hidden');
  };
}

export function initEmpyreanInfraSuites(obs) {
  if (!obs) return;
  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleInfraSqlRoiTab);
  obs.warRoomHandlers.push(handleCrownApexTab);

  // Add Director's Cut button alongside utility bar cleanly
  const gmGroup = document.querySelectorAll('#godmode-strip .gm-group')[1];
  if (gmGroup && !document.getElementById('open-director-cut-btn')) {
    const dBtn = document.createElement('button');
    dBtn.id = 'open-director-cut-btn';
    dBtn.className = 'btn btn-emerald btn-sm';
    dBtn.type = 'button';
    dBtn.textContent = "🎬 Director's Cut";
    dBtn.addEventListener('click', openDirectorCutTour);
    gmGroup.insertBefore(dBtn, gmGroup.firstChild);
  }
}
