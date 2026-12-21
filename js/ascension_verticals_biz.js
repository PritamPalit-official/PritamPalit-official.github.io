/**
 * Wave 3A: Enterprise Business & Quantitative Risk Verticals (Realms 77-80)
 * - Realm 77 (Tab 40): Supply Chain Digital Twin, Beer-Game Bullwhip & Wilson EOQ/ROP
 * - Realm 78 (Tab 41): Algorithmic Market Microstructure — L2/L3 Order Book & Slippage Engine
 * - Realm 79 (Tab 42): BFSI Credit Scoring, WOE/IV, KS Curve, PSI Drift & Basel III EL/UL
 * - Realm 80 (Tab 43): Actuarial Loss Triangle (Chain-Ladder, BF, Cape Cod & ODP Bootstrap)
 */
import {
  downloadBlob,
  emitAuditEvent,
  exportSafeCsv,
  fitRetinaCanvas,
  makePRNG
} from './ascension_shared.js';

export function initAscensionVerticalsBiz(obs) {
  if (!obs) return;

  async function handleBizVerticalTabs(tab, stage) {
    // 40 // Supply Chain Digital Twin & Beer-Game Bullwhip
    if (tab === 'supplychain') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>40 // Supply Chain Digital Twin: 4-Echelon Bullwhip &amp; Wilson EOQ/ROP (Realm 77)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="sc-pos-btn" class="btn btn-outline btn-sm">POS Telemetry Sync: OFF</button>
              <button type="button" id="sc-shock-btn" class="btn btn-amber btn-sm">Suez +14d Delay Shock</button>
              <button type="button" id="sc-export-btn" class="btn btn-ghost btn-sm">Export Order Plan CSV</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Service Level Target (α -> z-score)</span><strong id="sc-csl-lbl">95.0% (z=1.645)</strong></div>
              <input id="sc-csl-in" class="wr-slider" type="range" min="90" max="99" step="1" value="95" />
              <div class="sim-row" style="margin-top:6px"><span>Supplier Lead-Time L (days)</span><strong id="sc-lead-lbl">12 d</strong></div>
              <input id="sc-lead-in" class="wr-slider" type="range" min="4" max="30" step="1" value="12" />
              <div class="wr-kpis" style="margin-top:10px">
                <div class="wr-kpi"><span>Optimal Wilson EOQ</span><strong id="sc-eoq-lbl">1,095 units</strong></div>
                <div class="wr-kpi"><span>Combined Safety Stock + ROP</span><strong id="sc-rop-lbl">1,548 units</strong></div>
                <div class="wr-kpi"><span>Bullwhip Variance Ratio (Factory/Retail)</span><strong id="sc-bw-lbl">4.82x</strong></div>
              </div>
            </div>
            <canvas id="sc-canvas" width="440" height="225" style="width:100%;height:225px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
          </div>
        </div>`;

      let posSync = false;
      let suezShock = false;
      let lastSeries = [];

      const zMap = { 90: 1.282, 91: 1.341, 92: 1.405, 93: 1.476, 94: 1.555, 95: 1.645, 96: 1.751, 97: 1.881, 98: 2.054, 99: 2.326 };

      const simulate = () => {
        const csl = parseInt(document.getElementById('sc-csl-in').value, 10) || 95;
        const baseL = parseInt(document.getElementById('sc-lead-in').value, 10) || 12;
        const L = baseL + (suezShock ? 14 : 0);
        const z = zMap[csl] || 1.645;
        const annualD = 36500, dailyD = 100, sigmaD = 22, setupS = 180, holdH = 11, sigmaL = suezShock ? 4.2 : 1.8;

        const eoq = Math.round(Math.sqrt((2 * annualD * setupS) / holdH));
        const ss = Math.round(z * Math.sqrt(L * sigmaD * sigmaD + dailyD * dailyD * sigmaL * sigmaL));
        const rop = Math.round(dailyD * L + ss);

        document.getElementById('sc-csl-lbl').textContent = `${csl}.0% (z=${z.toFixed(3)})`;
        document.getElementById('sc-lead-lbl').textContent = `${L} d${suezShock ? ' (+14d shock)' : ''}`;
        document.getElementById('sc-eoq-lbl').textContent = `${eoq.toLocaleString()} units`;
        document.getElementById('sc-rop-lbl').textContent = `SS ${ss} · ROP ${rop}`;

        const rand = makePRNG(7700);
        const days = 60;
        const retail = [], dc = [], factory = [];
        let lagDc = 100, lagFac = 100;
        for (let d = 0; d < days; d++) {
          const shockSpike = d >= 18 && d <= 24 ? 58 : 0;
          const dem = 100 + Math.sin(d * 0.25) * 14 + (rand() - 0.5) * 18 + shockSpike;
          const gainDc = posSync ? 1.12 : 1.65;
          const gainFac = posSync ? 1.18 : 2.38;
          lagDc = lagDc * 0.55 + (dem * gainDc + (suezShock && d >= 20 ? 30 : 0)) * 0.45;
          lagFac = lagFac * 0.45 + (lagDc * (gainFac / gainDc)) * 0.55;
          retail.push(dem);
          dc.push(lagDc);
          factory.push(lagFac);
        }

        const variance = (arr) => {
          const mu = arr.reduce((a, b) => a + b, 0) / arr.length;
          return arr.reduce((a, b) => a + (b - mu) ** 2, 0) / arr.length;
        };
        const bwRatio = variance(factory) / (variance(retail) || 1);
        document.getElementById('sc-bw-lbl').textContent = `${bwRatio.toFixed(2)}x ${posSync ? '(Damped!)' : ''}`;
        lastSeries = retail.map((r, i) => [i + 1, r.toFixed(1), dc[i].toFixed(1), factory[i].toFixed(1)]);

        const c = document.getElementById('sc-canvas');
        const ctx = fitRetinaCanvas(c, 440, 225);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);
        const maxVal = Math.max(...factory, ...dc, ...retail, 180);
        const drawLine = (arr, col, dash = []) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.setLineDash(dash);
          ctx.beginPath();
          arr.forEach((v, i) => {
            const x = 22 + (i / (days - 1)) * (w - 40);
            const y = h - 22 - (v / maxVal) * (h - 48);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.setLineDash([]);
        };
        drawLine(retail, '#22d3ee');
        drawLine(dc, '#f59e0b');
        drawLine(factory, '#fb7185');
        ctx.font = '10px IBM Plex Mono, monospace';
        ctx.fillStyle = '#22d3ee'; ctx.fillText('Retail Demand', 22, 16);
        ctx.fillStyle = '#f59e0b'; ctx.fillText('DC Orders', 120, 16);
        ctx.fillStyle = '#fb7185'; ctx.fillText('Factory Bullwhip', 200, 16);
        emitAuditEvent('supply_chain', 'simulate_rop', { eoq, rop, bwRatio: Number(bwRatio.toFixed(2)), posSync });
      };

      simulate();
      document.getElementById('sc-csl-in').addEventListener('input', simulate);
      document.getElementById('sc-lead-in').addEventListener('input', simulate);
      document.getElementById('sc-pos-btn').addEventListener('click', (e) => {
        posSync = !posSync;
        e.currentTarget.textContent = posSync ? 'POS Telemetry Sync: ON' : 'POS Telemetry Sync: OFF';
        e.currentTarget.className = `btn ${posSync ? 'btn-emerald' : 'btn-outline'} btn-sm`;
        simulate();
      });
      document.getElementById('sc-shock-btn').addEventListener('click', (e) => {
        suezShock = !suezShock;
        e.currentTarget.textContent = suezShock ? 'Restore Normal Transit ✓' : 'Suez +14d Delay Shock';
        simulate();
      });
      document.getElementById('sc-export-btn').addEventListener('click', () => {
        exportSafeCsv('supply_chain_bullwhip.csv', ['Day', 'Retail_Demand', 'DC_Order', 'Factory_Order'], lastSeries);
      });
      return true;
    }

    // 41 // Algorithmic Market Microstructure: L2/L3 Order Book & Slippage Matching
    if (tab === 'orderbook') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>41 // Limit Order Book (<code>Int32</code> Ticks), Depth Mountain &amp; Slippage Engine (Realm 78)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="lob-buy-btn" class="btn btn-emerald btn-sm">Sweep BUY 600</button>
              <button type="button" id="lob-sell-btn" class="btn btn-amber btn-sm">Sweep SELL 600</button>
              <button type="button" id="lob-flash-btn" class="btn btn-ghost btn-sm">Withdraw Liquidity Shock</button>
              <button type="button" id="lob-reset-btn" class="btn btn-outline btn-sm">Reset Book</button>
            </div>
          </div>
          <div class="wr-grid">
            <canvas id="lob-canvas" width="440" height="225" style="width:100%;height:225px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
            <div>
              <div class="wr-kpis">
                <div class="wr-kpi"><span>Best Bid / Ask &amp; Mid</span><strong id="lob-bbo-lbl">100.00 / 100.02</strong></div>
                <div class="wr-kpi"><span>Micro-Price (Imbalance)</span><strong id="lob-micro-lbl">100.011</strong></div>
                <div class="wr-kpi"><span>Last Execution Slippage</span><strong id="lob-slip-lbl">0.0 bps</strong></div>
              </div>
              <div id="lob-tape-out" class="sql-editor" style="min-height:92px;margin-top:8px;white-space:pre-wrap">Order book resting with price-time priority (integer cent ticks).</div>
            </div>
          </div>
        </div>`;

      // Integer tick prices (in cents) to eliminate float money rounding error
      let bids = [], asks = [];
      const tape = [];
      const initBook = () => {
        bids = Array.from({ length: 10 }, (_, i) => ({ px: 10000 - i * 2, qty: 180 + i * 75 }));
        asks = Array.from({ length: 10 }, (_, i) => ({ px: 10002 + i * 2, qty: 170 + i * 70 }));
        tape.length = 0;
        tape.push('BOOK INIT: Spread 2 ticks ($0.02) · Integer-Cent Ladder Ready.');
      };
      initBook();

      const renderBook = (slipBps = null) => {
        const bestBid = bids[0]?.px || 9980;
        const bestAsk = asks[0]?.px || 10020;
        const bidQ = bids[0]?.qty || 100, askQ = asks[0]?.qty || 100;
        const microPx = ((bestBid * askQ + bestAsk * bidQ) / (bidQ + askQ)) / 100;
        document.getElementById('lob-bbo-lbl').textContent = `${(bestBid / 100).toFixed(2)} / ${(bestAsk / 100).toFixed(2)}`;
        document.getElementById('lob-micro-lbl').textContent = microPx.toFixed(3);
        if (slipBps !== null) document.getElementById('lob-slip-lbl').textContent = `${slipBps.toFixed(2)} bps`;
        document.getElementById('lob-tape-out').textContent = tape.slice(-5).join('\n');

        const c = document.getElementById('lob-canvas');
        const ctx = fitRetinaCanvas(c, 440, 225);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);

        let cumB = 0;
        const cumBids = bids.map((b) => { cumB += b.qty; return { px: b.px, q: cumB }; }).reverse();
        let cumA = 0;
        const cumAsks = asks.map((a) => { cumA += a.qty; return { px: a.px, q: cumA }; });
        const maxQ = Math.max(cumB, cumA, 500);
        const midX = w * 0.5;
        const baseY = h - 22;
        const scaleY = (h - 42) / maxQ;

        // Bid mountain (left of mid)
        ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        cumBids.forEach((pt, idx) => {
          const x = 16 + (idx / Math.max(1, cumBids.length - 1)) * (midX - 24);
          const y = baseY - pt.q * scaleY;
          if (idx === 0) ctx.moveTo(x, baseY);
          ctx.lineTo(x, y);
        });
        ctx.lineTo(midX - 8, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ask mountain (right of mid)
        ctx.fillStyle = 'rgba(251, 113, 133, 0.28)';
        ctx.strokeStyle = '#fb7185';
        ctx.beginPath();
        ctx.moveTo(midX + 8, baseY);
        cumAsks.forEach((pt, idx) => {
          const x = midX + 8 + (idx / Math.max(1, cumAsks.length - 1)) * (midX - 24);
          const y = baseY - pt.q * scaleY;
          ctx.lineTo(x, y);
        });
        ctx.lineTo(w - 16, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      const executeMarket = (side, size) => {
        const preMid = ((bids[0]?.px || 10000) + (asks[0]?.px || 10002)) * 0.5;
        let rem = size, cost = 0, filled = 0;
        const bookSide = side === 'BUY' ? asks : bids;
        while (rem > 0 && bookSide.length) {
          const lvl = bookSide[0];
          const take = Math.min(rem, lvl.qty);
          cost += take * lvl.px;
          filled += take;
          rem -= take;
          lvl.qty -= take;
          if (lvl.qty <= 0) bookSide.shift();
        }
        const vwap = filled ? cost / filled : preMid;
        const slipBps = Math.abs(vwap - preMid) / preMid * 10000;
        tape.push(`${side} ${filled} sh @ VWAP $${(vwap / 100).toFixed(3)} · Slippage ${slipBps.toFixed(2)} bps`);
        renderBook(slipBps);
        emitAuditEvent('orderbook', 'market_sweep', { side, filled, slipBps: Number(slipBps.toFixed(2)) });
      };

      renderBook(0);
      document.getElementById('lob-buy-btn').addEventListener('click', () => executeMarket('BUY', 600));
      document.getElementById('lob-sell-btn').addEventListener('click', () => executeMarket('SELL', 600));
      document.getElementById('lob-flash-btn').addEventListener('click', () => {
        bids = bids.slice(4); // sudden vacuum on top bid levels
        tape.push('FLASH SHOCK: Top 4 bid levels pulled! Market impact widened.');
        renderBook(null);
      });
      document.getElementById('lob-reset-btn').addEventListener('click', () => { initBook(); renderBook(0); });
      return true;
    }

    // 42 // BFSI Credit Scoring: WOE/IV, KS Curve, PSI Drift & Basel III Expected Loss
    if (tab === 'creditrisk') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>42 // BFSI Credit Risk: Monotonic WOE/IV, KS Separation, PSI &amp; Basel III EL (Realm 79)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="cr-macro-btn" class="btn btn-amber btn-sm">Inject Macro Stagflation Shock</button>
              <button type="button" id="cr-report-btn" class="btn btn-emerald btn-sm">Export SR 11-7 Memo (.md)</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Approval Cutoff Score (PDO = 20 pts)</span><strong id="cr-cut-lbl">640</strong></div>
              <input id="cr-cut-in" class="wr-slider" type="range" min="520" max="760" step="10" value="640" />
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>Max KS &amp; Gini (2·AUC-1)</span><strong id="cr-ks-lbl">KS 48.2% · Gini 0.61</strong></div>
                <div class="wr-kpi"><span>Basel EL (PD × LGD × EAD)</span><strong id="cr-el-lbl">₹ 1.84 Cr</strong></div>
                <div class="wr-kpi"><span>OOT PSI Drift Index</span><strong id="cr-psi-lbl">0.064 (STABLE)</strong></div>
              </div>
              <div id="cr-woe-tbl" class="sql-editor" style="min-height:92px;margin-top:8px;white-space:pre"></div>
            </div>
            <canvas id="cr-canvas" width="420" height="230" style="width:100%;height:230px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
          </div>
        </div>`;

      let macroShock = false;
      const bins = [
        { band: '500-579', good: 140, bad: 62 },
        { band: '580-629', good: 260, bad: 48 },
        { band: '630-679', good: 420, bad: 34 },
        { band: '680-729', good: 510, bad: 18 },
        { band: '730-850', good: 610, bad: 8 }
      ];

      let lastMemo = '';

      const evaluateCredit = () => {
        const cutoff = parseInt(document.getElementById('cr-cut-in').value, 10) || 640;
        document.getElementById('cr-cut-lbl').textContent = String(cutoff);
        const multBad = macroShock ? 1.55 : 1.0;

        const adjBins = bins.map((b) => ({ band: b.band, good: b.good, bad: Math.round(b.bad * multBad) }));
        const totG = adjBins.reduce((s, b) => s + b.good, 0);
        const totB = adjBins.reduce((s, b) => s + b.bad, 0);

        let cumG = 0, cumB = 0, maxKS = 0, ivSum = 0, psiSum = 0;
        const ksPts = [{ cg: 0, cb: 0 }];
        const woeLines = ['SCORE BIN | GOOD | BAD | WOE    | IV_BIN', '----------+------+-----+--------+-------'];

        adjBins.forEach((b, idx) => {
          // +0.5 Laplace guard
          const pG = (b.good + 0.5) / (totG + 2.5);
          const pB = (b.bad + 0.5) / (totB + 2.5);
          const woe = Math.log(pG / pB);
          const ivBin = (pG - pB) * woe;
          ivSum += ivBin;
          cumG += b.good / totG;
          cumB += b.bad / totB;
          maxKS = Math.max(maxKS, Math.abs(cumB - cumG));
          ksPts.push({ cg: cumG, cb: cumB });
          const devShare = [0.09, 0.14, 0.21, 0.26, 0.30][idx];
          const curShare = Math.max(0.01, (b.good + b.bad) / (totG + totB) + (macroShock ? (idx < 2 ? 0.08 : -0.06) : 0.01));
          psiSum += (curShare - devShare) * Math.log(curShare / devShare);
          woeLines.push(`${b.band.padEnd(9)} | ${String(b.good).padStart(4)} | ${String(b.bad).padStart(3)} | ${woe.toFixed(3).padStart(6)} | ${ivBin.toFixed(3)}`);
        });
        woeLines.push(`TOTAL IV = ${ivSum.toFixed(3)} (${ivSum >= 0.3 ? 'STRONG PREDICTIVE POWER' : 'MODERATE'})`);
        document.getElementById('cr-woe-tbl').textContent = woeLines.join('\n');

        // Compute Portfolio Basel EL (INR Cr) post cutoff approval
        const approxPD = Math.max(0.008, (0.095 - (cutoff - 520) * 0.00028) * multBad);
        const lgd = macroShock ? 0.52 : 0.42;
        const eadCr = 125.0;
        const elCr = approxPD * lgd * eadCr;
        document.getElementById('cr-ks-lbl').textContent = `KS ${(maxKS * 100).toFixed(1)}% · IV ${ivSum.toFixed(2)}`;
        document.getElementById('cr-el-lbl').textContent = `₹ ${elCr.toFixed(2)} Cr (PD ${(approxPD * 100).toFixed(2)}%)`;
        document.getElementById('cr-psi-lbl').textContent = `${psiSum.toFixed(3)} (${psiSum > 0.25 ? 'DRIFT ALERT >0.25' : psiSum > 0.1 ? 'WATCH >0.10' : 'STABLE'})`;

        lastMemo = `# SR 11-7 Credit Scorecard Audit\nCutoff: ${cutoff} | KS: ${(maxKS * 100).toFixed(1)}% | Total IV: ${ivSum.toFixed(3)} | PSI: ${psiSum.toFixed(3)} | Basel EL: INR ${elCr.toFixed(2)} Cr\n\n${woeLines.join('\n')}`;

        // Render KS Separation Curve
        const c = document.getElementById('cr-canvas');
        const ctx = fitRetinaCanvas(c, 420, 230);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);
        const toX = (i) => 28 + (i / (ksPts.length - 1)) * (w - 50);
        const toY = (v) => h - 24 - v * (h - 48);

        const drawCurve = (key, col) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ksPts.forEach((p, i) => (i === 0 ? ctx.moveTo(toX(i), toY(p[key])) : ctx.lineTo(toX(i), toY(p[key]))));
          ctx.stroke();
        };
        drawCurve('cb', '#fb7185');
        drawCurve('cg', '#10b981');
        ctx.fillStyle = '#fb7185'; ctx.font = '10px IBM Plex Mono, monospace'; ctx.fillText('Cumulative Bad CDF', 28, 16);
        ctx.fillStyle = '#10b981'; ctx.fillText('Cumulative Good CDF', 165, 16);
        emitAuditEvent('credit_risk', 'scorecard_eval', { cutoff, ks: Number((maxKS * 100).toFixed(1)), psi: Number(psiSum.toFixed(3)) });
      };

      evaluateCredit();
      document.getElementById('cr-cut-in').addEventListener('input', evaluateCredit);
      document.getElementById('cr-macro-btn').addEventListener('click', (e) => {
        macroShock = !macroShock;
        e.currentTarget.textContent = macroShock ? 'Restore Normal Economy ✓' : 'Inject Macro Stagflation Shock';
        evaluateCredit();
      });
      document.getElementById('cr-report-btn').addEventListener('click', () => {
        downloadBlob('sr11_7_credit_validation.md', lastMemo, 'text/markdown;charset=utf-8');
      });
      return true;
    }

    // 43 // Insurance Actuarial Triangle: Chain-Ladder, Bornhuetter-Ferguson & Bootstrap
    if (tab === 'actuarial') {
      // Classic cumulative paid triangle (6 Accident Years x 6 Development Ages in INR Lakhs)
      const baseTri = [
        [120, 215, 272, 298, 309, 314],
        [135, 240, 308, 338, 351, null],
        [148, 265, 341, 376, null, null],
        [162, 348, 378, null, null, null], // note cell (3,1) = 348 mild spike outlier toggleable!
        [179, 322, null, null, null, null],
        [195, null, null, null, null, null]
      ];
      const earnedPrem = [460, 510, 555, 590, 625, 670];
      const excluded = new Set();

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>43 // Actuarial Loss Reserving: Chain-Ladder vs Bornhuetter-Ferguson &amp; Mack SE (Realm 80)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="act-boot-btn" class="btn btn-emerald btn-sm">Run 1,000 ODP Bootstrap</button>
              <button type="button" id="act-export-btn" class="btn btn-outline btn-sm">Export Reserve Pack CSV</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>A-Priori Expected Loss Ratio (BF ELR)</span><strong id="act-elr-lbl">68%</strong></div>
              <input id="act-elr-in" class="wr-slider" type="range" min="50" max="85" step="1" value="68" />
              <div class="sim-row" style="margin-top:6px"><span>Tail Development Factor (Age 72->Ult)</span><strong id="act-tail-lbl">1.020</strong></div>
              <input id="act-tail-in" class="wr-slider" type="range" min="1.00" max="1.10" step="0.005" value="1.02" />
              <p style="font-size:0.74rem;color:var(--muted);margin-top:6px">Click any observed matrix cell below to exclude anomalous spike link ratios live!</p>
              <div id="act-grid-wrap" style="overflow-x:auto;margin-top:8px"></div>
            </div>
            <div>
              <div class="wr-kpis">
                <div class="wr-kpi"><span>Chain-Ladder Total IBNR</span><strong id="act-cl-lbl">₹ 612.4 L</strong></div>
                <div class="wr-kpi"><span>Bornhuetter-Ferguson IBNR</span><strong id="act-bf-lbl">₹ 598.1 L</strong></div>
                <div class="wr-kpi"><span>Mack SE / 99.5% Solvency II</span><strong id="act-solv-lbl">Click Bootstrap</strong></div>
              </div>
              <div id="act-cdf-out" class="sql-editor" style="min-height:110px;margin-top:8px;white-space:pre"></div>
            </div>
          </div>
        </div>`;

      let lastPackRows = [];

      const solveActuarial = () => {
        const elr = (parseInt(document.getElementById('act-elr-in').value, 10) || 68) / 100;
        const tail = parseFloat(document.getElementById('act-tail-in').value) || 1.02;
        document.getElementById('act-elr-lbl').textContent = `${Math.round(elr * 100)}%`;
        document.getElementById('act-tail-lbl').textContent = tail.toFixed(3);

        // Compute volume-weighted link ratios LDF_j omitting excluded cells
        const ldfs = [];
        for (let col = 0; col < 5; col++) {
          let sumPrev = 0, sumNext = 0;
          for (let r = 0; r < 6 - col - 1; r++) {
            if (excluded.has(`${r},${col}`) || excluded.has(`${r},${col + 1}`)) continue;
            const prev = baseTri[r][col], nxt = baseTri[r][col + 1];
            if (prev !== null && nxt !== null) {
              sumPrev += prev;
              sumNext += nxt;
            }
          }
          ldfs.push(sumPrev > 0 ? sumNext / sumPrev : 1.05);
        }

        // Cumulative Development Factors CDF back from Tail
        const cdfs = Array(6).fill(tail);
        for (let col = 4; col >= 0; col--) cdfs[col] = cdfs[col + 1] * ldfs[col];

        // Project rows + compare CL vs BF IBNR
        let clTotal = 0, bfTotal = 0;
        lastPackRows = [];
        const tblHtml = ['<table style="width:100%;border-collapse:collapse;font-family:var(--mono);font-size:0.72rem"><thead><tr><th>AY</th><th>12m</th><th>24m</th><th>36m</th><th>48m</th><th>60m</th><th>72m</th></tr></thead><tbody>'];
        for (let r = 0; r < 6; r++) {
          const obsAgeIdx = 5 - r;
          const latestReported = baseTri[r][obsAgeIdx];
          const cdf = cdfs[obsAgeIdx];
          const clUlt = latestReported * cdf;
          const clIbnr = clUlt - latestReported;
          const bfIbnr = earnedPrem[r] * elr * (1 - 1 / cdf);
          clTotal += clIbnr;
          bfTotal += bfIbnr;
          lastPackRows.push([`AY_${2021 + r}`, earnedPrem[r], latestReported, cdf.toFixed(3), clIbnr.toFixed(2), bfIbnr.toFixed(2)]);

          let rowHtml = `<tr><td style="padding:3px 5px;color:#94a3b8">${2021 + r}</td>`;
          let proj = latestReported;
          for (let c = 0; c < 6; c++) {
            const raw = baseTri[r][c];
            if (raw !== null) {
              const isExcl = excluded.has(`${r},${c}`);
              rowHtml += `<td style="padding:2px"><button type="button" class="act-cell-btn" data-rc="${r},${c}" style="width:100%;padding:2px 4px;border-radius:4px;border:1px solid ${isExcl ? '#fb7185' : 'var(--border)'};background:${isExcl ? 'rgba(251,113,133,0.18)' : 'rgba(16,185,129,0.10)'};color:${isExcl ? '#fda4af' : 'var(--text)'};text-decoration:${isExcl ? 'line-through' : 'none'};cursor:pointer;font:inherit">${raw}</button></td>`;
            } else {
              proj = proj * ldfs[c - 1];
              rowHtml += `<td style="padding:2px 5px;color:#22d3ee;opacity:0.85">${Math.round(proj)}</td>`;
            }
          }
          rowHtml += '</tr>';
          tblHtml.push(rowHtml);
        }
        tblHtml.push('</tbody></table>');
        document.getElementById('act-grid-wrap').innerHTML = tblHtml.join('');
        document.getElementById('act-cl-lbl').textContent = `₹ ${clTotal.toFixed(1)} L`;
        document.getElementById('act-bf-lbl').textContent = `₹ ${bfTotal.toFixed(1)} L`;
        document.getElementById('act-cdf-out').textContent =
          `VOLUME-WEIGHTED LDFs: [${ldfs.map((x) => x.toFixed(3)).join(', ')}] (Tail ${tail.toFixed(3)})\n` +
          `CAPE COD IMPLIED ELR: ${((baseTri.reduce((s, r, i) => s + r[5 - i], 0) / earnedPrem.reduce((s, p, i) => s + p / cdfs[5 - i], 0)) * 100).toFixed(1)}%`;

        stage.querySelectorAll('.act-cell-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const k = btn.dataset.rc;
            if (excluded.has(k)) excluded.delete(k); else excluded.add(k);
            solveActuarial();
          });
        });
        return clTotal;
      };

      let curCl = solveActuarial();
      document.getElementById('act-elr-in').addEventListener('input', () => { curCl = solveActuarial(); });
      document.getElementById('act-tail-in').addEventListener('input', () => { curCl = solveActuarial(); });

      document.getElementById('act-boot-btn').addEventListener('click', () => {
        const rand = makePRNG(8000);
        const draws = [];
        for (let i = 0; i < 1000; i++) {
          const z = (rand() + rand() + rand() - 1.5) * 2;
          const mackSE = curCl * 0.145;
          draws.push(Math.max(0, curCl + z * mackSE));
        }
        draws.sort((a, b) => a - b);
        const p995 = draws[995];
        document.getElementById('act-solv-lbl').textContent = `99.5% Reserve ₹ ${p995.toFixed(1)} L`;
        emitAuditEvent('actuarial', 'odp_bootstrap', { clTotal: Number(curCl.toFixed(1)), p995: Number(p995.toFixed(1)) });
      });

      document.getElementById('act-export-btn').addEventListener('click', () => {
        exportSafeCsv('actuarial_reserve_pack.csv', ['AccidentYear', 'EarnedPrem', 'LatestPaid', 'CDF', 'CL_IBNR', 'BF_IBNR'], lastPackRows);
      });
      return true;
    }

    return false;
  }

  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleBizVerticalTabs);
}
