/* 分散式 Email 服務｜延伸閱讀：30 秒白話互動圖解（SMTP / POP3 / IMAP / HTTPS） */
(() => {
  'use strict';

  const CSS = `
    #protoGuideModal{width:min(980px,94vw);max-height:90vh;padding:0;border:1.5px solid #2b4560;border-radius:16px;background:#0d1621;color:#e6edf3;box-shadow:0 24px 80px rgba(0,0,0,.78);overflow:hidden}
    #protoGuideModal::backdrop{background:rgba(4,9,15,.76);backdrop-filter:blur(4px)}
    .pg-head{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid #203244;background:#111d2b}
    .pg-head h2{margin:0;font-size:19px;color:#67e8f9}
    .pg-close{background:#18283a;color:#e6edf3;border:1px solid #304b66;border-radius:8px;padding:6px 14px;font-size:13.5px;font-weight:700}
    .pg-close:hover{border-color:#22d3ee;color:#67e8f9}
    .pg-body{padding:18px 22px 24px;overflow-y:auto;max-height:calc(90vh - 60px);display:flex;flex-direction:column;gap:18px}
    .pg-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
    @media (max-width:780px){.pg-cards{grid-template-columns:repeat(2,1fr)}}
    .pg-card{border:1.5px solid #23384d;border-radius:12px;background:#111e2d;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
    .pg-card h3{margin:0;font-size:16px;display:flex;align-items:center;gap:6px}
    .pg-card .met{font-size:12.5px;font-weight:700;padding:2px 8px;border-radius:12px;width:fit-content}
    .pg-card p{margin:0;font-size:13px;line-height:1.55;color:#cbd5e1}
    .pg-sim{border:1.6px solid #27425b;border-radius:14px;background:#0a121b;padding:16px 18px;display:flex;flex-direction:column;gap:14px}
    .pg-tabs{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    .pg-tab{background:#132334;color:#cbd5e1;border:1.5px solid #2a435c;border-radius:9px;padding:8px 14px;font-size:13.5px;font-weight:700;transition:all .2s}
    .pg-tab:hover{border-color:#22d3ee}
    .pg-tab.on{background:#0e4f66;border-color:#22d3ee;color:#fff;box-shadow:0 0 16px rgba(34,211,238,.35)}
    .pg-stage{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:14px;align-items:center;min-height:188px;padding:12px;border-radius:12px;background:radial-gradient(circle at 50% 45%,#112030,#080e15);border:1px solid #1d3145}
    .pg-node{border:1.5px solid #294158;border-radius:12px;background:rgba(15,27,40,.92);padding:12px;display:flex;flex-direction:column;align-items:center;gap:8px;min-height:156px;justify-content:center;transition:border-color .3s,box-shadow .3s}
    .pg-node.hl{border-color:#22d3ee;box-shadow:0 0 22px rgba(34,211,238,.4)}
    .pg-node.ok{border-color:#34d399;box-shadow:0 0 22px rgba(52,211,153,.4)}
    .pg-node.bad{border-color:#f87171;box-shadow:0 0 22px rgba(248,113,113,.45)}
    .pg-node-t{font-size:14.5px;font-weight:800;color:#f1f5f9}
    .pg-mails{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:42px;align-items:center}
    .pg-m{padding:4px 8px;border-radius:7px;font-size:12px;font-weight:700;border:1.4px solid #33506b;background:#142536;color:#e2e8f0;transition:all .35s}
    .pg-m.unread{border-color:#f87171;background:rgba(76,20,20,.75);color:#fecaca}
    .pg-m.read{border-color:#34d399;background:rgba(16,58,44,.78);color:#6ee7b7}
    .pg-m.empty{border-style:dashed;color:#64748b;background:transparent}
    .pg-explain{padding:11px 14px;border-radius:10px;background:#112233;border-left:4px solid #22d3ee;font-size:14px;line-height:1.6;color:#e2e8f0}
    .pg-act{background:#0e7490;color:#fff;border:1.5px solid #22d3ee;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:700}
    .pg-act:hover{background:#0891b2}
    .pg-tbl{width:100%;border-collapse:collapse;font-size:13.5px;border:1px solid #24394e;border-radius:10px;overflow:hidden}
    .pg-tbl th{background:#132436;color:#67e8f9;padding:9px 10px;text-align:left;border-bottom:1px solid #24394e}
    .pg-tbl td{padding:8px 10px;border-bottom:1px solid #1a2c3d;color:#cbd5e1;vertical-align:top}
    .pg-tbl tr:last-child td{border-bottom:0}
    .pg-launch-btn{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:10px;background:linear-gradient(135deg,#0e4f66,#1e3a5f);border:1.6px solid #22d3ee;color:#fff;font-size:13.5px;font-weight:800;box-shadow:0 0 18px rgba(34,211,238,.35);cursor:pointer;transition:transform .2s,box-shadow .2s}
    .pg-launch-btn:hover{transform:translateY(-1px);box-shadow:0 0 24px rgba(34,211,238,.55)}
  `;

  if (!document.getElementById('protoGuideCss')) {
    const st = document.createElement('style');
    st.id = 'protoGuideCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  let modal = null;
  let mode = 'smtp';
  let step = 0;

  function renderSim() {
    const stage = modal.querySelector('#pgStage');
    const exp = modal.querySelector('#pgExplain');
    const act = modal.querySelector('#pgActBtn');
    modal.querySelectorAll('.pg-tab').forEach(b => b.classList.toggle('on', b.dataset.m === mode));

    if (mode === 'smtp') {
      if (step === 0) {
        stage.innerHTML = `
          <div class="pg-node hl"><div class="pg-node-t">👤 你的電腦 / 手機</div><div class="pg-mails"><span class="pg-m unread">✉️ 剛寫好的合約信</span></div><div style="font-size:12px;color:#9fb0c0">按下「寄送」</div></div>
          <div class="pg-node"><div class="pg-node-t">🚚 自家郵局（SMTP）</div><div class="pg-mails"><span class="pg-m empty">等待寄件</span></div><div style="font-size:12px;color:#9fb0c0">只負責把信送出去</div></div>
          <div class="pg-node"><div class="pg-node-t">🏢 對方郵局（Gmail）</div><div class="pg-mails"><span class="pg-m empty">尚未收到</span></div><div style="font-size:12px;color:#9fb0c0">收件方的信箱主機</div></div>`;
        exp.innerHTML = '<b>🚚 SMTP = 郵差寄信車（只管「寄」，不管「收」）：</b>點擊下方按鈕，看看你按下寄送後，SMTP 如何接力把信送到對方郵局。';
        act.textContent = '▶ 模擬按下「寄送」';
      } else {
        stage.innerHTML = `
          <div class="pg-node ok"><div class="pg-node-t">👤 你的電腦 / 手機</div><div class="pg-mails"><span class="pg-m read">✓ 已送出</span></div></div>
          <div class="pg-node hl"><div class="pg-node-t">🚚 自家郵局（SMTP）</div><div class="pg-mails"><span class="pg-m read">查 MX → 開車送達 ➔</span></div></div>
          <div class="pg-node ok"><div class="pg-node-t">🏢 對方郵局（Gmail）</div><div class="pg-mails"><span class="pg-m unread">📩 收到合約信！</span></div></div>`;
        exp.innerHTML = '<b>✅ 任務結束！</b>SMTP 就像郵差把信投進對方郵局就完成任務了。接下來收件人「怎麼打開來看」，完全不是 SMTP 的工作，要交給 <b>POP3、IMAP 或 HTTPS Webmail</b>。';
        act.textContent = '↺ 再看一次 SMTP';
      }
    } else if (mode === 'pop') {
      if (step === 0) {
        stage.innerHTML = `
          <div class="pg-node"><div class="pg-node-t">📱 你的手機</div><div class="pg-mails"><span class="pg-m empty">還沒收信</span></div></div>
          <div class="pg-node hl"><div class="pg-node-t">☁️ 雲端郵件伺服器</div><div class="pg-mails"><span class="pg-m unread">✉️ 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#fcd34d">目前有 3 封新信</div></div>
          <div class="pg-node"><div class="pg-node-t">💻 公司的電腦</div><div class="pg-mails"><span class="pg-m empty">還沒收信</span></div></div>`;
        exp.innerHTML = '<b>📦 POP3 = 把信箱全部抱回家（郵箱清空）：</b>假設現在雲端有 3 封新信，你先用「手機」透過 POP3 收信，看看會發生什麼事！';
        act.textContent = '▶ 第一步：手機用 POP3 收信';
      } else if (step === 1) {
        stage.innerHTML = `
          <div class="pg-node ok"><div class="pg-node-t">📱 你的手機</div><div class="pg-mails"><span class="pg-m read">📖 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#6ee7b7">整批下載到手機本機！</div></div>
          <div class="pg-node bad"><div class="pg-node-t">☁️ 雲端郵件伺服器</div><div class="pg-mails"><span class="pg-m empty">空空如也（0 封）</span></div><div style="font-size:12px;color:#fca5a5">典型 POP3 下載後會清空</div></div>
          <div class="pg-node"><div class="pg-node-t">💻 公司的電腦</div><div class="pg-mails"><span class="pg-m empty">準備打開收信…</span></div></div>`;
        exp.innerHTML = '<b>⚠️ 注意看雲端伺服器！</b>手機用 POP3 把 3 封信全部「搬」回手機本機後，伺服器就被清空了。現在按一下按鈕，換「公司電腦」來收信看看！';
        act.textContent = '▶ 第二步：換公司電腦收信';
      } else {
        stage.innerHTML = `
          <div class="pg-node"><div class="pg-node-t">📱 你的手機</div><div class="pg-mails"><span class="pg-m read">📖 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#9fb0c0">信只留在這支手機裡</div></div>
          <div class="pg-node bad"><div class="pg-node-t">☁️ 雲端郵件伺服器</div><div class="pg-mails"><span class="pg-m empty">0 封信</span></div></div>
          <div class="pg-node bad"><div class="pg-node-t">💻 公司的電腦</div><div class="pg-mails"><span class="pg-m empty">❓ 看不到剛剛那 3 封信！</span></div><div style="font-size:12px;color:#fca5a5">多裝置無法同步</div></div>`;
        exp.innerHTML = '<b>💡 這就是 POP3 的痛點：</b>它是早期「一個人只有一台電腦、網路還要撥接」的年代發明的。信下載到本機、大附件也要整封抓完，換一台裝置就看不到，也不會同步已讀狀態。';
        act.textContent = '↺ 重新體驗 POP3';
      }
    } else {
      if (step === 0) {
        stage.innerHTML = `
          <div class="pg-node"><div class="pg-node-t">📱 你的手機</div><div class="pg-mails"><span class="pg-m unread">✉️ 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#9fb0c0">透過窗戶看雲端</div></div>
          <div class="pg-node hl"><div class="pg-node-t">☁️ 雲端郵件伺服器（唯一真相）</div><div class="pg-mails"><span class="pg-m unread">✉️ 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#67e8f9">信件永遠留在雲端！</div></div>
          <div class="pg-node"><div class="pg-node-t">💻 公司的電腦</div><div class="pg-mails"><span class="pg-m unread">✉️ 信 1</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#9fb0c0">透過窗戶看雲端</div></div>`;
        exp.innerHTML = '<b>🪟 IMAP = 大家透過玻璃窗看同一個雲端信箱：</b>信件都留在伺服器上，手機和電腦一開始只抓「標題摘要」（不用等大附件下載）。試著用手機把「信 1」打開標成已讀！';
        act.textContent = '▶ 在手機打開「信 1」（標為已讀）';
      } else {
        stage.innerHTML = `
          <div class="pg-node ok"><div class="pg-node-t">📱 你的手機</div><div class="pg-mails"><span class="pg-m read">📖 信 1（已讀）</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div></div>
          <div class="pg-node ok"><div class="pg-node-t">☁️ 雲端郵件伺服器</div><div class="pg-mails"><span class="pg-m read">📖 信 1（已讀）</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#6ee7b7">雲端立刻更新並廣播同步！</div></div>
          <div class="pg-node ok"><div class="pg-node-t">💻 公司的電腦</div><div class="pg-mails"><span class="pg-m read">📖 信 1（已讀）</span><span class="pg-m unread">✉️ 信 2</span><span class="pg-m unread">✉️ 信 3</span></div><div style="font-size:12px;color:#6ee7b7">1 秒同步變已讀 ✓</div></div>`;
        exp.innerHTML = '<b>✅ 完美同步！</b>無論你在手機標已讀、刪信還是移資料夾，都是改「雲端那一份」，所以電腦、平板打開全部一模一樣！而 <b>Webmail (HTTPS)</b> 也是同樣的雲端概念，只是改用瀏覽器網頁 API 操作。';
        act.textContent = '↺ 重新體驗 IMAP';
      }
    }
  }

  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'protoGuideModal';
    modal.innerHTML = `
      <div class="pg-head">
        <h2>📖 延伸閱讀｜30 秒白話圖解：SMTP、POP3、IMAP、HTTPS 差在哪？</h2>
        <button type="button" class="pg-close" id="pgClose">✕ 關閉回課程</button>
      </div>
      <div class="pg-body">
        <div class="pg-cards">
          <div class="pg-card">
            <h3 style="color:#67e8f9">🚚 SMTP</h3>
            <span class="met" style="background:#0f3346;color:#67e8f9">郵差寄信車</span>
            <p><b>只負責「寄出」與「郵局間運送」</b>。你按寄信、以及 Gmail 寄給 Yahoo 時都用它。不管你怎麼收信。</p>
          </div>
          <div class="pg-card">
            <h3 style="color:#fcd34d">📦 POP3</h3>
            <span class="met" style="background:#46340f;color:#fcd34d">抱回家清空</span>
            <p>把信<b>整封下載到單一台裝置</b>（通常會清空伺服器）。早期撥接時代產物，換裝置會看不到舊信。</p>
          </div>
          <div class="pg-card">
            <h3 style="color:#6ee7b7">🪟 IMAP</h3>
            <span class="met" style="background:#0f3a2c;color:#6ee7b7">雲端同步窗</span>
            <p>信<b>留在雲端伺服器</b>，手機電腦看同一份。先看標題、點開才載附件，<b>已讀／資料夾全部多機同步</b>。</p>
          </div>
          <div class="pg-card">
            <h3 style="color:#c4b5fd">🌐 HTTPS</h3>
            <span class="met" style="background:#2c1d4c;color:#c4b5fd">網頁櫃檯</span>
            <p>瀏覽器開 Gmail / Outlook 網頁版時直接走 HTTPS REST API，介面功能最豐富；<b>跨站寄信背後仍走 SMTP</b>。</p>
          </div>
        </div>

        <div class="pg-sim">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div class="pg-tabs">
              <button type="button" class="pg-tab on" data-m="smtp">① 體驗 SMTP（寄信）</button>
              <button type="button" class="pg-tab" data-m="pop">② 體驗 POP3（搬回家清空）</button>
              <button type="button" class="pg-tab" data-m="imap">③ 體驗 IMAP（雲端多機同步）</button>
            </div>
            <button type="button" class="pg-act" id="pgActBtn">▶ 開始模擬</button>
          </div>
          <div class="pg-stage" id="pgStage"></div>
          <div class="pg-explain" id="pgExplain"></div>
        </div>

        <table class="pg-tbl">
          <thead>
            <tr><th>協定</th><th>管什麼？</th><th>信件存哪裡？</th><th>手機＆電腦同步？</th><th>大附件體驗</th><th>一句話記憶</th></tr>
          </thead>
          <tbody>
            <tr><td><b style="color:#67e8f9">SMTP</b></td><td>寄信、跨郵局轉送</td><td>不負責長期保存</td><td>—（只管寄）</td><td>轉成 Base64 傳送</td><td>負責送件的<b>郵差卡車</b></td></tr>
            <tr><td><b style="color:#fcd34d">POP3</b></td><td>收信（下載）</td><td><b>本機硬碟</b>（伺服器常清空）</td><td>❌ 換裝置看不到</td><td>整封含附件一起等</td><td>把信箱<b>整疊抱回家</b></td></tr>
            <tr><td><b style="color:#6ee7b7">IMAP</b></td><td>收信、管理信箱</td><td><b>雲端伺服器</b></td><td>✅ 已讀／資料夾全同步</td><td>先看標題，點開才載</td><td>透過玻璃看<b>同一個雲端信箱</b></td></tr>
            <tr><td><b style="color:#c4b5fd">HTTPS</b></td><td>瀏覽器 Webmail</td><td><b>雲端伺服器</b></td><td>✅ 打開網頁就同步</td><td>點連結走 S3 串流</td><td>直接進<b>網頁版郵局櫃檯</b></td></tr>
          </tbody>
        </table>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#pgClose').onclick = () => modal.close();
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    modal.querySelectorAll('.pg-tab').forEach(btn => {
      btn.onclick = () => { mode = btn.dataset.m; step = 0; renderSim(); };
    });
    modal.querySelector('#pgActBtn').onclick = () => {
      const max = mode === 'pop' ? 2 : 1;
      step = step >= max ? 0 : step + 1;
      renderSim();
    };
    return modal;
  }

  function open(initialMode = 'smtp') {
    const dlg = ensureModal();
    mode = initialMode;
    step = 0;
    renderSim();
    // 打開延伸閱讀時若課程正在播，貼心先暫停
    const bPlay = document.getElementById('bPlay');
    if (bPlay && bPlay.textContent.trim() === '❚❚') bPlay.click();
    if (!dlg.open) dlg.showModal();
  }

  window.openEmailProtocolGuide = open;
})();
