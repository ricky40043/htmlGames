'use strict';

/*
 * 第 2 冊第 8 章專屬舞台動畫（Part 2：序章 ～ 第 5 章剩餘 8 個場景）
 * 每個步驟皆隨旁白即時進場、發光、傳送封包或展示真實 API／協定／佇列拓樸。
 */
(() => {
  const SC = (window.EMAIL_CUSTOM_SCENES = window.EMAIL_CUSTOM_SCENES || {});
  const grp = (S, id, x, y, w, h, label, cls = '') =>
    S.el(id, x, y, w, h, label ? `<div class="gl">${label}</div>` : '', 'em-grp ' + cls);
  const queueBox = (S, id, x, y, w, h, label, cls = '') =>
    S.el(id, x, y, w, h,
      `<span class="qt">${label}</span><span class="qenvs"><span class="qe"></span><span class="qe"></span><span class="qe"></span></span>`,
      'em-q ' + cls);
  const banner = (S, id, x, y, w, html, cls = '') =>
    S.el(id, x, y, w, null, html, 'em-banner ' + cls);

  Object.assign(SC, {
    /* ==================== 序章：這堂課要設計什麼？（無方格電影級物理劇場） ==================== */
    brief: {
      steps: [
        {
          init: S => {
            // 無方格純插畫：左邊寄件者小人、中間雲端中心、右邊收件者手機
            S.el('th_sender', 90, 215, 130, 175,
              `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                 <svg viewBox="0 0 80 96" width="84" height="100" fill="none">
                   <circle cx="40" cy="24" r="15" stroke="#22d3ee" stroke-width="3.2" fill="rgba(34,211,238,.16)"/>
                   <path d="M14 82c0-16 11-26 26-26s26 10 26 26" stroke="#22d3ee" stroke-width="3.2" stroke-linecap="round" fill="rgba(34,211,238,.12)"/>
                   <rect x="48" y="48" width="26" height="18" rx="3" fill="#0e1e2e" stroke="#fbbf24" stroke-width="2.4"/>
                   <path d="m50 50 11 8 11-8" stroke="#fbbf24" stroke-width="2"/>
                 </svg>
                 <div style="font-size:17px;font-weight:800;color:#e6edf3">寄件者</div>
                 <div style="font-size:12.5px;color:#9fb0c0">附合約的信</div>
               </div>`);
          },
          cues: [
            { on: '按下寄送', do: S => {
              S.el('th_cloud', 500, 195, 250, 195,
                `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                   <svg viewBox="0 0 140 100" width="144" height="104" fill="none">
                     <path d="M36 82h72a22 22 0 0 0 4-43.6A30 30 0 0 0 54 28a21 21 0 0 0-18 54Z" stroke="#a78bfa" stroke-width="3.2" fill="rgba(167,139,250,.15)" stroke-linejoin="round"/>
                     <rect x="52" y="46" width="36" height="24" rx="4" stroke="#22d3ee" stroke-width="2.4" fill="#0c1824"/>
                     <path d="m54 48 16 11 16-11" stroke="#22d3ee" stroke-width="2"/>
                   </svg>
                   <div style="font-size:17px;font-weight:800;color:#c4b5fd">分散式郵件服務</div>
                   <div id="th_ack" style="font-size:12.5px;color:#6ee7b7;opacity:0;transition:opacity .35s">✓ 先耐久保存・立即回應</div>
                 </div>`);
              S.arrow('a1', [220, 278], [510, 278], { label: '✉️ 送出合約信', color: 'cy', w: 2.6 });
              S.pkt(null, null, { via: 'a1', color: 'cy', label: '✉️', dur: 650, done: () => {
                const ack = document.getElementById('th_ack'); if (ack) ack.style.opacity = '1';
                S.pkt(null, null, { via: 'a1', rev: true, color: 'gr', label: '✓ 已受理', dur: 520 });
              }});
            }},
            { on: '可是收件方可能離線', do: S => {
              S.el('th_recv', 1005, 205, 165, 185,
                `<div id="th_phone_wrap" style="display:flex;flex-direction:column;align-items:center;gap:6px;transition:filter .35s">
                   <svg viewBox="0 0 80 100" width="82" height="102" fill="none">
                     <rect x="16" y="8" width="48" height="84" rx="10" stroke="#60a5fa" stroke-width="3.2" fill="#0d1926"/>
                     <rect x="23" y="18" width="34" height="58" rx="3" fill="#132436"/>
                     <circle cx="40" cy="83" r="3" fill="#60a5fa"/>
                     <g id="th_sig_bad" style="opacity:0;transition:opacity .3s">
                       <path d="M30 37 50 57M50 37 30 57" stroke="#f87171" stroke-width="4" stroke-linecap="round"/>
                     </g>
                     <g id="th_sig_ok" style="opacity:0;transition:opacity .3s">
                       <path d="m29 48 8 8 15-16" stroke="#34d399" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                     </g>
                   </svg>
                   <div style="font-size:17px;font-weight:800;color:#e6edf3">收件者／外站</div>
                   <div id="th_r_sub" style="font-size:12.5px;color:#fca5a5">⚡ 斷線失聯中</div>
                 </div>`);
              S.arrow('a2', [740, 278], [1015, 278], { label: '嘗試投遞', color: 'rd', dash: 1, w: 2.5 });
              S.pkt(null, null, { via: 'a2', color: 'am', label: '✉️', dur: 520, done: () => {
                S.el('zap', 852, 250, 54, 54, '⚡', 'em-spark');
                document.getElementById('th_phone_wrap')?.classList.add('em-dead');
                const sb = document.getElementById('th_sig_bad'); if (sb) sb.style.opacity = '1';
                S.pkt(null, null, { via: 'a2', rev: true, color: 'rd', label: '↩ 撞壁反彈', dur: 600, done: () => {
                  S.el('r_badge', 485, 396, null, null,
                    `<svg viewBox="0 0 24 24" fill="none"><path d="M20 12a8 8 0 1 1-2.3-5.7" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><path d="M20 4v5h-5" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>安全停放耐久佇列・自動重試`,
                    'em-retry-badge');
                }});
              }});
            }},
            { on: '安全送到下一站', do: S => {
              S.hide('zap'); S.hide('r_badge');
              document.getElementById('th_phone_wrap')?.classList.remove('em-dead');
              const sb = document.getElementById('th_sig_bad'); if (sb) sb.style.opacity = '0';
              S.del('a2');
              S.arrow('a2_ok', [740, 278], [1015, 278], { label: '✓ 恢復後安全送達', color: 'gr', w: 2.8 });
              S.pkt(null, null, { via: 'a2_ok', color: 'gr', label: '✉️', dur: 680, done: () => {
                const so = document.getElementById('th_sig_ok'); if (so) so.style.opacity = '1';
                const rs = document.getElementById('th_r_sub'); if (rs) { rs.style.color = '#6ee7b7'; rs.textContent = '📩 已安全收到合約信！'; }
              }});
            }}
          ]
        },
        {
          init: S => {
            // 清場演出：1 個人寄信給單機 Server → 突然 ×10 億人海信封暴雨把 Server 撐爆！
            ['th_sender', 'th_cloud', 'th_recv', 'zap', 'r_badge', 'a1', 'a2', 'a2_ok'].forEach(id => S.del(id));

            // 產生 24 個發光小人海 SVG（預設隱藏，講到「十億」瞬間裂變湧出！）
            const crowdCoords = [
              [65,160],[120,145],[175,155],[230,142],[285,158],
              [42,220],[95,212],[210,210],[268,218],[320,212],
              [55,288],[110,296],[205,292],[260,286],[315,294],
              [70,355],[130,362],[190,354],[248,360],[305,352]
            ];
            const crowdSvg = crowdCoords.map(([cx, cy], i) =>
              `<g transform="translate(${cx},${cy})"><g class="th-crowd-dot" style="--d:${(i * 0.03).toFixed(2)}s">
                 <circle cx="0" cy="-10" r="7" fill="rgba(34,211,238,.28)" stroke="#22d3ee" stroke-width="2.2"/>
                 <path d="M-12 11c0-7 5.5-11 12-11s12 4 12 11" fill="rgba(34,211,238,.2)" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round"/>
               </g></g>`).join('');

            // 產生 14 封暴雨信封（從左邊人海狂射向單機 Server）
            const stormMails = Array.from({ length: 14 }, (_, i) => {
              const sy = 155 + (i % 7) * 34;
              const sx = 240 + (i % 3) * 35;
              const ty = (270 - sy) + ((i % 5) - 2) * 18;
              const tx = 860 - sx;
              const dur = (0.58 + (i % 4) * 0.14).toFixed(2);
              const del = (i * 0.08).toFixed(2);
              return `<svg class="th-storm-mail" style="left:${sx}px;top:${sy}px;--tx:${tx}px;--ty:${ty}px;--dur:${dur}s;--d:${del}s" viewBox="0 0 28 20" fill="none">
                <rect x="1" y="1" width="26" height="18" rx="3" fill="#172536" stroke="${i % 3 === 0 ? '#fbbf24' : '#22d3ee'}" stroke-width="2"/>
                <path d="m2 3 12 9L26 3" stroke="${i % 3 === 0 ? '#fbbf24' : '#22d3ee'}" stroke-width="2"/>
              </svg>`;
            }).join('');

            S.el('th_boom_scene', 0, 0, 1280, 620,
              `<div class="th-wrap">
                 <svg id="th_crowd" class="th-crowd" viewBox="0 0 420 440" style="position:absolute;left:24px;top:92px;width:420px;height:440px;overflow:visible">
                   ${crowdSvg}
                   <!-- 中央最初的 1 個人 -->
                   <g transform="translate(155,252)">
                     <circle cx="0" cy="-16" r="13" fill="rgba(34,211,238,.25)" stroke="#67e8f9" stroke-width="3"/>
                     <path d="M-22 22c0-13 10-20 22-20s22 7 22 20" fill="rgba(34,211,238,.2)" stroke="#67e8f9" stroke-width="3" stroke-linecap="round"/>
                   </g>
                 </svg>
                 <div id="th_mult" style="position:absolute;left:95px;top:475px;font-family:var(--mono);font-size:28px;font-weight:900;color:#67e8f9;text-shadow:0 0 20px rgba(34,211,238,.6)">1 個人寄信</div>

                 <!-- 暴雨信封層 -->
                 <div id="th_storm" class="th-storm" style="position:absolute;inset:0;pointer-events:none">${stormMails}</div>

                 <!-- 右邊：單機 Server（會變紅、冒煙、抖動、BOOM 炸裂！） -->
                 <div style="position:absolute;left:855px;top:175px;width:230px;height:255px;display:flex;flex-direction:column;align-items:center">
                   <div id="th_sm1" class="th-smoke" style="left:60px;top:-15px;width:65px;height:65px;--d:0s"></div>
                   <div id="th_sm2" class="th-smoke" style="left:110px;top:-25px;width:78px;height:78px;--d:.45s"></div>
                   <div id="th_sm3" class="th-smoke" style="left:82px;top:-10px;width:58px;height:58px;--d:.9s"></div>
                   <div id="th_ring" class="th-boom-ring"></div>
                   <svg id="th_srv" class="th-srv" viewBox="0 0 150 185" width="155" height="190" fill="none">
                     <rect class="th-srv-body" x="15" y="12" width="120" height="160" rx="12" fill="#102131" stroke="#34d399" stroke-width="3.5"/>
                     <rect x="28" y="28" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <rect x="28" y="72" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <rect x="28" y="116" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <circle id="th_led1" cx="44" cy="44" r="5" fill="#34d399"/>
                     <circle id="th_led2" cx="44" cy="88" r="5" fill="#34d399"/>
                     <circle id="th_led3" cx="44" cy="132" r="5" fill="#34d399"/>
                     <path d="M62 44h48M62 88h48M62 132h48" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
                     <!-- 爆炸裂痕（預設隱藏） -->
                     <path class="th-crack" style="opacity:0;transition:opacity .25s" d="M75 14 62 56 88 78 55 120 82 170 M115 48 82 78 118 112" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div id="th_cpu" style="margin-top:6px;font-family:var(--mono);font-size:18px;font-weight:800;color:#6ee7b7">單機 Server · CPU 5%</div>
                   <div id="th_boom_tag" class="th-tag-boom" style="margin-top:8px">💥 BOOM！單機徹底撐爆</div>
                 </div>

                 <!-- 底部大廠案例膠囊（講到 Gmail/Outlook/Yahoo 才亮起） -->
                 <div id="th_giants" style="position:absolute;left:70px;top:548px;width:1140px;display:flex;justify-content:center;gap:18px;opacity:0;transition:opacity .45s">
                   <span id="g_gm" style="padding:7px 16px;border-radius:20px;background:#122334;border:1.5px solid #2b4560;font-size:15px;font-weight:700;color:#e2e8f0">📧 Gmail · 逾 18 億用戶</span>
                   <span id="g_ol" style="padding:7px 16px;border-radius:20px;background:#122334;border:1.5px solid #2b4560;font-size:15px;font-weight:700;color:#e2e8f0">📨 Outlook.com · 逾 4 億用戶</span>
                   <span id="g_yh" style="padding:7px 16px;border-radius:20px;background:#122334;border:1.5px solid #2b4560;font-size:15px;font-weight:700;color:#e2e8f0">✉️ Yahoo Mail · 大型雲端郵件</span>
                 </div>
               </div>`);
            // 初始狀態：單人悠閒寄出 1 封信
            S.arrow('a_one', [240, 325], [875, 285], { label: '1 封信（輕鬆處理）', color: 'gr', dash: 1, w: 2 });
            S.pkt(null, null, { via: 'a_one', color: 'gr', label: '✉️', dur: 900 });
          },
          cues: [
            { on: '十億', do: S => {
              S.del('a_one');
              document.getElementById('th_crowd')?.classList.add('on');
              document.getElementById('th_storm')?.classList.add('on');
              const m = document.getElementById('th_mult');
              if (m) { m.innerHTML = '× 10 億帳號狂湧！'; m.style.color = '#fbbf24'; }
              const srv = document.getElementById('th_srv');
              srv?.classList.add('overload');
              ['th_led1', 'th_led2', 'th_led3'].forEach(id => { const el = document.getElementById(id); if (el) el.setAttribute('fill', '#ef4444'); });
              ['th_sm1', 'th_sm2', 'th_sm3'].forEach(id => document.getElementById(id)?.classList.add('on'));
              const cpu = document.getElementById('th_cpu');
              if (cpu) { cpu.textContent = '🔥 CPU 999% 嚴重超載！'; cpu.style.color = '#f87171'; }
              S.after(650, () => {
                srv?.classList.add('boom');
                document.getElementById('th_ring')?.classList.add('fire');
                document.getElementById('th_boom_tag')?.classList.add('on');
              });
            }},
            { on: 'Gmail', do: () => {
              const g = document.getElementById('th_giants'); if (g) g.style.opacity = '1';
              const e = document.getElementById('g_gm'); if (e) { e.style.borderColor = '#22d3ee'; e.style.color = '#67e8f9'; }
            }},
            { on: 'Outlook', do: () => {
              const e = document.getElementById('g_ol'); if (e) { e.style.borderColor = '#22d3ee'; e.style.color = '#67e8f9'; }
            }},
            { on: 'Yahoo', do: () => {
              const e = document.getElementById('g_yh'); if (e) { e.style.borderColor = '#22d3ee'; e.style.color = '#67e8f9'; }
            }}
          ]
        },
        {
          init: S => { S.del('th_boom_scene'); S.del('a_one'); },
          cues: [
            { on: '需求與規模', do: S => { S.box('st0', 65, 275, 265, 118, { t: '① 釐清需求與估算', s: '10 億帳號、10 萬 QPS、PB 級容量', k: 'svc' }); S.glow('st0', 'glow'); }},
            { on: '高階設計', do: S => { S.unglow('st0'); S.box('st1', 360, 275, 265, 118, { t: '② 高階設計', s: '協定、API、寄件／收件資料流', k: 'svc' }); S.arrow('sa1', 'st0@r', 'st1@l', { color: 'cy' }); S.pkt('st0', 'st1', { via: 'sa1', color: 'cy', done: () => S.glow('st1', 'glow') }); }},
            { on: '資料模型', do: S => { S.unglow('st1'); S.box('st2', 655, 275, 265, 118, { t: '③ 深入設計', s: '資料模型、送達率、搜尋、跨區', k: 'core' }); S.arrow('sa2', 'st1@r', 'st2@l', { color: 'cy' }); S.pkt('st1', 'st2', { via: 'sa2', color: 'cy', done: () => S.glow('st2', 'glow') }); }},
            { on: '取捨整理', do: S => { S.unglow('st2'); S.box('st3', 950, 275, 265, 118, { t: '④ 總結與演練', s: '故障案例、法規安全、附件去重', k: 'ok' }); S.arrow('sa3', 'st2@r', 'st3@l', { color: 'gr' }); S.pkt('st2', 'st3', { via: 'sa3', color: 'gr', done: () => S.glow('st3', 'glow-g') }); }}
          ]
        },
        S => {
          S.unglow(['st0', 'st1', 'st2', 'st3']);
          banner(S, 'bn', 65, 455, 1150, '🎯 課程包含 <b>5 個互動實驗 ＋ 20 題期末考 ＋ 沙盒 ＋ 值班模擬</b>，用同一封信走完所有故障與取捨！', 'ok');
        }
      ]
    },

    /* ==================== 第 1 章：非功能性需求（四支柱 + 逐名詞動態展開） ==================== */
    nonfunctional: {
      steps: [
        {
          init: S => {
            S.box('nf1', 65, 130, 270, 175, { icon: 'check', t: '① 可靠性', s: '不遺失已承諾保存的郵件', k: 'ok' });
            S.glow('nf1', 'glow-g');
          },
          beatsFrom: 'nf1@b', beatsY: 390, beatsH: 155,
          beats: [
            ['不要遺失', '🛡️ 零遺失承諾', '回覆「已接收」代表系統已扛起保存責任', 'gr', 'check'],
            ['回覆已接收', '💾 先持久化落盤', '寫進耐久儲存或磁碟佇列後才回成功', 'cy', 'db'],
            ['機器重啟', '🔄 重啟仍可取回', '即使程序崩潰或斷電，資料依然在', 'vi', 'server'],
            ['責任點', '📍 標出責任邊界', '在資料流上明確畫出哪一站完成交接', 'am', 'gate']
          ]
        },
        {
          init: S => {
            S.unglow('nf1');
            S.box('nf2', 360, 130, 270, 175, { icon: 'db', t: '② 可用性', s: '節點失效仍可服務與安全降級', k: 'core' });
            S.glow('nf2', 'glow');
          },
          beatsFrom: 'nf2@b', beatsY: 390, beatsH: 155,
          beats: [
            ['多節點複製', '🧩 多節點複寫', '單一機器故障由副本頂上，不中斷服務', 'cy', 'db'],
            ['斷線後重抓', '📱 斷線重連補抓', '手機回網後靠游標補齊遺漏郵件', 'gr', 'phone'],
            ['正在切換', '⏸️ 切換期暫停寫入', '主信箱故障切換時寧可短暫唯讀／停寫', 'am', 'warn'],
            ['同時修改', '🔒 避免雙主腦裂', '防止兩端同時修改造成難以修復的衝突', 'rd', 'lock']
          ]
        },
        {
          init: S => {
            S.unglow('nf2');
            S.box('nf3', 655, 130, 270, 175, { icon: 'server', t: '③ 擴展性', s: '依使用者分片、四瓶頸各自擴容', k: 'svc' });
            S.glow('nf3', 'glow');
            S.el('pipes', 65, 332, 1150, null,
              `<div style="display:flex;flex-direction:column;gap:10px">
                 <div class="em-pipe-row" id="pp_read">
                   <b style="color:#67e8f9">🔎 查詢量（讀信）</b>
                   <div class="em-pipe-track"><div class="em-pipe-fill"></div></div>
                   <span class="em-pipe-pct" id="pct_read">30%</span>
                   <div class="em-nodes"><span class="em-nd">Web #1</span><span class="em-nd clone">+Web #2</span><span class="em-nd clone">+快取</span></div>
                 </div>
                 <div class="em-pipe-row" id="pp_send">
                   <b style="color:#fcd34d">📤 寄件量（投遞）</b>
                   <div class="em-pipe-track"><div class="em-pipe-fill"></div></div>
                   <span class="em-pipe-pct" id="pct_send">30%</span>
                   <div class="em-nodes"><span class="em-nd">Worker #1</span><span class="em-nd clone">+W #2</span><span class="em-nd clone">+W #3</span></div>
                 </div>
                 <div class="em-pipe-row" id="pp_att">
                   <b style="color:#c4b5fd">📎 附件保存量</b>
                   <div class="em-pipe-track"><div class="em-pipe-fill"></div></div>
                   <span class="em-pipe-pct" id="pct_att">30%</span>
                   <div class="em-nodes"><span class="em-nd">S3 節點</span><span class="em-nd clone">+S3 #2</span><span class="em-nd clone">+S3 #3</span></div>
                 </div>
                 <div class="em-pipe-row" id="pp_idx">
                   <b style="color:#fca5a5">📇 全文索引寫入</b>
                   <div class="em-pipe-track"><div class="em-pipe-fill"></div></div>
                   <span class="em-pipe-pct" id="pct_idx">30%</span>
                   <div class="em-nodes"><span class="em-nd">ES #1</span><span class="em-nd clone">+ES #2</span><span class="em-nd clone">+ES #3</span></div>
                 </div>
               </div>`);
          },
          cues: [
            { on: '查詢量', do: () => { document.getElementById('pp_read')?.classList.add('jam'); const p = document.getElementById('pct_read'); if (p) p.textContent = '92% 塞車'; }},
            { on: '寄件量', do: () => { document.getElementById('pp_send')?.classList.add('jam'); const p = document.getElementById('pct_send'); if (p) p.textContent = '89% 塞車'; }},
            { on: '附件保存量', do: () => { document.getElementById('pp_att')?.classList.add('jam'); const p = document.getElementById('pct_att'); if (p) p.textContent = '96% 爆滿'; }},
            { on: '全文索引寫入量', do: () => { document.getElementById('pp_idx')?.classList.add('jam'); const p = document.getElementById('pct_idx'); if (p) p.textContent = '91% 積壓'; }},
            { on: '各自擴容', do: () => {
              [['pp_read','pct_read','32% 順暢'], ['pp_send','pct_send','29% 順暢'], ['pp_att','pct_att','34% 順暢'], ['pp_idx','pct_idx','31% 順暢']].forEach(([row, pct, txt]) => {
                const el = document.getElementById(row);
                if (el) { el.classList.remove('jam'); el.classList.add('ok'); }
                const t = document.getElementById(pct); if (t) t.textContent = txt;
              });
            }}
          ]
        },
        {
          init: S => {
            S.unglow('nf3');
            S.del('pipes');
            S.box('nf4', 950, 130, 270, 175, { icon: 'gear', t: '④ 可擴充性', s: '新功能獨立掛接，不改主路徑', k: 'vi' });
            S.glow('nf4', 'glow');
          },
          beatsFrom: 'nf4@b', beatsY: 390, beatsH: 155,
          beats: [
            ['分類', '🏷️ 新增分類／通知', '獨立事件消費者，不影響收發主線', 'cy', 'folder'],
            ['索引消費者', '⚙️ 掛接索引消費者', '訂閱事件流即可新增全文搜尋能力', 'vi', 'queue'],
            ['原生郵件協定', '📮 原生郵件協定', 'SMTP / POP / IMAP 處理標準收發', 'am', 'server'],
            ['Webmail 自己的介面', '🌐 Webmail 擴充介面', 'HTTPS API 表達標籤、篩選與豐富狀態', 'gr', 'cloud']
          ]
        },
        {
          init: S => {
            S.unglow('nf4');
            grp(S, 'g_test', 60, 355, 1160, 225, '將四項非功能需求對齊到具體可驗證的故障測試', 'warn');
          },
          beatsY: 400, beatsH: 150,
          beats: [
            ['斷掉收件程序', '💥 殺掉收件程序', '檢查已承諾的郵件是否完全不遺失', 'rd', 'warn'],
            ['關一個節點', '🔌 關掉一個節點', '觀察服務怎麼降級與切換副本', 'am', 'server'],
            ['流量加倍', '📈 流量瞬間加倍', '觀測哪個佇列開始排隊、瓶頸在哪', 'cy', 'queue'],
            ['新增功能', '🧩 試著新增功能', '確認能否直接掛消費者而不改整條路', 'gr', 'gear']
          ]
        }
      ]
    },

    /* ==================== 第 2 章：SMTP、POP、IMAP 和 HTTPS 各管哪一段？ ==================== */
    'protocol-roles': {
      steps: [
        {
          init: S => {
            const btn = S.el('pg_open', 790, 26, null, null,
              '<button type="button" class="pg-launch-btn">📖 看不懂？點我玩 30 秒白話圖解（SMTP / POP3 / IMAP）</button>');
            btn.querySelector('button').onclick = () => window.openEmailProtocolGuide?.('smtp');
            grp(S, 'g_push', 60, 130, 1160, 130, '📤 寄信與跨站傳輸：SMTP（Push 推送）', 'core');
            S.box('s_cli', 95, 162, 220, 74, { icon: 'user', t: '寄件客戶端', s: '撰寫並提交郵件', row: 1, k: 'user' });
            S.box('s_a', 475, 162, 270, 74, { icon: 'server', t: '寄件方郵件伺服器', s: 'SMTP 接收與轉送', row: 1, k: 'core' });
            S.box('s_b', 905, 162, 280, 74, { icon: 'cloud', t: '收件方郵件伺服器', s: '跨網域 SMTP 交接', row: 1, k: 'svc' });
            S.arrow('p_s1', 's_cli@r', 's_a@l', { label: '① SMTP 提交', color: 'cy' });
            S.arrow('p_s2', 's_a@r', 's_b@l', { label: '② SMTP 跨站交接', color: 'cy' });
          },
          cues: [
            { on: '提交', do: S => S.pkt('s_cli', 's_a', { via: 'p_s1', color: 'cy', label: '✉️', done: () => S.glow('s_a', 'glow') }) },
            { on: '交接', do: S => S.pkt('s_a', 's_b', { via: 'p_s2', color: 'gr', label: '✉️', done: () => S.glow('s_b', 'glow-g') }) }
          ]
        },
        {
          init: S => {
            S.unglow(['s_a', 's_b']);
            grp(S, 'g_pull', 60, 290, 1160, 305, '📥 收信與客戶端同步：依客戶端型態選擇協定', '');
            S.box('pop', 90, 326, 340, 122, { icon: 'phone', t: 'POP3（下載到本機）', s: '整封（含大附件）抓回單機<br>若刪除伺服器副本 → 其他裝置看不到', k: 'warn' });
            S.glow('pop', 'glow-a');
          },
          cues: [
            { on: '看到同一封信', do: S => S.stamp('pop_miss', 120, 420, '📱 另一支手機：信件消失！', 'rd') }
          ]
        },
        {
          init: S => {
            S.unglow('pop'); S.hide('pop_miss');
            S.box('imap', 460, 326, 360, 122, { icon: 'folder', t: 'IMAP（伺服器為主）', s: '先載入標頭摘要，開信才抓正文／附件<br>多裝置共用資料夾與已讀狀態', k: 'ok' });
            S.arrow('cmp', 'pop@r', 'imap@l', { label: '演進', color: 'gr' });
            S.glow('imap', 'glow-g');
          },
          cues: [
            { on: '已讀狀態', do: S => S.stamp('imap_ok', 520, 420, '💻📱 多裝置狀態同步 ✓', 'gr') }
          ]
        },
        S => {
          S.unglow('imap'); S.hide('imap_ok');
          S.box('https', 850, 326, 340, 122, { icon: 'cloud', t: 'HTTPS Webmail', s: '瀏覽器直連 Web 伺服器 REST API<br>支援豐富標籤與搜尋（跨站仍走 SMTP）', k: 'core' });
          S.glow('https', 'glow');
        },
        S => {
          S.unglow('https');
          S.box('sync', 90, 475, 1100, 96, { icon: 'gear', t: '供應商專屬同步協定（例：Outlook + ActiveSync over HTTPS）', s: '產品設計時先確認要支援哪些客戶端（原生 App／瀏覽器／企業同步），再決定支援的協定邊界。', row: 1, k: 'vi' });
        }
      ]
    },

    /* ==================== 第 3 章：哪一層提供哪一種郵件 API？ ==================== */
    'api-context': {
      steps: [
        S => {
          S.box('c_nat', 70, 150, 290, 95, { icon: 'phone', t: '① 原生郵件客戶端', s: 'Apple Mail / Outlook / Thunderbird', row: 1, k: 'svc' });
          S.box('c_web', 70, 300, 290, 95, { icon: 'cloud', t: '② Webmail 瀏覽器', s: '互動式網頁信箱（本章重點）', row: 1, k: 'core' });
          S.box('c_rem', 70, 450, 290, 95, { icon: 'server', t: '③ 外部郵件伺服器', s: 'Gmail / Yahoo 等跨網域交接', row: 1, k: 'vi' });

          S.box('gw_m', 530, 150, 280, 95, { icon: 'server', t: 'SMTP / POP / IMAP 層', s: '標準郵件協定介面', row: 1, k: 'svc' });
          S.box('gw_w', 530, 300, 280, 95, { icon: 'gate', t: 'Web 伺服器（REST API）', s: 'HTTPS 請求／回應＋身分授權', row: 1, k: 'core' });
          S.box('gw_s', 530, 450, 280, 95, { icon: 'server', t: 'SMTP 進出閘道', s: '伺服器間郵件交換', row: 1, k: 'vi' });

          S.arrow('l1', 'c_nat@r', 'gw_m@l', { label: 'SMTP/POP/IMAP', color: 'gy' });
          S.arrow('l2', 'c_web@r', 'gw_w@l', { label: 'HTTPS REST', color: 'cy' });
          S.arrow('l3', 'c_rem@r', 'gw_s@l', { label: 'SMTP', color: 'vi' });
          S.pkt('c_web', 'gw_w', { via: 'l2', color: 'cy' });
        },
        {
          init: S => {
            S.box('db_m', 940, 260, 270, 175, { icon: 'lock', t: '信箱資料層', s: '強制以登入身分驗證權限<br>絕不信任客戶端傳來的 user_id', k: 'db' });
            S.arrow('l_db', 'gw_w@r', 'db_m@l', { label: '授權檢查後存取', color: 'gr' });
            S.glow(['gw_w', 'db_m'], 'glow-g');
          },
          cues: [
            { on: '其他帳號', do: S => {
              S.pkt('c_web', 'gw_w', { via: 'l2', color: 'rd', label: '偽造 user_id', dur: 550, done: () => {
                S.stamp('deny403', 555, 250, '🛡️ 403 攔截越權存取！', 'rd');
                S.glow('gw_w', 'glow-r');
              }});
            }}
          ]
        },
        S => {
          S.hide('deny403');
          S.unglow(['gw_w', 'db_m']);
          S.arrow('l_ws', 'gw_w@b', 'gw_s@t', { label: '耐久保存 → 立即回已受理', color: 'am' });
          S.pkt('gw_w', 'gw_s', { via: 'l_ws', color: 'am' });
        },
        S => {
          banner(S, 'bn', 70, 575, 1140, '📋 接下來四支核心 Webmail API：<b>POST /messages</b>（寄信）、<b>GET /folders</b>（資料夾）、<b>GET /folders/{id}/messages</b>（列表）、<b>GET /messages/{id}</b>（明細）。', 'ok');
        }
      ]
    },

    /* ==================== 第 3 章：建立郵件與列出資料夾 ==================== */
    'write-and-folders': {
      steps: [
        S => {
          S.box('req1', 60, 130, 310, 88, { icon: 'msg', t: 'POST /v1/messages', s: '撰寫表單送出寄信請求', row: 1, k: 'core' });
          S.code('c1', 420, 125, 800,
`POST /v1/messages
{
  "to": ["bob@gmail.com"],
  "cc": ["team@corp.com"],
  "bcc": ["audit@corp.com"],    // 寄出前須從其他收件者複本移除！
  "subject": "合約確認", "body": "...", "attachments": ["att_01"]
}`, { title: '端點 1：建立寄件工作', size: 14 });
          S.arrow('a_r1', 'req1@r', 'c1@l', { color: 'cy' });
          S.lines('c1', [0, 2, 3, 4]);
        },
        {
          init: S => {
            S.lines('c1', [4], 'bad');
            S.box('q1', 60, 240, 310, 92, { icon: 'queue', t: '冪等寄件工作', s: '每個收件人獨立追蹤狀態<br>同請求 ID 重送不重複寄出', row: 1, k: 'vi' });
            S.arrow('a_rq', 'req1@b', 'q1@t', { color: 'vi' });
          },
          cues: [
            { on: 'Bcc', do: S => S.stamp('bcc_cut', 900, 214, '✂️ 投遞複本自動剝離 Bcc', 'rd') },
            { on: '相同請求', do: S => { S.hide('bcc_cut'); S.glow('q1', 'glow'); }}
          ]
        },
        S => {
          S.box('req2', 60, 385, 310, 88, { icon: 'folder', t: 'GET /v1/folders', s: '取得登入帳號的所有資料夾', row: 1, k: 'ok' });
          S.code('c2', 420, 365, 800,
`GET /v1/folders
[
  { "id": "f_01", "name": "Inbox",   "user_id": "u_42" },
  { "id": "f_02", "name": "Sent",    "user_id": "u_42" },
  { "id": "f_03", "name": "Archive", "user_id": "u_42" }
]`, { title: '端點 2：列出資料夾（內部以 id 定位，顯示名稱可翻譯／修改）', size: 14 });
          S.arrow('a_r2', 'req2@r', 'c2@l', { color: 'gr' });
          S.lines('c2', [2, 3, 4], 'ok');
        },
        S => {
          banner(S, 'bn', 60, 560, 1160, '🏷️ RFC 6154 特殊用途信箱：<b>All、Archive、Drafts、Flagged、Junk、Sent、Trash</b>（外加 Inbox 與自訂資料夾），應以語意標記而非字面名稱辨識。');
        },
        S => {
          S.glow(['q1', 'req2'], 'glow');
          S.set('bn', '✅ 拿到 <code>folder_id</code> 後，下一個請求才用來拉取該資料夾內的郵件摘要列表。');
        }
      ]
    },

    /* ==================== 第 3 章：郵件列表、分頁與單封明細 ==================== */
    'list-and-detail': {
      steps: [
        S => {
          S.code('c_list', 60, 125, 650,
`GET /v1/folders/{folder_id}/messages?limit=50&cursor=t_50
→ 回傳 50 封輕量摘要：
  { id, from, subject, preview, is_read, timestamp }`, { title: '端點 3：列出資料夾郵件（只含摘要，秒開頁面）', size: 14.5 });
          S.table('pg', 750, 125, {
            title: '游標分頁 vs Offset 偏移量', w: 470, size: 14,
            cols: ['封數範圍', '游標位置', '新信插入時'],
            rows: [['第 1–50 封', 'cursor = t_50', '穩定不移位 ✓'], ['第 51–100 封', 'cursor = t_100', '穩定不移位 ✓'], ['第 73–87 封', '檢查點／索引', '支援指定跳頁']]
          });
          S.rowcls('pg', 0, 'hl');
        },
        S => {
          S.rowcls('pg', [0, 1], 'ok', true);
          S.glow('pg', 'glow-g');
        },
        S => {
          S.unglow('pg');
          S.rowcls('pg', 2, 'hl', true);
        },
        S => {
          S.code('c_det', 60, 345, 730,
`GET /v1/messages/{message_id}
{
  "user_id": "u_42",
  "from": { "name": "Alice", "email": "alice@ex.com" },
  "to":   [{ "name": "Bob",  "email": "bob@gmail.com" }],
  "subject": "合約確認", "body": "...", "is_read": true,
  "attachments": [{ "name": "contract.pdf", "size": 524288, "url": "https://..." }]
}`, { title: '端點 4：取得單封郵件完整明細', size: 14 });
          S.lines('c_det', [2, 3, 4, 5], 'hl');
        },
        S => {
          S.lines('c_det', [6], 'ok');
          S.box('att', 845, 395, 375, 130, { icon: 'card', t: '大附件走獨立物件服務', s: '列表中不搬附件；開信時只給經授權的下載 URL，點擊才串流傳輸', row: 1, k: 'ok' });
          S.arrow('a_att', 'c_det@r:0.78', 'att@l', { label: '授權 URL', color: 'gr' });
          S.pkt('c_det', 'att', { via: 'a_att', color: 'gr' });
        }
      ]
    },

    /* ==================== 第 4 章：連線推送、附件、快取與索引 ==================== */
    'push-and-store': {
      steps: [
        {
          init: S => {
            grp(S, 'g_rt', 60, 130, 560, 215, '即時推送層（有狀態）', 'core');
            S.box('ws', 85, 172, 240, 145, { icon: 'coord', t: 'WebSocket 長連線', s: '雙向即時推送新信<br>伺服器需記住連線對照', k: 'core' });
            S.box('lp', 355, 172, 240, 145, { icon: 'clock', t: '長輪詢（備援）', s: '瀏覽器／網路不支援時退回<br>掉線後皆需支援補抓', k: 'warn' });
            S.arrow('fb', 'ws@r', 'lp@l', { label: '降級備援', color: 'am', dash: 1 });
            S.glow('ws', 'glow');
          },
          cues: [
            { on: '長輪詢', do: S => {
              S.unglow('ws');
              S.pkt('ws', 'lp', { via: 'fb', color: 'am', label: '自動降級', done: () => S.glow('lp', 'glow-a') });
            }}
          ]
        },
        S => {
          S.unglow('lp');
          S.box('jm', 670, 155, 550, 165, { icon: 'server', t: '實例：Apache James / JMAP over WebSocket', s: '真實開源郵件伺服器範例：在 WebSocket 長連線上直接承載應用層郵件請求與狀態同步事件。', row: 1, k: 'vi' });
          S.arrow('a_jm', 'g_rt@r', 'jm@l', { color: 'vi' });
          S.pkt('g_rt', 'jm', { via: 'a_jm', color: 'vi' });
        },
        {
          init: S => {
            grp(S, 'g_st', 60, 380, 1160, 200, '三大特化儲存與加速層', '');
            S.box('s3', 90, 420, 340, 130, { icon: 'card', t: '物件儲存（Amazon S3 類）', s: '存放大型附件<br>避開寬欄 DB blob 實務約 1 MB 限制與記憶體擠壓', k: 'db' });
            S.glow('s3', 'glow');
          },
          cues: [
            { on: '擠壓記憶體', do: S => S.stamp('blob_warn', 110, 520, '⚠️ 大檔勿塞 DB → 轉存 S3', 'am') }
          ]
        },
        {
          init: S => {
            S.unglow('s3'); S.hide('blob_warn');
            S.box('rd', 470, 420, 340, 130, { icon: 'cache', t: 'Redis 快取近期列表', s: '只快取近期信箱摘要（不放正文／附件）<br>快取失效可安全回主資料補齊', k: 'cache' });
            S.glow('rd', 'glow-a');
          },
          cues: [
            { on: '失效', do: S => S.stamp('miss_ok', 495, 520, '🔄 MISS → 回主資料補齊 ✓', 'gr') }
          ]
        },
        S => {
          S.unglow('rd'); S.hide('miss_ok');
          S.box('sr', 850, 420, 340, 130, { icon: 'key', t: '全文反向索引', s: '關鍵字 → 候選郵件 ID → 依帳號與已讀過濾<br>與主資料非同步追趕', k: 'vi' });
          S.glow('sr', 'glow');
        }
      ]
    },

    /* ==================== 第 5 章：同域寄送、退避與佇列觀測 ==================== */
    'in-domain': {
      steps: [
        S => {
          S.box('web', 60, 260, 200, 96, { icon: 'server', t: 'Web 入口', s: '比對寄件與收件網域', row: 1, k: 'core' });
          grp(S, 'g_loc', 350, 125, 860, 145, '✅ 同網域路徑（例：alice@ex.com → bob@ex.com）', 'ok');
          S.box('l_chk', 385, 162, 230, 82, { icon: 'vpn', t: '垃圾信與病毒檢查', row: 1, k: 'warn' });
          S.box('l_db', 675, 162, 240, 82, { icon: 'folder', t: '直寫 Sent ＋ Inbox', row: 1, k: 'ok' });
          S.box('l_api', 970, 162, 210, 82, { icon: 'cloud', t: 'REST API 取信', s: '省去外站 SMTP', row: 1, k: 'ok' });

          S.arrow('al0', 'web@t:0.6', 'l_chk@l', { label: '同網域', color: 'gr' });
          S.arrow('al1', 'l_chk@r', 'l_db@l', { color: 'gr' });
          S.arrow('al2', 'l_db@r', 'l_api@l', { color: 'gr' });
          S.pkt('web', 'l_chk', { via: 'al0', color: 'gr', done: () => S.pkt('l_chk', 'l_db', { via: 'al1', color: 'gr', done: () => S.pkt('l_db', 'l_api', { via: 'al2', color: 'gr' }) }) });
        },
        S => {
          grp(S, 'g_ext', 350, 305, 860, 165, '🌐 跨網域路徑：指數退避重試（Exponential Backoff + Jitter）', 'warn');
          S.box('ex_s', 385, 352, 200, 82, { icon: 'cloud', t: '外站暫時拒收', s: '4xx / 連線逾時', row: 1, k: 'warn' });
          S.el('bk', 630, 355, 340, 76,
            `<div style="font-size:13.5px;color:#fbbf24;font-weight:700;margin-bottom:4px">⏳ 退避間隔逐步拉長（＋隨機抖動）</div>
             <div class="mono" style="font-size:15px;color:#e6edf3">1m → 2m → 4m → 8m → 16m</div>`, 'em-barw');
          S.arrow('ae0', 'web@b:0.6', 'ex_s@l', { label: '跨網域', color: 'am' });
          S.arrow('ae1', 'ex_s@r', 'bk@l', { color: 'am' });
          S.pkt('web', 'ex_s', { via: 'ae0', color: 'am', done: () => S.pkt('ex_s', 'bk', { via: 'ae1', color: 'am' }) });
        },
        S => {
          queueBox(S, 'dlq', 1000, 360, 190, 66, '失敗佇列 DLQ', 'bad');
          S.arrow('adlq', 'bk@r', 'dlq@l', { label: '逾上限／永久錯', color: 'rd' });
          S.pkt('bk', 'dlq', { via: 'adlq', color: 'rd' });
          S.table('rec3', 60, 495, {
            title: '一封寄給 3 人：按收件人獨立追蹤，只重試 Bob！', w: 640, size: 13.5,
            cols: ['收件人', '結果', '後續動作'],
            rows: [['Alice', '250 OK ✓', '已完成'], ['Bob', '421 忙碌 ⏳', '指數退避重試'], ['Invalid', '550 不存在 ✗', '停送並回報']]
          });
          S.rowcls('rec3', 0, 'ok'); S.rowcls('rec3', 1, 'hl'); S.rowcls('rec3', 2, 'bad');
        },
        S => {
          S.box('met', 735, 495, 475, 118, { icon: 'gear', t: '📊 傳出佇列觀測（按目的網域分組）', s: '• 單一供應商延遲 → 對方塞車（加 Worker 沒用！）<br>• 全部網域都積壓 → 自己消費力不足（才水平加 Worker）', k: 'core' });
          S.glow('met', 'glow');
        },
        S => {
          S.unglow('met');
          S.glow('bk', 'glow-a');
        }
      ]
    }
  });
})();

