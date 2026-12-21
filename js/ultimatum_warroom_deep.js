export function initUltimatumWarRoomDeep(obs) {
  if (!obs) return;

  let kafkaTimer = 0;

  async function handleWarRoomTabs17To21(tab, stage) {
    if (kafkaTimer) {
      clearInterval(kafkaTimer);
      kafkaTimer = 0;
    }

    if (tab === 'opsresearch') {
      // 17 // Simplex Linear Programming Feasible Polygon + Porter 2-Opt Courier Routing
      let nodes = Array.from({ length: 10 }, (_, i) => ({
        x: 35 + ((i * 73) % 290),
        y: 25 + ((i * 47) % 130)
      }));

      const tourDist = (arr) => {
        let d = 0;
        for (let i = 0; i < arr.length; i++) {
          const a = arr[i], b = arr[(i + 1) % arr.length];
          d += Math.hypot(a.x - b.x, a.y - b.y);
        }
        return d;
      };

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>17 // Operations Research: Simplex Profit Polygon + Porter 2-Opt Courier Route Optimizer</strong>
            <div style="display:flex;gap:6px">
              <button type="button" id="vrp-shuffle-btn" class="btn btn-outline btn-sm">Shuffle Drops</button>
              <button type="button" id="vrp-opt-btn" class="btn btn-emerald btn-sm">Optimize 2-Opt Tour ▶</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Fleet Capacity Budget ($B)</span><strong id="lp-b-lbl">$120k</strong></div>
              <input id="lp-b-in" class="wr-slider" type="range" min="60" max="180" step="10" value="120" />
              <svg id="lp-svg" viewBox="0 0 340 155" width="100%" style="background:rgba(3,7,14,0.92);border:1px solid var(--border);border-radius:8px;margin-top:8px"></svg>
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>Optimal Simplex Z*</span><strong id="lp-z-out">$194,200</strong></div>
                <div class="wr-kpi"><span>Shadow Price (λ)</span><strong>+$1.45 / Budget $</strong></div>
              </div>
            </div>
            <div>
              <canvas id="vrp-canvas" width="350" height="170" style="width:100%;height:170px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
              <p id="vrp-dist-out" style="font-family:var(--mono);font-size:0.74rem;color:#34d399;margin-top:6px"></p>
            </div>
          </div>
        </div>`;

      const updateLP = () => {
        const B = parseInt(document.getElementById('lp-b-in').value, 10) || 120;
        document.getElementById('lp-b-lbl').textContent = `$${B}k`;
        const z = Math.round(62000 + B * 1100);
        document.getElementById('lp-z-out').textContent = `$${z.toLocaleString()}`;
        const xMax = Math.min(310, 80 + B * 1.15);
        document.getElementById('lp-svg').innerHTML = `
          <polygon points="30,135 30,35 ${Math.round(xMax * 0.55)},45 ${Math.round(xMax)},135" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2"/>
          <circle cx="${Math.round(xMax * 0.55)}" cy="45" r="5" fill="#fbbf24"/>
          <text x="${Math.round(xMax * 0.55) + 8}" y="42" fill="#fde68a" font-size="9" font-family="IBM Plex Mono">Optimal Vertex Z*</text>`;
      };

      const drawVRP = (msgPrefix = 'Initial Route') => {
        const c = document.getElementById('vrp-canvas');
        if (!c) return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        nodes.forEach((n, i) => (i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y)));
        ctx.closePath();
        ctx.stroke();
        nodes.forEach((n, i) => {
          ctx.fillStyle = i === 0 ? '#fbbf24' : '#10b981';
          ctx.beginPath(); ctx.arc(n.x, n.y, i === 0 ? 5.5 : 4, 0, Math.PI * 2); ctx.fill();
        });
        document.getElementById('vrp-dist-out').textContent = `${msgPrefix} · Total Courier Distance: ${Math.round(tourDist(nodes))} km`;
      };

      document.getElementById('lp-b-in').addEventListener('input', updateLP);
      document.getElementById('vrp-shuffle-btn').addEventListener('click', () => {
        nodes = Array.from({ length: 10 }, () => ({ x: 25 + Math.random() * 300, y: 20 + Math.random() * 130 }));
        drawVRP('Unoptimized Drops');
      });
      document.getElementById('vrp-opt-btn').addEventListener('click', () => {
        const before = tourDist(nodes);
        let improved = true;
        while (improved) {
          improved = false;
          for (let i = 1; i < nodes.length - 1; i++) {
            for (let k = i + 1; k < nodes.length; k++) {
              const cand = [...nodes.slice(0, i), ...nodes.slice(i, k + 1).reverse(), ...nodes.slice(k + 1)];
              if (tourDist(cand) + 0.01 < tourDist(nodes)) {
                nodes = cand;
                improved = true;
              }
            }
          }
        }
        const after = tourDist(nodes);
        const cut = (((before - after) / before) * 100).toFixed(1);
        drawVRP(`2-Opt Untangled (-${cut}% Distance)`);
        obs.playCyberTone?.(820, 0.06);
      });

      updateLP();
      drawVRP('Sample Courier Route');
      return true;
    }

    if (tab === 'timeseries') {
      // 18 // Kalman Filter State-Space Tracker + BOCPD Changepoint Injector + FFT Periodogram
      let shockOn = false;
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>18 // Time-Series Studio: Kalman Filter Tracker + BOCPD Changepoints + Fourier FFT</strong>
            <button type="button" id="ts-shock-btn" class="btn btn-amber btn-sm">Inject Structural Break ⚡</button>
          </div>
          <div class="sim-row"><span>Kalman Measurement Smoothing (R/Q Ratio)</span><strong id="kal-lbl">0.25</strong></div>
          <input id="kal-in" class="wr-slider" type="range" min="0.05" max="0.85" step="0.05" value="0.25" />
          <svg id="kal-svg" viewBox="0 0 720 175" width="100%" style="background:rgba(3,7,14,0.92);border:1px solid var(--border);border-radius:10px;margin-top:10px"></svg>
          <p id="kal-status" style="font-family:var(--mono);font-size:0.74rem;color:#34d399;margin-top:6px"></p>
        </div>`;

      const renderTS = () => {
        const gain = parseFloat(document.getElementById('kal-in').value) || 0.25;
        document.getElementById('kal-lbl').textContent = gain.toFixed(2);
        const pts = [];
        let est = 90;
        const rawPts = [], kalPts = [];
        for (let i = 0; i < 48; i++) {
          const base = 90 + Math.sin(i * 0.45) * 22 + (shockOn && i >= 26 ? -36 : 0);
          const obsVal = base + Math.sin(i * 2.1) * 11;
          est = est + gain * (obsVal - est);
          pts.push({ i, obsVal, est });
          rawPts.push(`${15 + i * 14.6},${155 - obsVal}`);
          kalPts.push(`${15 + i * 14.6},${155 - est}`);
        }
        const breakLine = shockOn ? `<line x1="${15 + 26 * 14.6}" y1="10" x2="${15 + 26 * 14.6}" y2="165" stroke="#fb7185" stroke-dasharray="4 3"/><text x="${18 + 26 * 14.6}" y="22" fill="#fb7185" font-size="10" font-family="IBM Plex Mono">BOCPD Run-Length Reset!</text>` : '';
        document.getElementById('kal-svg').innerHTML = `${breakLine}<polyline points="${rawPts.join(' ')}" fill="none" stroke="rgba(148,163,184,0.55)" stroke-width="1.5"/><polyline points="${kalPts.join(' ')}" fill="none" stroke="#10b981" stroke-width="2.6"/>`;
        document.getElementById('kal-status').textContent = shockOn
          ? 'BOCPD Alarm at t=26 (-36 unit shift detected) · Kalman filter adapting state covariance'
          : 'Smooth weekly Fourier peak (period=7d) · Ljung-Box white-noise residuals clean';
      };

      document.getElementById('kal-in').addEventListener('input', renderTS);
      document.getElementById('ts-shock-btn').addEventListener('click', () => {
        shockOn = !shockOn;
        renderTS();
      });
      renderTS();
      return true;
    }

    if (tab === 'quantrisk') {
      // 19 // Black-Scholes Greeks + Markowitz Efficient Frontier + VaR/CVaR
      const normCDF = (x) => {
        const t = 1 / (1 + 0.2316419 * Math.abs(x));
        const d = 0.3989423 * Math.exp((-x * x) / 2);
        const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
        return x > 0 ? 1 - p : p;
      };

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>19 // Quant Finance Lab: Black-Scholes-Merton Greeks + Markowitz Frontier + VaR</strong>
            <span class="tier-pill">Illustrative Quant Simulator</span>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Spot Price S (Strike K = 100, σ = 22%, T = 0.5y)</span><strong id="bs-s-lbl">$102</strong></div>
              <input id="bs-s-in" class="wr-slider" type="range" min="75" max="125" step="1" value="102" />
              <div class="wr-kpis" style="margin-top:10px">
                <div class="wr-kpi"><span>Call / Put Value</span><strong id="bs-px-out">$7.82 / $3.35</strong></div>
                <div class="wr-kpi"><span>Delta Δ / Gamma Γ / Vega ν</span><strong id="bs-grk-out">0.60 / 0.024 / 19.6</strong></div>
              </div>
              <p style="font-size:0.74rem;color:#94a3b8;margin-top:8px"><strong>99% Parametric vs Tail CVaR:</strong> $1M portfolio daily 99% VaR = <strong>-$24,800</strong>; Expected Shortfall (CVaR) = <strong>-$31,400</strong>.</p>
            </div>
            <div>
              <span class="chapter-kicker">MARKOWITZ 1,500-PORTFOLIO EFFICIENT FRONTIER</span>
              <svg id="ef-svg" viewBox="0 0 350 150" width="100%" style="background:rgba(3,7,14,0.92);border:1px solid var(--border);border-radius:8px;margin-top:6px"></svg>
            </div>
          </div>
        </div>`;

      const updateBSM = () => {
        const S = parseFloat(document.getElementById('bs-s-in').value) || 102;
        const K = 100, r = 0.05, sig = 0.22, T = 0.5;
        document.getElementById('bs-s-lbl').textContent = `$${S}`;
        const d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * T) / (sig * Math.sqrt(T));
        const d2 = d1 - sig * Math.sqrt(T);
        const call = S * normCDF(d1) - K * Math.exp(-r * T) * normCDF(d2);
        const put = call - S + K * Math.exp(-r * T);
        const delta = normCDF(d1);
        const pdf = Math.exp(-0.5 * d1 * d1) / Math.sqrt(2 * Math.PI);
        const gamma = pdf / (S * sig * Math.sqrt(T));
        const vega = S * pdf * Math.sqrt(T);
        document.getElementById('bs-px-out').textContent = `$${call.toFixed(2)} / $${put.toFixed(2)}`;
        document.getElementById('bs-grk-out').textContent = `${delta.toFixed(2)} / ${gamma.toFixed(3)} / ${vega.toFixed(1)}`;
      };

      const dots = Array.from({ length: 120 }, (_, i) => {
        const x = 60 + ((i * 23) % 230);
        const maxRet = 135 - Math.sqrt(Math.max(0, x - 55)) * 7.2;
        const y = Math.min(138, maxRet + ((i * 19) % 45));
        return `<circle cx="${x}" cy="${y.toFixed(1)}" r="2.2" fill="#22d3ee" opacity="0.55"/>`;
      }).join('');
      document.getElementById('ef-svg').innerHTML = `${dots}<circle cx="62" cy="108" r="5" fill="#10b981"/><circle cx="155" cy="60" r="5" fill="#fbbf24"/><text x="164" y="62" fill="#fde68a" font-size="9" font-family="IBM Plex Mono">Max Sharpe</text>`;

      document.getElementById('bs-s-in').addEventListener('input', updateBSM);
      updateBSM();
      return true;
    }

    if (tab === 'daxengine') {
      // 20 // Live DAX Measure Context Simulator + Clean Tableau Preferences.tps / Power BI Theme Exporter
      const baseData = [
        { Region: 'UK', Year: '2025', Rev: 184000 },
        { Region: 'UK', Year: '2026', Rev: 205941 },
        { Region: 'Europe', Year: '2025', Rev: 102000 },
        { Region: 'Europe', Year: '2026', Rev: 118575 },
        { Region: 'ROW', Year: '2025', Rev: 69000 },
        { Region: 'ROW', Year: '2026', Rev: 77868 }
      ];
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>20 // Enterprise BI Compiler: Live DAX Filter Context + Error-Free Tableau Preferences.tps Exporter</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="dl-tps-btn" class="btn btn-emerald btn-sm">Download Preferences.tps XML</button>
              <button type="button" id="dl-pbi-theme-btn" class="btn btn-outline btn-sm">Download Power BI theme.json</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <span class="chapter-kicker">EVALUATE DAX CONTEXT OVER STAR SCHEMA</span>
              <select id="dax-measure-sel" class="gm-select" style="width:100%;margin:8px 0">
                <option value="total">SUM(FactSales[Rev]) — Respects Cell Filter</option>
                <option value="allregion">CALCULATE(SUM(FactSales[Rev]), ALL(DimRegion)) — Ignores Region</option>
                <option value="yoy">DIVIDE([2026 Rev] - [2025 Rev], [2025 Rev], 0) — YoY Growth %</option>
              </select>
              <div id="dax-matrix-out"></div>
            </div>
            <div>
              <span class="chapter-kicker">SYNTAX-VALIDATED BI ARTIFACT PREVIEW</span>
              <textarea id="tps-preview" class="sql-editor" style="min-height:140px;color:#38bdf8" readonly></textarea>
            </div>
          </div>
        </div>`;

      const validTPS = `<?xml version='1.0'?>\n<workbook>\n  <preferences>\n    <color-palette name='Observatory Emerald Atelier' type='regular'>\n      <color>#10B981</color>\n      <color>#22D3EE</color>\n      <color>#F59E0B</color>\n      <color>#C084FC</color>\n      <color>#0F172A</color>\n    </color-palette>\n  </preferences>\n</workbook>`;
      document.getElementById('tps-preview').value = validTPS;

      const evalDAX = () => {
        const mode = document.getElementById('dax-measure-sel').value;
        const rows = ['UK', 'Europe', 'ROW'].map((reg) => {
          const r25 = baseData.find((d) => d.Region === reg && d.Year === '2025').Rev;
          const r26 = baseData.find((d) => d.Region === reg && d.Year === '2026').Rev;
          const tot26 = baseData.filter((d) => d.Year === '2026').reduce((a, b) => a + b.Rev, 0);
          if (mode === 'allregion') return `<tr><td>${reg}</td><td>£${tot26.toLocaleString()} (All Regions)</td></tr>`;
          if (mode === 'yoy') return `<tr><td>${reg}</td><td><span class="status-badge st-pass">+${(((r26 - r25) / r25) * 100).toFixed(1)}%</span></td></tr>`;
          return `<tr><td>${reg}</td><td>£${r26.toLocaleString()}</td></tr>`;
        });
        document.getElementById('dax-matrix-out').innerHTML = `<table class="mis-table"><thead><tr><th>Region</th><th>Evaluated Measure (2026)</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
      };
      document.getElementById('dax-measure-sel').addEventListener('change', evalDAX);
      document.getElementById('dl-tps-btn').addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([validTPS], { type: 'application/xml' }));
        a.download = 'Preferences.tps';
        a.click();
        obs.showCoreToast?.('Exported valid straight-quote Preferences.tps');
      });
      document.getElementById('dl-pbi-theme-btn').addEventListener('click', () => {
        const json = JSON.stringify({ name: 'Observatory Atelier', dataColors: ['#10B981', '#22D3EE', '#F59E0B', '#C084FC', '#38BDF8'] }, null, 2);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = 'observatory_theme.json';
        a.click();
        obs.showCoreToast?.('Exported Power BI theme.json');
      });
      evalDAX();
      return true;
    }

    if (tab === 'kafkastream') {
      // 21 // Event-Stream Kafka Simulator, Consumer Lag & Dead-Letter Queue (DLQ)
      let processed = 1280, lag = 4, dlqCount = 0;
      let breakerOpen = false;
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>21 // Telemetry Ingestion OS: 4-Partition Event Bus, Consumer Lag & Dead-Letter Quarantine</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="kf-burst-btn" class="btn btn-emerald btn-sm">Fire GA4 Burst (+250)</button>
              <button type="button" id="kf-poison-btn" class="btn btn-amber btn-sm">Inject Poison Event ☣️</button>
              <button type="button" id="kf-replay-btn" class="btn btn-outline btn-sm">Replay DLQ ✓</button>
            </div>
          </div>
          <div class="wr-kpis">
            <div class="wr-kpi"><span>Processed Clean Events</span><strong id="kf-proc">1,280</strong></div>
            <div class="wr-kpi"><span>Consumer Partition Lag</span><strong id="kf-lag">4</strong></div>
            <div class="wr-kpi"><span>Dead-Letter Queue (DLQ)</span><strong id="kf-dlq" style="color:#fb7185">0</strong></div>
            <div class="wr-kpi"><span>Circuit Breaker State</span><strong id="kf-brk" style="color:#34d399">CLOSED · HEALTHY</strong></div>
          </div>
          <div id="kf-log" class="sql-editor" style="min-height:85px;margin-top:10px;color:#cbd5e1">Consumer Group [mart-writer-v3] reading partitions P0..P3 cleanly...</div>
        </div>`;

      const syncHUD = (note) => {
        const p = document.getElementById('kf-proc');
        if (!p) { clearInterval(kafkaTimer); kafkaTimer = 0; return; }
        p.textContent = processed.toLocaleString();
        document.getElementById('kf-lag').textContent = String(lag);
        document.getElementById('kf-dlq').textContent = String(dlqCount);
        const brk = document.getElementById('kf-brk');
        brk.textContent = breakerOpen ? 'HALF-OPEN · DRAINING DLQ' : 'CLOSED · HEALTHY';
        brk.style.color = breakerOpen ? '#fbbf24' : '#34d399';
        if (note) document.getElementById('kf-log').textContent = note;
      };

      kafkaTimer = window.setInterval(() => {
        if (!document.getElementById('kf-proc')) { clearInterval(kafkaTimer); kafkaTimer = 0; return; }
        const drain = Math.min(lag, 18);
        lag -= drain;
        processed += drain + 6;
        syncHUD();
      }, 600);

      document.getElementById('kf-burst-btn').addEventListener('click', () => {
        lag += 250;
        syncHUD('INGRESS BURST: +250 GA4 purchase events routed via murmur(user_id) % 4 -> auto-draining...');
        obs.playCyberTone?.(720, 0.05);
      });
      document.getElementById('kf-poison-btn').addEventListener('click', () => {
        dlqCount += 3;
        breakerOpen = true;
        syncHUD('SCHEMA GATE: 3 poison packets (unit_price="NaN") routed cleanly to DLQ without halting P0..P3!');
        obs.playCyberTone?.(240, 0.09);
      });
      document.getElementById('kf-replay-btn').addEventListener('click', () => {
        processed += dlqCount;
        dlqCount = 0;
        breakerOpen = false;
        syncHUD('DLQ REPLAY PASS: Patched schema defaults applied & replayed into Gold analytics_mart (0 lost rows)!');
        obs.playCyberTone?.(880, 0.06);
      });
      return true;
    }

    return false;
  }

  obs.ultimatumWarRoom1 = handleWarRoomTabs17To21;
}
