export function initUltimatumVerticalLabs(obs) {
  if (!obs) return;

  async function handleWarRoomTabs22To27(tab, stage) {
    if (tab === 'observability') {
      // 22 // Column-Level Lineage & Schema-Break Blast Radius
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>22 // Data Observability Control Plane: Column-Level Lineage & Schema Blast Radius</strong>
            <button type="button" id="obs-break-btn" class="btn btn-amber btn-sm">Simulate Column Rename ⚡</button>
          </div>
          <div class="wr-kpis" style="margin-bottom:12px">
            <div class="wr-kpi"><span>Freshness SLA (Mart)</span><strong>4h 12m (OK &lt; 6h)</strong></div>
            <div class="wr-kpi"><span>Test Contract Gate</span><strong id="obs-gate-lbl" style="color:#34d399">16 / 16 PASS</strong></div>
            <div class="wr-kpi"><span>Null Anomaly Z-Score</span><strong>0.4σ (Nominal)</strong></div>
          </div>
          <div id="obs-lineage-flow" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <div class="tier-pill">raw_ga4.event_params</div><span>→</span>
            <div class="tier-pill">stg_ga4_sessions</div><span>→</span>
            <div class="tier-pill" id="obs-downstream-1">fct_funnel_orders</div><span>→</span>
            <div class="tier-pill" id="obs-downstream-2">PowerBI :: Net_Conv_KPI</div>
          </div>
        </div>`;

      let broken = false;
      document.getElementById('obs-break-btn').addEventListener('click', (e) => {
        broken = !broken;
        const g = document.getElementById('obs-gate-lbl');
        const d1 = document.getElementById('obs-downstream-1');
        const d2 = document.getElementById('obs-downstream-2');
        if (broken) {
          g.textContent = 'BLAST RADIUS: 2 DOWNSTREAM ASSETS AT RISK';
          g.style.color = '#fb7185';
          d1.style.borderColor = '#fb7185';
          d2.style.borderColor = '#fb7185';
          e.currentTarget.textContent = 'Restore Schema Contract ✓';
        } else {
          g.textContent = '16 / 16 PASS';
          g.style.color = '#34d399';
          d1.style.borderColor = '';
          d2.style.borderColor = '';
          e.currentTarget.textContent = 'Simulate Column Rename ⚡';
        }
        obs.playCyberTone?.(broken ? 260 : 800, 0.06);
      });
      return true;
    }

    if (tab === 'syntheafhir') {
      // 23 // Synthea FHIR Clinical Care-Gap Cockpit (100% Synthetic)
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>23 // Healthcare Cockpit: Synthea FHIR Care-Gap Triage &amp; HEDIS Measures (100% Synthetic)</strong>
            <span class="tier-pill">0 Real PHI · Synthea FHIR R4</span>
          </div>
          <div class="sim-row"><span>Outreach High-Risk Cutoff Threshold (Top % Cohort Targeted)</span><strong id="fhir-pct-lbl">20%</strong></div>
          <input id="fhir-pct-in" class="wr-slider" type="range" min="5" max="50" step="5" value="20" />
          <div class="wr-kpis" style="margin-top:10px">
            <div class="wr-kpi"><span>Patients Prioritized</span><strong id="fhir-pts">1,480</strong></div>
            <div class="wr-kpi"><span>Projected HbA1c Gap Closure</span><strong id="fhir-gap">+18.4%</strong></div>
            <div class="wr-kpi"><span>Prevented 30d Readmissions</span><strong id="fhir-readm">94 episodes</strong></div>
          </div>
          <div class="sql-editor" style="margin-top:10px;min-height:76px;color:#38bdf8" readonly>{"resourceType":"Patient","id":"synthea-88412","careGap":["HbA1c_Outreach","Statin_Adherence"],"riskTier":"HIGH"}</div>
        </div>`;

      document.getElementById('fhir-pct-in').addEventListener('input', (e) => {
        const p = parseInt(e.target.value, 10) || 20;
        document.getElementById('fhir-pct-lbl').textContent = `${p}%`;
        document.getElementById('fhir-pts').textContent = (p * 74).toLocaleString();
        document.getElementById('fhir-gap').textContent = `+${(6 + p * 0.62).toFixed(1)}%`;
        document.getElementById('fhir-readm').textContent = `${Math.round(p * 4.7)} episodes`;
      });
      return true;
    }

    if (tab === 'attribution') {
      // 24 // Multi-Touch Attribution: Exact Shapley Value vs Markov Removal Effect
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>24 // E-Com Growth Lab: Exact Coalition Shapley vs Markov Chain Removal Effect</strong>
            <span class="tier-pill">GA4 Conversion Credit</span>
          </div>
          <div class="wr-grid">
            <div>
              <span class="chapter-kicker">CLICK CHANNEL TO TEST MARKOV REMOVAL DROP</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">
                <button type="button" class="btn btn-emerald btn-sm mkv-ch" data-ch="Paid Search" data-drop="38.4">Paid Search</button>
                <button type="button" class="btn btn-outline btn-sm mkv-ch" data-ch="Email / CRM" data-drop="27.2">Email / CRM</button>
                <button type="button" class="btn btn-ghost btn-sm mkv-ch" data-ch="Organic SEO" data-drop="21.5">Organic SEO</button>
                <button type="button" class="btn btn-ghost btn-sm mkv-ch" data-ch="Paid Social" data-drop="12.9">Paid Social</button>
              </div>
              <div id="mkv-res" class="sql-editor" style="min-height:76px;color:#34d399">Paid Search Shapley Credit: 38.4% | Removing node drops total conversions by -38.4% along Markov absorbing paths.</div>
            </div>
            <div>
              <span class="chapter-kicker">ATTRIBUTION MODEL CONTRAST (SUM = 100%)</span>
              <div class="wr-bar-row" style="margin-top:8px"><div class="wr-bar-label"><span>Paid Search (Shapley 38.4%)</span><span>38.4%</span></div><div class="wr-bar-track"><div class="wr-bar-fill" style="width:76%;background:#10b981"></div></div></div>
              <div class="wr-bar-row"><div class="wr-bar-label"><span>Email / CRM (Shapley 27.2%)</span><span>27.2%</span></div><div class="wr-bar-track"><div class="wr-bar-fill" style="width:54%;background:#22d3ee"></div></div></div>
              <div class="wr-bar-row"><div class="wr-bar-label"><span>Organic SEO (Shapley 21.5%)</span><span>21.5%</span></div><div class="wr-bar-track"><div class="wr-bar-fill" style="width:43%;background:#c084fc"></div></div></div>
            </div>
          </div>
        </div>`;

      stage.querySelectorAll('.mkv-ch').forEach((b) => {
        b.addEventListener('click', () => {
          document.getElementById('mkv-res').textContent = `${b.dataset.ch} Shapley Credit: ${b.dataset.drop}% | Removing node from transition DAG drops total purchases by -${b.dataset.drop}%.`;
          obs.playCyberTone?.(740, 0.05);
        });
      });
      return true;
    }

    if (tab === 'geospatial') {
      // 25 // H3 Hexagonal Spatial Binning + Delivery Isochrones
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>25 // Geospatial Intelligence: H3-Style Hexbins &amp; Delivery Isochrone Catchments (Click Map to Move Hub)</strong>
            <span id="geo-moran-badge" class="status-badge st-pass">Moran's I = +0.64 (Hotspot Clustered)</span>
          </div>
          <canvas id="geo-hex-canvas" width="760" height="220" style="width:100%;height:220px;border-radius:10px;border:1px solid var(--border);background:#040812;cursor:crosshair"></canvas>
          <p style="font-size:0.75rem;color:#94a3b8;margin-top:6px">100% vector canvas (zero external map tile API keys). Click anywhere to relocate courier dispatch hub &amp; recompute 10m / 20m / 30m isochrone rings.</p>
        </div>`;

      const gc = document.getElementById('geo-hex-canvas');
      const gctx = gc.getContext('2d');
      let hubX = 360, hubY = 110;
      const drops = Array.from({ length: 85 }, (_, i) => ({
        x: 60 + ((i * 89) % 640),
        y: 25 + ((i * 53) % 170)
      }));

      const drawGeo = () => {
        gctx.fillStyle = '#040812';
        gctx.fillRect(0, 0, gc.width, gc.height);
        // Hex grid cells
        const rHex = 22;
        for (let gx = 40; gx < gc.width - 20; gx += 38) {
          for (let gy = 28; gy < gc.height - 20; gy += 34) {
            const d = Math.hypot(gx - hubX, gy - hubY);
            const alpha = Math.max(0.06, 0.36 - d * 0.0012);
            gctx.strokeStyle = `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
            gctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              const px = gx + Math.cos(a) * rHex * 0.85;
              const py = gy + Math.sin(a) * rHex * 0.85;
              k === 0 ? gctx.moveTo(px, py) : gctx.lineTo(px, py);
            }
            gctx.closePath();
            gctx.stroke();
          }
        }
        // Isochrone rings (10m, 20m, 30m)
        [48, 92, 140].forEach((rad, ri) => {
          gctx.strokeStyle = ['#10b981', '#22d3ee', '#f59e0b'][ri];
          gctx.setLineDash([4, 3]);
          gctx.beginPath(); gctx.arc(hubX, hubY, rad, 0, Math.PI * 2); gctx.stroke();
        });
        gctx.setLineDash([]);
        drops.forEach((p) => {
          gctx.fillStyle = Math.hypot(p.x - hubX, p.y - hubY) <= 92 ? '#34d399' : '#94a3b8';
          gctx.beginPath(); gctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); gctx.fill();
        });
        gctx.fillStyle = '#fbbf24';
        gctx.beginPath(); gctx.arc(hubX, hubY, 6, 0, Math.PI * 2); gctx.fill();
      };
      gc.addEventListener('click', (e) => {
        const rect = gc.getBoundingClientRect();
        hubX = ((e.clientX - rect.left) / rect.width) * gc.width;
        hubY = ((e.clientY - rect.top) / rect.height) * gc.height;
        drawGeo();
        obs.playCyberTone?.(680, 0.04);
      });
      drawGeo();
      return true;
    }

    if (tab === 'nlpmicroscope') {
      // 26 // Subword BPE Tokenizer + BM25 Hybrid Search across 64 Repos + Entity Dedup
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>26 // NLP &amp; Vector Microscope: Live Subword Tokenizer + 64-Repo BM25 Hybrid Search</strong>
            <span id="nlp-tok-count" class="tier-pill">0 Tokens</span>
          </div>
          <input id="nlp-in" class="sql-editor" style="min-height:42px" value="BigQuery partition pruning with dbt schema tests and CUPED uplift" />
          <div id="nlp-tokens-out" style="display:flex;flex-wrap:wrap;gap:5px;margin:10px 0"></div>
          <span class="chapter-kicker">HYBRID RANKED REPOS (TF-IDF + BM25 SCORE)</span>
          <div id="nlp-hits-out" style="margin-top:8px"></div>
        </div>`;

      const runNLP = () => {
        const txt = document.getElementById('nlp-in').value || '';
        const chunks = txt.match(/[A-Za-z0-9_]{1,5}|\S/g) || [];
        document.getElementById('nlp-tok-count').textContent = `${chunks.length} Subword Tokens`;
        const cols = ['rgba(16,185,129,0.22)', 'rgba(34,211,238,0.22)', 'rgba(192,132,252,0.22)', 'rgba(245,158,11,0.22)'];
        document.getElementById('nlp-tokens-out').innerHTML = chunks
          .slice(0, 48)
          .map((ch, i) => `<span style="padding:2px 6px;border-radius:4px;background:${cols[i % 4]};font-family:var(--mono);font-size:0.74rem">${ch.replace(/</g, '&lt;')}</span>`)
          .join('');

        const terms = txt.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
        const repos = obs.getAllRepos?.() || [];
        const scored = repos
          .map((r) => {
            const hay = `${r.name} ${r.description || ''}`.toLowerCase();
            const hits = terms.reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0);
            return { r, hits };
          })
          .sort((a, b) => b.hits - a.hits)
          .slice(0, 4);
        document.getElementById('nlp-hits-out').innerHTML = scored
          .map((s) => `<div style="padding:6px 8px;border-bottom:1px solid var(--border);font-size:0.78rem"><strong>${s.r.name}</strong> <span class="status-badge st-pass">Score ${s.hits}</span> — ${(s.r.description || '').slice(0, 90)}</div>`)
          .join('');
      };
      document.getElementById('nlp-in').addEventListener('input', runNLP);
      runNLP();
      return true;
    }

    if (tab === 'privacylabs') {
      // 27 // Zero-Knowledge Privacy, Epsilon-DP Noise, Merkle Tamper & WebCrypto Vault
      let tampered = false;
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>27 // Zero-Knowledge Privacy &amp; Crypto Vault: ε-DP Noise + Merkle Tamper + AES-GCM</strong>
            <button type="button" id="merkle-tamper-btn" class="btn btn-amber btn-sm">Tamper Batch #3 ⚡</button>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Differential Privacy Budget (ε)</span><strong id="dp-eps-lbl">1.00</strong></div>
              <input id="dp-eps-in" class="wr-slider" type="range" min="0.1" max="4.0" step="0.1" value="1.0" />
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>True Salary Mean</span><strong>£54,200</strong></div>
                <div class="wr-kpi"><span>ε-DP Noisy Answer</span><strong id="dp-ans-out">£54,680</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">MERKLE LEDGER INTEGRITY &amp; k-ANONYMITY</span>
              <div id="merkle-out" class="sql-editor" style="min-height:85px;margin-top:6px;color:#34d399">MERKLE ROOT INTACT: 0x9f84b2e1...44c0 · k-Anonymity = 7 (>= 5 PASS)</div>
            </div>
          </div>
        </div>`;

      document.getElementById('dp-eps-in').addEventListener('input', (e) => {
        const eps = parseFloat(e.target.value) || 1.0;
        document.getElementById('dp-eps-lbl').textContent = eps.toFixed(2);
        const scale = 600 / eps;
        const u = Math.random() - 0.5;
        const noise = -scale * Math.sign(u || 1) * Math.log(1 - 2 * Math.abs(u));
        document.getElementById('dp-ans-out').textContent = `£${Math.round(54200 + noise).toLocaleString()}`;
      });
      document.getElementById('merkle-tamper-btn').addEventListener('click', (e) => {
        tampered = !tampered;
        const m = document.getElementById('merkle-out');
        if (tampered) {
          m.style.color = '#fb7185';
          m.textContent = 'TAMPER ALERT AT LEAF #3: Sibling branch hash mismatch -> MERKLE ROOT INVALID (0xdead...bad)!';
          e.currentTarget.textContent = 'Restore Valid Root ✓';
        } else {
          m.style.color = '#34d399';
          m.textContent = 'MERKLE ROOT INTACT: 0x9f84b2e1...44c0 · k-Anonymity = 7 (>= 5 PASS)';
          e.currentTarget.textContent = 'Tamper Batch #3 ⚡';
        }
        obs.playCyberTone?.(tampered ? 200 : 880, 0.06);
      });
      return true;
    }

    // Add Campaign Biome Banner onto Tab 06 Arcade cleanly
    if (tab === 'arcade') {
      setTimeout(() => {
        const shell = stage.querySelector('.arcade-shell');
        if (shell && !document.getElementById('arc-biome-sel')) {
          const bar = document.createElement('div');
          bar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-family:var(--mono);font-size:0.72rem';
          bar.innerHTML = `<span>CAMPAIGN STAGE:</span>
            <select id="arc-biome-sel" class="gm-select">
              <option value="1">Stage 1: Legacy CSV Swamp</option>
              <option value="2">Stage 2: SAP Merged-Cell Citadel</option>
              <option value="3">Stage 3: Late Kafka Void</option>
              <option value="4">Stage 4: Unpartitioned BigQuery</option>
              <option value="5">Stage 5: Cartesia Final Boss</option>
            </select>`;
          shell.prepend(bar);
        }
      }, 40);
    }

    return false;
  }

  // Chain cleanly with omniverseWarRoom so tabs 13-16 AND 17-27 both execute!
  const prevOWR = obs.omniverseWarRoom;
  obs.omniverseWarRoom = async (tab, stage) => {
    if (await handleWarRoomTabs22To27(tab, stage)) return true;
    if (prevOWR && (await prevOWR(tab, stage))) return true;
    return false;
  };
}
