/**
 * Wave 2: Distributed Systems, Storage Internals & Neural Compute Engines (Realms 67-72)
 * - Realm 67 (Tab 30): Columnar Vectorized Hash-Join VM & Parquet RLE/Dict Compression
 * - Realm 68 (Tab 31): Distributed Consensus (Raft) & Network Split-Brain Partition Lab
 * - Realm 69 (Tab 32): B+Tree vs LSM-Tree Compaction, SSTable & Bloom Filter Engine
 * - Realm 70 (Tab 33): Graph Neural Networks (2-Hop GCN), PageRank & A-Star / Dijkstra Path Race
 * - Realm 71 (Tab 34): Transformer Self-Attention Matrix, RoPE Phase & KV-Cache Calculator
 * - Realm 72 (Tab 35): DDPM Diffusion Denoising Trajectory & Cosine Variance Schedule
 */
import {
  emitAuditEvent,
  escHtml,
  exportSafeCsv,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  registerWarRoomCleanup
} from './ascension_shared.js';

export function initAscensionComputeCore(obs) {
  if (!obs) return;

  async function handleComputeCoreTabs(tab, stage) {
    // 30 // Client-Side Columnar Vectorized Hash-Join VM & Parquet Compression
    if (tab === 'columnarvm') {
      const orders = Array.from({ length: 4000 }, (_, i) => ({
        order_id: i + 1,
        cust_id: (i * 17) % 250,
        region: ['APAC', 'EMEA', 'NA', 'LATAM'][i % 4],
        amount: 45 + ((i * 31) % 480)
      }));
      const customers = Array.from({ length: 250 }, (_, c) => ({
        cust_id: c,
        tier: ['Prime', 'Core', 'Growth'][c % 3]
      }));

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>30 // Vectorized Columnar Hash-Join VM &amp; Projection Pruning (Realm 67)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="cvm-run-btn" class="btn btn-emerald btn-sm">Execute Hash Join + Agg ▶</button>
              <button type="button" id="cvm-export-btn" class="btn btn-outline btn-sm">Export Result CSV</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Column Projection Pruning (Scan only needed cols)</span><strong id="cvm-prune-lbl">ON (2/4 cols)</strong></div>
              <input id="cvm-prune-in" type="checkbox" checked />
              <div class="sim-row" style="margin-top:8px"><span>Filter Region</span>
                <select id="cvm-region-sel" class="gm-select">
                  <option value="ALL">ALL Regions (4,000 rows)</option>
                  <option value="APAC">APAC (Predicate Pushdown)</option>
                  <option value="EMEA">EMEA (Predicate Pushdown)</option>
                  <option value="NA">NA (Predicate Pushdown)</option>
                </select>
              </div>
              <div class="wr-kpis" style="margin-top:10px">
                <div class="wr-kpi"><span>Hash Build + Probe</span><strong id="cvm-ms-lbl">0.8 ms</strong></div>
                <div class="wr-kpi"><span>Bytes Scanned (Parquet Dict/RLE)</span><strong id="cvm-bytes-lbl">24.0 KB</strong></div>
                <div class="wr-kpi"><span>Matched Rows</span><strong id="cvm-rows-lbl">4,000</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">VECTORIZED HASH-AGGREGATE OUTPUT (BY TIER × REGION)</span>
              <div id="cvm-table-out" class="sql-editor" style="min-height:130px;margin-top:6px;white-space:pre-wrap"></div>
            </div>
          </div>
        </div>`;

      let lastRows = [];
      const runQuery = () => {
        const prune = document.getElementById('cvm-prune-in').checked;
        const reg = document.getElementById('cvm-region-sel').value;
        const activeDataset = obs.pipelinePayload?.rows?.length ? obs.pipelinePayload.rows : orders;

        const t0 = performance.now();
        // Hash table build phase on Customers dimension
        const hashDim = new Map();
        for (const c of customers) hashDim.set(c.cust_id, c.tier);

        // Vectorized probe + batch aggregate
        const agg = new Map();
        let matched = 0;
        for (let i = 0; i < activeDataset.length; i++) {
          const r = activeDataset[i];
          const rRegion = r.region || 'CUSTOM';
          if (reg !== 'ALL' && rRegion !== reg) continue;
          matched += 1;
          const tier = hashDim.get(Number(r.cust_id ?? (i % 250))) || 'Core';
          const key = `${tier} | ${rRegion}`;
          const cur = agg.get(key) || { tier, region: rRegion, cnt: 0, rev: 0 };
          cur.cnt += 1;
          cur.rev += Number(r.amount || r.total || 100);
          agg.set(key, cur);
        }
        const elapsed = Math.max(0.1, performance.now() - t0);
        const bytesScanned = Math.round(activeDataset.length * (prune ? 6 : 24) * (reg === 'ALL' ? 1 : 0.32));
        document.getElementById('cvm-prune-lbl').textContent = prune ? 'ON (2/4 cols = 75% saved)' : 'OFF (SELECT * full scan)';
        document.getElementById('cvm-ms-lbl').textContent = `${elapsed.toFixed(2)} ms`;
        document.getElementById('cvm-bytes-lbl').textContent = `${(bytesScanned / 1024).toFixed(1)} KB`;
        document.getElementById('cvm-rows-lbl').textContent = matched.toLocaleString();

        lastRows = Array.from(agg.values()).sort((a, b) => b.rev - a.rev);
        const lines = ['TIER       | REGION | ORDERS | REVENUE ($)', '-----------+--------+--------+-------------'];
        lastRows.slice(0, 8).forEach((row) => {
          lines.push(`${row.tier.padEnd(10)} | ${row.region.padEnd(6)} | ${String(row.cnt).padStart(6)} | $${Math.round(row.rev).toLocaleString().padStart(10)}`);
        });
        document.getElementById('cvm-table-out').textContent = lines.join('\n');
        emitAuditEvent('columnar_vm', 'execute_hash_join', { region: reg, prune, matched });
      };

      runQuery();
      document.getElementById('cvm-run-btn').addEventListener('click', runQuery);
      document.getElementById('cvm-prune-in').addEventListener('change', runQuery);
      document.getElementById('cvm-region-sel').addEventListener('change', runQuery);
      document.getElementById('cvm-export-btn').addEventListener('click', () => {
        exportSafeCsv('columnar_hash_agg.csv', ['Tier', 'Region', 'Orders', 'Revenue'], lastRows.map((r) => [r.tier, r.region, r.cnt, r.rev]));
      });
      return true;
    }

    // 31 // Distributed Consensus (Raft) & Split-Brain Partition Simulator
    if (tab === 'raftcluster') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>31 // Distributed Raft Consensus &amp; Network Partition Simulator (Realm 68)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="raft-step-btn" class="btn btn-emerald btn-sm">Tick Election/Heartbeat ▶</button>
              <button type="button" id="raft-append-btn" class="btn btn-outline btn-sm">+ Client Log Write</button>
              <button type="button" id="raft-split-btn" class="btn btn-amber btn-sm">Inject Partition [N1,N2 | N3,N4,N5]</button>
              <button type="button" id="raft-heal-btn" class="btn btn-ghost btn-sm">Heal Network</button>
            </div>
          </div>
          <canvas id="raft-canvas" width="760" height="220" style="width:100%;height:220px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
          <div id="raft-log-out" class="sql-editor" style="min-height:60px;margin-top:8px;color:#34d399">Cluster initialized in Term 1. Click a command above to test Quorum (3/5 majority) under partitions!</div>
        </div>`;

      const nodes = Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        role: i === 0 ? 'LEADER' : 'FOLLOWER',
        term: 1,
        commitIdx: 2,
        logLen: 2,
        partitionGroup: 0
      }));
      let tickCount = 0;
      let partitioned = false;

      const drawCluster = (msg) => {
        const c = document.getElementById('raft-canvas');
        const ctx = fitRetinaCanvas(c, 760, 220);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);

        const coords = nodes.map((n, i) => {
          const ang = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          return { x: w * 0.5 + Math.cos(ang) * 145, y: h * 0.52 + Math.sin(ang) * 76, node: n };
        });

        // Draw replication edges
        for (let i = 0; i < coords.length; i++) {
          for (let j = i + 1; j < coords.length; j++) {
            const canTalk = !partitioned || coords[i].node.partitionGroup === coords[j].node.partitionGroup;
            ctx.strokeStyle = canTalk ? 'rgba(34, 211, 238, 0.25)' : 'rgba(251, 113, 133, 0.14)';
            ctx.setLineDash(canTalk ? [] : [4, 4]);
            ctx.beginPath();
            ctx.moveTo(coords[i].x, coords[i].y);
            ctx.lineTo(coords[j].x, coords[j].y);
            ctx.stroke();
          }
        }
        ctx.setLineDash([]);

        if (partitioned) {
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(w * 0.48, 12);
          ctx.lineTo(w * 0.52, h - 12);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        coords.forEach(({ x, y, node }) => {
          ctx.fillStyle = node.role === 'LEADER' ? '#10b981' : node.role === 'CANDIDATE' ? '#f59e0b' : '#1e293b';
          ctx.strokeStyle = node.role === 'LEADER' ? '#6ee7b7' : '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 11px IBM Plex Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`N${node.id} · ${node.role[0]}`, x, y - 3);
          ctx.font = '10px IBM Plex Mono, monospace';
          ctx.fillText(`T${node.term} C:${node.commitIdx}/${node.logLen}`, x, y + 12);
        });
        if (msg) document.getElementById('raft-log-out').textContent = msg;
      };

      drawCluster('Term 1 healthy: N1 Leader holds Quorum (5/5 reachable).');

      document.getElementById('raft-step-btn').addEventListener('click', () => {
        tickCount += 1;
        // Majority partition holds quorum (3 nodes)
        const majNodes = nodes.filter((n) => !partitioned || n.partitionGroup === 1);
        const minNodes = nodes.filter((n) => partitioned && n.partitionGroup === 0);
        const majLeader = majNodes.find((n) => n.role === 'LEADER');
        if (!majLeader && majNodes.length >= 3) {
          const newTerm = Math.max(...nodes.map((n) => n.term)) + 1;
          majNodes.forEach((n, idx) => {
            n.term = newTerm;
            n.role = idx === 0 ? 'LEADER' : 'FOLLOWER';
          });
          drawCluster(`Quorum Election won in Majority side -> N${majNodes[0].id} elected LEADER (Term ${newTerm}, 3/5 votes).`);
        } else {
          minNodes.forEach((n) => {
            if (n.role === 'LEADER') n.role = 'CANDIDATE'; // Stale leader cannot commit without quorum!
          });
          drawCluster(`Heartbeat tick #${tickCount}: Quorum safety preserved — minority partition stuck without 3-vote majority.`);
        }
      });

      document.getElementById('raft-append-btn').addEventListener('click', () => {
        const leaders = nodes.filter((n) => n.role === 'LEADER');
        const activeMaj = leaders.find((l) => nodes.filter((x) => !partitioned || x.partitionGroup === l.partitionGroup).length >= 3);
        if (!activeMaj) {
          drawCluster('Write rejected: No reachable Leader holds 3/5 Quorum yet — click Tick Election first!');
          return;
        }
        const peerGroup = nodes.filter((x) => !partitioned || x.partitionGroup === activeMaj.partitionGroup);
        peerGroup.forEach((n) => {
          n.logLen += 1;
          n.commitIdx = n.logLen;
        });
        drawCluster(`Committed Write idx=${activeMaj.commitIdx} across Quorum (${peerGroup.length}/5 nodes). Zero split-brain!`);
        emitAuditEvent('raft', 'commit_write', { commitIdx: activeMaj.commitIdx, quorum: peerGroup.length });
      });

      document.getElementById('raft-split-btn').addEventListener('click', () => {
        partitioned = true;
        nodes[0].partitionGroup = 0; nodes[1].partitionGroup = 0;
        nodes[2].partitionGroup = 1; nodes[3].partitionGroup = 1; nodes[4].partitionGroup = 1;
        drawCluster('NET SPLIT [N1,N2 | N3,N4,N5]: Minority [N1,N2] isolated; click Tick Election so Majority [N3,N4,N5] elects new Leader!');
      });

      document.getElementById('raft-heal-btn').addEventListener('click', () => {
        partitioned = false;
        const maxTerm = Math.max(...nodes.map((n) => n.term));
        const maxLog = Math.max(...nodes.map((n) => n.logLen));
        const majLeader = nodes.find((n) => n.role === 'LEADER' && n.term === maxTerm) || nodes[2];
        nodes.forEach((n) => {
          n.partitionGroup = 0;
          n.term = maxTerm;
          n.logLen = maxLog;
          n.commitIdx = maxLog;
          n.role = n === majLeader ? 'LEADER' : 'FOLLOWER';
        });
        drawCluster(`Partition healed! Stale leader stepped down cleanly; all 5 nodes synced to Term ${maxTerm}, Commit ${maxLog}.`);
      });
      return true;
    }

    // 32 // B+Tree vs LSM-Tree Compaction & Bloom Filter Lab
    if (tab === 'btreelsm') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>32 // Storage Internals: LSM-Tree Compaction &amp; Bloom Filter vs B+Tree (Realm 69)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="lsm-put-btn" class="btn btn-emerald btn-sm">Put Random Key Batch (+8)</button>
              <button type="button" id="lsm-compact-btn" class="btn btn-outline btn-sm">Trigger L0->L1 Compaction</button>
              <button type="button" id="lsm-probe-btn" class="btn btn-ghost btn-sm">Probe Bloom Filter</button>
            </div>
          </div>
          <div class="wr-grid">
            <div id="lsm-vis-box" class="sql-editor" style="min-height:145px;white-space:pre-wrap"></div>
            <div>
              <div class="wr-kpis">
                <div class="wr-kpi"><span>Write Amplification (LSM vs B+Tree)</span><strong id="lsm-wamp-lbl">1.4x vs 8.2x</strong></div>
                <div class="wr-kpi"><span>Bloom False-Positive Rate</span><strong id="lsm-fpr-lbl">~1.2% (k=3, m=64 bits)</strong></div>
                <div class="wr-kpi"><span>L0 -> L1 SSTables</span><strong id="lsm-sst-lbl">2 / 1</strong></div>
              </div>
              <div id="lsm-probe-out" style="margin-top:8px;font-family:var(--mono);font-size:0.75rem;color:#22d3ee"></div>
            </div>
          </div>
        </div>`;

      let memTable = new Map([[12, 'v1'], [45, 'v1'], [88, 'v1']]);
      const l0 = [[12, 19, 31], [44, 67, 88]];
      let l1 = [5, 11, 12, 19, 31, 44, 45, 67, 88, 92];
      const rand = makePRNG(6900);

      const renderLsm = (note = '') => {
        const memKeys = Array.from(memTable.keys()).sort((a, b) => a - b);
        document.getElementById('lsm-vis-box').textContent =
          `MEMTABLE (RAM Red-Black / SkipList): [${memKeys.join(', ')}]\n` +
          `L0 SSTABLES (${l0.length} overlapping runs): ${l0.map((r, i) => `SST0_${i}[${r.join(',')}]`).join('  ')}\n` +
          `L1 SSTABLE  (Sorted Non-Overlapping): [${l1.slice(0, 18).join(', ')}${l1.length > 18 ? ' ...' : ''}] (Total ${l1.length} keys)`;
        document.getElementById('lsm-sst-lbl').textContent = `${l0.length} / 1`;
        if (note) document.getElementById('lsm-probe-out').textContent = note;
      };

      renderLsm('Sequential WAL + MemTable absorbs burst writes without random 4KB page splits!');

      document.getElementById('lsm-put-btn').addEventListener('click', () => {
        for (let i = 0; i < 8; i++) memTable.set(Math.floor(rand() * 190) + 1, `v${i}`);
        if (memTable.size >= 10) {
          l0.push(Array.from(memTable.keys()).sort((a, b) => a - b));
          memTable = new Map();
          renderLsm(`MemTable flushed sequentially to new L0 SSTable! Total L0 files = ${l0.length}.`);
        } else {
          renderLsm('Inserted 8 random keys into RAM MemTable in O(log N) memory speed.');
        }
      });

      document.getElementById('lsm-compact-btn').addEventListener('click', () => {
        const merged = new Set(l1);
        l0.forEach((arr) => arr.forEach((k) => merged.add(k)));
        l0.length = 0;
        l1 = Array.from(merged).sort((a, b) => a - b);
        renderLsm(`Compaction Complete: Sorted-merge collapsed all L0 runs + tombstones cleanly into L1 (${l1.length} unique keys)!`);
      });

      document.getElementById('lsm-probe-btn').addEventListener('click', () => {
        const key = Math.floor(rand() * 220);
        const actuallyPresent = memTable.has(key) || l0.some((a) => a.includes(key)) || l1.includes(key);
        const bloomFalsePos = !actuallyPresent && (key % 79 === 0);
        renderLsm(
          actuallyPresent
            ? `Bloom Probe key=${key}: MAYBE PRESENT -> Binary Search SSTable HIT! (Zero wasted disk seeks on misses)`
            : bloomFalsePos
              ? `Bloom Probe key=${key}: Rare False Positive (1.2% probability) -> Checked SSTable, safely skipped!`
              : `Bloom Probe key=${key}: DEFINITELY NOT IN SET -> 0 Disk I/O Seeks Needed!`
        );
      });
      return true;
    }

    // 33 // Graph Neural Networks (2-Hop GCN), PageRank & Dijkstra/A* Race
    if (tab === 'graphgnn') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>33 // Graph Neural Message-Passing (GCN) &amp; PageRank Galaxy (Realm 70)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="gnn-hop-btn" class="btn btn-emerald btn-sm">Run 1-Hop Message Pass ▶</button>
              <button type="button" id="gnn-pr-btn" class="btn btn-outline btn-sm">Step PageRank Iteration</button>
              <button type="button" id="gnn-reset-btn" class="btn btn-ghost btn-sm">Reset Signals</button>
            </div>
          </div>
          <div class="wr-grid">
            <canvas id="gnn-canvas" width="460" height="220" style="width:100%;height:220px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
            <div>
              <div class="sim-row"><span>PageRank Damping (d)</span><strong id="gnn-d-lbl">0.85</strong></div>
              <input id="gnn-d-in" class="wr-slider" type="range" min="0.50" max="0.95" step="0.05" value="0.85" />
              <div id="gnn-ranks-out" class="sql-editor" style="min-height:118px;margin-top:8px;white-space:pre-wrap"></div>
            </div>
          </div>
        </div>`;

      const names = ['AuthCore', 'GA4_Mart', 'Synthea_DM', 'HDFC_Score', 'MIS_Close', 'PowerBI_RLS', 'Fraud_ML'];
      const edges = [[0, 1], [1, 2], [1, 5], [2, 5], [3, 4], [3, 6], [4, 5], [5, 6], [0, 3]];
      let features = [0.95, 0.3, 0.1, 0.85, 0.2, 0.1, 0.05];
      let ranks = Array(7).fill(1 / 7);
      let hopCount = 0;

      const drawGraph = () => {
        const c = document.getElementById('gnn-canvas');
        const ctx = fitRetinaCanvas(c, 460, 220);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);

        const pos = names.map((_, i) => {
          const ang = (i / names.length) * Math.PI * 2 - 0.4;
          return { x: w * 0.5 + Math.cos(ang) * (w * 0.34), y: h * 0.5 + Math.sin(ang) * (h * 0.34) };
        });

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.4;
        edges.forEach(([u, v]) => {
          ctx.beginPath(); ctx.moveTo(pos[u].x, pos[u].y); ctx.lineTo(pos[v].x, pos[v].y); ctx.stroke();
        });

        pos.forEach((p, i) => {
          const rad = 14 + ranks[i] * 55;
          ctx.fillStyle = features[i] > 0.55 ? '#10b981' : features[i] > 0.32 ? '#22d3ee' : '#334155';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.font = '10px IBM Plex Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(names[i], p.x, p.y - rad - 5);
          ctx.fillText(features[i].toFixed(2), p.x, p.y + 3);
        });

        const sorted = names.map((nm, i) => ({ nm, pr: ranks[i], f: features[i] })).sort((a, b) => b.pr - a.pr);
        document.getElementById('gnn-ranks-out').textContent =
          `GCN Message Hops: ${hopCount}\nNODE         | PAGERANK | GCN H_i\n` +
          sorted.map((x) => `${x.nm.padEnd(12)} | ${(x.pr * 100).toFixed(1).padStart(6)}%  | ${x.f.toFixed(3)}`).join('\n');
      };

      drawGraph();

      document.getElementById('gnn-hop-btn').addEventListener('click', () => {
        // Normalized D^-1/2 A D^-1/2 ReLU propagation
        const deg = Array(7).fill(1); // self-loop included
        edges.forEach(([u, v]) => { deg[u] += 1; deg[v] += 1; });
        const nextF = features.map((f, i) => f / deg[i]);
        edges.forEach(([u, v]) => {
          const norm = 1 / Math.sqrt(deg[u] * deg[v]);
          nextF[u] += features[v] * norm;
          nextF[v] += features[u] * norm;
        });
        features = nextF.map((x) => Math.max(0, Math.min(1, x * 0.72)));
        hopCount += 1;
        drawGraph();
      });

      document.getElementById('gnn-pr-btn').addEventListener('click', () => {
        const d = parseFloat(document.getElementById('gnn-d-in').value) || 0.85;
        document.getElementById('gnn-d-lbl').textContent = d.toFixed(2);
        const deg = Array(7).fill(0);
        edges.forEach(([u, v]) => { deg[u] += 1; deg[v] += 1; });
        const nextR = Array(7).fill((1 - d) / 7);
        edges.forEach(([u, v]) => {
          nextR[u] += d * (ranks[v] / (deg[v] || 1));
          nextR[v] += d * (ranks[u] / (deg[u] || 1));
        });
        const sumR = nextR.reduce((a, b) => a + b, 0) || 1;
        ranks = nextR.map((r) => r / sumR);
        drawGraph();
      });

      document.getElementById('gnn-d-in').addEventListener('input', (e) => {
        document.getElementById('gnn-d-lbl').textContent = parseFloat(e.target.value).toFixed(2);
      });

      document.getElementById('gnn-reset-btn').addEventListener('click', () => {
        features = [0.95, 0.3, 0.1, 0.85, 0.2, 0.1, 0.05];
        ranks = Array(7).fill(1 / 7);
        hopCount = 0;
        drawGraph();
      });
      return true;
    }

    // 34 // Transformer Self-Attention Matrix, RoPE Phase & KV-Cache Calculator
    if (tab === 'attentionviz') {
      const tokens = ['SELECT', 'net_margin', 'FROM', 'fct_mis', 'WHERE', 'audit', '=', 'PASS'];
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>34 // Transformer Self-Attention (Softmax(QKᵀ/√dk)), RoPE &amp; KV-Cache (Realm 71)</strong>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <label style="font-size:0.74rem;color:var(--muted)">Head:
                <select id="att-head-sel" class="gm-select">
                  <option value="syntax">Head 1 (SQL Syntax Binding)</option>
                  <option value="causal">Head 2 (Strict Causal Mask)</option>
                  <option value="rope">Head 3 (RoPE Long-Context Decay)</option>
                </select>
              </label>
              <label style="font-size:0.74rem;color:var(--muted)">Temp τ: <strong id="att-temp-lbl">1.0</strong>
                <input id="att-temp-in" type="range" min="0.3" max="2.5" step="0.1" value="1.0" style="width:90px" />
              </label>
            </div>
          </div>
          <div class="wr-grid">
            <canvas id="att-canvas" width="380" height="230" style="width:100%;height:230px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
            <div>
              <div class="sim-row"><span>Context Length L (KV-Cache Scaling)</span><strong id="kv-len-lbl">8,192 tok</strong></div>
              <input id="kv-len-in" class="wr-slider" type="range" min="1024" max="131072" step="1024" value="8192" />
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>FP16 KV-Cache VRAM (32L, 8KVH, 128d)</span><strong id="kv-fp16-lbl">1.00 GB</strong></div>
                <div class="wr-kpi"><span>INT8 / FP8 Quantized KV</span><strong id="kv-int8-lbl">0.50 GB (50% cut)</strong></div>
              </div>
              <p id="att-hover-note" style="font-family:var(--mono);font-size:0.73rem;color:#22d3ee;margin-top:8px">Softmax Attention weights sum strictly to 1.00 across every token row.</p>
            </div>
          </div>
        </div>`;

      const drawAttention = () => {
        const mode = document.getElementById('att-head-sel').value;
        const temp = parseFloat(document.getElementById('att-temp-in').value) || 1.0;
        document.getElementById('att-temp-lbl').textContent = temp.toFixed(1);
        const L = parseInt(document.getElementById('kv-len-in').value, 10) || 8192;
        document.getElementById('kv-len-lbl').textContent = `${L.toLocaleString()} tok`;
        // KV Bytes = 2 (K+V) * L * 32 layers * 8 kv_heads * 128 head_dim * 2 bytes
        const gbFp16 = (2 * L * 32 * 8 * 128 * 2) / (1024 ** 3);
        document.getElementById('kv-fp16-lbl').textContent = `${gbFp16.toFixed(2)} GB`;
        document.getElementById('kv-int8-lbl').textContent = `${(gbFp16 * 0.5).toFixed(2)} GB (50% cut)`;

        const n = tokens.length;
        const mat = Array.from({ length: n }, () => Array(n).fill(0));
        for (let r = 0; r < n; r++) {
          const logits = [];
          for (let c = 0; c < n; c++) {
            if ((mode === 'causal' || mode === 'rope') && c > r) {
              logits.push(-1e9);
              continue;
            }
            let score = 0.4 * Math.cos((r - c) * 0.9);
            if (mode === 'syntax' && ((r === 1 && c === 3) || (r === 5 && c === 7) || (r === 2 && c === 0))) score += 2.6;
            if (mode === 'rope') score += 2.2 * Math.exp(-Math.abs(r - c) * 0.45);
            if (r === c) score += 1.1;
            logits.push(score / temp);
          }
          const maxL = Math.max(...logits);
          const exps = logits.map((v) => (v < -1e6 ? 0 : Math.exp(v - maxL)));
          const sumE = exps.reduce((a, b) => a + b, 0) || 1;
          for (let c = 0; c < n; c++) mat[r][c] = exps[c] / sumE;
        }

        const canvas = document.getElementById('att-canvas');
        const ctx = fitRetinaCanvas(canvas, 380, 230);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        ctx.clearRect(0, 0, w, h);
        const padL = 74, padT = 22;
        const cell = Math.min((w - padL - 12) / n, (h - padT - 10) / n);
        ctx.font = '9px IBM Plex Mono, monospace';
        for (let r = 0; r < n; r++) {
          ctx.fillStyle = '#94a3b8';
          ctx.textAlign = 'right';
          ctx.fillText(tokens[r], padL - 6, padT + r * cell + cell * 0.65);
          for (let c = 0; c < n; c++) {
            const p = mat[r][c];
            ctx.fillStyle = `rgba(16, 185, 129, ${(0.06 + p * 0.94).toFixed(2)})`;
            ctx.fillRect(padL + c * cell, padT + r * cell, cell - 2, cell - 2);
            if (p > 0.28) {
              ctx.fillStyle = '#042f2e';
              ctx.textAlign = 'center';
              ctx.fillText(p.toFixed(2).slice(1), padL + c * cell + cell * 0.45, padT + r * cell + cell * 0.62);
            }
          }
        }
      };

      drawAttention();
      document.getElementById('att-head-sel').addEventListener('change', drawAttention);
      document.getElementById('att-temp-in').addEventListener('input', drawAttention);
      document.getElementById('kv-len-in').addEventListener('input', drawAttention);
      return true;
    }

    // 35 // Diffusion Denoising Trajectory & Latent Manifold (DDPM Reverse SDE)
    if (tab === 'diffusionlab') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>35 // DDPM Reverse-Diffusion Score Trajectory &amp; Cosine Noise Schedule (Realm 72)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="diff-play-btn" class="btn btn-emerald btn-sm">▶ Play Denoise (T=40 -> 0)</button>
              <button type="button" id="diff-reset-btn" class="btn btn-outline btn-sm">Re-Sample Pure Noise z_T</button>
            </div>
          </div>
          <div class="sim-row"><span>Denoising Step (t = 40 Pure Noise -> t = 0 Clean Manifold)</span><strong id="diff-step-lbl">t = 40</strong></div>
          <input id="diff-step-in" class="wr-slider" type="range" min="0" max="40" step="1" value="40" />
          <canvas id="diff-canvas" width="760" height="215" style="width:100%;height:215px;margin-top:8px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.92)"></canvas>
        </div>`;

      const N = 220;
      const rand = makePRNG(7200);
      // Clean two-moon / ring target manifold vs Gaussian noise endpoints
      const clean = [];
      const noise = [];
      for (let i = 0; i < N; i++) {
        const ang = (i / N) * Math.PI * 2;
        const r = i % 2 === 0 ? 74 : 34;
        clean.push({ x: Math.cos(ang) * r + (rand() - 0.5) * 4, y: Math.sin(ang) * r + (rand() - 0.5) * 4, grp: i % 2 });
        // Box-Muller noise
        const u1 = Math.max(1e-6, rand()), u2 = rand();
        const mag = Math.sqrt(-2 * Math.log(u1)) * 55;
        noise.push({ x: mag * Math.cos(2 * Math.PI * u2), y: mag * Math.sin(2 * Math.PI * u2) });
      }

      let rafId = 0;
      const drawStep = (stepT) => {
        document.getElementById('diff-step-lbl').textContent = `t = ${stepT} (alpha_bar = ${Math.cos((stepT / 40) * Math.PI * 0.48).toFixed(3)})`;
        const c = document.getElementById('diff-canvas');
        const ctx = fitRetinaCanvas(c, 760, 215);
        if (!ctx) return;
        const w = ctx.__cssW, h = ctx.__cssH;
        const cx = w * 0.5, cy = h * 0.5;
        ctx.clearRect(0, 0, w, h);

        // Cosine noise schedule alpha_bar
        const s = stepT / 40;
        const alphaBar = Math.pow(Math.cos(((s + 0.008) / 1.008) * Math.PI * 0.5), 2);
        const signalW = Math.sqrt(alphaBar);
        const noiseW = Math.sqrt(1 - alphaBar);

        for (let i = 0; i < N; i++) {
          const px = cx + clean[i].x * signalW + noise[i].x * noiseW;
          const py = cy + clean[i].y * signalW + noise[i].y * noiseW;
          ctx.fillStyle = clean[i].grp === 0 ? '#10b981' : '#22d3ee';
          ctx.beginPath();
          ctx.arc(px, py, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawStep(40);
      const stepInput = document.getElementById('diff-step-in');
      stepInput.addEventListener('input', () => drawStep(parseInt(stepInput.value, 10)));

      document.getElementById('diff-play-btn').addEventListener('click', () => {
        cancelAnimationFrame(rafId);
        let tVal = 40;
        const ms = getMotionScale();
        if (ms === 0) {
          stepInput.value = '0';
          drawStep(0);
          return;
        }
        const tick = () => {
          tVal -= 1;
          stepInput.value = String(tVal);
          drawStep(tVal);
          if (tVal > 0) rafId = setTimeout(() => requestAnimationFrame(tick), 45);
        };
        rafId = requestAnimationFrame(tick);
      });
      registerWarRoomCleanup(() => { cancelAnimationFrame(rafId); clearTimeout(rafId); });

      document.getElementById('diff-reset-btn').addEventListener('click', () => {
        stepInput.value = '40';
        drawStep(40);
      });
      return true;
    }

    return false;
  }

  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleComputeCoreTabs);
}
