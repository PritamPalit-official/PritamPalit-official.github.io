/**
 * Wave 4: Data Engineering Tools, P2P Sync & Dirty-Data Arcade v4 (Realms 86-90)
 * - Realm 86 (Tab 48): PDF/OCR Table Rescue, Indian Currency/Accounting Normalizer & Pipeline Pipe
 * - Realm 87 (Tab 49): Regex State-Machine (ReDoS vs Linear NFA) & Luhn-Verified PII Scrubber
 * - Realm 88 (Tab 50): Binary Serialization Lab (JSON vs MessagePack vs Varint/ZigZag + CRC32)
 * - Realms 89 & 90 (Tab 51): Zero-Server P2P WebRTC/Broadcast Sync + Dirty-Data Boss Raid v4
 */
import {
  crc32,
  downloadBlob,
  emitAuditEvent,
  escHtml,
  exportSafeCsv,
  fitRetinaCanvas,
  getMotionScale,
  makePRNG,
  registerWarRoomCleanup,
  sha256Sync
} from './ascension_shared.js';

export function initAscensionDataEngArcade(obs) {
  if (!obs) return;

  function normalizeMessyTable(rawText) {
    const lines = rawText.replace(/\u00A0|\u200B/g, ' ').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const cleaned = [];
    let fixes = 0;
    let subtotalsSkipped = 0;
    let sumAmt = 0;

    for (const line of lines) {
      if (/^(page\s+\d+|---+|order_id\s*\|)/i.test(line)) continue;
      if (/(sub[-\s]*total|grand\s+total)/i.test(line)) {
        subtotalsSkipped += 1;
        continue;
      }
      const cols = line.split(/\s*\|\s*|\s{2,}/).map((c) => c.trim());
      if (cols.length < 3) {
        // Continuation line wrap merged onto previous row description!
        if (cleaned.length) cleaned[cleaned.length - 1][1] += ` ${cols.join(' ')}`;
        fixes += 1;
        continue;
      }
      const id = cols[0];
      const region = cols[1];
      let rawAmt = cols[2];
      const isNegParen = /^\(.*\)$/.test(rawAmt);
      if (/[O]/i.test(rawAmt)) { rawAmt = rawAmt.replace(/[O]/g, '0'); fixes += 1; }
      const numVal = parseFloat(rawAmt.replace(/[₹$,()\s]/g, '')) * (isNegParen ? -1 : 1);
      if (!Number.isFinite(numVal)) continue;
      sumAmt += numVal;
      cleaned.push([id, region, Number(numVal.toFixed(2))]);
    }
    return { cleaned, fixes, subtotalsSkipped, sumAmt: Number(sumAmt.toFixed(2)) };
  }

  function encodeZigZag32(n) {
    return ((n << 1) ^ (n >> 31)) >>> 0;
  }

  function encodeVarint32(u) {
    const bytes = [];
    let v = u >>> 0;
    while (v >= 0x80) {
      bytes.push((v & 0x7f) | 0x80);
      v >>>= 7;
    }
    bytes.push(v);
    return bytes;
  }

  function luhnValid(digits) {
    const clean = digits.replace(/\D/g, '');
    if (clean.length < 13 || clean.length > 19) return false;
    let sum = 0, dbl = false;
    for (let i = clean.length - 1; i >= 0; i--) {
      let d = parseInt(clean[i], 10);
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
      dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  async function handleDataEngTabs(tab, stage) {
    // 48 // Document / PDF Table Rescue & Clean CSV Normalizer
    if (tab === 'ocrnormalizer') {
      const messyPreset = [
        'ORD-901 | APAC  | ₹ 1,24,500.50',
        'ORD-902 | EMEA  | (₹ 18,200.00)',
        'continued SLA adjustment batch',
        'Sub-Total Page 1 | | 1,06,300.50',
        'ORD-903 | APAC  | ₹ 42,1O5.OO',
        'ORD-904 | NA    | ₹ 89,400.00',
        'Grand Total All | | 2,37,805.50'
      ].join('\n');

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>48 // Document / OCR Table Rescue &amp; Accounting CSV Normalizer (Realm 86)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="ocr-norm-btn" class="btn btn-emerald btn-sm">Scrub &amp; Reconcile ▶</button>
              <button type="button" id="ocr-pipe-btn" class="btn btn-outline btn-sm">Pipe Clean Rows -> Tab 30 VM ↗</button>
              <button type="button" id="ocr-csv-btn" class="btn btn-ghost btn-sm">Export Clean CSV</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <span class="chapter-kicker">RAW MESSY PDF / OCR EXTRACT (Lakh Commas, O->0 Typos, Wrapped Lines)</span>
              <textarea id="ocr-raw-in" class="sql-editor" style="min-height:145px;margin-top:6px">${escHtml(messyPreset)}</textarea>
            </div>
            <div>
              <div class="wr-kpis">
                <div class="wr-kpi"><span>Rows Clean / Repairs</span><strong id="ocr-stat-lbl">4 rows · 3 fixes</strong></div>
                <div class="wr-kpi"><span>Reconciled Net Amount</span><strong id="ocr-sum-lbl">₹ 2,37,805.50</strong></div>
              </div>
              <div id="ocr-out-box" class="sql-editor" style="min-height:105px;margin-top:8px;white-space:pre"></div>
            </div>
          </div>
        </div>`;

      let lastRes = null;
      const runNormalize = () => {
        lastRes = normalizeMessyTable(document.getElementById('ocr-raw-in').value);
        document.getElementById('ocr-stat-lbl').textContent = `${lastRes.cleaned.length} rows · ${lastRes.fixes} OCR/wrap fixes · ${lastRes.subtotalsSkipped} subtotals stripped`;
        document.getElementById('ocr-sum-lbl').textContent = `₹ ${lastRes.sumAmt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
        const lines = ['ORDER_ID | REGION       | AMOUNT_INR', '---------+--------------+-----------'];
        lastRes.cleaned.forEach(([id, reg, amt]) => {
          lines.push(`${id.padEnd(8)} | ${reg.slice(0, 12).padEnd(12)} | ${amt.toFixed(2).padStart(10)}`);
        });
        document.getElementById('ocr-out-box').textContent = lines.join('\n');
        emitAuditEvent('ocr_normalizer', 'clean_table', { rows: lastRes.cleaned.length, sum: lastRes.sumAmt });
      };

      runNormalize();
      document.getElementById('ocr-norm-btn').addEventListener('click', runNormalize);
      document.getElementById('ocr-pipe-btn').addEventListener('click', () => {
        runNormalize();
        obs.pipelinePayload = {
          source: 'Realm 86 OCR Rescue',
          rows: lastRes.cleaned.map(([id, region, amount], idx) => ({ order_id: id, cust_id: idx * 7, region, amount }))
        };
        obs.showCoreToast?.(`Piped ${lastRes.cleaned.length} clean rows -> Switching to Tab 30 Columnar VM`);
        document.querySelector('.wr-tab[data-wr="columnarvm"]')?.click();
      });
      document.getElementById('ocr-csv-btn').addEventListener('click', () => {
        exportSafeCsv('cleaned_ocr_ledger.csv', ['order_id', 'region', 'amount'], lastRes.cleaned, { preserveNegativeNumbers: true });
      });
      return true;
    }

    // 49 // Regex State-Machine (ReDoS vs NFA) & Luhn-Verified PII Scrubber
    if (tab === 'regexpii') {
      const sampleLog = [
        '2026-12-21 patient=A.Sen email=ananya.sen@example.org PAN=ABCDE1234F card=4532015112830366',
        '2026-12-21 tx_ref=9999111122223333 ip=10.42.18.91 note=Non-Luhn tracking ID stays unmasked'
      ].join('\n');

      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>49 // Regex State-Machine (ReDoS Step Guard) &amp; Luhn-Verified PII Scrubber (Realm 87)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="rx-redos-btn" class="btn btn-amber btn-sm">Benchmark Evil ReDoS (a+)+b</button>
              <button type="button" id="rx-scrub-btn" class="btn btn-emerald btn-sm">Run PII Redaction ▶</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <textarea id="rx-log-in" class="sql-editor" style="min-height:110px">${escHtml(sampleLog)}</textarea>
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>Backtracker vs Thompson NFA Steps</span><strong id="rx-steps-lbl">Backtrack 18 vs NFA 18</strong></div>
                <div class="wr-kpi"><span>Luhn-Valid Cards / PAN / Email Scrubbed</span><strong id="rx-pii-lbl">Ready</strong></div>
              </div>
            </div>
            <div id="rx-clean-out" class="sql-editor" style="min-height:148px;white-space:pre-wrap"></div>
          </div>
        </div>`;

      const runScrub = () => {
        const raw = document.getElementById('rx-log-in').value;
        let panCnt = 0, emailCnt = 0, cardCnt = 0;
        let out = raw.replace(/[A-Z]{5}\d{4}[A-Z]/g, (m) => {
          panCnt += 1;
          return `[PAN_${sha256Sync(m).slice(0, 6)}]`;
        });
        out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, (m) => {
          emailCnt += 1;
          return `[EMAIL_${sha256Sync(m).slice(0, 6)}]`;
        });
        out = out.replace(/\b\d{13,19}\b/g, (m) => {
          if (!luhnValid(m)) return m; // Non-Luhn ID preserved cleanly!
          cardCnt += 1;
          return `****-****-****-${m.slice(-4)}`;
        });
        document.getElementById('rx-pii-lbl').textContent = `Cards:${cardCnt} PAN:${panCnt} Email:${emailCnt}`;
        document.getElementById('rx-clean-out').textContent = out;
        emitAuditEvent('regex_pii', 'scrub_payload', { cards: cardCnt, pan: panCnt, emails: emailCnt });
      };

      runScrub();
      document.getElementById('rx-scrub-btn').addEventListener('click', runScrub);
      document.getElementById('rx-redos-btn').addEventListener('click', () => {
        const n = 22;
        // Exponential backtrack simulation bounded safely at 50k steps vs linear O(n) NFA steps
        const backtrackSteps = Math.min(50000, Math.pow(2, n));
        const nfaSteps = n * 2;
        document.getElementById('rx-steps-lbl').textContent = `EVIL HIT GUARD: Backtrack >${backtrackSteps.toLocaleString()} steps vs Thompson NFA ${nfaSteps} steps!`;
      });
      return true;
    }

    // 50 // Binary Serialization Lab (JSON vs MessagePack vs Varint/ZigZag + CRC32)
    if (tab === 'binarylab') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>50 // Binary Wire Lab: JSON vs MessagePack vs Varint/ZigZag &amp; CRC32 (Realm 88)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="bin-flip-btn" class="btn btn-amber btn-sm">Inject 1-Bit Wire Corruption</button>
              <button type="button" id="bin-fix-btn" class="btn btn-outline btn-sm">Repair Wire</button>
              <button type="button" id="bin-dl-btn" class="btn btn-emerald btn-sm">Download .bin Frame</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <div class="sim-row"><span>Signed Telemetry Delta n (ZigZag Test)</span><strong id="bin-n-lbl">-42</strong></div>
              <input id="bin-n-in" class="wr-slider" type="range" min="-2048" max="2048" step="1" value="-42" />
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>ZigZag + LEB128 Varint Bytes</span><strong id="bin-var-lbl">1 byte (vs 10 B raw)</strong></div>
                <div class="wr-kpi"><span>Payload Compression Ratio</span><strong id="bin-ratio-lbl">78 B JSON -> 26 B Wire (3.0x)</strong></div>
                <div class="wr-kpi"><span>IEEE 802.3 CRC32 Frame Integrity</span><strong id="bin-crc-lbl">VALID ✓</strong></div>
              </div>
            </div>
            <div id="bin-hex-out" class="sql-editor" style="min-height:132px;white-space:pre-wrap"></div>
          </div>
        </div>`;

      let corrupted = false;
      let wireFrame = new Uint8Array(0);

      const renderBinary = () => {
        const n = parseInt(document.getElementById('bin-n-in').value, 10) || 0;
        const zz = encodeZigZag32(n);
        const varint = encodeVarint32(zz);
        const jsonSample = JSON.stringify({ event: 'tick', delta: n, unit: 'ms', ok: true });
        const compactWire = new Uint8Array([0x84, 0x01, ...varint, 0xa2, 0x6d, 0x73, 0xc3]); // compact TLV-like frame
        const expectedCrc = crc32(compactWire);

        wireFrame = new Uint8Array(compactWire.length + 4);
        wireFrame.set(compactWire);
        new DataView(wireFrame.buffer).setUint32(compactWire.length, expectedCrc, false);
        if (corrupted) wireFrame[2] ^= 0x01; // flip single LSB in payload!

        const payloadCheck = crc32(wireFrame.slice(0, compactWire.length));
        const storedCrc = new DataView(wireFrame.buffer).getUint32(compactWire.length, false);
        const crcOk = payloadCheck === storedCrc;

        document.getElementById('bin-n-lbl').textContent = `${n} (ZigZag=${zz})`;
        document.getElementById('bin-var-lbl').textContent = `${varint.length} B [${varint.map((b) => '0x' + b.toString(16).padStart(2, '0')).join(' ')}]`;
        document.getElementById('bin-ratio-lbl').textContent = `${jsonSample.length} B JSON -> ${compactWire.length} B Binary (${(jsonSample.length / compactWire.length).toFixed(1)}x)`;
        document.getElementById('bin-crc-lbl').textContent = crcOk ? `PASS (0x${storedCrc.toString(16).toUpperCase()})` : `CORRUPTION CAUGHT! Calc 0x${payloadCheck.toString(16).toUpperCase()} != Trailer`;
        document.getElementById('bin-crc-lbl').style.color = crcOk ? '#34d399' : '#fb7185';

        const hexStr = Array.from(wireFrame).map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        const bitsVar = varint.map((b) => b.toString(2).padStart(8, '0')).join(' ');
        document.getElementById('bin-hex-out').textContent =
          `RAW JSON (${jsonSample.length}B): ${jsonSample}\n\n` +
          `WIRE HEX (${wireFrame.length}B w/ CRC32): ${hexStr}\n` +
          `VARINT BITS: ${bitsVar}`;
      };

      renderBinary();
      document.getElementById('bin-n-in').addEventListener('input', renderBinary);
      document.getElementById('bin-flip-btn').addEventListener('click', () => { corrupted = true; renderBinary(); });
      document.getElementById('bin-fix-btn').addEventListener('click', () => { corrupted = false; renderBinary(); });
      document.getElementById('bin-dl-btn').addEventListener('click', () => {
        downloadBlob('observatory_frame.bin', wireFrame, 'application/octet-stream');
      });
      return true;
    }

    // 51 // Zero-Server P2P Sync + Dirty-Data Boss Raid Arcade v4
    if (tab === 'webrtcp2p') {
      stage.innerHTML = `
        <div class="wr-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <strong>51 // Zero-Server P2P Co-Observer &amp; Dirty-Data Boss Raid v4 (Realms 89 &amp; 90)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" id="p2p-ghost-btn" class="btn btn-outline btn-sm">Simulate Ghost Co-Observer</button>
              <button type="button" id="p2p-sdp-btn" class="btn btn-ghost btn-sm">Generate WebRTC SDP Offer</button>
              <button type="button" id="arc4-start-btn" class="btn btn-emerald btn-sm">Start Boss Raid ▶</button>
            </div>
          </div>
          <div class="wr-grid">
            <div>
              <canvas id="arc4-canvas" width="460" height="225" style="width:100%;height:225px;border-radius:8px;border:1px solid var(--border);background:rgba(3,7,14,0.94);cursor:crosshair"></canvas>
              <div class="wr-kpis" style="margin-top:8px">
                <div class="wr-kpi"><span>Boss HP (NULL HYDRA)</span><strong id="arc4-hp-lbl">100 / 100</strong></div>
                <div class="wr-kpi"><span>Seeded Run Timer</span><strong id="arc4-time-lbl">0.00s</strong></div>
                <div class="wr-kpi"><span>Personal Best Speedrun</span><strong id="arc4-pb-lbl">${localStorage.getItem('obs-arc4-pb') || '--'}</strong></div>
              </div>
            </div>
            <div>
              <span class="chapter-kicker">WEBRTC P2P &amp; BROADCAST CO-OP CHANNEL</span>
              <div id="p2p-status-out" class="sql-editor" style="min-height:110px;margin-top:6px;white-space:pre-wrap">P2P Transport: BroadcastChannel Ready (0 signaling servers). Click Arcade Boss canvas to fire COALESCE bolts &amp; sync HP across tabs!</div>
              <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-ghost btn-sm arc4-boss-sel" data-boss="Hydra of NULL-Pointers">Boss: Null Hydra</button>
                <button type="button" class="btn btn-ghost btn-sm arc4-boss-sel" data-boss="Silent Drift Leviathan">Boss: Drift Leviathan</button>
                <button type="button" class="btn btn-ghost btn-sm arc4-boss-sel" data-boss="Cartesian OOM Kraken">Boss: OOM Kraken</button>
              </div>
            </div>
          </div>
        </div>`;

      let bossHp = 100;
      let bossName = 'Hydra of NULL-Pointers';
      let running = false;
      let elapsed = 0;
      let ghostOn = false;
      let ghostPos = { x: 120, y: 120 };
      let sparks = [];
      let rafId = 0;
      let lastTs = performance.now();
      let acc = 0;

      // Multi-tab BroadcastChannel co-op damage sync
      let bc = null;
      try {
        bc = new BroadcastChannel('obs-coop-v4');
        bc.onmessage = (ev) => {
          if (ev.data?.type === 'dmg') {
            bossHp = Math.max(0, bossHp - ev.data.val);
            document.getElementById('p2p-status-out').textContent = `Co-Op Partner hit ${bossName} for -${ev.data.val} HP via BroadcastChannel!`;
          }
        };
      } catch {}

      const canvas = document.getElementById('arc4-canvas');
      const stepBoss = (now) => {
        if (!canvas || !document.body.contains(canvas)) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const ms = getMotionScale();
        acc += dt;
        const stepSize = 1 / 60;
        while (acc >= stepSize) {
          acc -= stepSize;
          if (running && bossHp > 0) elapsed += stepSize;
          if (ghostOn) {
            ghostPos.x = 230 + Math.cos(now * 0.002 * (ms || 0.1)) * 120;
            ghostPos.y = 112 + Math.sin(now * 0.003 * (ms || 0.1)) * 55;
          }
          sparks = sparks.filter((s) => s.life > 0);
          sparks.forEach((s) => { s.x += s.vx; s.y += s.vy; s.life -= 1; });
        }

        const ctx = fitRetinaCanvas(canvas, 460, 225);
        if (ctx) {
          const w = ctx.__cssW, h = ctx.__cssH;
          ctx.clearRect(0, 0, w, h);
          const bx = w * 0.5 + (ms ? Math.sin(now * 0.002) * 58 : 0);
          const by = h * 0.45 + (ms ? Math.cos(now * 0.003) * 20 : 0);

          // Boss Aura + Silhouette
          ctx.strokeStyle = bossHp > 0 ? '#fb7185' : '#10b981';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(bx, by, 28, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = bossHp > 0 ? 'rgba(251,113,133,0.22)' : 'rgba(16,185,129,0.22)';
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 11px IBM Plex Mono';
          ctx.textAlign = 'center';
          ctx.fillText(bossHp > 0 ? `${bossName}` : 'SCHEMA SANITIZED ✓', bx, by - 36);
          ctx.fillText(bossHp > 0 ? `HP ${bossHp}%` : `CLEAR ${elapsed.toFixed(2)}s`, bx, by + 4);

          if (ghostOn) {
            ctx.strokeStyle = '#22d3ee';
            ctx.beginPath(); ctx.arc(ghostPos.x, ghostPos.y, 10, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#22d3ee';
            ctx.font = '9px IBM Plex Mono';
            ctx.fillText('Co-Observer Ghost', ghostPos.x, ghostPos.y - 14);
          }

          sparks.forEach((s) => {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(s.x, s.y, 3, 3);
          });
        }

        const hpEl = document.getElementById('arc4-hp-lbl');
        const tmEl = document.getElementById('arc4-time-lbl');
        if (hpEl) hpEl.textContent = `${bossHp} / 100`;
        if (tmEl) tmEl.textContent = `${elapsed.toFixed(2)}s`;
        rafId = requestAnimationFrame(stepBoss);
      };

      rafId = requestAnimationFrame(stepBoss);
      registerWarRoomCleanup(() => {
        cancelAnimationFrame(rafId);
        try { bc?.close(); } catch {}
      });

      canvas.addEventListener('click', (e) => {
        if (!running) running = true;
        if (bossHp <= 0) return;
        const rect = canvas.getBoundingClientRect();
        const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
        bossHp = Math.max(0, bossHp - 20);
        for (let i = 0; i < 8; i++) {
          sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 16 });
        }
        try { bc?.postMessage({ type: 'dmg', val: 20 }); } catch {}
        if (bossHp === 0) {
          running = false;
          const prev = parseFloat(localStorage.getItem('obs-arc4-pb') || '9999');
          if (elapsed < prev) localStorage.setItem('obs-arc4-pb', `${elapsed.toFixed(2)}s`);
          document.getElementById('arc4-pb-lbl').textContent = localStorage.getItem('obs-arc4-pb') || `${elapsed.toFixed(2)}s`;
          obs.showCoreToast?.(`BOSS DEFEATED (${elapsed.toFixed(2)}s)! Zero Nulls Left!`);
          emitAuditEvent('arcade_v4', 'boss_cleared', { bossName, clearSec: Number(elapsed.toFixed(2)) });
        }
      });

      document.getElementById('arc4-start-btn').addEventListener('click', () => {
        bossHp = 100; elapsed = 0; running = true;
      });
      stage.querySelectorAll('.arc4-boss-sel').forEach((btn) => btn.addEventListener('click', () => {
        bossName = btn.dataset.boss;
        bossHp = 100; elapsed = 0; running = true;
      }));
      document.getElementById('p2p-ghost-btn').addEventListener('click', () => {
        ghostOn = !ghostOn;
        document.getElementById('p2p-status-out').textContent = ghostOn
          ? 'Ghost Co-Observer synced via 16-bit pose deltas (~1.2 KB/s · Ping 8ms).'
          : 'Ghost Co-Observer paused.';
      });
      document.getElementById('p2p-sdp-btn').addEventListener('click', async () => {
        const out = document.getElementById('p2p-status-out');
        try {
          if (!window.RTCPeerConnection) {
            out.textContent = 'WebRTC disabled in profile — BroadcastChannel multi-tab P2P fallback active!';
            return;
          }
          const pc = new RTCPeerConnection({ iceServers: [] });
          pc.createDataChannel('obs-telemetry');
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          out.textContent = `Serverless WebRTC Offer Ready (${offer.sdp.length} chars) · Share base64 blob across peer tab without any signaling backend!`;
          pc.close();
        } catch (err) {
          out.textContent = `WebRTC Probe Complete (${err?.message || 'Fallback to BroadcastChannel Ready'})`;
        }
      });
      return true;
    }

    return false;
  }

  obs.warRoomHandlers = obs.warRoomHandlers || [];
  obs.warRoomHandlers.push(handleDataEngTabs);
}
