'use strict';

/*
 * 第 2 冊第 8 章「分散式 Email 服務」專屬舞台動畫模組（仿照第 7 章飯店預訂系統做法）。
 *
 * 所有架構圖均忠實還原《System Design Interview Vol. 2》第 8 章原書圖示（圖 8.3–8.12）
 * 與核心概念演繹，隨旁白步驟逐步展開節點、高亮、封包傳輸與狀態轉換，不再使用統一九宮格模板。
 *
 * 介面約定：
 *   window.EMAIL_CUSTOM_SCENES[sceneId] = {
 *     steps: [ (S) => void, ... ]   // 對應 entry.steps[0..k]
 *   }
 * 切換場景或跳步驟時，播放器會像第 7 章一樣以 instant 模式重放 0..k-1，再以正常動畫執行第 k 步。
 */
(() => {
  const CSS_CUSTOM = `
    .pkt:has(.em-envelope){width:26px;height:20px;margin:-10px 0 0 -13px;border-radius:0;background:none!important;box-shadow:none!important}
    .pkt:has(.em-envelope)::before{display:none}
    .pkt .pl:has(.em-envelope){inset:0;padding:0;background:transparent;color:inherit;line-height:1}
    .em-envelope{display:block;width:26px;height:20px;filter:drop-shadow(0 0 4px currentColor)}
    .em-grp{border:1.8px dashed #355068;border-radius:12px;background:rgba(12,20,30,.58)}
    .em-grp .gl{position:absolute;top:-12px;left:16px;background:#0c141e;padding:0 10px;font-size:13.5px;color:#9fb0c0;font-weight:600;letter-spacing:.4px}
    .em-grp.core{border-color:rgba(34,211,238,.6);background:rgba(12,32,44,.42)}
    .em-grp.core .gl{color:#22d3ee}
    .em-grp.warn{border-color:rgba(251,191,36,.6);background:rgba(38,28,10,.35)}
    .em-grp.warn .gl{color:#fbbf24}
    .em-grp.bad{border-color:rgba(248,113,113,.65);background:rgba(46,14,16,.38)}
    .em-grp.bad .gl{color:#f87171}
    .em-q{border:1.6px solid #2b6b80;border-radius:26px;background:linear-gradient(90deg,#112434,#0e1b28);display:flex;align-items:center;justify-content:space-between;padding:0 14px;gap:6px}
    .em-q .qt{font-size:14.5px;font-weight:700;color:#e6edf3;white-space:nowrap}
    .em-q .qenvs{display:flex;gap:5px}
    .em-q .qe{width:24px;height:17px;border:1.4px solid #22d3ee;border-radius:3px;position:relative;background:#0a1520}
    .em-q .qe::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,transparent 46%,#22d3ee 48%,#22d3ee 52%,transparent 54%),linear-gradient(225deg,transparent 46%,#22d3ee 48%,#22d3ee 52%,transparent 54%)}
    .em-q.warn{border-color:#fbbf24}.em-q.warn .qe{border-color:#fbbf24}.em-q.warn .qe::after{background:linear-gradient(135deg,transparent 46%,#fbbf24 48%,#fbbf24 52%,transparent 54%),linear-gradient(225deg,transparent 46%,#fbbf24 48%,#fbbf24 52%,transparent 54%)}
    .em-q.bad{border-color:#f87171}.em-q.bad .qe{border-color:#f87171}.em-q.bad .qe::after{background:linear-gradient(135deg,transparent 46%,#f87171 48%,#f87171 52%,transparent 54%),linear-gradient(225deg,transparent 46%,#f87171 48%,#f87171 52%,transparent 54%)}
    .em-q.vi{border-color:#a78bfa}.em-q.vi .qe{border-color:#a78bfa}.em-q.vi .qe::after{background:linear-gradient(135deg,transparent 46%,#a78bfa 48%,#a78bfa 52%,transparent 54%),linear-gradient(225deg,transparent 46%,#a78bfa 48%,#a78bfa 52%,transparent 54%)}
    .em-dir{border:1.6px solid #2d4a63;border-radius:8px;background:#122232;display:flex;align-items:center;gap:8px;padding:6px 12px;font-family:var(--mono);font-size:14px;font-weight:700;color:#e6edf3}
    .em-dir.hi{border-color:#22d3ee;background:#123044;color:#fff}
    .em-dir.am{border-color:#fbbf24;background:#2e240e;color:#fde68a}
    .em-dir.gr{border-color:#34d399;background:#113125;color:#a7f3d0}
    .em-ent{border:1.5px solid #2d4a63;border-radius:9px;background:rgba(10,17,25,.96);font-family:var(--mono);font-size:13px;overflow:hidden}
    .em-ent .eh{background:#13283a;color:#e6edf3;font-weight:700;text-align:center;padding:5px 8px;border-bottom:1px solid #2d4a63;font-size:14px}
    .em-ent .ef{padding:3px 10px;display:flex;align-items:center;gap:6px;color:#cbd5e1;border-bottom:1px solid #152230}
    .em-ent .ef:last-child{border-bottom:0}
    .em-ent .ef i{margin-left:auto;font-style:normal;font-size:11px;color:#fbbf24;font-weight:600}
    .em-ent .ef.hl{background:rgba(34,211,238,.18);color:#fff}
    .em-ent .ef.ok{background:rgba(52,211,153,.18);color:#a7f3d0}
    .em-ent .ef.bad{background:rgba(248,113,113,.2);color:#fecaca;text-decoration:line-through}
    .em-banner{border:1.5px solid #22d3ee;border-radius:10px;background:rgba(12,28,40,.92);padding:10px 18px;font-size:16px;line-height:1.5;text-align:center;color:#e6edf3}
    .em-banner.warn{border-color:#fbbf24;background:rgba(44,32,10,.9)}
    .em-banner.ok{border-color:#34d399;background:rgba(12,44,32,.9)}
    .em-lsm-row{border:1.5px solid #2d4a63;border-radius:9px;background:rgba(13,22,32,.92);display:flex;align-items:center;padding:0 14px;gap:14px}
    .em-lsm-row.mem{border-color:#f87171;background:rgba(125,24,32,.55)}
    .em-lsm-lbl{width:136px;flex:0 0 auto;font-size:14px;font-weight:700;color:#e6edf3;line-height:1.3}
    .em-lsm-lbl small{display:block;font-size:12px;color:#9fb0c0;font-weight:500}
    .em-lsm-row.mem .em-lsm-lbl small{color:#fecaca}
    .em-lsm-blocks{flex:1;display:flex;align-items:center;justify-content:space-evenly;gap:8px}
    .em-cyl{height:36px;border:1.6px solid #60a5fa;border-radius:8px/5px;background:linear-gradient(180deg,#1a334d,#102030);position:relative;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:11px;color:#cbd5e1}
    .em-lsm-row.mem .em-cyl{border-color:#fca5a5;background:linear-gradient(180deg,#7f1d1d,#450a0a);color:#fff}
    .em-badge{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#0e7490;border:1.5px solid #22d3ee;color:#fff;font-family:var(--mono);font-size:12.5px;font-weight:700}
    .em-hdr-card{border:1.5px solid #2d4a63;border-radius:10px;background:#0a1118;overflow:hidden;font-family:var(--mono);font-size:14px}
    .em-hdr-card .hh{background:#132030;padding:8px 14px;font-family:var(--sans);font-weight:700;color:#22d3ee;border-bottom:1px solid #22303f;display:flex;justify-content:space-between}
    .em-hdr-card .hr{display:grid;grid-template-columns:130px 1fr;padding:7px 14px;border-bottom:1px solid #16222f;transition:background .35s}
    .em-hdr-card .hr:last-child{border-bottom:0}
    .em-hdr-card .hr .hk{color:#9fb0c0;font-weight:600}
    .em-hdr-card .hr.hl{background:rgba(34,211,238,.16)}
    .em-hdr-card .hr.ok{background:rgba(52,211,153,.14)}
    .em-pass{display:inline-block;padding:1px 8px;border-radius:12px;background:#123a2c;border:1px solid #34d399;color:#34d399;font-weight:700;font-size:12px;margin-right:8px}
    .em-barw{background:#121e2b;border:1px solid #22303f;border-radius:8px;padding:10px 14px}
    .em-barw .bt{display:flex;justify-content:space-between;font-size:15px;margin-bottom:6px}
    .em-barw .tr{height:16px;background:#091018;border-radius:8px;overflow:hidden}
    .em-barw .tr i{display:block;height:100%;border-radius:8px;transition:width .9s ease}
    .em-vpic{border:1.5px solid #294158;border-radius:12px;background:rgba(14,24,36,.92);padding:8px 11px;display:flex;flex-direction:column;gap:6px;transition:border-color .35s,box-shadow .35s}
    .em-vpic .vh{font-size:13px;font-weight:700;color:#7dd3fc;letter-spacing:.4px;display:flex;justify-content:space-between;align-items:center}
    .em-vpic .vrow{display:grid;gap:8px;align-items:stretch}
    .em-vp-item{position:relative;overflow:hidden;border:1.5px solid #24384c;border-radius:10px;background:rgba(10,18,28,.85);padding:7px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;opacity:.52;transform:scale(.95);transition:opacity .32s,transform .32s,border-color .32s,box-shadow .32s,background .32s}
    .em-vp-item.seen{opacity:.9;transform:scale(1);border-color:#33506b}
    .em-vp-item.hl{opacity:1;transform:scale(1.07);border-color:#22d3ee;background:rgba(14,52,70,.9);box-shadow:0 0 0 1.8px #22d3ee,0 0 22px rgba(34,211,238,.55);z-index:3;animation:emVpFlip .52s cubic-bezier(.2,1.3,.35,1)}
    .em-vp-item.hl-g{opacity:1;transform:scale(1.07);border-color:#34d399;background:rgba(14,58,44,.9);box-shadow:0 0 0 1.8px #34d399,0 0 22px rgba(52,211,153,.55);z-index:3;animation:emVpBounce .5s cubic-bezier(.18,1.38,.32,1)}
    .em-vp-item.hl-a{opacity:1;transform:scale(1.07);border-color:#fbbf24;background:rgba(66,46,12,.9);box-shadow:0 0 0 1.8px #fbbf24,0 0 22px rgba(251,191,36,.55);z-index:3;animation:emVpShake .5s ease-out}
    .em-vp-item.hl-v{opacity:1;transform:scale(1.07);border-color:#a78bfa;background:rgba(44,28,74,.9);box-shadow:0 0 0 1.8px #a78bfa,0 0 22px rgba(167,139,250,.55);z-index:3;animation:emVpFlip .52s cubic-bezier(.2,1.3,.35,1)}
    @keyframes emVpFlip{0%{transform:perspective(500px) rotateY(-72deg) scale(.86)}60%{transform:perspective(500px) rotateY(12deg) scale(1.12)}100%{transform:perspective(500px) rotateY(0) scale(1.07)}}
    @keyframes emVpBounce{0%{transform:scale(.76)}55%{transform:scale(1.16)}80%{transform:scale(1.02)}100%{transform:scale(1.07)}}
    @keyframes emVpShake{0%{transform:scale(.85)}25%{transform:scale(1.1) translateX(-4px) rotate(-3deg)}50%{transform:scale(1.1) translateX(4px) rotate(3deg)}75%{transform:scale(1.08) translateX(-2px)}100%{transform:scale(1.07) translateX(0)}}
    .em-vp-item svg{width:34px;height:34px;flex:none}
    .em-vp-item .vl{font-size:12.5px;font-weight:700;color:#e6edf3;line-height:1.2;text-align:center}
    .em-vp-item .vs{font-size:11px;color:#9fb0c0;line-height:1.2;text-align:center}
    .em-vp-big{flex-direction:row;gap:10px;padding:8px 12px}
    .em-vp-big svg{width:40px;height:40px}
    .em-vp-big .vnum{font-size:24px;font-weight:800;color:#22d3ee;font-family:var(--mono);letter-spacing:.5px;line-height:1.1}
    .em-vp-flow{display:flex;align-items:center;justify-content:space-between;gap:6px}
    .em-vp-flow .em-vp-item{flex:1;padding:6px 5px}
    .em-vp-arr{display:flex;flex-direction:column;align-items:center;gap:2px;font-family:var(--mono);font-size:11px;font-weight:700;color:#64748b;transition:color .3s,transform .3s}
    .em-vp-arr.hl{color:#22d3ee;transform:scale(1.1)}
    .em-vp-arr.hl-g{color:#34d399;transform:scale(1.1)}
    /* === 情境 1：斷線火花／主機失聯震動／重試旋轉 === */
    @keyframes emZap{0%{opacity:0;transform:scale(.3) rotate(-25deg)}35%{opacity:1;transform:scale(1.3) rotate(12deg)}65%{transform:scale(.95) rotate(-8deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
    @keyframes emDeadShake{0%,100%{transform:translateX(0)}18%{transform:translateX(-7px) rotate(-1.2deg)}36%{transform:translateX(7px) rotate(1.2deg)}54%{transform:translateX(-5px)}72%{transform:translateX(4px)}}
    @keyframes emSpin{to{transform:rotate(360deg)}}
    .em-spark{width:54px;height:54px;border-radius:50%;background:radial-gradient(circle,rgba(248,113,113,.38),rgba(248,113,113,.08) 65%,transparent);border:2px solid #f87171;display:flex;align-items:center;justify-content:center;color:#fca5a5;font-weight:900;font-size:22px;box-shadow:0 0 26px rgba(248,113,113,.75);animation:emZap .48s cubic-bezier(.18,1.4,.32,1) both;z-index:24}
    .em-dead{filter:grayscale(.75) brightness(.75);border-color:#f87171 !important;background:rgba(52,18,22,.85) !important;animation:emDeadShake .55s ease-out}
    .em-retry-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:20px;background:rgba(56,42,10,.92);border:1.6px solid #fbbf24;color:#fde68a;font-size:13px;font-weight:700;box-shadow:0 0 18px rgba(251,191,36,.35)}
    .em-retry-badge svg{width:18px;height:18px;animation:emSpin 1.8s linear infinite}
    /* === 情境 2：公式積木飛入與立體雙柱高度對比 === */
    .em-eq-stage{border:1.5px solid #294158;border-radius:12px;background:rgba(12,21,32,.92);padding:14px 18px;display:flex;flex-direction:column;gap:10px}
    .em-eq-line{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:46px}
    .em-eq-blk{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9px;background:#132334;border:1.5px solid #2d4c68;font-family:var(--mono);font-size:17px;font-weight:800;color:#e2e8f0;opacity:0;transform:translateY(-14px) scale(.78);transition:opacity .38s,transform .42s cubic-bezier(.2,1.35,.35,1),border-color .3s,box-shadow .3s}
    .em-eq-blk.on{opacity:1;transform:none}
    .em-eq-blk.cy{border-color:#22d3ee;color:#67e8f9;box-shadow:0 0 18px rgba(34,211,238,.35)}
    .em-eq-blk.am{border-color:#fbbf24;color:#fde68a;box-shadow:0 0 18px rgba(251,191,36,.35)}
    .em-eq-blk.gr{border-color:#34d399;color:#6ee7b7;box-shadow:0 0 20px rgba(52,211,153,.4)}
    .em-eq-op{font-size:20px;font-weight:900;color:#64748b;opacity:0;transition:opacity .3s}
    .em-eq-op.on{opacity:1;color:#94a3b8}
    .em-pillars{border:1.5px solid #294158;border-radius:12px;background:rgba(11,19,29,.92);padding:12px 18px;display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:end}
    .em-pcol{display:flex;flex-direction:column;align-items:center;gap:6px;height:215px;justify-content:flex-end}
    .em-pbar-wrap{width:100%;height:150px;display:flex;align-items:flex-end;justify-content:center;position:relative;border-bottom:2px solid #2b4258}
    .em-pbar{width:68%;height:0%;overflow:hidden;border-radius:10px 10px 2px 2px;position:relative;transition:height .95s cubic-bezier(.22,1.15,.36,1);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:8px}
    .em-pbar.am{background:linear-gradient(180deg,#fbbf24,#b45309);box-shadow:0 0 24px rgba(251,191,36,.4)}
    .em-pbar.rd{background:linear-gradient(180deg,#f87171,#991b1b);box-shadow:0 0 28px rgba(248,113,113,.55)}
    .em-pbar b{font-family:var(--mono);font-size:18px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6)}
    .em-pbadge{position:absolute;top:-28px;padding:2px 10px;border-radius:14px;background:#7f1d1d;border:1.5px solid #f87171;color:#fecaca;font-size:12px;font-weight:800;opacity:0;transform:scale(.6);transition:opacity .35s,transform .4s cubic-bezier(.2,1.4,.35,1)}
    .em-pbadge.on{opacity:1;transform:scale(1)}
    /* === 情境 3：四條瓶頸管線塞車 → 當場分裂擴容 === */
    @keyframes emFlowRed{0%{background-position:0 0}100%{background-position:36px 0}}
    @keyframes emFlowGrn{0%{background-position:0 0}100%{background-position:28px 0}}
    @keyframes emClonePop{0%{opacity:0;transform:translateX(-18px) scale(.4)}65%{opacity:1;transform:translateX(3px) scale(1.14)}100%{opacity:1;transform:none}}
    .em-pipe-row{display:grid;grid-template-columns:155px 1fr 78px 170px;align-items:center;gap:12px;padding:8px 14px;border-radius:10px;border:1.5px solid #223447;background:rgba(12,21,31,.9);transition:border-color .35s,box-shadow .35s,background .35s}
    .em-pipe-row.jam{border-color:#f87171;background:rgba(54,18,22,.82);box-shadow:0 0 22px rgba(248,113,113,.4)}
    .em-pipe-row.ok{border-color:#34d399;background:rgba(14,44,36,.82);box-shadow:0 0 18px rgba(52,211,153,.32)}
    .em-pipe-track{height:22px;border-radius:11px;background:#0a131d;border:1px solid #233649;overflow:hidden;position:relative}
    .em-pipe-fill{height:100%;width:30%;border-radius:10px;background:linear-gradient(90deg,#0e7490,#22d3ee);transition:width .7s ease,background .4s}
    .em-pipe-row.jam .em-pipe-fill{width:94%;background:repeating-linear-gradient(60deg,#ef4444 0 10px,#b91c1c 10px 20px);background-size:36px 36px;animation:emFlowRed .55s linear infinite}
    .em-pipe-row.ok .em-pipe-fill{width:34%;background:repeating-linear-gradient(60deg,#34d399 0 10px,#059669 10px 20px);background-size:28px 28px;animation:emFlowGrn .9s linear infinite}
    .em-pipe-pct{font-family:var(--mono);font-size:15px;font-weight:800;text-align:right;color:#94a3b8}
    .em-pipe-row.jam .em-pipe-pct{color:#fca5a5}
    .em-pipe-row.ok .em-pipe-pct{color:#6ee7b7}
    .em-nodes{display:flex;align-items:center;gap:6px}
    .em-nd{padding:4px 8px;border-radius:7px;background:#162738;border:1.4px solid #3b5875;font-size:12px;font-weight:700;color:#cbd5e1;white-space:nowrap}
    .em-nd.clone{display:none;border-color:#34d399;background:#0f3a2c;color:#6ee7b7}
    .em-pipe-row.ok .em-nd.clone{display:inline-block;animation:emClonePop .48s cubic-bezier(.18,1.38,.32,1) both}
    .em-pipe-row.ok .em-nd.clone:nth-child(3){animation-delay:.14s}
    /* === 情境 4：SPF / DKIM / DMARC 安檢掃描門 === */
    @keyframes emLaser{0%,100%{top:12%}50%{top:82%}}
    @keyframes emCrack{0%{transform:scale(1)}40%{transform:scale(1.25) rotate(-8deg)}100%{transform:scale(1) rotate(6deg)}}
    .em-gate{position:relative;overflow:hidden;border:1.8px solid #2b445c;border-radius:12px;background:rgba(12,22,34,.92);padding:10px 12px;display:flex;flex-direction:column;gap:4px;transition:border-color .35s,box-shadow .35s}
    .em-gate .laser{position:absolute;left:0;right:0;height:2.5px;background:#22d3ee;box-shadow:0 0 12px #22d3ee;opacity:0;pointer-events:none}
    .em-gate.scan .laser{opacity:1;animation:emLaser .85s ease-in-out infinite}
    .em-gate.pass{border-color:#34d399;box-shadow:0 0 20px rgba(52,211,153,.38)}
    .em-gate.fail{border-color:#f87171;box-shadow:0 0 22px rgba(248,113,113,.48);background:rgba(56,18,22,.88)}
    .em-seal{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:12px;font-size:12px;font-weight:800;margin-top:4px;width:fit-content}
    .em-seal.ok{background:#123a2c;border:1.4px solid #34d399;color:#6ee7b7}
    .em-seal.bad{background:#4c1414;border:1.4px solid #f87171;color:#fecaca;animation:emCrack .45s ease-out both}
    /* === 電影級無方格物理劇場（人海倍增 / 信封暴雨 / Server 過載爆炸） === */
    .th-wrap{position:relative;width:100%;height:100%;overflow:visible}
    @keyframes thCrowdPop{0%{opacity:0;transform:scale(.15)}65%{opacity:1;transform:scale(1.18)}100%{opacity:1;transform:scale(1)}}
    @keyframes thMailStorm{0%{opacity:0;transform:translate(0,0) scale(.6) rotate(-12deg)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(var(--tx,480px),var(--ty,0px)) scale(1.05) rotate(8deg)}}
    @keyframes thSrvShake{0%,100%{transform:translate(0,0) rotate(0)}15%{transform:translate(-6px,-3px) rotate(-2deg)}30%{transform:translate(6px,3px) rotate(2deg)}45%{transform:translate(-7px,2px) rotate(-2.5deg)}60%{transform:translate(7px,-2px) rotate(2.5deg)}75%{transform:translate(-4px,3px) rotate(-1.5deg)}}
    @keyframes thBoomRing{0%{opacity:1;transform:scale(.2)}60%{opacity:.9;transform:scale(1.55)}100%{opacity:0;transform:scale(2.1)}}
    @keyframes thSmoke{0%{opacity:.75;transform:translateY(0) scale(.6)}100%{opacity:0;transform:translateY(-65px) scale(1.8)}}
    @keyframes thFanMail{0%{opacity:0;transform:translate(0,0) scale(.3)}70%{opacity:1;transform:translate(var(--fx),var(--fy)) scale(1.1)}100%{opacity:1;transform:translate(var(--fx),var(--fy)) scale(1)}}
    .th-crowd-dot{opacity:0;transform-origin:center}
    .th-crowd.on .th-crowd-dot{animation:thCrowdPop .48s var(--d,0s) cubic-bezier(.18,1.4,.32,1) forwards}
    .th-storm-mail{position:absolute;left:0;top:0;width:30px;height:22px;opacity:0;pointer-events:none}
    .th-storm.on .th-storm-mail{animation:thMailStorm var(--dur,.9s) var(--d,0s) linear infinite}
    .th-srv{transition:filter .35s,transform .35s}
    .th-srv.overload{animation:thSrvShake .32s linear infinite}
    .th-srv.boom .th-srv-body{fill:#450a0a;stroke:#f87171}
    .th-srv.boom .th-crack{opacity:1 !important}
    .th-boom-ring{position:absolute;left:50%;top:50%;width:180px;height:180px;margin:-90px 0 0 -90px;border-radius:50%;border:4px solid #f87171;box-shadow:0 0 40px #ef4444,inset 0 0 30px #fbbf24;opacity:0;pointer-events:none}
    .th-boom-ring.fire{animation:thBoomRing .85s ease-out forwards}
    .th-smoke{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(148,163,184,.55),transparent 70%);opacity:0;pointer-events:none}
    .th-smoke.on{animation:thSmoke 1.4s var(--d,0s) ease-out infinite}
    .th-fan-item{position:absolute;left:0;top:0;opacity:0}
    .th-fan.on .th-fan-item{animation:thFanMail .52s var(--d,0s) cubic-bezier(.18,1.35,.32,1) forwards}
    .th-tag-boom{display:inline-block;white-space:nowrap;padding:6px 16px;border-radius:10px;background:rgba(127,29,29,.95);border:2px solid #f87171;color:#fef08a;font-size:18px;font-weight:900;letter-spacing:1px;box-shadow:0 0 30px rgba(239,68,68,.75);opacity:0;transform:scale(.4) rotate(-8deg);transition:opacity .35s,transform .42s cubic-bezier(.18,1.45,.32,1)}
    .th-tag-boom.on{opacity:1;transform:scale(1) rotate(-5deg)}
  `;

  if (!document.getElementById('emailCustomSceneCss')) {
    const st = document.createElement('style');
    st.id = 'emailCustomSceneCss';
    st.textContent = CSS_CUSTOM;
    document.head.appendChild(st);
  }

  // 共用小幫手
  function grp(S, id, x, y, w, h, label, cls = '') {
    return S.el(id, x, y, w, h, label ? `<div class="gl">${label}</div>` : '', 'em-grp ' + cls);
  }
  function queueBox(S, id, x, y, w, h, label, cls = '') {
    return S.el(id, x, y, w, h,
      `<span class="qt">${label}</span><span class="qenvs"><span class="qe"></span><span class="qe"></span><span class="qe"></span></span>`,
      'em-q ' + cls);
  }
  function banner(S, id, x, y, w, html, cls = '') {
    return S.el(id, x, y, w, null, html, 'em-banner ' + cls);
  }
  function entity(S, id, x, y, w, title, fields) {
    const rows = fields.map((f, i) => {
      const [name, tag] = Array.isArray(f) ? f : [f, ''];
      return `<div class="ef" data-f="${i}"><span>${name}</span>${tag ? `<i>${tag}</i>` : ''}</div>`;
    }).join('');
    return S.el(id, x, y, w, null, `<div class="eh">${title}</div>${rows}`, 'em-ent');
  }
  function entHl(S, id, indices, cls = 'hl') {
    const el = S.$(id);
    if (!el) return;
    el.querySelectorAll('.ef').forEach(r => {
      r.classList.remove('hl', 'ok', 'bad');
      if ([].concat(indices).includes(+r.dataset.f)) r.classList.add(cls);
    });
  }
  const envelope = '<svg class="em-envelope" aria-hidden="true" viewBox="0 0 26 20"><rect x="1" y="2" width="24" height="16" rx="2.5" fill="#0b1721" stroke="currentColor" stroke-width="2"/><path d="m2 4 11 8L24 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function sendMail(S, path, color = 'cy', reverse = false, done) {
    S.pkt(null, null, { via: path, color, rev: reverse, label: envelope, dur: 850, done });
  }
  function hlPic(S, cardId, keys, cls = 'hl') {
    const el = S.$(cardId);
    if (!el) return;
    const set = new Set([].concat(keys));
    el.querySelectorAll('[data-vp]').forEach(n => {
      const was = n.classList.contains('hl') || n.classList.contains('hl-g') || n.classList.contains('hl-a') || n.classList.contains('hl-v');
      n.classList.remove('hl', 'hl-g', 'hl-a', 'hl-v');
      if (set.has(n.dataset.vp)) {
        n.classList.add(cls, 'seen');
      } else if (was) {
        n.classList.add('seen');
      }
    });
  }
  function settlePic(S, cardId) {
    const el = S.$(cardId);
    if (!el) return;
    el.querySelectorAll('[data-vp]').forEach(n => {
      n.classList.remove('hl', 'hl-g', 'hl-a', 'hl-v');
      n.classList.add('seen');
    });
  }

  function drawStorageLayer(S, x, y, w, h, prefix = 'st') {
    grp(S, prefix + '_grp', x, y, w, h, '儲存層', '');
    const items = [
      [prefix + '_meta', '詮釋資料', 'Metadata 資料庫', 'db'],
      [prefix + '_search', '搜尋儲存資料', '全文反向索引', 'db'],
      [prefix + '_obj', '附件', '物件儲存系統', 'card'],
      [prefix + '_cache', '最新 Email', '分散式快取', 'cache']
    ];
    const gap = 16;
    const bw = Math.floor((w - 28 - gap * 3) / 4);
    items.forEach(([id, t, s, icon], i) => {
      S.box(id, x + 14 + i * (bw + gap), y + 20, bw, h - 30, { icon, t, s, k: icon === 'cache' ? 'cache' : 'db' });
    });
  }

  function receivingServer(S) {
    grp(S, 'g_smtp', 213, 166, 176, 210, 'SMTP 接收入口', 'core');
    S.box('pol', 224, 200, 154, 54, { t: 'Email 接受策略', k: 'warn' });
    S.box('smtp', 224, 286, 154, 66, { icon: 'server', t: 'SMTP 伺服器', k: 'vi' });
    S.arrow('rp', 'pol@b', 'smtp@t', { color: 'am' });
  }
  function incomingQueue(S) {
    queueBox(S, 'q_in', 423, 289, 151, 59, '傳入佇列');
  }
  function receivingClient(S) {
    S.box('wm', 968, 111, 212, 66, { icon: 'cloud', t: 'Webmail', s: '收件者瀏覽器', row: 1, k: 'core' });
  }
  function receivedSoFar(S) {
    S.box('in_mail', 42, 112, 142, 64, { icon: 'msg', t: '外站郵件', s: 'SMTP', row: 1, k: 'core' });
    S.box('lb', 42, 286, 142, 66, { icon: 'gate', t: '負載平衡器', k: 'svc' });
    receivingServer(S);
    drawStorageLayer(S, 304, 456, 818, 126, 's7');
    S.arrow('r1', 'in_mail@b', 'lb@t', { label: '① SMTP', color: 'gy' });
    S.arrow('r2', 'lb@r', 'smtp@l', { label: '②', color: 'gy', ly: -18 });
    S.arrow('r3', 'smtp@b', 's7_obj@t', { color: 'gy', elbow: 'vhv', mid: 409, label: '③ 大附件', lpos: .68 });
    incomingQueue(S);
    S.arrow('r4', 'smtp@r', 'q_in@l', { label: '④', color: 'gy', ly: -18 });
  }

  window.EMAIL_CUSTOM_SCENES = {
    /* ==================== 第 1 章：面試問答（對話泡泡 + 十億人海撐爆劇場 + 圖像化需求） ==================== */
    requirements: {
      steps: [
        {
          init: S => {
            S.chat('ch', 48, 116, 636, 446);
            S.bub('ch', 'c', '應試者', '請問這個 Email 服務預計有多少使用者？登入驗證需要一起設計嗎？');
            S.after(420, () => S.bub('ch', 'i', '面試官', '大約 <b>10 億個活躍帳號</b>。身份驗證沿用既有服務，設計時先聚焦郵件本身。'));

            // 右半邊超大無方格劇場：1 個人悠閒寄信 → 講到「十億」瞬間人海倍增＋信封暴雨把單機 Server 撐爆！
            const rCrowd = [
              [35,55],[82,42],[132,52],[180,45],
              [22,108],[145,105],[195,112],
              [30,165],[82,175],[138,168],[188,162],
              [48,220],[105,228],[162,218]
            ].map(([cx, cy], i) =>
              `<g transform="translate(${cx},${cy})"><g class="th-crowd-dot" style="--d:${(i * 0.032).toFixed(2)}s">
                 <circle cx="0" cy="-9" r="6" fill="rgba(34,211,238,.28)" stroke="#22d3ee" stroke-width="2"/>
                 <path d="M-10 9c0-6 4.5-9.5 10-9.5s10 3.5 10 9.5" fill="rgba(34,211,238,.18)" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
               </g></g>`).join('');

            const rMails = Array.from({ length: 12 }, (_, i) => {
              const sy = 52 + (i % 6) * 32;
              const sx = 128 + (i % 3) * 24;
              const ty = (145 - sy) + ((i % 5) - 2) * 14;
              const tx = 360 - sx;
              const dur = (0.52 + (i % 4) * 0.12).toFixed(2);
              const del = (i * 0.075).toFixed(2);
              return `<svg class="th-storm-mail" style="left:${sx}px;top:${sy}px;--tx:${tx}px;--ty:${ty}px;--dur:${dur}s;--d:${del}s" viewBox="0 0 28 20" fill="none">
                <rect x="1" y="1" width="26" height="18" rx="3" fill="#172536" stroke="${i % 3 === 0 ? '#fbbf24' : '#22d3ee'}" stroke-width="2"/>
                <path d="m2 3 12 9L26 3" stroke="${i % 3 === 0 ? '#fbbf24' : '#22d3ee'}" stroke-width="2"/>
              </svg>`;
            }).join('');

            S.el('req_boom', 706, 112, 530, 455,
              `<div class="th-wrap">
                 <svg id="rb_crowd" class="th-crowd" viewBox="0 0 230 260" style="position:absolute;left:4px;top:16px;width:230px;height:260px;overflow:visible">
                   ${rCrowd}
                   <g transform="translate(88,125)">
                     <circle cx="0" cy="-14" r="11" fill="rgba(34,211,238,.25)" stroke="#67e8f9" stroke-width="2.8"/>
                     <path d="M-19 18c0-11 8.5-17 19-17s19 6 19 17" fill="rgba(34,211,238,.2)" stroke="#67e8f9" stroke-width="2.8" stroke-linecap="round"/>
                   </g>
                 </svg>
                 <div id="rb_lbl" style="position:absolute;left:18px;top:284px;font-family:var(--mono);font-size:21px;font-weight:900;color:#67e8f9">1 人寄 1 封信</div>

                 <div id="rb_storm" class="th-storm" style="position:absolute;inset:0;pointer-events:none">${rMails}</div>

                 <div style="position:absolute;left:340px;top:42px;width:175px;display:flex;flex-direction:column;align-items:center">
                   <div id="rb_sm1" class="th-smoke" style="left:45px;top:-15px;width:54px;height:54px;--d:0s"></div>
                   <div id="rb_sm2" class="th-smoke" style="left:82px;top:-22px;width:62px;height:62px;--d:.45s"></div>
                   <div id="rb_ring" class="th-boom-ring"></div>
                   <svg id="rb_srv" class="th-srv" viewBox="0 0 150 185" width="128" height="158" fill="none">
                     <rect class="th-srv-body" x="15" y="12" width="120" height="160" rx="12" fill="#102131" stroke="#34d399" stroke-width="3.5"/>
                     <rect x="28" y="28" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <rect x="28" y="72" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <rect x="28" y="116" width="94" height="32" rx="5" fill="#09131d" stroke="#2c445c" stroke-width="2"/>
                     <circle id="rb_l1" cx="44" cy="44" r="5" fill="#34d399"/>
                     <circle id="rb_l2" cx="44" cy="88" r="5" fill="#34d399"/>
                     <circle id="rb_l3" cx="44" cy="132" r="5" fill="#34d399"/>
                     <path d="M62 44h48M62 88h48M62 132h48" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
                     <path class="th-crack" style="opacity:0;transition:opacity .25s" d="M75 14 62 56 88 78 55 120 82 170 M115 48 82 78 118 112" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round"/>
                   </svg>
                   <div id="rb_cpu" style="margin-top:4px;font-family:var(--mono);font-size:14px;font-weight:800;color:#6ee7b7">單機 CPU 5%</div>
                   <div id="rb_boom" class="th-tag-boom" style="margin-top:6px;font-size:14px;padding:4px 10px">💥 BOOM！單機撐爆</div>
                 </div>

                 <!-- 底部：既有登入服務通行證（講到「身份驗證」亮起） -->
                 <div id="rb_auth" style="position:absolute;left:18px;top:350px;right:14px;display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:12px;border:1.6px solid #2a483c;background:rgba(12,32,28,.85);opacity:.22;transform:translateY(10px);transition:opacity .4s,transform .4s,box-shadow .4s">
                   <svg viewBox="0 0 40 40" width="40" height="40" fill="none" style="flex:none">
                     <rect x="9" y="18" width="22" height="16" rx="3.5" stroke="#34d399" stroke-width="2.4" fill="rgba(52,211,153,.16)"/>
                     <path d="M14 18v-4.5a6 6 0 0 1 12 0V18" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/>
                     <path d="m16 26 3 3 6-6" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div>
                     <div style="font-size:15px;font-weight:800;color:#6ee7b7">🔑 登入交給既有身份服務（免重做）</div>
                     <div style="font-size:12.5px;color:#9fb0c0">郵件服務只需讀取已驗證的 <code style="color:#67e8f9">user_id</code> 即可知道是誰</div>
                   </div>
                 </div>
               </div>`);
            S.arrow('rb_one', [835, 240], [1055, 225], { label: '1 封信', color: 'gr', dash: 1, w: 2 });
            S.pkt(null, null, { via: 'rb_one', color: 'gr', label: '✉️', dur: 850 });
          },
          cues: [
            { on: '十億', do: S => {
              S.del('rb_one');
              document.getElementById('rb_crowd')?.classList.add('on');
              document.getElementById('rb_storm')?.classList.add('on');
              const lbl = document.getElementById('rb_lbl');
              if (lbl) { lbl.textContent = '× 10 億人狂寄！'; lbl.style.color = '#fbbf24'; }
              const srv = document.getElementById('rb_srv');
              srv?.classList.add('overload');
              ['rb_l1', 'rb_l2', 'rb_l3'].forEach(id => document.getElementById(id)?.setAttribute('fill', '#ef4444'));
              ['rb_sm1', 'rb_sm2'].forEach(id => document.getElementById(id)?.classList.add('on'));
              const cpu = document.getElementById('rb_cpu');
              if (cpu) { cpu.textContent = '🔥 CPU 999% 超載！'; cpu.style.color = '#f87171'; }
              S.after(600, () => {
                srv?.classList.add('boom');
                document.getElementById('rb_ring')?.classList.add('fire');
                document.getElementById('rb_boom')?.classList.add('on');
              });
            }},
            { on: '身份驗證', do: () => {
              const a = document.getElementById('rb_auth');
              if (a) { a.style.opacity = '1'; a.style.transform = 'none'; a.style.boxShadow = '0 0 22px rgba(52,211,153,.45)'; }
            }}
          ]
        },
        {
          init: S => {
            // 進入 Step 1 時將 Step 0 大劇場收斂為上方精簡摘要卡 v1，下方展開核心操作圖像卡 v2
            S.del('req_boom'); S.del('rb_one');
            S.el('v1', 706, 100, 530, null,
              `<div class="vh"><span>① 規模與登入範圍</span><span style="color:#6ee7b7;font-weight:600">單機撐爆 → 分散式</span></div>
               <div class="vrow" style="grid-template-columns:1.25fr 1fr">
                 <div class="em-vp-item em-vp-big seen" data-vp="billion">
                   <svg viewBox="0 0 40 40" fill="none">
                     <circle cx="20" cy="13" r="6.5" stroke="#22d3ee" stroke-width="2.4" fill="rgba(34,211,238,.16)"/>
                     <path d="M8 33c0-6.2 5.4-10 12-10s12 3.8 12 10" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" fill="rgba(34,211,238,.12)"/>
                   </svg>
                   <div>
                     <div class="vnum">× 10 億</div>
                     <div class="vs" style="text-align:left">活躍使用者帳號</div>
                   </div>
                 </div>
                 <div class="em-vp-item em-vp-big seen" data-vp="auth">
                   <svg viewBox="0 0 40 40" fill="none">
                     <rect x="9" y="18" width="22" height="16" rx="3.5" stroke="#34d399" stroke-width="2.3" fill="rgba(52,211,153,.14)"/>
                     <path d="M14 18v-4.5a6 6 0 0 1 12 0V18" stroke="#34d399" stroke-width="2.3" stroke-linecap="round"/>
                     <path d="m16 26 3 3 6-6" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div>
                     <div class="vl" style="text-align:left">既有登入服務</div>
                     <div class="vs" style="text-align:left">請求帶入 user_id</div>
                   </div>
                 </div>
               </div>`, 'em-vpic');
            S.bub('ch', 'c', '應試者', '核心需要支援哪些操作？例如寄信、收信、資料夾與已讀／未讀狀態？');
            S.after(380, () => S.bub('ch', 'i', '面試官', '都要！包含寄信、收信、列出資料夾與郵件、開信，以及已讀／未讀篩選。'));
            S.el('v2', 706, 206, 530, null,
              `<div class="vh"><span>② 核心信箱操作</span><span style="color:#64748b;font-weight:500">收發・資料夾・已讀／未讀・跨裝置</span></div>
               <div class="vrow" style="grid-template-columns:repeat(6,1fr)">
                 <div class="em-vp-item" data-vp="send">
                   <svg viewBox="0 0 36 36" fill="none">
                     <rect x="4" y="10" width="21" height="15" rx="2.5" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.12)"/>
                     <path d="m5 11.5 9.5 7 9.5-7" stroke="#22d3ee" stroke-width="1.9" stroke-linejoin="round"/>
                     <path d="M25 18h8m0 0-3.2-3.2M33 18l-3.2 3.2" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div class="vl">寄信</div>
                 </div>
                 <div class="em-vp-item" data-vp="recv">
                   <svg viewBox="0 0 36 36" fill="none">
                     <path d="M18 4v9m0 0-3.5-3.5M18 13l3.5-3.5" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                     <path d="M6 17h24l2 12H4l2-12Z" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.14)" stroke-linejoin="round"/>
                     <path d="M5 23h7l2 3h8l2-3h7" stroke="#60a5fa" stroke-width="1.8" stroke-linejoin="round"/>
                   </svg>
                   <div class="vl">收信</div>
                 </div>
                 <div class="em-vp-item" data-vp="folder">
                   <svg viewBox="0 0 36 36" fill="none">
                     <path d="M5 11a2.5 2.5 0 0 1 2.5-2.5H15l2.5 3h11A2.5 2.5 0 0 1 31 14v13a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 5 27V11Z" stroke="#fbbf24" stroke-width="2" fill="rgba(251,191,36,.13)"/>
                     <path d="M11 19h14M11 23.5h9" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/>
                   </svg>
                   <div class="vl">資料夾</div>
                 </div>
                 <div class="em-vp-item" data-vp="read">
                   <svg viewBox="0 0 36 36" fill="none">
                     <path d="M5 15.5 18 7l13 8.5" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/>
                     <rect x="10" y="10.5" width="16" height="11" rx="1.5" fill="#e2e8f0" stroke="#34d399" stroke-width="1.4"/>
                     <path d="M13 14.5h10M13 17.5h7" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>
                     <path d="M5 15.5V29a2 2 0 0 0 2 2h22a2 2 0 0 0 2-2V15.5l-13 8-13-8Z" stroke="#34d399" stroke-width="2" fill="rgba(16,52,44,.9)" stroke-linejoin="round"/>
                   </svg>
                   <div class="vl" style="color:#34d399">已讀</div>
                   <div class="vs">已打開</div>
                 </div>
                 <div class="em-vp-item" data-vp="unread">
                   <svg viewBox="0 0 36 36" fill="none">
                     <rect x="5" y="11" width="26" height="18" rx="2.5" stroke="#f87171" stroke-width="2.1" fill="rgba(248,113,113,.15)"/>
                     <path d="m6 12.5 12 9 12-9" stroke="#f87171" stroke-width="2" stroke-linejoin="round"/>
                     <circle cx="30" cy="10" r="4.5" fill="#ef4444" stroke="#0b1016" stroke-width="1.6"/>
                   </svg>
                   <div class="vl" style="color:#fca5a5">未讀</div>
                   <div class="vs">未打開</div>
                 </div>
                 <div class="em-vp-item" data-vp="device">
                   <svg viewBox="0 0 36 36" fill="none">
                     <rect x="4" y="8" width="18" height="13" rx="2" stroke="#a78bfa" stroke-width="2" fill="rgba(167,139,250,.14)"/>
                     <path d="M9 24h8" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/>
                     <rect x="23" y="13" width="9" height="16" rx="2" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.16)"/>
                     <circle cx="27.5" cy="26" r="1" fill="#22d3ee"/>
                   </svg>
                   <div class="vl">跨裝置</div>
                 </div>
               </div>`, 'em-vpic');
          },
          cues: [
            { on: '寄信', do: S => hlPic(S, 'v2', 'send', 'hl') },
            { on: '收信', do: S => hlPic(S, 'v2', 'recv', 'hl') },
            { on: '資料夾', do: S => hlPic(S, 'v2', 'folder', 'hl-a') },
            { on: '開一封信', do: S => hlPic(S, 'v2', 'read', 'hl-g') },
            { on: '已讀', do: S => hlPic(S, 'v2', 'read', 'hl-g') },
            { on: '未讀', do: S => hlPic(S, 'v2', 'unread', 'hl-a') },
            { on: '手機', do: S => hlPic(S, 'v2', 'device', 'hl-v') }
          ]
        },
        {
          init: S => {
            settlePic(S, 'v2');
            S.bub('ch', 'c', '應試者', '需要支援全文搜尋、附件、反垃圾郵件與防毒掃描嗎？');
            S.after(380, () => S.bub('ch', 'i', '面試官', '需要：依主旨／寄件者／正文搜尋，支援附件與垃圾信／病毒保護。'));
            S.el('v3', 706, 344, 530, null,
              `<div class="vh"><span>③ 進階與耗時功能（各自獨立路徑）</span></div>
               <div class="vrow" style="grid-template-columns:repeat(3,1fr)">
                 <div class="em-vp-item" data-vp="search">
                   <svg viewBox="0 0 36 36" fill="none">
                     <circle cx="16" cy="16" r="8.5" stroke="#22d3ee" stroke-width="2.3" fill="rgba(34,211,238,.12)"/>
                     <path d="m22.5 22.5 7.5 7.5" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round"/>
                     <path d="M12.5 15.5h7M12.5 18.5h4.5" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round"/>
                   </svg>
                   <div class="vl">全文搜尋</div>
                   <div class="vs">主旨／寄件者／正文</div>
                 </div>
                 <div class="em-vp-item" data-vp="attach">
                   <svg viewBox="0 0 36 36" fill="none">
                     <path d="M23.5 13.5 14 23a4 4 0 0 1-5.6-5.6l10.5-10.5a6 6 0 0 1 8.5 8.5L16.5 26.3a2.2 2.2 0 0 1-3.1-3.1l9-9" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div class="vl">附件檔案</div>
                   <div class="vs">PDF／圖片／大檔</div>
                 </div>
                 <div class="em-vp-item" data-vp="protect">
                   <svg viewBox="0 0 36 36" fill="none">
                     <path d="M18 5 7 9.5v8.2c0 6.8 4.6 12.1 11 14.3 6.4-2.2 11-7.5 11-14.3V9.5L18 5Z" stroke="#a78bfa" stroke-width="2.2" fill="rgba(167,139,250,.15)" stroke-linejoin="round"/>
                     <path d="m13.5 18 3.2 3.2 6.3-6.5" stroke="#34d399" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <div class="vl">反垃圾＆防毒</div>
                   <div class="vs">過濾垃圾信與惡意檔</div>
                 </div>
               </div>`, 'em-vpic');
          },
          cues: [
            { on: '搜尋', do: S => hlPic(S, 'v3', 'search', 'hl') },
            { on: '附件', do: S => hlPic(S, 'v3', 'attach', 'hl-a') },
            { on: '垃圾郵件', do: S => hlPic(S, 'v3', 'protect', 'hl-v') },
            { on: '惡意內容', do: S => hlPic(S, 'v3', 'protect', 'hl-v') }
          ]
        },
        {
          init: S => {
            settlePic(S, 'v3');
            S.bub('ch', 'c', '應試者', '主要客戶端是 Webmail 嗎？跨網域投遞還是走 SMTP？');
            S.after(380, () => S.bub('ch', 'i', '面試官', '對，前端以 Webmail（HTTPS）為主；跨網域伺服器交接沿用 SMTP。'));
            S.el('v4', 706, 466, 530, null,
              `<div class="vh"><span>④ 客戶端與跨網域協定</span></div>
               <div class="em-vp-flow">
                 <div class="em-vp-item" data-vp="webmail">
                   <svg viewBox="0 0 36 36" fill="none">
                     <rect x="4" y="7" width="28" height="22" rx="3" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.12)"/>
                     <path d="M4 13h28" stroke="#22d3ee" stroke-width="1.8"/>
                     <circle cx="8" cy="10" r="1.2" fill="#f87171"/><circle cx="11.5" cy="10" r="1.2" fill="#fbbf24"/><circle cx="15" cy="10" r="1.2" fill="#34d399"/>
                   </svg>
                   <div class="vl">Webmail</div>
                 </div>
                 <div class="em-vp-arr" data-vp="https"><span>🔒 HTTPS</span><span>───▶</span></div>
                 <div class="em-vp-item" data-vp="our">
                   <svg viewBox="0 0 36 36" fill="none">
                     <rect x="7" y="6" width="22" height="10" rx="2.5" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.15)"/>
                     <rect x="7" y="20" width="22" height="10" rx="2.5" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.15)"/>
                     <circle cx="12" cy="11" r="1.4" fill="#34d399"/><circle cx="12" cy="25" r="1.4" fill="#34d399"/>
                   </svg>
                   <div class="vl">我方服務</div>
                 </div>
                 <div class="em-vp-arr" data-vp="smtp"><span>✉️ SMTP</span><span>───▶</span></div>
                 <div class="em-vp-item" data-vp="ext">
                   <svg viewBox="0 0 36 36" fill="none">
                     <circle cx="18" cy="18" r="11" stroke="#34d399" stroke-width="2" fill="rgba(52,211,153,.12)"/>
                     <ellipse cx="18" cy="18" rx="5" ry="11" stroke="#34d399" stroke-width="1.6"/>
                     <path d="M7.5 18h21" stroke="#34d399" stroke-width="1.6"/>
                   </svg>
                   <div class="vl">外站網域</div>
                 </div>
               </div>`, 'em-vpic');
          },
          cues: [
            { on: 'Webmail', do: S => hlPic(S, 'v4', 'webmail', 'hl') },
            { on: 'HTTPS', do: S => hlPic(S, 'v4', ['webmail', 'https', 'our'], 'hl') },
            { on: 'SMTP', do: S => hlPic(S, 'v4', ['our', 'smtp', 'ext'], 'hl-g') }
          ]
        },
        {
          init: S => {
            settlePic(S, 'v4');
            banner(S, 'bn', 48, 598, 1188, '💡 把「列最新郵件、讀單封、搜多年舊信與附件」的頻率與延遲分開，後面才不會對所有操作硬套同一個儲存模型。', 'ok');
          },
          cues: [
            { on: '最新郵件', do: S => hlPic(S, 'v2', 'folder', 'hl-a') },
            { on: '讀單封', do: S => hlPic(S, 'v2', 'read', 'hl-g') },
            { on: '附件', do: S => { settlePic(S, 'v2'); hlPic(S, 'v3', ['search', 'attach'], 'hl'); } },
            { on: '儲存模型', do: S => { settlePic(S, 'v3'); S.glow('bn', 'glow-g'); } }
          ]
        }
      ]
    },

    /* ==================== 第 1 章：容量試算（逐項飛入公式 + 碼表急跳 + 兩座立體容量柱 2 倍高對比） ==================== */
    estimate: {
      steps: [
        {
          init: S => {
            S.el('eq_qps', 58, 118, 1164, null,
              `<div style="font-size:13px;color:#7dd3fc;font-weight:700;display:flex;justify-content:space-between">
                 <span>📤 寄件 QPS 推導算式</span>
                 <span id="c_qps_note" style="color:#64748b">書中以 10⁵ 秒粗估 ≈ 100,000 QPS</span>
               </div>
               <div class="em-eq-line">
                 <span class="em-eq-blk cy" id="q_a">👤 10 億帳號</span>
                 <span class="em-eq-op" id="q_op1">×</span>
                 <span class="em-eq-blk am" id="q_b">✉️ 10 封/日</span>
                 <span class="em-eq-op" id="q_op2">＝</span>
                 <span class="em-eq-blk" id="q_c">100 億封/天</span>
                 <span class="em-eq-op" id="q_op3">÷</span>
                 <span class="em-eq-blk" id="q_d">⏱️ 86,400 秒</span>
                 <span class="em-eq-op" id="q_op4">＝</span>
                 <span class="em-eq-blk gr" id="q_res"><b id="c_qps">0 / 秒</b></span>
               </div>
               <div class="tr" style="height:12px;background:#091018;border-radius:6px;overflow:hidden">
                 <i id="q_bar" style="display:block;height:100%;width:0%;border-radius:6px;background:linear-gradient(90deg,#0e7490,#22d3ee,#34d399);transition:width .95s cubic-bezier(.22,1.15,.36,1)"></i>
               </div>`, 'em-eq-stage');
          },
          cues: [
            { on: '十億', do: () => document.getElementById('q_a')?.classList.add('on') },
            { on: '寄十封', do: () => { ['q_op1', 'q_b'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '一百億', do: () => { ['q_op2', 'q_c'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '八萬六千四百', do: () => { ['q_op3', 'q_d'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '十一萬', do: S => {
              ['q_op4', 'q_res'].forEach(id => document.getElementById(id)?.classList.add('on'));
              const bar = document.getElementById('q_bar'); if (bar) bar.style.width = '78%';
              S.count('c_qps', 115741, { post: ' QPS', dur: 1100 });
            }}
          ]
        },
        {
          init: S => {
            S.el('eq_sto', 58, 256, 650, null,
              `<div style="font-size:13px;color:#fcd34d;font-weight:700">✉️ 年度儲存量算式拆解</div>
               <div class="em-eq-line">
                 <span class="em-eq-blk am" id="s_a">40 封/日 × 365</span>
                 <span class="em-eq-op" id="s_op1">＝</span>
                 <span class="em-eq-blk" id="s_b">14.6 兆封/年</span>
                 <span class="em-eq-op" id="s_op2">×</span>
                 <span class="em-eq-blk am" id="s_c">50 KB</span>
               </div>
               <div class="em-eq-line" id="att_row" style="opacity:.25;transition:opacity .4s">
                 <span class="em-eq-blk" id="a_a">📎 20% 含附件</span>
                 <span class="em-eq-op" id="a_op1">×</span>
                 <span class="em-eq-blk" id="a_b">500 KB</span>
                 <span class="em-eq-op" id="a_op2">＝</span>
                 <span class="em-eq-blk" id="a_c" style="border-color:#f87171;color:#fca5a5">1,460 PB/年</span>
               </div>`, 'em-eq-stage');
            S.el('pillars', 730, 256, 492, 238,
              `<div class="em-pcol">
                 <div class="em-pbar-wrap">
                   <div class="em-pbar am" id="p_body"><b id="c_body">0</b></div>
                 </div>
                 <div style="font-size:13px;font-weight:700;color:#fde68a">✉️ 非附件資料（PB/年）</div>
               </div>
               <div class="em-pcol">
                 <div class="em-pbar-wrap">
                   <div class="em-pbadge" id="p_x2">🔥 ×2 倍！必須拆到 S3</div>
                   <div class="em-pbar rd" id="p_att"><b id="c_att">0</b></div>
                 </div>
                 <div style="font-size:13px;font-weight:700;color:#fca5a5">📎 附件資料（PB/年）</div>
               </div>`, 'em-pillars');
          },
          cues: [
            { on: '四十封', do: () => document.getElementById('s_a')?.classList.add('on') },
            { on: '十四點六兆', do: () => { ['s_op1', 's_b'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '五十', do: () => { ['s_op2', 's_c'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '七百三十', do: S => {
              const p = document.getElementById('p_body'); if (p) p.style.height = '48%';
              S.count('c_body', 730, { post: ' PB', dur: 950 });
            }}
          ]
        },
        {
          init: () => {
            const row = document.getElementById('att_row'); if (row) row.style.opacity = '1';
          },
          cues: [
            { on: '五分之一', do: () => document.getElementById('a_a')?.classList.add('on') },
            { on: '五百', do: () => { ['a_op1', 'a_b'].forEach(id => document.getElementById(id)?.classList.add('on')); }},
            { on: '一千四百六十', do: S => {
              ['a_op2', 'a_c'].forEach(id => document.getElementById(id)?.classList.add('on'));
              const p = document.getElementById('p_att'); if (p) p.style.height = '96%';
              S.count('c_att', 1460, { post: ' PB', dur: 1050 });
            }},
            { on: '兩倍', do: () => document.getElementById('p_x2')?.classList.add('on') }
          ]
        },
        S => {
          S.box('k1', 58, 506, 276, 74, { icon: 'db', t: '多副本 × 3', s: '高可用與容災倍增容量', row: 1, k: 'db' });
          S.box('k2', 354, 506, 276, 74, { icon: 'key', t: '全文索引與快取', s: '額外衍生儲存空間', row: 1, k: 'vi' });
          S.box('k3', 650, 506, 276, 74, { icon: 'clock', t: '尖峰係數校正', s: '不能用平均 QPS 估硬體', row: 1, k: 'warn' });
          S.box('k4', 946, 506, 276, 74, { icon: 'gear', t: '壓縮與去重', s: '後續第 9 章可省下空間', row: 1, k: 'ok' });
        },
        S => {
          S.glow('pillars', 'glow-a');
          banner(S, 'bn', 58, 592, 1164, '🧪 點下方青色按鈕「開啟操作台」改改保留期（90 天 vs 1 年）與副本數，觀察 QPS 不變但儲存量如何暴增。', 'warn');
        }
      ]
    },

    /* ==================== 第 2 章：DNS MX 查詢（圖 8.2） ==================== */
    mx: {
      steps: [
        S => {
          S.box('snd', 68, 128, 230, 80, { icon: 'server', t: '寄件 SMTP 主機', s: '收件網域 gmail.com', row: 1, k: 'core' });
          S.box('dns', 396, 128, 200, 80, { icon: 'key', t: 'DNS', s: '查詢及回傳 MX', row: 1, k: 'vi' });
          S.arrow('a_dns', 'snd@r', 'dns@l', { both: 1, color: 'cy' });
          S.pkt(null, null, { via: 'a_dns', color: 'cy', label: 'MX?' });
          S.code('cmd', 68, 264, 565,
`$ nslookup
> set q=mx
> gmail.com
# 類型 MX    偏好值   郵件主機
MX           20      alt2.gmail-smtp-in.l.google.com.
MX           30      alt3.gmail-smtp-in.l.google.com.
MX           40      alt4.gmail-smtp-in.l.google.com.
MX            5      gmail-smtp-in.l.google.com.
MX           10      alt1.gmail-smtp-in.l.google.com.`, { title: '圖 8.2｜教材查詢當時的五筆 MX 紀錄', size: 16 });
          S.lines('cmd', [0, 1, 2]);
        },
        {
          init: S => {
            S.pkt(null, null, { via: 'a_dns', color: 'vi', rev: true, label: '5 筆 MX' });
            S.box('mx1', 780, 122, 425, 78, { icon: 'server', t: 'gmail-smtp-in.l.google.com', s: '偏好值 5', row: 1, k: 'svc' });
            S.box('mx2', 780, 252, 425, 78, { icon: 'server', t: 'alt1.gmail-smtp-in.l.google.com', s: '偏好值 10', row: 1, k: 'svc' });
            S.box('mx3', 780, 383, 425, 78, { icon: 'server', t: '其他候選 alt2、alt3、alt4', s: '偏好值 20、30、40', row: 1, k: 'svc' });
          },
          cues: [{ on: 'SMTP 連線', do: S => {
            S.lines('cmd', [7], 'ok');
            S.arrow('a_m1', 'snd@t:0.8', 'mx1@t:0.18', { elbow: 'vhv', mid: 110, color: 'gr' });
            S.pkt(null, null, { via: 'a_m1', color: 'gr', label: 'SMTP' });
            S.glow('mx1', 'glow-g');
          }}]
        },
        {
          cues: [
            { on: '無法連線', do: S => {
              S.unglow('mx1');
              S.add('mx1', 'em-dead');
              S.el('mx_zap', 722, 134, 54, 54, '⚡', 'em-spark');
              S.pkt(null, null, { via: 'a_m1', color: 'rd', label: '↩ 連線逾時', rev: true, dur: 650 });
            }},
            { on: '第二台', do: S => {
              S.lines('cmd', [8], 'hl');
              S.arrow('a_m2', 'snd@r:0.75', 'mx2@l', { elbow: 'hvh', mid: 680, color: 'am' });
              sendMail(S, 'a_m2', 'am', false, () => S.glow('mx2', 'glow-a'));
            }},
            { on: '成功交接', do: S => { S.pkt(null, null, { via: 'a_m2', color: 'gr', label: '✓ 250 OK', rev: true }); S.glow('mx2', 'glow-g'); }}
          ]
        },
        {
          cues: [
            { on: '連不上', do: S => {
              S.unglow('mx2');
              S.add('mx2', 'em-dead'); S.add('mx3', 'em-dead');
              S.el('mx_zap2', 722, 264, 54, 54, '⚡', 'em-spark');
            }},
            { on: '耐久佇列', do: S => {
              queueBox(S, 'rq', 779, 488, 425, 64, '寄件端的重試佇列（自動排程退避）', 'warn');
              S.arrow('a_rq', 'snd@r:0.85', 'rq@l', { elbow: 'hvh', mid: 704, color: 'am' });
              sendMail(S, 'a_rq', 'am', false, () => S.glow('rq', 'glow-a'));
            }}
          ]
        },
        S => {
          banner(S, 'bn', 68, 564, 1136, 'SMTP 暫時失敗時依 MX 順位與退避策略重試。若已收到永久無效地址的回覆，結束該收件者的工作。', 'warn');
        }
      ]
    },

    /* ==================== 第 2 章：MIME 結構 ==================== */
    mime: {
      steps: [
        S => {
          grp(S, 'env', 60, 125, 560, 440, 'MIME 複合郵件封包（multipart/mixed）', 'core');
          S.box('p_hdr', 90, 165, 500, 66, { icon: 'msg', t: '標頭：boundary="mail-part"', s: '宣告內容型別與各段落分隔邊界', row: 1, k: 'svc' });
          S.box('p_txt', 90, 250, 500, 88, { icon: 'msg', t: '段落 1：text/plain; charset=UTF-8', s: '「附上本期合約，請查收。」', row: 1, k: 'ok' });
          S.box('p_att', 90, 358, 500, 88, { icon: 'card', t: '段落 2：application/pdf（二進位附件）', s: 'PDF、相片或文件原始位元組', row: 1, k: 'warn' });
        },
        {
          init: S => {
            S.el('b64', 690, 150, 520, 155,
              `<div style="font-size:15px;font-weight:800;color:#c4b5fd;margin-bottom:8px">⚙️ Base64 編碼膨脹實況（3 Bytes → 4 字元）</div>
               <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                 <span style="width:76px;font-size:12px;color:#9fb0c0">原始 3B</span>
                 <div style="flex:1;height:20px;background:#0a131d;border-radius:6px;overflow:hidden"><div style="width:75%;height:100%;background:linear-gradient(90deg,#0e7490,#22d3ee);display:flex;align-items:center;justify-content:center;font:700 11px var(--mono);color:#fff">100%（3 Bytes）</div></div>
               </div>
               <div style="display:flex;align-items:center;gap:8px">
                 <span style="width:76px;font-size:12px;color:#fcd34d">編碼後</span>
                 <div style="flex:1;height:20px;background:#0a131d;border-radius:6px;overflow:hidden"><div id="b64_bar" style="width:75%;height:100%;background:linear-gradient(90deg,#b45309,#f87171);transition:width .9s cubic-bezier(.2,1.2,.35,1);display:flex;align-items:center;justify-content:center;font:700 11px var(--mono);color:#fff">100%</div></div>
               </div>`, 'em-eq-stage');
            S.arrow('a_b64', 'p_att@r', 'b64@l', { label: '二進位轉文字', color: 'am' });
            S.pkt('p_att', 'b64', { via: 'a_b64', color: 'am' });
          },
          cues: [
            { on: '四個字元', do: () => {
              const b = document.getElementById('b64_bar');
              if (b) { b.style.width = '100%'; b.textContent = '133%（+33% 體積膨脹！）'; }
            }}
          ]
        },
        S => {
          S.code('mc', 690, 330, 520,
`Content-Type: multipart/mixed; boundary="mail-part"
--mail-part
Content-Type: text/plain; charset=UTF-8
附上本期合約，請查收。
--mail-part
Content-Type: application/pdf
Content-Transfer-Encoding: base64
JVBERi0xLjQK...
--mail-part--`, { title: '實際傳輸的 MIME 內容', size: 13.5 });
          S.lines('mc', [0, 1, 4, 8]);
        },
        S => {
          S.box('lim', 90, 466, 500, 76, { icon: 'lock', t: '附件大小上限（可配置規則）', s: '書中歷史例：Outlook 20 MB / Gmail 25 MB', row: 1, k: 'warn' });
          S.glow('lim', 'glow-a');
        },
        S => {
          banner(S, 'bn', 60, 588, 1150, '📌 寄件入口先檢查大小 → 大附件存物件儲存保留引用 → 跨站送出時再依 MIME 結構組裝輸出。', 'ok');
        }
      ]
    },

    /* ==================== 第 2 章：圖 8.3 傳統郵件伺服器 ==================== */
    'classic-flow': {
      steps: [
        S => {
          // 完全照原書圖 8.3 左右對稱結構
          S.box('alice', 210, 110, 210, 62, { icon: 'user', t: '使用者 Alice', s: 'alice@outlook.com', row: 1, k: 'user' });
          S.box('c_out', 210, 200, 210, 64, { icon: 'msg', t: 'Outlook 客戶端', s: 'SMTP 提交', row: 1, k: 'core' });
          S.arrow('a_ac', 'alice@b', 'c_out@t', { color: 'cy' });

          grp(S, 'g_out', 70, 320, 440, 275, 'outlook.com 郵件伺服器', '');
          S.box('out_imap', 95, 355, 175, 76, { icon: 'folder', t: 'IMAP/POP', s: '伺服器', k: 'svc' });
          S.box('out_smtp', 310, 355, 175, 76, { icon: 'server', t: 'SMTP', s: '伺服器', k: 'core' });
          S.box('out_db', 195, 490, 190, 78, { icon: 'db', t: '儲存系統', s: '本機信箱', row: 1, k: 'db' });
          S.arrow('a_o_get', 'out_imap@b', 'out_db@t:0.3', { label: '取得', color: 'gy', dash: 1 });
          S.arrow('a_out_read', 'c_out@b:0.25', 'out_imap@t', { label: '取得', color: 'gy', dash: 1 });
          S.arrow('a_o_sav', 'out_smtp@b', 'out_db@t:0.7', { label: '保存', color: 'gy', dash: 1 });

          S.arrow('a_s1', 'c_out@b:0.7', 'out_smtp@t', { label: '① 發送 (SMTP)', color: 'cy' });
          sendMail(S, 'a_s1');
        },
        S => {
          // 右側 Gmail 群組與中間 DNS（書中註記：圖中未顯示，以虛線輔助框呈現）
          S.box('dns', 560, 210, 160, 70, { icon: 'key', t: 'DNS (MX)', s: '查 gmail.com', k: 'note' });
          S.arrow('a_dns', 'out_smtp@t:0.8', 'dns@b', { label: '查詢 MX', color: 'am', dash: 1 });
          S.pkt('out_smtp', 'dns', { via: 'a_dns', color: 'am' });

          grp(S, 'g_gm', 770, 320, 440, 275, 'gmail.com 郵件伺服器', '');
          S.box('gm_smtp', 795, 355, 175, 76, { icon: 'server', t: 'SMTP', s: '伺服器', k: 'core' });
          S.box('gm_imap', 1010, 355, 175, 76, { icon: 'folder', t: 'IMAP/POP', s: '伺服器', k: 'svc' });
          S.box('gm_db', 895, 490, 190, 78, { icon: 'db', t: '儲存系統', s: '本機信箱', row: 1, k: 'db' });
        },
        S => {
          S.arrow('a_s2', 'out_smtp@r', 'gm_smtp@l', { label: '② 發送 (SMTP)', color: 'cy' });
          sendMail(S, 'a_s2', 'cy', false, () => S.glow('gm_smtp', 'glow'));
        },
        S => {
          S.arrow('a_s3', 'gm_smtp@b', 'gm_db@t:0.3', { label: '③ 保存', color: 'gr' });
          sendMail(S, 'a_s3', 'gr', false, () => S.glow('gm_db', 'glow-g'));
        },
        S => {
          S.box('bob', 860, 110, 210, 62, { icon: 'user', t: '使用者 Bob', s: 'bob@gmail.com', row: 1, k: 'user' });
          S.box('c_gm', 860, 200, 210, 64, { icon: 'msg', t: 'Gmail 客戶端', s: 'IMAP / POP 取信', row: 1, k: 'ok' });
          S.arrow('a_cb', 'bob@b', 'c_gm@t', { color: 'gy' });
          S.arrow('a_gmail_send', 'c_gm@b:0.25', 'gm_smtp@t', { label: '發送', color: 'gy', dash: 1 });
          S.arrow('a_s4', 'c_gm@b:0.7', 'gm_imap@t', { label: '④ 取得 (IMAP/POP)', color: 'gr' });
          S.arrow('a_g_get', 'gm_imap@b', 'gm_db@t:0.7', { label: '取得', color: 'gr' });
          S.pkt(null, null, { via: 'a_s4', color: 'cy', label: '讀取請求', done: () =>
            sendMail(S, 'a_g_get', 'gr', true, () => sendMail(S, 'a_s4', 'gr', true)) });
        }
      ]
    },

    /* ==================== 第 2 章：圖 8.4 Maildir 郵件目錄（100% 照原書樹狀結構） ==================== */
    maildir: {
      steps: [
        S => {
          // 照原書圖 8.4 階層樹：home → home → user1/user2 → Maildir → cur/new/tmp
          S.el('d_root', 90, 125, 115, 42, '📁 home', 'em-dir');
          S.el('d_home', 225, 175, 115, 42, '📁 home', 'em-dir');
          S.el('d_u1', 375, 225, 125, 42, '📁 user1', 'em-dir hi');
          S.el('d_m1', 530, 275, 130, 42, '📁 Maildir', 'em-dir hi');
          S.el('d_u2', 375, 425, 125, 42, '📁 user2', 'em-dir');
          S.el('d_m2', 530, 475, 130, 42, '📁 Maildir', 'em-dir');

          S.arrow('e_rh', 'd_root@b:0.35', 'd_home@l', { elbow: 'vh', color: 'gy', noHead: 1 });
          S.arrow('e_hu1', 'd_home@b:0.35', 'd_u1@l', { elbow: 'vh', color: 'cy', noHead: 1 });
          S.arrow('e_hu2', 'd_home@b:0.35', 'd_u2@l', { elbow: 'vh', color: 'gy', noHead: 1 });
          S.arrow('e_u1m', 'd_u1@b:0.35', 'd_m1@l', { elbow: 'vh', color: 'cy', noHead: 1 });
          S.arrow('e_u2m', 'd_u2@b:0.35', 'd_m2@l', { elbow: 'vh', color: 'gy', noHead: 1 });
        },
        {
          init: S => {
            S.el('d1_cur', 710, 225, 145, 40, '📁 cur（已處理）', 'em-dir');
            S.el('d1_new', 710, 277, 145, 40, '📁 new（新信）', 'em-dir');
            S.el('d1_tmp', 710, 329, 145, 40, '📁 tmp（暫存）', 'em-dir');

            S.el('d2_cur', 710, 425, 110, 38, '📁 cur', 'em-dir');
            S.el('d2_new', 710, 475, 110, 38, '📁 new', 'em-dir');
            S.el('d2_tmp', 710, 525, 110, 38, '📁 tmp', 'em-dir');

            ['d1_cur', 'd1_new', 'd1_tmp'].forEach((id, i) => S.arrow('e1_' + i, 'd_m1@b:0.35', id + '@l', { elbow: 'vh', color: 'cy', noHead: 1 }));
            ['d2_cur', 'd2_new', 'd2_tmp'].forEach((id, i) => S.arrow('e2_' + i, 'd_m2@b:0.35', id + '@l', { elbow: 'vh', color: 'gy', noHead: 1 }));
            S.box('mv', 910, 225, 310, 144, { icon: 'msg', t: '單封郵件生命週期', s: '1. 先寫入 <b>tmp</b>（避免讀到半成品）<br>2. 寫完搬進 <b>new</b><br>3. 客戶端讀取後移至 <b>cur</b>', k: 'core' });
          },
          cues: [
            { on: 'tmp', do: S => { S.add('d1_tmp', 'am'); S.glow('d1_tmp', 'glow-a'); }},
            { on: 'new', do: S => {
              S.unglow('d1_tmp'); S.add('d1_new', 'hi');
              S.arrow('a_tn', 'd1_tmp@r', 'd1_new@r', { curve: 26, color: 'am' });
              S.pkt('d1_tmp', 'd1_new', { via: 'a_tn', color: 'am', done: () => S.glow('d1_new', 'glow') });
            }},
            { on: 'cur', do: S => {
              S.unglow('d1_new'); S.add('d1_cur', 'gr');
              S.arrow('a_nc', 'd1_new@r', 'd1_cur@r', { curve: 26, color: 'gr' });
              S.pkt('d1_new', 'd1_cur', { via: 'a_nc', color: 'gr', done: () => S.glow('d1_cur', 'glow-g') });
            }}
          ]
        },
        S => {
          S.box('lim', 910, 400, 310, 165, { icon: 'warn', t: '單機 Maildir 極限', s: '• 數十億小檔案 → 磁碟 I/O 瓶頸<br>• 檢索與備份極度困難<br>• 單機磁碟損毀即掉信（無高可用）', k: 'bad' });
          S.glow('lim', 'glow-r');
        },
        S => {
          S.box('evo', 70, 588, 1150, 56, { t: '從純文字發展到多媒體、對話串、標籤與全文搜尋 → 傳統單機架構已無法支撐十億級規模', k: 'warn' });
        },
        S => {
          S.hide('evo');
          banner(S, 'bn', 70, 582, 1150, '✅ 演進策略：保留清楚的責任邊界，將信箱、附件、索引與快取移往可分片、可複寫的<b>分散式儲存層</b>。', 'ok');
        }
      ]
    },

    /* ==================== 第 4 章：圖 8.5 高階設計（100% 照原書三層結構） ==================== */
    overview: {
      steps: [
        {
          init: S => { S.box('webmail', 500, 118, 280, 74, { icon: 'cloud', t: 'Webmail', s: '瀏覽器客戶端（Edge / Chrome / Safari）', row: 1, k: 'core' }); S.glow('webmail', 'glow'); },
          cues: [
            { on: 'Web 伺服器', do: S => {
              S.unglow('webmail');
              S.box('web_srv', 310, 268, 240, 74, { icon: 'server', t: 'Web 伺服器', s: '請求／回應（API）', row: 1, k: 'svc' });
              S.arrow('a_https', 'webmail@b:0.32', 'web_srv@t', { label: 'https', color: 'cy' });
              S.pkt('webmail', 'web_srv', { via: 'a_https', color: 'cy', done: () => S.glow('web_srv', 'glow') });
            }},
            { on: '即時伺服器', do: S => {
              S.unglow('web_srv');
              S.box('rt_srv', 730, 268, 240, 74, { icon: 'coord', t: '即時伺服器', s: '有狀態長連線推送', row: 1, k: 'vi' });
              S.arrow('a_ws', 'webmail@b:0.68', 'rt_srv@t', { label: 'WebSocket', color: 'vi' });
              S.pkt(null, null, { via: 'a_ws', color: 'vi', label: '建立連線', done: () => sendMail(S, 'a_ws', 'vi', true) });
            }}
          ]
        },
        S => {
          // 下方完整儲存層（照原書圖 8.5 順序：詮釋資料、附件儲存系統、分散式快取、搜尋儲存系統）
          grp(S, 'st_grp', 140, 415, 1000, 165, '儲存層', '');
          S.box('st_meta', 165, 445, 220, 112, { icon: 'db', t: '詮釋資料資料庫', s: 'Metadata / 正文 / 標頭', k: 'db' });
          S.box('st_att', 405, 445, 220, 112, { icon: 'card', t: '附件儲存系統', s: 'S3 類物件儲存', k: 'db' });
          S.box('st_cache', 645, 445, 220, 112, { icon: 'cache', t: '分散式快取', s: '近期／最新郵件', k: 'cache' });
          S.box('st_search', 885, 445, 230, 112, { icon: 'key', t: '搜尋儲存系統', s: '全文反向索引', k: 'vi' });

          S.arrow('a_ws_st', 'web_srv@b', 'st_grp@t:0.35', { color: 'cy' });
          S.arrow('a_rt_st', 'rt_srv@b', 'st_grp@t:0.65', { color: 'vi' });
          S.glow(['web_srv', 'st_meta'], 'glow');
          S.pkt('web_srv', 'st_grp', { via: 'a_ws_st', color: 'cy' });
        },
        S => {
          S.unglow(['web_srv', 'st_meta']);
          S.glow(['st_meta', 'st_att'], 'glow');
          banner(S, 'bn', 140, 598, 1000, '📦 <b>資料分離</b>：郵件資料庫只存詮釋資料與正文；大附件存在物件儲存（S3），列表頁不必搬運大檔。');
        },
        {
          init: S => { S.unglow(['st_meta', 'st_att']); },
          cues: [
            { on: '分散式快取', do: S => { S.glow('st_cache', 'glow-a'); }},
            { on: '搜尋儲存', do: S => { S.unglow('st_cache'); S.glow('st_search', 'glow'); }},
            { on: '重建', do: S => { S.glow(['st_cache', 'st_search'], 'glow-a'); S.set('bn', '⚡ <b>衍生資料</b>：快取加速近期郵件，搜尋儲存用反向索引查關鍵字；兩者都必須能由主資料重建。'); }}
          ]
        },
        S => {
          S.unglow(['st_cache', 'st_search']);
          S.loop(['a_https', 'a_ws_st'], { color: 'cy', every: 2400 });
          S.loop(['a_ws', 'a_rt_st'], { color: 'vi', every: 2600, delay: 900 });
          S.set('bn', '✅ Web 層、即時推送層、SMTP 與四大儲存層解耦後，可各自獨立量測與水平擴容。');
        }
      ]
    },

    /* ==================== 第 5 章：圖 8.6 郵件發送流程（100% 照原書編號 ①~⑦） ==================== */
    'send-flow': {
      steps: [
        {
          init: S => { S.box('wm', 50, 110, 185, 62, { icon: 'cloud', t: 'Webmail', s: '按下發送', row: 1, k: 'core' }); S.glow('wm', 'glow'); },
          cues: [
            { on: '負載平衡器', do: S => {
              S.unglow('wm');
              S.box('lb', 50, 212, 185, 60, { icon: 'gate', t: '負載平衡器', s: '限流與導流', row: 1, k: 'svc' });
              S.arrow('e1', 'wm@b', 'lb@t', { label: '① HTTPS', color: 'cy' });
              S.pkt('wm', 'lb', { via: 'e1', color: 'cy', done: () => S.glow('lb', 'glow') });
            }},
            { on: 'Web 伺服器', do: S => {
              S.unglow('lb');
              S.box('ws', 50, 316, 185, 66, { icon: 'server', t: 'Web 伺服器', s: '基本驗證', row: 1, k: 'vi' });
              S.arrow('e2', 'lb@b', 'ws@t', { label: '②', color: 'cy' });
              S.pkt('lb', 'ws', { via: 'e2', color: 'cy', done: () => S.glow('ws', 'glow') });
            }}
          ]
        },
        {
          init: S => { S.unglow('ws'); drawStorageLayer(S, 50, 470, 880, 145, 's6'); S.arrow('e3', 'ws@b', 's6_grp@t:0.14', { label: '③ 同域直寫', color: 'cy', both: 1 }); },
          cues: [
            { on: '錯誤佇列', do: S => {
              queueBox(S, 'q_err', 370, 232, 230, 54, '錯誤佇列', 'bad');
              S.arrow('e4b', 'ws@r:0.28', 'q_err@l', { label: '④.b 驗證失敗', color: 'rd' });
              sendMail(S, 'e4b', 'rd', false, () => S.glow('q_err', 'glow-r'));
            }}
          ]
        },
        {
          init: S => { S.unglow('q_err'); },
          cues: [
            { on: '傳出佇列', do: S => {
              queueBox(S, 'q_out', 370, 322, 230, 54, '傳出佇列', '');
              S.arrow('e4a', 'ws@r:0.65', 'q_out@l', { label: '④.a 通過驗證', color: 'cy' });
              sendMail(S, 'e4a', 'cy', false, () => S.glow('q_out', 'glow'));
            }},
            { on: 'SMTP Worker', do: S => {
              S.unglow('q_out');
              grp(S, 'g_wrk', 710, 110, 250, 286, 'SMTP 傳出工作程序', 'core');
              S.box('w_spam', 735, 134, 200, 48, { icon: 'vpn', t: '檢查垃圾郵件', row: 1, k: 'warn' });
              S.box('w_vir', 735, 194, 200, 48, { icon: 'lock', t: '檢查病毒', row: 1, k: 'warn' });
              S.box('w_ret', 735, 254, 200, 48, { icon: 'clock', t: '重試（退避）', row: 1, k: 'svc' });
              S.box('w_smtp', 735, 322, 200, 56, { icon: 'server', t: 'SMTP 傳出', row: 1, k: 'vi' });
              S.arrow('e5', 'q_out@r', 'w_smtp@l', { label: '⑤ 拉取工作', color: 'cy' });
              sendMail(S, 'e5', 'cy', false, () => S.glow('g_wrk', 'glow'));
            }}
          ]
        },
        {
          init: S => { S.unglow('g_wrk'); },
          cues: [
            { on: '已寄件', do: S => {
              S.arrow('e6', 'w_smtp@b', 's6_grp@t:0.78', { label: '⑥ 寫入 Sent', color: 'gr' });
              sendMail(S, 'e6', 'gr', false, () => S.glow('s6_meta', 'glow-g'));
            }},
            { on: '外部 SMTP', do: S => {
              S.unglow('s6_meta');
              S.box('inet', 1055, 315, 175, 70, { icon: 'cloud', t: '網際網路', s: '收件方 SMTP', row: 1, k: 'ok' });
              S.arrow('e7', 'w_smtp@r', 'inet@l', { label: '⑦ 對外投遞', color: 'gr' });
              sendMail(S, 'e7', 'gr', false, () => S.glow('inet', 'glow-g'));
            }}
          ]
        },
        S => {
          S.glow(['q_out', 'g_wrk'], 'glow');
          sendMail(S, 'e4a', 'cy', false, () => sendMail(S, 'e5', 'cy', false, () => sendMail(S, 'e6', 'gr', false, () => sendMail(S, 'e7', 'gr'))));
          banner(S, 'bn', 955, 485, 275, '⚡ <b>傳出佇列解耦</b><br>HTTP 入口快速回應，SMTP Worker 獨立水平擴容！', 'ok');
        }
      ]
    },

    /* ==================== 第 5 章：圖 8.7 郵件接收流程，共用步驟 ① 到 ⑩ 的座標 ==================== */
    'receive-entry': {
      steps: [
        {
          init: S => S.box('in_mail', 42, 112, 142, 64, { icon: 'msg', t: '外站郵件', s: 'SMTP', row: 1, k: 'core' }),
          cues: [
            { on: '負載平衡器', do: S => {
              S.box('lb', 42, 286, 142, 66, { icon: 'gate', t: '負載平衡器', k: 'svc' });
              S.arrow('r1', 'in_mail@b', 'lb@t', { label: '① SMTP', color: 'cy' });
              sendMail(S, 'r1');
            }},
            { on: 'SMTP 伺服器', do: S => {
              receivingServer(S);
              S.arrow('r2', 'lb@r', 'smtp@l', { label: '②', color: 'cy' });
              sendMail(S, 'r2');
            }},
            { on: '收件策略', do: S => S.glow('pol', 'glow-a') }
          ]
        },
        {
          init: S => { S.unglow('pol'); drawStorageLayer(S, 304, 456, 818, 126, 's7'); },
          cues: [{ on: '物件儲存', do: S => {
            S.arrow('r3', 'smtp@b', 's7_obj@t', { color: 'am', elbow: 'vhv', mid: 409, label: '③ 大附件', lpos: .68 });
            sendMail(S, 'r3', 'am', false, () => S.glow('s7_obj', 'glow-a'));
          }}]
        },
        {
          init: S => S.unglow('s7_obj'),
          cues: [{ on: '耐久佇列', do: S => {
            incomingQueue(S);
            S.arrow('r4', 'smtp@r', 'q_in@l', { label: '④', color: 'cy', ly: -18 });
            sendMail(S, 'r4', 'cy', false, () => S.glow('q_in', 'glow'));
          }}]
        },
        {
          cues: [
            { on: '回覆成功', do: S => {
              S.unglow('q_in');
              S.pkt(null, null, { via: 'r4', color: 'gr', label: '已保存', rev: true,
                done: () => S.pkt(null, null, { via: 'r2', color: 'gr', rev: true,
                  done: () => S.pkt(null, null, { via: 'r1', color: 'gr', label: '250 OK', rev: true }) }) });
              banner(S, 'ack', 626, 198, 563, '補充｜入口確認附件和工作都已持久保存，再向外站回覆 250。', 'ok');
            }}
          ]
        },
        S => {
          S.glow(['s7_obj', 'q_in'], 'glow-a');
          S.set('ack', '若物件已寫入但工作尚未入列，待重試期間須保留附件。沒有有效引用後，才能安全回收。');
        }
      ]
    },
    'receive-delivery': {
      steps: [
        {
          init: S => receivedSoFar(S),
          cues: [
            { on: '收件 Worker', do: S => {
              grp(S, 'g_proc', 617, 174, 213, 202, '郵件處理工作程序', 'core');
              S.box('proc', 630, 286, 187, 66, { icon: 'gear', t: '收件 Worker', row: 1, k: 'vi' });
              S.arrow('r5', 'q_in@r', 'proc@l', { label: '⑤', color: 'cy', ly: -18 });
              sendMail(S, 'r5');
            }},
            { on: '垃圾郵件', do: S => {
              S.box('p_spam', 630, 193, 187, 43, { t: '垃圾郵件分類', row: 1, k: 'warn' });
              S.glow('p_spam', 'glow-a');
            }},
            { on: '病毒', do: S => {
              S.unglow('p_spam');
              S.box('p_vir', 630, 238, 187, 43, { t: '病毒與附件掃描', row: 1, k: 'warn' });
              S.glow('p_vir', 'glow-a');
            }}
          ]
        },
        {
          init: S => S.unglow('p_vir'),
          cues: [{ on: '寫入郵件儲存系統', do: S => {
            S.arrow('r6', 'proc@b', 's7_grp@t:0.51', { label: '⑥ 寫入信箱', color: 'gr' });
            sendMail(S, 'r6', 'gr', false, () => S.glow('s7_meta', 'glow-g'));
          }}]
        },
        {
          init: S => S.unglow('s7_meta'),
          cues: [
            { on: '即時伺服器', do: S => {
              S.box('rt', 875, 286, 141, 66, { icon: 'coord', t: '即時伺服器', k: 'vi' });
              S.arrow('r7', 'proc@r', 'rt@l', { label: '⑦', color: 'vi', ly: -18 });
              sendMail(S, 'r7', 'vi');
            }},
            { on: 'WebSocket', do: S => {
              receivingClient(S);
              S.arrow('r8', 'rt@t', 'wm@b:0.2', { label: '⑧ WebSocket', color: 'vi' });
              S.pkt(null, null, { via: 'r8', label: '新信通知', color: 'vi' });
            }}
          ]
        },
        {
          cues: [
            { on: 'HTTPS', do: S => {
              S.box('web', 1057, 286, 166, 66, { icon: 'server', t: 'Web 伺服器', k: 'svc' });
              S.arrow('r9', 'wm@b:0.8', 'web@t', { label: '⑨ HTTPS', color: 'cy', both: 1 });
              S.pkt(null, null, { via: 'r9', color: 'cy', label: '差異游標' });
            }},
            { on: '從儲存層讀取', do: S => {
              S.arrow('r10', 'web@b', 's7_grp@t:0.9', { label: '⑩ 讀信', color: 'cy', both: 1 });
              S.pkt(null, null, { via: 'r10', color: 'cy', done: () =>
                sendMail(S, 'r10', 'gr', true, () => sendMail(S, 'r9', 'gr', true)) });
            }}
          ]
        },
        {
          cues: [
            { on: '即時通知', do: S => { S.glow(['rt', 'wm'], 'glow-a'); S.pkt(null, null, { via: 'r8', label: '通知未達', color: 'am' }); }},
            { on: '主資料', do: S => {
              S.unglow(['rt', 'wm']);
              S.pkt(null, null, { via: 'r9', color: 'cy', done: () =>
                S.pkt(null, null, { via: 'r10', color: 'cy', done: () =>
                  sendMail(S, 'r10', 'gr', true, () => sendMail(S, 'r9', 'gr', true)) }) });
              S.glow('s7_meta', 'glow-g');
            }}
          ]
        }
      ]
    },

    /* ==================== 第 6 章：表 8.1 / 8.2 分區鍵與集群鍵 ==================== */
    partition: {
      steps: [
        S => {
          entity(S, 't1', 70, 145, 360, 'folders_by_user（表 8.1）', [
            ['user_id', 'PK 分區鍵'],
            ['folder_id', 'CK 集群鍵'],
            ['folder_name', 'text']
          ]);
          entHl(S, 't1', [0, 1], 'hl');
          S.box('n1', 70, 320, 360, 88, { icon: 'folder', t: '單一分區讀取', s: '用 user_id 直接定位該帳號的所有資料夾', row: 1, k: 'ok' });
        },
        S => {
          entity(S, 't2', 480, 145, 420, 'emails_by_folder（表 8.2）', [
            ['(user_id, folder_id)', '複合 PK 分區鍵'],
            ['email_id (TIMEUUID)', 'CK 集群鍵 DESC ↓'],
            ['from / subject / preview', '列表摘要欄位'],
            ['is_read', 'boolean']
          ]);
          entHl(S, 't2', [0], 'hl');
        },
        S => {
          entHl(S, 't2', [1], 'ok');
          S.box('n2', 945, 145, 285, 130, { icon: 'clock', t: 'TIMEUUID 降冪排序', s: '最新郵件天然排在分區最前面，且同毫秒也能唯一區分', k: 'core' });
        },
        S => {
          entHl(S, 't2', [2, 3], 'hl');
          S.table('sample', 480, 360, {
            title: '同一個 (user_id, Inbox) 分區內的排序結果（只含摘要，不含大正文）',
            w: 750, size: 14,
            cols: ['email_id (DESC)', 'from', 'subject', 'is_read'],
            rows: [
              ['t3 (10:05)', 'hr@corp.com', '合約審核完成', 'false'],
              ['t2 (09:40)', 'bank@ex.net', '本月帳單通知', 'true'],
              ['t1 (昨天)', 'bob@gmail.com', '週會簡報', 'true']
            ]
          });
          S.rowcls('sample', 0, 'hl');
        },
        S => {
          banner(S, 'bn', 70, 565, 1160, '⚖️ 熱門信箱保護：若單一分區累積過大，可加上「時間桶（如年月）」當分區鍵，避免單分區過熱。', 'warn');
        }
      ]
    },

    /* ==================== 第 6 章：表 8.4 已讀與未讀雙投影搬移動畫 ==================== */
    'read-model': {
      steps: [
        S => {
          S.box('sql', 70, 145, 380, 120, { icon: 'db', t: '關聯式做法', s: 'WHERE user_id=? AND folder_id=?<br>AND is_read = false ORDER BY time DESC', k: 'svc' });
          S.box('wide', 500, 145, 720, 120, { icon: 'warn', t: '寬欄 NoSQL 的挑戰', s: 'is_read 只是一般欄位，若把整個資料夾撈進 App 再過濾會浪費大量讀取 → 改維護<b>未讀／已讀兩張投影表</b>！', row: 1, k: 'warn' });
        },
        S => {
          S.table('tb_un', 70, 305, {
            title: 'unread_emails（未讀投影）', w: 500, size: 14,
            cols: ['email_id', 'from', 'subject'],
            rows: [['#902', 'alice@ex', '合約急件'], ['#901', 'bob@ex', '週報確認']]
          });
          S.table('tb_rd', 710, 305, {
            title: 'read_emails（已讀投影）', w: 510, size: 14,
            cols: ['email_id', 'from', 'subject'],
            rows: [['#899', 'hr@ex', '休假通知']]
          });
          S.glow(['tb_un', 'tb_rd'], 'glow');
        },
        S => {
          S.unglow(['tb_un', 'tb_rd']);
          S.rowcls('tb_un', 0, 'hl');
          S.rowcls('tb_rd', 0, 'ok');
        },
        {
          init: S => { S.unglow(['tb_un', 'tb_rd']); },
          cues: [
            { on: '從未讀表移除', do: S => { S.rowcls('tb_un', 0, 'bad', true); S.glow('tb_un', 'glow-r'); }},
            { on: '放進已讀表', do: S => {
              S.unglow('tb_un');
              S.arrow('mv_rd', 'tb_un@r', 'tb_rd@l', { label: '標為已讀：刪 unread → 寫 read', color: 'gr' });
              S.pkt('tb_un', 'tb_rd', {
                via: 'mv_rd', color: 'gr',
                done: () => { S.addRow('tb_rd', ['#902', 'alice@ex', '合約急件']); S.rowcls('tb_rd', 1, 'ok'); S.glow('tb_rd', 'glow-g'); }
              });
            }}
          ]
        },
        S => {
          banner(S, 'bn', 70, 565, 1150, '⚖️ 去正規化取捨：用<b>額外寫入成本</b>換取極速讀取；搭配版本號與可重放事件，故障後可由主資料重建投影。', 'ok');
        }
      ]
    },

    /* ==================== 第 6 章：表 8.5 對話串樹狀重建 ==================== */
    'thread-headers': {
      steps: [
        S => {
          S.box('ma', 90, 175, 280, 102, { icon: 'msg', t: '原信 A', s: 'Message-ID: &lt;a@ex&gt;', row: 1, k: 'core' });
          S.box('mb', 485, 175, 310, 102, { icon: 'msg', t: '回覆 B', s: 'Message-ID: &lt;b@ex&gt;<br>In-Reply-To: <b>&lt;a@ex&gt;</b>', row: 1, k: 'svc' });
          S.arrow('ab', 'mb@l', 'ma@r', { label: 'In-Reply-To', color: 'cy' });
          S.pkt('mb', 'ma', { via: 'ab', color: 'cy' });
        },
        S => {
          S.box('mc', 895, 175, 325, 112, { icon: 'msg', t: '回覆 C', s: 'Message-ID: &lt;c@ex&gt;<br>In-Reply-To: <b>&lt;b@ex&gt;</b><br>References: &lt;a&gt; &lt;b&gt;', row: 1, k: 'ok' });
          S.arrow('bc', 'mc@l', 'mb@r', { label: 'In-Reply-To', color: 'gr' });
          S.arrow('ac', 'mc@t', 'ma@t', { label: 'References: <a> <b>', color: 'am', curve: -46, dash: 1 });
          S.pkt('mc', 'mb', { via: 'bc', color: 'gr' });
        },
        S => {
          grp(S, 'tree_g', 90, 340, 540, 235, 'JWZ 對話串重建結果', 'core');
          S.el('tr_a', 130, 380, 210, 42, '✉️ A（根郵件）', 'em-dir hi');
          S.el('tr_b', 220, 442, 230, 42, '↳ ✉️ B（回覆 A）', 'em-dir');
          S.el('tr_c', 310, 504, 260, 42, '↳ ✉️ C（回覆 B）', 'em-dir gr');
          S.arrow('t_ab', 'tr_a@b:0.25', 'tr_b@l', { elbow: 'vh', color: 'cy', noHead: 1 });
          S.arrow('t_bc', 'tr_b@b:0.25', 'tr_c@l', { elbow: 'vh', color: 'gr', noHead: 1 });
        },
        S => {
          grp(S, 'miss_g', 680, 340, 540, 235, '若 C 比 B 先同步到達（亂序）', 'warn');
          S.el('ms_a', 720, 380, 200, 42, '✉️ A（已到達）', 'em-dir hi');
          S.el('ms_b', 810, 442, 270, 42, '⏳ B（暫時空容器佔位）', 'em-dir am');
          S.el('ms_c', 900, 504, 250, 42, '↳ ✉️ C（先掛在 B 下）', 'em-dir gr');
          S.arrow('m_ab', 'ms_a@b:0.25', 'ms_b@l', { elbow: 'vh', color: 'am', dash: 1, noHead: 1 });
          S.arrow('m_bc', 'ms_b@b:0.25', 'ms_c@l', { elbow: 'vh', color: 'gr', noHead: 1 });
        },
        S => {
          banner(S, 'bn', 90, 595, 1130, '🔒 每個信箱的已讀、標籤與刪除狀態各自獨立；對話串只顯示目前登入者有權存取的郵件。', 'ok');
        }
      ]
    },

    /* ==================== 第 7 章：圖 8.8 處理回饋意見往來的循環（100% 照原書） ==================== */
    feedback: {
      steps: [
        S => {
          S.box('isp', 70, 285, 220, 100, { icon: 'cloud', t: 'ISP', s: '網路服務供應商', k: 'core' });
          S.box('proc', 460, 290, 240, 90, { icon: 'gear', t: '回饋意見處理', s: '依事件類型分流', row: 1, k: 'vi' });
          queueBox(S, 'q_soft', 895, 145, 295, 68, '軟退回（Soft bounce）', 'warn');

          S.arrow('f_in', 'isp@r', 'proc@l', { label: '退回與投訴', color: 'cy' });
          S.arrow('f_soft', 'proc@t:0.6', 'q_soft@l', { curve: -36, color: 'am', label: '暫時忙碌 → 退避重試' });
          S.pkt('isp', 'proc', { via: 'f_in', color: 'cy', done: () => S.pkt('proc', 'q_soft', { via: 'f_soft', color: 'am' }) });
        },
        S => {
          queueBox(S, 'q_hard', 895, 300, 295, 68, '硬退回（Hard bounce）', 'bad');
          S.arrow('f_hard', 'proc@r', 'q_hard@l', { color: 'rd', label: '地址無效 → 永久停送' });
          S.pkt('proc', 'q_hard', { via: 'f_hard', color: 'rd', done: () => S.glow('q_hard', 'glow-r') });
        },
        S => {
          S.unglow('q_hard');
          queueBox(S, 'q_comp', 895, 455, 295, 68, '投訴（Complaint）', 'vi');
          S.arrow('f_comp', 'proc@b:0.6', 'q_comp@l', { curve: 36, color: 'vi', label: '回報垃圾信 → 停訂／查濫用' });
          S.pkt('proc', 'q_comp', { via: 'f_comp', color: 'vi', done: () => S.glow('q_comp', 'glow') });
        },
        S => {
          S.unglow('q_comp');
          S.glow('q_soft', 'glow-a');
          banner(S, 'bn', 70, 565, 1120, '⏱️ 軟退回重試必須設上限，超過門檻移進待調查失敗佇列；按目的網域分組監控，避免單一 ISP 塞爆全部 Worker。', 'warn');
        },
        S => {
          S.unglow('q_soft');
          S.loop(['f_in', 'f_soft'], { color: 'am', every: 2600 });
          S.loop(['f_in', 'f_hard'], { color: 'rd', every: 3000, delay: 700 });
          S.loop(['f_in', 'f_comp'], { color: 'vi', every: 3400, delay: 1400 });
          S.set('bn', '✅ 一封多收件者的信可能同時命中三種結果，因此必須以「每個收件人」為粒度各自追蹤並回饋信譽系統。');
        }
      ]
    },

    /* ==================== 第 7 章：圖 8.9 郵件身分驗證標頭（SPF / DKIM / DMARC 安檢掃描門演出） ==================== */
    authentication: {
      steps: [
        {
          init: S => {
            S.el('hdr_card', 54, 122, 650, 426,
              `<div class="hh"><span>圖 8.9｜原始郵件驗證標頭（去識別化示例）</span><span>Gmail 驗證檢視</span></div>
               <div class="hr" data-r="0"><span class="hk">Message-ID</span><span>&lt;notice-202611@bank.example&gt;</span></div>
               <div class="hr" data-r="1"><span class="hk">From</span><span>alerts@<b>bank.example</b>（使用者可見）</span></div>
               <div class="hr" data-r="2"><span class="hk">To</span><span>bob@gmail.com</span></div>
               <div class="hr" data-r="3"><span class="hk">Subject</span><span>帳戶安全提醒</span></div>
               <div class="hr hl" data-r="4"><span class="hk">SPF</span><span><span class="em-pass">PASS</span>smtp.mailfrom=bank.example</span></div>
               <div class="hr" data-r="5"><span class="hk">DKIM</span><span><span class="em-pass">PASS</span>header.d=bank.example</span></div>
               <div class="hr" data-r="6"><span class="hk">DMARC</span><span><span class="em-pass">PASS</span>header.from=bank.example</span></div>`, 'em-hdr-card');
            S.el('gate_spf', 734, 122, 492, 126,
              `<div class="laser"></div>
               <div style="font-size:15px;font-weight:800;color:#67e8f9">🔦 安檢門 ①｜SPF 雷射核對發信 IP</div>
               <div style="font-size:12.5px;color:#9fb0c0">查 DNS TXT 清單，確認送信主機 IP 是否獲 bank.example 授權</div>
               <div id="spf_seal" class="em-seal ok">⏳ 雷射掃描發信 IP 中…</div>`, 'em-gate scan');
          },
          cues: [
            { on: '授權', do: () => {
              const g = document.getElementById('gate_spf');
              if (g) { g.classList.remove('scan'); g.classList.add('pass'); }
              const s = document.getElementById('spf_seal');
              if (s) s.textContent = '✓ 正常信 IP 相符 PASS　｜　✗ 偽造 IP 閃紅拒認';
            }}
          ]
        },
        {
          init: S => {
            const el = S.$('hdr_card');
            el?.querySelectorAll('.hr').forEach(r => r.classList.remove('hl', 'ok'));
            el?.querySelector('[data-r="5"]')?.classList.add('hl');
            S.el('gate_dkim', 734, 266, 492, 130,
              `<div class="laser"></div>
               <div style="font-size:15px;font-weight:800;color:#c4b5fd">🔏 安檢門 ②｜DKIM 數位蠟封檢驗</div>
               <div style="font-size:12.5px;color:#9fb0c0">用網域公鑰驗標頭與正文；轉寄換 IP 仍有效，一旦遭竄改蠟封立即裂開</div>
               <div style="display:flex;gap:8px;flex-wrap:wrap">
                 <span id="dkim_ok" class="em-seal ok">✓ 蠟封完整 PASS</span>
                 <span id="dkim_bad" class="em-seal bad" style="opacity:.25">💔 偽造信蠟封裂開 FAIL</span>
               </div>`, 'em-gate scan');
          },
          cues: [
            { on: '公鑰', do: () => {
              const g = document.getElementById('gate_dkim');
              if (g) { g.classList.remove('scan'); g.classList.add('pass'); }
            }},
            { on: '破壞', do: () => {
              const b = document.getElementById('dkim_bad');
              if (b) { b.style.opacity = '1'; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
            }}
          ]
        },
        {
          init: S => {
            const el = S.$('hdr_card');
            el?.querySelectorAll('.hr').forEach(r => r.classList.remove('hl', 'ok'));
            el?.querySelector('[data-r="1"]')?.classList.add('hl');
            el?.querySelector('[data-r="6"]')?.classList.add('ok');
            S.el('gate_dmarc', 734, 414, 492, 134,
              `<div class="laser"></div>
               <div style="font-size:15px;font-weight:800;color:#6ee7b7">🚧 安檢門 ③｜DMARC 網域對齊與閘門分流</div>
               <div style="font-size:12.5px;color:#9fb0c0">要求通過項目與可見 From 對齊；未通過依政策攔截</div>
               <div style="display:flex;gap:8px;flex-wrap:wrap">
                 <span class="em-seal ok">✉️ 綠信 → 放行入收件匣</span>
                 <span id="dmarc_drop" class="em-seal bad">🗑️ 偽造紅信 → 彈進隔離／拒收桶</span>
               </div>`, 'em-gate scan');
          },
          cues: [
            { on: '對齊', do: () => {
              const g = document.getElementById('gate_dmarc');
              if (g) { g.classList.remove('scan'); g.classList.add('pass'); }
            }},
            { on: '未通過', do: () => {
              const d = document.getElementById('dmarc_drop');
              if (d) { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); }
            }}
          ]
        },
        S => {
          const el = S.$('hdr_card');
          el?.querySelectorAll('.hr').forEach(r => r.classList.remove('hl'));
          ['4', '5', '6'].forEach(i => el?.querySelector(`[data-r="${i}"]`)?.classList.add('ok'));
          ['gate_spf', 'gate_dkim', 'gate_dmarc'].forEach(id => {
            const g = document.getElementById(id);
            if (g) { g.classList.remove('scan'); g.classList.add('pass'); }
          });
        },
        S => {
          banner(S, 'bn', 54, 576, 1172, '🛡️ 網域驗證（SPF/DKIM/DMARC）降低假冒風險；實務還需搭配釣魚偵測、惡意連結掃描與使用者警告。', 'ok');
        }
      ]
    },

    /* ==================== 第 8 章：圖 8.10 Elasticsearch（100% 照原書：同步讀 vs 非同步寫） ==================== */
    elastic: {
      steps: [
        S => {
          // 完全照原書圖 8.10 由上而下配置
          S.box('q_s', 225, 118, 180, 58, { icon: 'key', t: '搜尋', row: 1, k: 'core' });
          S.box('q_api', 540, 412, 230, 58, { icon: 'gate', t: 'RESTful API', row: 1, k: 'svc' });
          grp(S, 'es_grp', 420, 506, 470, 118, 'Elasticsearch 集群（依 user_id 分區）', 'core');
          S.box('es1', 445, 534, 125, 74, { icon: 'db', t: '節點 1', k: 'db' });
          S.box('es2', 592, 534, 125, 74, { icon: 'db', t: '節點 2', k: 'db' });
          S.box('es3', 739, 534, 125, 74, { icon: 'db', t: '節點 3', k: 'db' });

          S.arrow('a_sync', 'q_s@b', 'q_api@l', { label: '同步（使用者等待結果）', color: 'cy', curve: 45 });
          S.arrow('a_es', 'q_api@b', 'es_grp@t', { color: 'cy' });
          S.pkt('q_s', 'q_api', { via: 'a_sync', color: 'cy', done: () => S.pkt('q_api', 'es_grp', { via: 'a_es', color: 'cy' }) });
        },
        S => {
          S.box('ev1', 455, 118, 175, 58, { icon: 'msg', t: '發送郵件', row: 1, k: 'svc' });
          S.box('ev2', 655, 118, 175, 58, { icon: 'msg', t: '接收郵件', row: 1, k: 'svc' });
          S.box('ev3', 855, 118, 175, 58, { icon: 'warn', t: '刪除郵件', row: 1, k: 'warn' });
          queueBox(S, 'kafka', 545, 224, 220, 56, 'Kafka', 'vi');

          S.arrow('k1', 'ev1@b', 'kafka@t:0.25', { label: '非同步', color: 'am' });
          S.arrow('k2', 'ev2@b', 'kafka@t:0.5', { label: '非同步', color: 'am' });
          S.arrow('k3', 'ev3@b', 'kafka@t:0.75', { label: '非同步', color: 'am' });
          S.pkt('ev1', 'kafka', { via: 'k1', color: 'am' });
          S.pkt('ev2', 'kafka', { via: 'k2', color: 'am', delay: 200 });
          S.pkt('ev3', 'kafka', { via: 'k3', color: 'am', delay: 400 });
        },
        S => {
          S.box('cons', 540, 318, 230, 58, { icon: 'gear', t: 'Kafka 消費者', row: 1, k: 'vi' });
          S.arrow('kc', 'kafka@b', 'cons@t', { color: 'am' });
          S.arrow('ca', 'cons@b', 'q_api@t', { label: '寫入／版本更新', color: 'am' });
          S.pkt('kafka', 'cons', { via: 'kc', color: 'am', done: () => S.pkt('cons', 'q_api', { via: 'ca', color: 'am' }) });
        },
        S => {
          S.box('sync_note', 935, 315, 305, 165, { icon: 'warn', t: '最大挑戰：雙系統同步', s: '• 傳出事件前斷線<br>• 事件亂序或積壓<br>• 需靠版本號、核對與全量重建兜底', k: 'warn' });
          S.glow('sync_note', 'glow-a');
        },
        S => {
          S.unglow('sync_note');
          S.loop(['a_sync', 'a_es'], { color: 'cy', every: 2400 });
          S.loop(['k2', 'kc', 'ca', 'a_es'], { color: 'am', every: 3000, delay: 800 });
          S.box('tip', 60, 465, 325, 115, { icon: 'check', t: '🧪 實驗觀察重點', s: '剛收到信／剛刪掉信時，信箱主資料與搜尋結果是否同步？', k: 'ok' });
        }
      ]
    },

    /* ==================== 第 8 章：圖 8.11 LSM 樹狀結構（100% 照原書 5 層由下而上） ==================== */
    lsm: {
      steps: [
        S => {
          S.box('prob', 120, 130, 1040, 82, { icon: 'warn', t: '自製搜尋引擎的核心瓶頸：磁碟隨機 I/O', s: '每天 PB 級新郵件與大量狀態變更（單一帳號可達 50 萬封+）→ 改用只做循序寫入的 <b>LSM 樹</b>！', row: 1, k: 'warn' });
        },
        S => {
          S.hide('prob');
          // 時間軸（左側由下往上箭頭，完全照原書圖 8.11）
          S.arrow('t_axis', [85, 575], [85, 135], { color: 'cy', w: 2.5 });
          S.text('t_lbl', 56, 585, '時間 ↑', { size: 15, color: '#22d3ee', weight: 700 });

          // 第 0 層（記憶體，紅色多塊）
          const l0Blocks = Array.from({ length: 12 }, (_, i) => `<div class="em-cyl" style="width:52px">${i + 1}</div>`).join('');
          S.el('l0', 135, 505, 1070, 74,
            `<div class="em-lsm-lbl">第 0 層<small>記憶體（MemTable）</small></div><div class="em-lsm-blocks">${l0Blocks}</div>`, 'em-lsm-row mem');
          S.glow('l0', 'glow-r');
        },
        S => {
          S.unglow('l0');
          const mkRow = (id, y, title, sub, n, w) => {
            const blks = Array.from({ length: n }, () => `<div class="em-cyl" style="width:${w}px">SST</div>`).join('');
            S.el(id, 135, y, 1070, 72, `<div class="em-lsm-lbl">${title}<small>${sub}</small></div><div class="em-lsm-blocks">${blks}</div>`, 'em-lsm-row');
          };
          mkRow('l1', 415, '第一層', '磁碟（排序檔）', 8, 72);
          mkRow('l2', 325, '第二層', '磁碟（較大排序檔）', 4, 128);
          mkRow('l3', 235, '第三層', '磁碟（合併後）', 2, 210);
          mkRow('l4', 145, '第四層', '磁碟（最大排序檔）', 1, 310);

          S.arrow('m01', 'l0@t', 'l1@b', { color: 'am' });
          S.arrow('m12', 'l1@t', 'l2@b', { color: 'cy' });
          S.arrow('m23', 'l2@t', 'l3@b', { color: 'cy' });
          S.arrow('m34', 'l3@t', 'l4@b', { color: 'cy' });
          S.pkt('l0', 'l1', { via: 'm01', color: 'am', done: () => S.pkt('l1', 'l2', { via: 'm12', color: 'cy', done: () => S.pkt('l2', 'l3', { via: 'm23', color: 'cy' }) }) });
        },
        S => {
          S.glow(['l1', 'l2', 'l3', 'l4'], 'glow');
          banner(S, 'bn', 135, 595, 1070, '⚖️ 合併（Compaction）把隨機小寫入變成循序批次，代價是寫放大與空間成本（參考 Bigtable / Cassandra / RocksDB）。', 'warn');
        },
        S => {
          S.unglow(['l1', 'l2', 'l3', 'l4']);
          S.set('bn', '💡 <b>動靜分離</b>：不常變的「郵件正文索引」與常變的「資料夾／已讀狀態」分開儲存，移資料夾時不必重寫全文！');
        }
      ]
    },

    /* ==================== 第 9 章：圖 8.12 多資料中心的設定方式（100% 照原書上下對照） ==================== */
    regions: {
      steps: [
        S => {
          // 上半：正常路徑
          grp(S, 'ok_wrap', 60, 114, 1160, 232, '① 正常路徑：就近連線至本地資料中心', 'ok');
          S.box('u_ok', 95, 200, 195, 68, { icon: 'user', t: '來自美國的使用者', row: 1, k: 'user' });

          grp(S, 'us1', 420, 134, 760, 92, '美國資料中心', 'core');
          S.box('us1_s', 475, 152, 220, 58, { icon: 'server', t: '伺服器', row: 1, k: 'svc' });
          S.box('us1_d', 865, 152, 220, 58, { icon: 'db', t: '資料庫', row: 1, k: 'db' });

          S.arrow('u1_s', 'u_ok@r', 'us1_s@l', { color: 'gr' });
          S.arrow('u1_d', 'us1_s@r', 'us1_d@l', { color: 'gr' });
          S.pkt('u_ok', 'us1_s', { via: 'u1_s', color: 'gr', done: () => S.pkt('us1_s', 'us1_d', { via: 'u1_d', color: 'gr' }) });
        },
        S => {
          grp(S, 'eu1', 420, 244, 760, 92, '歐洲資料中心', '');
          S.box('eu1_s', 475, 262, 220, 58, { icon: 'server', t: '伺服器', row: 1, k: 'svc' });
          S.box('eu1_d', 865, 262, 220, 58, { icon: 'db', t: '資料庫', row: 1, k: 'db' });
          S.arrow('e1_d', 'eu1_s@r', 'eu1_d@l', { color: 'gy', dash: 1 });
          S.arrow('rep1', 'us1_d@b', 'eu1_d@t', { label: '副本複製', color: 'cy', both: 1 });
          S.pkt('us1_d', 'eu1_d', { via: 'rep1', color: 'cy' });
        },
        {
          init: S => {
            grp(S, 'fl_wrap', 60, 366, 1160, 238, '② 網路分區／區域故障：切換至歐洲資料中心', 'warn');
            S.box('u_fl', 95, 456, 195, 68, { icon: 'user', t: '來自美國的使用者', row: 1, k: 'user' });
            grp(S, 'us2', 420, 386, 760, 92, '美國資料中心', 'core');
            S.box('us2_s', 475, 404, 220, 58, { icon: 'server', t: '伺服器', row: 1, k: 'svc' });
            S.box('us2_d', 865, 404, 220, 58, { icon: 'db', t: '資料庫', row: 1, k: 'db' });
            grp(S, 'eu2', 420, 498, 760, 92, '歐洲資料中心', '');
            S.box('eu2_s', 475, 516, 220, 58, { icon: 'server', t: '伺服器', row: 1, k: 'svc' });
            S.box('eu2_d', 865, 516, 220, 58, { icon: 'db', t: '資料庫', row: 1, k: 'db' });
            S.arrow('rep2', 'us2_d@b', 'eu2_d@t', { label: '副本複製', color: 'gy', dash: 1, both: 1 });
          },
          cues: [
            { on: '無法服務', do: S => {
              S.add('us2', 'bad'); S.add('us2_s', 'em-dead'); S.add('us2_d', 'em-dead');
              S.arrow('u2_bad', 'u_fl@r:0.35', 'us2_s@l', { label: '✕ 中斷', color: 'rd', dash: 1 });
              S.el('reg_zap', 352, 412, 54, 54, '⚡', 'em-spark');
              S.glow('us2', 'glow-r');
            }},
            { on: '另一個資料中心', do: S => {
              S.unglow('us2'); S.add('eu2', 'core'); S.add('eu2_s', 'k-ok'); S.add('eu2_d', 'k-ok');
              S.arrow('u2_ok', 'u_fl@r:0.65', 'eu2_s@l', { label: '改導向歐洲 ✓', color: 'am' });
              S.arrow('e2_d', 'eu2_s@r', 'eu2_d@l', { color: 'gr' });
              S.pkt('u_fl', 'eu2_s', { via: 'u2_ok', color: 'am', label: '✉️', done: () => S.pkt('eu2_s', 'eu2_d', { via: 'e2_d', color: 'gr', done: () => S.glow('eu2', 'glow-g') }) });
            }}
          ]
        },
        {
          init: S => { S.unglow('eu2'); },
          cues: [
            { on: '撤銷', do: S => { S.stamp('fence', 1020, 398, '撤銷舊主寫入資格', 'rd'); S.glow('us2_d', 'glow-r'); }},
            { on: '接收寫入', do: S => { S.unglow('us2_d'); S.glow('eu2_d', 'glow-g'); }}
          ]
        },
        S => {
          S.unglow('eu2');
          banner(S, 'bn', 60, 616, 1160, '✅ 安全切換兩條件：① 核對複寫進度（RPO） ② 隔離舊主寫入（Fencing），才能恢復寫入。', 'ok');
        }
      ]
    }
  };
})();

