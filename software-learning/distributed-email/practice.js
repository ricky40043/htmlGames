'use strict';

function mountEmailPractice(container, mode, review) {
    if (!document.getElementById('labVisualCss')) {
        const st = document.createElement('style');
        st.id = 'labVisualCss';
        st.textContent = `
          .lv-box{border:1.5px solid #243b52;border-radius:12px;background:radial-gradient(circle at 50% 45%,#101f2f,#080e16);padding:14px 16px;margin-top:8px;overflow:hidden}
          .lv-desc{margin:10px 0 0;padding:10px 12px;border-radius:9px;background:#101e2c;border-left:4px solid #22d3ee;font-size:13.5px;line-height:1.55;color:#dbe7f3}
          .lv-desc.bad{border-left-color:#f87171;background:rgba(56,18,22,.65)}
          .lv-desc.ok{border-left-color:#34d399;background:rgba(14,48,38,.65)}
          .lv-desc.am{border-left-color:#fbbf24;background:rgba(58,42,10,.65)}
          .lv-svg{width:100%;height:auto;display:block}
          @keyframes lvFly{0%{offset-distance:0%;opacity:0}12%{opacity:1}88%{opacity:1}100%{offset-distance:100%;opacity:0}}
          @keyframes lvPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
          @keyframes lvSpin{to{transform:rotate(360deg)}}
          @keyframes lvShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
          .lv-pkt{animation:lvFly 1.6s ease-in-out infinite}
          .lv-spin{transform-origin:center;animation:lvSpin 2s linear infinite}
          .lv-shake{animation:lvShake .45s ease-in-out 2}
          .lv-bars{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end}
          .lv-meter{height:18px;border-radius:9px;background:#09111a;border:1px solid #23384d;overflow:hidden;margin-top:6px}
          .lv-meter i{display:block;height:100%;border-radius:8px;transition:width .55s cubic-bezier(.2,1.2,.35,1)}
          .lv-tank-grid{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:12px;align-items:center}
          .lv-tank{height:110px;border:2px solid #2d4963;border-radius:10px;background:#081019;position:relative;overflow:hidden;display:flex;align-items:flex-end}
          .lv-water{width:100%;transition:height .6s ease,background .4s}
          .lv-tank-lbl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;text-shadow:0 1px 6px #000}
          .lv-split{display:grid;grid-template-columns:1fr .9fr 1fr;gap:12px;align-items:center}
          .lv-card{border:1.5px solid #274058;border-radius:10px;background:#0e1b29;padding:10px 12px;min-height:112px;display:flex;flex-direction:column;justify-content:center;gap:6px}
          .lv-card.ok{border-color:#34d399;box-shadow:0 0 18px rgba(52,211,153,.3)}
          .lv-card.bad{border-color:#f87171;box-shadow:0 0 18px rgba(248,113,113,.38)}
          .lv-card.am{border-color:#fbbf24;box-shadow:0 0 18px rgba(251,191,36,.35)}
        `;
        document.head.appendChild(st);
    }
    const isQuiz = mode === 'quiz';
    container.innerHTML = isQuiz ? '<div id="quiz-content"></div>' :
        '<div id="lab-tabs" role="group" aria-label="選擇實驗"></div><div id="lab-content"></div>';
    const $ = id => container.querySelector('#' + id);
    const integer = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 });
    const decimal = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 1 });
    const labs = [
        {
            id: 'capacity', title: '流量與容量',
            prompt: '改變使用者規模、保留期和副本數（每人每日收 40 封、20% 含附件），即時觀察 QPS 壓力條與儲存巨柱的變化。',
            fields: [
                ['users', '使用者數（百萬）', 1000, 1, 10000],
                ['sends', '每人每天寄幾封', 10, 1, 1000],
                ['days', '保留期（天）', 365, 1, 3650],
                ['copies', '每份資料的副本總數', 1, 1, 8]
            ],
            run({ users, sends, days, copies }) {
                const people = users * 1e6;
                const qps = people * sends / 86400;
                const messages = people * 40 * days;
                const content = messages * 50e3 * copies / 1e15;
                const attachments = messages * .2 * 500e3 * copies / 1e15;
                const qpsPct = Math.min(100, Math.max(4, qps / 500000 * 100));
                const maxPb = Math.max(1500, attachments * 1.15);
                const cH = Math.min(100, Math.max(6, content / maxPb * 100));
                const aH = Math.min(100, Math.max(8, attachments / maxPb * 100));
                const qCol = qps > 300000 ? 'linear-gradient(90deg,#b91c1c,#f87171)' : qps > 80000 ? 'linear-gradient(90deg,#0e7490,#22d3ee)' : 'linear-gradient(90deg,#059669,#34d399)';
                return `<div class="lv-box">
                  <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:700">
                    <span>📤 寄件流量 QPS（不受保留期與副本影響）</span>
                    <b style="color:#67e8f9;font-family:var(--mono)">${integer.format(qps)} 封 / 秒</b>
                  </div>
                  <div class="lv-meter"><i style="width:${qpsPct.toFixed(1)}%;background:${qCol}"></i></div>
                  <div class="lv-bars" style="margin-top:16px">
                    <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                      <div style="width:100%;height:110px;display:flex;align-items:flex-end;justify-content:center;border-bottom:2px solid #263d54">
                        <div style="width:58%;height:${cH.toFixed(1)}%;background:linear-gradient(180deg,#fbbf24,#b45309);border-radius:8px 8px 0 0;transition:height .5s;display:flex;align-items:flex-start;justify-content:center;padding-top:4px;font:800 13px var(--mono);color:#fff">${decimal.format(content)} PB</div>
                      </div>
                      <span style="font-size:12.5px;color:#fde68a;font-weight:700">✉️ 正文與標頭（${days} 天 × ${copies} 副本）</span>
                    </div>
                    <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                      <div style="width:100%;height:110px;display:flex;align-items:flex-end;justify-content:center;border-bottom:2px solid #263d54">
                        <div style="width:58%;height:${aH.toFixed(1)}%;background:linear-gradient(180deg,#f87171,#991b1b);border-radius:8px 8px 0 0;transition:height .5s;display:flex;align-items:flex-start;justify-content:center;padding-top:4px;font:800 13px var(--mono);color:#fff">${decimal.format(attachments)} PB</div>
                      </div>
                      <span style="font-size:12.5px;color:#fca5a5;font-weight:700">📎 附件容量（永遠是正文的 2 倍！）</span>
                    </div>
                  </div>
                </div>
                <div class="lv-desc ok">💡 試著把保留期從 365 改成 90、或副本從 1 改成 3：你會看到上方 <b>QPS 壓力條完全不動</b>，但下方兩座儲存巨柱立刻等比例伸縮！</div>`;
            }
        },
        {
            id: 'routing', title: '選擇投遞路由',
            prompt: '切換收件人網域與外站回應，直接看實體信封在系統裡的飛行路線、斷線反彈或重試動作。',
            fields: [
                ['recipient', '收件人', [['external', '外部網域（例：Gmail）'], ['local', '同網域（自家信箱）']]],
                ['reply', '外站回應', [
                    ['accepted', '250 已接手（成功）'],
                    ['unreachable', '優先值 10 的主機無法連線'],
                    ['busy', '451 暫時處理失敗（忙碌）'],
                    ['invalid', '550 收件人不存在（永久失敗）']
                ]]
            ],
            run({ recipient, reply }) {
                if (recipient === 'local') {
                    return `<div class="lv-box">
                      <svg class="lv-svg" viewBox="0 0 760 150" fill="none">
                        <rect x="20" y="42" width="130" height="64" rx="10" fill="#122334" stroke="#22d3ee" stroke-width="2"/>
                        <text x="85" y="70" text-anchor="middle" fill="#67e8f9" font-size="14" font-weight="800">寄件入口</text>
                        <text x="85" y="90" text-anchor="middle" fill="#9fb0c0" font-size="11">判斷：同網域！</text>
                        <path d="M150 74 H295" stroke="#34d399" stroke-width="3"/>
                        <rect x="295" y="42" width="150" height="64" rx="10" fill="#122334" stroke="#fbbf24" stroke-width="2"/>
                        <text x="370" y="70" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">🛡️ 垃圾／防毒掃描</text>
                        <text x="370" y="90" text-anchor="middle" fill="#9fb0c0" font-size="11">免查 DNS・不走外站</text>
                        <path d="M445 74 H585" stroke="#34d399" stroke-width="3"/>
                        <rect x="585" y="42" width="155" height="64" rx="10" fill="#0f3329" stroke="#34d399" stroke-width="2.4"/>
                        <text x="662" y="70" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="800">📥 直寫本地信箱</text>
                        <text x="662" y="90" text-anchor="middle" fill="#a7f3d0" font-size="11">Sent + Inbox 秒達 ✓</text>
                        <g style="offset-path:path('M150 74 H585')" class="lv-pkt">
                          <rect x="-14" y="-10" width="28" height="20" rx="3" fill="#0b1824" stroke="#34d399" stroke-width="2"/>
                          <path d="M-12 -8 L0 2 L12 -8" stroke="#34d399" stroke-width="2"/>
                        </g>
                      </svg>
                    </div>
                    <div class="lv-desc ok">✅ <b>同網域直達</b>：省去 DNS MX 查詢與外站 SMTP 網路交接，掃描完直接寫入自家信箱！</div>`;
                }
                const cfg = {
                    accepted: {
                        tone: 'ok', path: 'M140 72 H310 M440 72 H575', pkt: 'M140 72 H575', pktCol: '#34d399',
                        mx1Col: '#34d399', mx1Sub: '✓ 回覆 250 OK', mx2Op: '.3', badge: '',
                        msg: '✅ <b>250 已接手</b>：查完 DNS MX 後，信封透過 SMTP 成功交給優先值 10 的外站主機！'
                    },
                    unreachable: {
                        tone: 'am', path: 'M140 72 H310 M440 72 L575 40 M440 72 L575 128', pkt: 'M140 72 H440 L575 128', pktCol: '#fbbf24',
                        mx1Col: '#f87171', mx1Sub: '⚡ 斷線失聯！', mx2Op: '1', badge: '<text x="515" y="46" fill="#f87171" font-size="20">⚡</text>',
                        msg: '⚡ <b>MX 10 連不上 → 自動改試 MX 20</b>：信封撞上斷線火花後，立刻改走下方備援主機（優先值 20）交接成功！'
                    },
                    busy: {
                        tone: 'am', path: 'M140 72 H310 M440 72 H575', pkt: 'M575 72 H140', pktCol: '#fbbf24',
                        mx1Col: '#fbbf24', mx1Sub: '⏳ 451 忙碌拒收', mx2Op: '.3', badge: '<text x="375" y="136" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="800">↩ 反彈回耐久佇列：1m → 2m → 4m 指數退避重試</text>',
                        msg: '⏳ <b>451 暫時失敗</b>：不是永久錯誤！信封反彈回「寄件佇列」安全保存，等待退避倒數後自動重送。'
                    },
                    invalid: {
                        tone: 'bad', path: 'M140 72 H310 M440 72 H575', pkt: 'M575 72 H80', pktCol: '#f87171',
                        mx1Col: '#f87171', mx1Sub: '🚫 550 查無此人', mx2Op: '.25', badge: '<text x="375" y="136" text-anchor="middle" fill="#fca5a5" font-size="13" font-weight="800">↩ 永久失敗：停止重試並產生退信通知！</text>',
                        msg: '🚫 <b>550 收件人不存在</b>：明確的永久錯誤，絕不重試浪費資源，直接退信回報給寄件者。'
                    }
                }[reply];
                return `<div class="lv-box">
                  <svg class="lv-svg" viewBox="0 0 760 165" fill="none">
                    <rect x="20" y="40" width="120" height="64" rx="10" fill="#122334" stroke="#a78bfa" stroke-width="2"/>
                    <text x="80" y="68" text-anchor="middle" fill="#c4b5fd" font-size="14" font-weight="800">寄件佇列</text>
                    <text x="80" y="88" text-anchor="middle" fill="#9fb0c0" font-size="11">耐久保存</text>
                    <path d="M140 72 H310" stroke="#22d3ee" stroke-width="2.6"/>
                    <rect x="310" y="40" width="130" height="64" rx="10" fill="#122334" stroke="#22d3ee" stroke-width="2"/>
                    <text x="375" y="68" text-anchor="middle" fill="#67e8f9" font-size="14" font-weight="800">DNS 查 MX</text>
                    <text x="375" y="88" text-anchor="middle" fill="#9fb0c0" font-size="11">SMTP 連線送出</text>
                    <path d="M440 72 L575 42" stroke="${cfg.mx1Col}" stroke-width="2.6" ${reply === 'unreachable' ? 'stroke-dasharray="6 5"' : ''}/>
                    <g class="${reply === 'unreachable' || reply === 'invalid' ? 'lv-shake' : ''}">
                      <rect x="575" y="10" width="165" height="62" rx="10" fill="${reply === 'accepted' ? '#0f3329' : '#2a1216'}" stroke="${cfg.mx1Col}" stroke-width="2.4"/>
                      <text x="657" y="36" text-anchor="middle" fill="#f1f5f9" font-size="13.5" font-weight="800">外站 MX 10</text>
                      <text x="657" y="56" text-anchor="middle" fill="${cfg.mx1Col}" font-size="12" font-weight="700">${cfg.mx1Sub}</text>
                    </g>
                    <g opacity="${cfg.mx2Op}">
                      <path d="M440 72 L575 128" stroke="#34d399" stroke-width="2.6"/>
                      <rect x="575" y="96" width="165" height="58" rx="10" fill="#0f3329" stroke="#34d399" stroke-width="2.2"/>
                      <text x="657" y="122" text-anchor="middle" fill="#6ee7b7" font-size="13.5" font-weight="800">備援 MX 20</text>
                      <text x="657" y="140" text-anchor="middle" fill="#a7f3d0" font-size="11.5">接手投遞 ✓</text>
                    </g>
                    ${cfg.badge}
                    <g style="offset-path:path('${cfg.pkt}')" class="lv-pkt">
                      <rect x="-14" y="-10" width="28" height="20" rx="3" fill="#0b1824" stroke="${cfg.pktCol}" stroke-width="2.2"/>
                      <path d="M-12 -8 L0 2 L12 -8" stroke="${cfg.pktCol}" stroke-width="2"/>
                    </g>
                  </svg>
                </div>
                <div class="lv-desc ${cfg.tone}">${cfg.msg}</div>`;
            }
        },
        {
            id: 'queue', title: '寄件佇列積壓',
            prompt: '調整進件速率、Worker 數量與外站限速，觀察中間佇列水位是「清空」還是「淹水爆滿」！',
            fields: [
                ['incoming', '每秒進佇列（封/秒）', 130, 0, 10000],
                ['workers', '投遞 Worker 數量', 4, 1, 100],
                ['limit', '外站接收上限', [['500', '正常：每秒 500 封'], ['70', '外站降速：每秒 70 封']]]
            ],
            run({ incoming, workers, limit }) {
                const workerCap = workers * 30;
                const lim = Number(limit);
                const throughput = Math.min(workerCap, lim);
                const remain = Math.max(0, 1200 + (incoming - throughput) * 60);
                const level = Math.min(100, Math.max(remain ? 12 : 0, remain / 4000 * 100));
                const cappedByExt = throughput < workerCap;
                const wColor = remain === 0 ? '#34d399' : remain > 1800 ? '#ef4444' : '#fbbf24';
                return `<div class="lv-box">
                  <div class="lv-tank-grid">
                    <div class="lv-card" style="text-align:center">
                      <div style="font-size:13px;color:#9fb0c0">📥 進件速率</div>
                      <div style="font:800 22px var(--mono);color:#67e8f9">${integer.format(incoming)} / 秒</div>
                      <div style="font-size:12px;color:#64748b">持續灌入佇列 ➔</div>
                    </div>
                    <div>
                      <div class="lv-tank">
                        <div class="lv-water" style="height:${level.toFixed(0)}%;background:linear-gradient(180deg,${wColor},${wColor}66)"></div>
                        <div class="lv-tank-lbl">
                          <span style="font-size:12px;color:#e2e8f0">1 分鐘後佇列積壓</span>
                          <span style="font:900 22px var(--mono);color:#fff">${integer.format(remain)} 封</span>
                        </div>
                      </div>
                    </div>
                    <div class="lv-card ${cappedByExt ? 'bad' : 'ok'}" style="text-align:center">
                      <div style="font-size:13px;color:#9fb0c0">⚙️ 實際消化速度</div>
                      <div style="font:800 22px var(--mono);color:${cappedByExt ? '#fca5a5' : '#6ee7b7'}">${integer.format(throughput)} / 秒</div>
                      <div style="font-size:12px;color:${cappedByExt ? '#fca5a5' : '#a7f3d0'}">${cappedByExt ? '🚫 卡在外站限速 ' + lim + '/s！' : 'Worker 算力 ' + integer.format(workerCap) + '/s'}</div>
                    </div>
                  </div>
                </div>
                <div class="lv-desc ${remain === 0 ? 'ok' : cappedByExt ? 'bad' : 'am'}">${remain === 0 ? '✅ <b>成功消化清空！</b>目前消化速度大於進件速率。' : cappedByExt ? '⚠️ <b>瓶頸在外站接收上限！</b>這時候把 Worker 加到 100 台也沒用，必須先限流或分流。' : '⏳ <b>Worker 算力不足</b>：試著增加 Worker 數量，水位就會立刻下降！'}</div>`;
            }
        },
        {
            id: 'search', title: '搜尋索引追趕',
            prompt: '對「合約信」執行收信或刪信，調整經過秒數，直接對照左邊「收件匣」和右邊「搜尋結果」是否同步！',
            fields: [
                ['action', '對郵件做什麼', [['add', '收下一封新「合約」信'], ['remove', '刪除原有「合約」信']]],
                ['events', '前面排隊的事件數', 300, 0, 20000],
                ['rate', '索引 Worker 每秒處理', 25, 1, 1000],
                ['elapsed', '已經過幾秒', 5, 0, 1200]
            ],
            run({ action, events, rate, elapsed }) {
                const pending = Math.max(0, events + 1 - elapsed * rate);
                const add = action === 'add';
                const inSearch = pending ? !add : add;
                const synced = pending === 0;
                const pct = Math.min(100, Math.round((events + 1 - pending) / Math.max(1, events + 1) * 100));
                return `<div class="lv-box">
                  <div class="lv-split">
                    <div class="lv-card ok">
                      <div style="font-size:13px;color:#6ee7b7;font-weight:800">📥 收件匣（主資料真相）</div>
                      <div style="font-size:15px;font-weight:800;color:#fff">${add ? '✉️ 已看到「合約信」' : '🗑️ 「合約信」已刪除'}</div>
                      <div style="font-size:12px;color:#9fb0c0">主資料庫立即生效</div>
                    </div>
                    <div style="text-align:center">
                      <div style="font-size:12px;color:#fcd34d;font-weight:700">⚙️ 索引 Worker 追趕 ${pct}%</div>
                      <div class="lv-meter"><i style="width:${pct}%;background:${synced ? '#34d399' : '#fbbf24'}"></i></div>
                      <div style="font-size:12px;color:#9fb0c0;margin-top:6px">尚餘 <b>${integer.format(pending)}</b> 筆事件</div>
                    </div>
                    <div class="lv-card ${synced ? 'ok' : 'bad'}">
                      <div style="font-size:13px;color:${synced ? '#6ee7b7' : '#fca5a5'};font-weight:800">🔎 搜尋「合約」結果</div>
                      <div style="font-size:15px;font-weight:800;color:#fff">${inSearch ? '📄 搜得到「合約信」' : '❌ 搜不到「合約信」'}</div>
                      <div style="font-size:12px;color:${synced ? '#a7f3d0' : '#fca5a5'}">${synced ? '✓ 與收件匣完全同步' : '⚠️ 索引落後造成畫面不一致！'}</div>
                    </div>
                  </div>
                </div>
                <div class="lv-desc ${synced ? 'ok' : 'am'}">${synced ? '✅ <b>索引已追平！</b>收件匣與搜尋結果完全一致。' : add ? '⏳ 新信已進收件匣，但搜尋索引還在排隊追趕；試著把「已經過幾秒」調大看它追平！' : '⚠️ <b>幽靈命中風險</b>：信已刪但舊索引還在，所以顯示搜尋結果前必須向主資料二次確認！'}</div>`;
            }
        },
        {
            id: 'failover', title: '跨區故障切換',
            prompt: '主區已斷線⚡！切換複寫落後筆數與舊主隔離狀態，看看備援區能否安全接手寫入。',
            fields: [
                ['lag', '備援區落後幾筆寫入', 12, 0, 1000],
                ['fence', '舊主寫入資格', [['unknown', '尚未確認已撤銷'], ['revoked', '已撤銷（已隔離）']]],
                ['mode', '使用者操作', [['write', '寫入信箱（寄信／刪信）'], ['read', '開啟收件匣（唯讀）']]]
            ],
            run({ lag, fence, mode }) {
                const isRead = mode === 'read';
                const safeWrite = !isRead && fence === 'revoked' && lag === 0;
                const badge = isRead
                    ? (lag ? '👁️ 允許唯讀（提示落後 ' + lag + ' 筆）' : '✅ 允許唯讀（完全同步）')
                    : fence !== 'revoked' ? '🛑 阻擋寫入！防雙主腦裂'
                    : lag ? '⏸️ 暫停寫入！尚缺 ' + lag + ' 筆複寫'
                    : '👑 安全升級備援・恢復寫入 ✓';
                const tone = safeWrite || (isRead && !lag) ? 'ok' : isRead ? 'am' : 'bad';
                return `<div class="lv-box">
                  <div class="lv-split">
                    <div class="lv-card bad">
                      <div style="font-size:13px;color:#fca5a5;font-weight:800">🇺🇸 美國主區 ⚡ 故障</div>
                      <div style="font-size:13px;color:#fff">${fence === 'revoked' ? '🔒 寫入資格已撤銷' : '⚠️ 舊主可能還在偷偷寫入！'}</div>
                    </div>
                    <div style="text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center">
                      <div style="padding:6px 12px;border-radius:16px;font-size:13px;font-weight:800;border:1.5px solid ${tone === 'ok' ? '#34d399' : tone === 'am' ? '#fbbf24' : '#f87171'};color:#fff;background:${tone === 'ok' ? '#0f3a2c' : tone === 'am' ? '#4a350c' : '#521519'}">${badge}</div>
                      <div style="font-size:12px;color:#9fb0c0">複寫落後：<b>${integer.format(lag)} 筆</b></div>
                    </div>
                    <div class="lv-card ${safeWrite ? 'ok' : isRead ? 'am' : ''}">
                      <div style="font-size:13px;color:#67e8f9;font-weight:800">🇪🇺 歐洲備援區</div>
                      <div style="font-size:13px;color:#fff">${safeWrite ? '👑 已升為新主節點' : isRead ? '📖 提供降級唯讀服務' : '⏳ 等待條件滿足才能升主'}</div>
                    </div>
                  </div>
                </div>
                <div class="lv-desc ${tone}">${safeWrite ? '✅ <b>兩大條件同時滿足</b>（落後 0 筆＋舊主已撤銷），備援區安全升主並恢復寫入！' : isRead ? '👁️ 讀取不會造成資料分歧，所以可先開放備援區唯讀。' : fence !== 'revoked' ? '🚫 舊主還沒撤銷資格就讓歐洲接寫，兩邊同時改信箱會造成無法挽救的<b>雙主腦裂</b>！' : '⏸️ 還有 ' + lag + ' 筆已確認的信尚未同步過來，若現在升主會造成資料遺失。'}</div>`;
            }
        }
    ];

    function route(labels, result) {
        return '<div class="lab-route">' +
            labels.map(label => '<span>' + label + '</span>').join('<b aria-hidden="true">→</b>') +
            '</div><p>' + result + '</p>';
    }

    function renderLab(index) {
        const lab = labs[index];
        [...$('lab-tabs').children].forEach((button, step) => button.setAttribute('aria-pressed', String(step === index)));
        const form = document.createElement('form');
        form.className = 'lab-fields';
        form.addEventListener('submit', event => event.preventDefault());
        for (const [id, labelText, initial, min, max] of lab.fields) {
            const label = document.createElement('label');
            label.textContent = labelText;
            let field;
            if (Array.isArray(initial)) {
                field = document.createElement('select');
                initial.forEach(([value, name]) => field.add(new Option(name, value)));
            } else {
                field = document.createElement('input');
                field.type = 'number';
                field.required = true;
                field.min = min;
                field.max = max;
                field.value = initial;
            }
            field.name = id;
            label.append(field);
            form.append(label);
        }
        const prompt = document.createElement('p');
        prompt.textContent = lab.prompt;
        const output = document.createElement('div');
        output.className = 'lab-readout';
        output.setAttribute('role', 'status');
        const update = () => {
            if (!form.checkValidity()) {
                output.textContent = '請在欄位允許的範圍內輸入整數。';
                return;
            }
            const values = Object.fromEntries([...form.elements].map(field => [
                field.name,
                field.type === 'number' ? field.valueAsNumber : field.value
            ]));
            output.innerHTML = lab.run(values);
        };
        form.addEventListener('input', update);
        $('lab-content').replaceChildren(prompt, form, output);
        update();
    }

    if (!isQuiz) {
        for (const [index, lab] of labs.entries()) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = lab.title;
            button.addEventListener('click', () => renderLab(index));
            $('lab-tabs').append(button);
        }
        renderLab(Math.max(0, labs.findIndex(lab => lab.id === mode)));
        return;
    }

    const questions = [
        ['estimate', '估算年度附件容量時，哪一組因子適合用來計算？',
            '入站信數 × 有附件的比例 × 附件平均大小',
            ['寄件尖峰 QPS × 一年秒數 × 單封平均正文大小', '活躍帳號數 × 含附件比例 × 近期列表平均大小'],
            '保存量應依實際入站信數與附件大小估算，再納入保留時間和副本數。'],
        ['protocol-roles', '查到 MX 優先值 10 與 20，寄件端通常先試哪一個？',
            '優先值 10', ['優先值 20', '兩台都寄一份'],
            'MX 優先值越小越先嘗試。'],
        ['protocol-roles', '手機和桌面程式都要看到同一份資料夾與已讀狀態，哪種協定適合？',
            'IMAP', ['SMTP', 'POP'],
            'IMAP 支援與伺服器同步信箱狀態。'],
        ['overview', '郵件附件很大，但收件匣列表通常只顯示摘要。附件適合先存在哪裡？',
            '物件儲存，資料庫保存授權與引用', ['近期列表的快取，每次讀列表一起取出', '每份全文索引各存一份，與索引同步重建'],
            '物件儲存負責附件內容，列表與權限資訊可以獨立儲存。'],
        ['in-domain', '遠端 SMTP 回覆 451，接下來怎麼辦？',
            '保留工作，依有界退避策略重試', ['停止對該地址投遞並標記永久退信', '記錄已完成交接，等待對方主動回報'],
            '4xx 是暫時性錯誤，應用有界的重試排程。'],
        ['receive-delivery', '手機離線時錯過 WebSocket 通知，如何補齊郵件？',
            '上線時透過 HTTPS 從主資料補抓', ['從手機快取重新發送離線期間的郵件', '等遠端郵件主機察覺未讀，再發送一次'],
            '信箱提交和通知分開。客戶端可主動重新讀取信箱。'],
        ['partition', '想從新到舊列出某個使用者資料夾中的郵件，適合怎麼設計？',
            '使用者與資料夾定位分區，時間排序鍵倒序', ['附件檔名定位分區，依附件大小排序', '全信箱依已讀旗標散列，再掃描全部分片'],
            '先縮小查詢範圍到該使用者資料夾，再依排序鍵返回最近資料。'],
        ['thread-headers', '回覆信中，哪個標頭通常指向它直接回覆的郵件？',
            'In-Reply-To', ['Content-Type', 'Message-ID'],
            'Message-ID 識別回覆信自己，In-Reply-To 指向父郵件。'],
        ['reputation', '對方已回 250，能直接據此算進收件匣的比例嗎？',
            '不能。250 代表接手，仍須區分收件分類與後續回饋',
            ['可以。以 SMTP 已接手的數量當作進收件匣的數量', '可以。用 250 回覆與重試次數推算每封信的分類'],
            'SMTP 回應反映傳遞狀態。收件系統仍會執行分類。'],
        ['elastic', '信箱已刪除一封信，索引還沒更新。如何避免把它顯示在結果中？',
            '用信箱主資料驗證索引命中後再顯示',
            ['提高索引更新優先順序，直接顯示當下的索引結果', '把查詢結果放進短效快取，等它到期後重查'],
            '索引有延遲，使用者可見結果仍要遵守主資料的刪除與授權狀態。'],
        ['regions', '主區失效了，備援已追平但舊主資格尚未撤銷。現在可以開放寫入嗎？',
            '先停寫，確認舊主已被隔離，再升級備援',
            ['先升級備援，只靠改流量路由防止舊主繼續寫入', '先開放備援短暫接受寫入，待舊主恢復後再合併'],
            '備援同步進度與單一寫入者是兩個不同的條件。'],
        ['dedup', '多個收件者收到相同附件，共用物件時哪件事特別重要？',
            '每個信箱各自驗證授權，確認無引用才清理物件',
            ['以共用內容指紋作為讀取憑證，省下逐一驗證', '用寄件者決定物件的讀取期限，到期統一移除所有副本'],
            '去重節省物件容量，存取權和生命週期按照各信箱的引用管理。'],
        ['mime', '估算 Base64 附件的傳輸大小，哪個因素應納入？',
            '每 3 個原始位元組通常會產生 4 個編碼字元',
            ['附件原始大小與編碼後一樣，只需加主旨大小', '只要有 MIME 標頭，編碼就會把所有附件壓到原本的一半'],
            'Base64 是傳輸編碼，還要計入標頭及可能的換行。'],
        ['maildir', 'Maildir 如何避免使用者看到寫到一半的郵件？',
            '先在 tmp 完整寫入，再移到 new',
            ['先在 cur 顯示空白記錄，等下載附件後補正文', '先放入 new 讓客戶端下載，最後移到 tmp 確認'],
            '寫完才發布到可被讀取的目錄。'],
        ['list-and-detail', '收件匣有新信插入時，怎麼降低翻頁漏信或重複？',
            '帶上一頁最末郵件的時間和穩定 ID 接續',
            ['永遠用當前列表的列數跳過上頁範圍', '每次進到新的一頁時，從目前的第一封信開始讀取'],
            '穩定游標以郵件邊界為準，避免新信把偏移量推動。'],
        ['write-and-folders', '對 Bcc 收件者送信時，API 要維護什麼？',
            '對每位收件者仍要記錄投遞，但其他人看不到 Bcc',
            ['將 Bcc 原樣寫進所有人的可見標頭，用於狀態追蹤', '只有列在 To 的帳號才建立投遞工作，Bcc 只存草稿'],
            '密件副本仍有投遞行為，Bcc 資訊應妥善隱藏。'],
        ['receive-entry', 'SMTP 入口收到大附件後，何時可以回成功？',
            '附件及可重建郵件的工作都已達到耐久條件',
            ['附件上傳已開始，後面的佇列可以稍後再持久化', '入口在記憶體看到附件大小，便可要求對方放棄重試'],
            '收到成功後，寄件端通常會停止重試，收件端必須先承擔保存。'],
        ['read-model', '有 unread 和 read 投影，如何處理標為已讀的更新？',
            '更新主資料，移除未讀投影並建立已讀投影',
            ['只增加已讀投影，保留同一封信一直出現在未讀清單', '只刪除未讀投影，從搜尋服務反推是否已讀'],
            '投影分開後，更新需要可重放及核對。'],
        ['authentication', '何時可以通過 DMARC 的網域對齊檢查？',
            '通過的 SPF 或 DKIM 其一與可見 From 網域對齊',
            ['只要寄件者顯示名稱和主旨在同一封信中出現', '只要寄件 IP 曾送過成功郵件，就能略過網域對齊'],
            '通過驗證本身和驗證網域對齊是兩個條件。'],
        ['lsm', 'LSM 為何先把小寫入放到記憶體？',
            '可以整理成批次落盤，並用合併維持後續讀取',
            ['因為索引永遠只保存在記憶體，磁碟只有附件', '為了讓每筆新信都立即隨機改寫所有磁碟層'],
            '先累積再有序落盤，換來合併所需的 I/O 和空間。']
    ];

    const root = $('quiz-content');
    let round = [];
    let current = 0;
    let correct = 0;

    function shuffled(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function quizButton(text, handler, primary = false) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        if (primary) button.className = 'primary';
        button.addEventListener('click', handler);
        return button;
    }

    function showQuestion() {
        const [lesson, question, answer, alternatives, explanation] = round[current];
        const progress = document.createElement('p');
        progress.className = 'quiz-progress';
        progress.textContent = '第 ' + (current + 1) + ' / ' + round.length + ' 題';
        const fieldset = document.createElement('fieldset');
        const legend = document.createElement('legend');
        const choices = document.createElement('div');
        choices.className = 'quiz-answers';
        legend.textContent = question;
        legend.tabIndex = -1;
        fieldset.append(legend, choices);
        shuffled([answer, ...alternatives]).forEach(value => {
            const label = document.createElement('label');
            const input = document.createElement('input');
            input.type = 'radio';
            input.name = 'answer';
            input.value = value;
            label.append(input, document.createTextNode(value));
            choices.append(label);
        });
        const feedback = document.createElement('p');
        feedback.className = 'quiz-feedback';
        feedback.setAttribute('role', 'status');
        feedback.hidden = true;
        const actions = document.createElement('div');
        actions.className = 'quiz-actions';
        const confirm = quizButton('確認答案', () => {
            const selected = choices.querySelector(':checked');
            const passed = selected.value === answer;
            if (passed) correct++;
            fieldset.disabled = true;
            [...choices.children].forEach(label => {
                const option = label.querySelector('input');
                label.classList.toggle('correct', option.value === answer);
                label.classList.toggle('incorrect', option.checked && !passed);
            });
            feedback.hidden = false;
            feedback.textContent = (passed ? '答對了。' : '正解是「' + answer + '」。') + explanation;
            const next = quizButton(current + 1 === round.length ? '看結果' : '下一題', () => {
                current++;
                if (current === round.length) finish();
                else showQuestion();
            }, true);
            const keepStudying = quizButton('回課程複習', () => review(lesson));
            actions.replaceChildren(next, keepStudying);
            next.focus({ preventScroll: true });
        }, true);
        confirm.disabled = true;
        choices.addEventListener('change', () => { confirm.disabled = false; });
        actions.append(confirm);
        root.replaceChildren(progress, fieldset, feedback, actions);
        legend.focus({ preventScroll: true });
    }

    function finish() {
        const score = Math.round(correct * 100 / round.length);
        const previous = readEmailProgress().exam || {};
        const passing = Math.ceil(questions.length * .75);
        const passedThisTime = correct >= passing;
        const exam = {
            ...previous,
            attempts: (previous.attempts || 0) + 1,
            bestScore: Math.max(previous.bestScore || 0, score),
            lastScore: score,
            passed: previous.passed || passedThisTime,
            updatedAt: new Date().toISOString()
        };
        saveEmailProgress({ exam });
        showStart('本次答對 ' + correct + ' / ' + round.length + ' 題，' + score + ' 分。' +
            (passedThisTime ? '已通過。' : '答對 ' + passing + ' 題即可通過。'));
        root.querySelector('button').focus({ preventScroll: true });
    }

    function showStart(message) {
        const previous = readEmailProgress().exam || {};
        const prompt = document.createElement('p');
        prompt.textContent = message || '共 ' + questions.length + ' 題，答對 ' + Math.ceil(questions.length * .75) + ' 題通過。每題都有解說。';
        const actions = document.createElement('div');
        actions.className = 'quiz-actions';
        actions.append(quizButton(previous.attempts ? '再做一次' : '開始測驗', () => {
            round = shuffled(questions);
            current = 0;
            correct = 0;
            showQuestion();
        }, true));
        root.replaceChildren(prompt, actions);
        if (previous.attempts) {
            const best = document.createElement('p');
            best.textContent = '已作答 ' + previous.attempts + ' 次 · 最高 ' + previous.bestScore + ' 分';
            actions.before(best);
        }
    }

    showStart();
}
