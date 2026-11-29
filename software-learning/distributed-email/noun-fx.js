/* 分散式 Email 服務｜全課程名詞即時圖像與舞台追光特效引擎 */
(() => {
  'use strict';

  const CSS = `
    #nfxDock{position:absolute;top:14px;right:28px;z-index:42;display:flex;align-items:center;justify-content:flex-end;gap:10px;pointer-events:none;max-width:600px;perspective:900px}
    .nfx-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:7px 12px 7px 9px;border-radius:12px;background:rgba(11,20,31,.95);border:1.8px solid #22d3ee;box-shadow:0 8px 28px rgba(0,0,0,.58),0 0 22px rgba(34,211,238,.42);backdrop-filter:blur(6px);transform-style:preserve-3d;transition:opacity .32s,transform .32s,border-color .32s,box-shadow .32s}
    .nfx-card::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 25%,rgba(255,255,255,.26) 50%,transparent 75%);transform:translateX(-130%);pointer-events:none}
    .nfx-card.cur::after{animation:nfxSheen .78s .1s ease-out both}
    .nfx-card.prev{opacity:.52;transform:scale(.88);border-color:#2c445c;box-shadow:0 4px 12px rgba(0,0,0,.35)}
    .nfx-card.t-gr{border-color:#34d399;box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 22px rgba(52,211,153,.42)}
    .nfx-card.t-am{border-color:#fbbf24;box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 22px rgba(251,191,36,.42)}
    .nfx-card.t-rd{border-color:#f87171;box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 24px rgba(248,113,113,.48)}
    .nfx-card.t-vi{border-color:#a78bfa;box-shadow:0 8px 26px rgba(0,0,0,.5),0 0 22px rgba(167,139,250,.42)}
    .nfx-card.prev.t-gr,.nfx-card.prev.t-am,.nfx-card.prev.t-rd,.nfx-card.prev.t-vi{border-color:#2c445c;box-shadow:0 4px 12px rgba(0,0,0,.35)}
    .nfx-ic{width:40px;height:40px;flex:none;display:flex;align-items:center;justify-content:center;border-radius:9px;background:rgba(255,255,255,.06)}
    .nfx-ic svg{width:36px;height:36px}
    .nfx-card.cur .nfx-ic svg{animation:nfxIconPulse .65s .14s cubic-bezier(.22,1.4,.36,1) both}
    .nfx-tx{display:flex;flex-direction:column;gap:1px;min-width:0}
    .nfx-tt{font-size:14px;font-weight:800;color:#f1f5f9;white-space:nowrap;line-height:1.2}
    .nfx-sb{font-size:11.5px;color:#9fb0c0;white-space:nowrap;line-height:1.2}
    .nfx-card.t-cy .nfx-tt{color:#67e8f9}
    .nfx-card.t-gr .nfx-tt{color:#6ee7b7}
    .nfx-card.t-am .nfx-tt{color:#fcd34d}
    .nfx-card.t-rd .nfx-tt{color:#fca5a5}
    .nfx-card.t-vi .nfx-tt{color:#c4b5fd}
    /* 6 種不同進場轉場特效 */
    .nfx-card.cur.fx-flip{animation:nfxFlipY .56s cubic-bezier(.2,1.25,.35,1) both}
    .nfx-card.cur.fx-flipx{animation:nfxFlipX .52s cubic-bezier(.2,1.22,.35,1) both}
    .nfx-card.cur.fx-zoom{animation:nfxZoomBounce .54s cubic-bezier(.18,1.38,.32,1) both}
    .nfx-card.cur.fx-shake{animation:nfxAlertShake .56s ease-out both}
    .nfx-card.cur.fx-swoosh{animation:nfxSwoosh .46s cubic-bezier(.16,1.28,.3,1) both}
    .nfx-card.cur.fx-spin{animation:nfxZoomBounce .48s cubic-bezier(.2,1.3,.35,1) both}
    .nfx-card.cur.fx-spin .nfx-ic svg{animation:nfxSpinPop .68s cubic-bezier(.22,1.28,.36,1) both}
    @keyframes nfxSheen{0%{transform:translateX(-130%)}100%{transform:translateX(140%)}}
    @keyframes nfxIconPulse{0%{transform:scale(.6) rotate(-12deg)}60%{transform:scale(1.22) rotate(5deg)}100%{transform:scale(1) rotate(0)}}
    @keyframes nfxFlipY{0%{opacity:0;transform:rotateY(-88deg) scale(.84)}55%{opacity:1;transform:rotateY(14deg) scale(1.06)}80%{transform:rotateY(-5deg) scale(.99)}100%{opacity:1;transform:rotateY(0) scale(1)}}
    @keyframes nfxFlipX{0%{opacity:0;transform:rotateX(82deg) translateY(-10px) scale(.88)}60%{opacity:1;transform:rotateX(-12deg) scale(1.05)}100%{opacity:1;transform:rotateX(0) scale(1)}}
    @keyframes nfxZoomBounce{0%{opacity:0;transform:scale(.38)}52%{opacity:1;transform:scale(1.14)}76%{transform:scale(.95)}100%{opacity:1;transform:scale(1)}}
    @keyframes nfxAlertShake{0%{opacity:0;transform:scale(.75)}22%{opacity:1;transform:scale(1.08) translateX(-7px) rotate(-2deg)}42%{transform:scale(1.06) translateX(7px) rotate(2deg)}62%{transform:scale(1.03) translateX(-4px) rotate(-1deg)}82%{transform:scale(1.01) translateX(3px)}100%{opacity:1;transform:scale(1) translateX(0)}}
    @keyframes nfxSwoosh{0%{opacity:0;transform:translateX(64px) skewX(-12deg) scale(.9)}65%{opacity:1;transform:translateX(-6px) skewX(3deg) scale(1.04)}100%{opacity:1;transform:translateX(0) skewX(0) scale(1)}}
    @keyframes nfxSpinPop{0%{transform:scale(.5) rotate(-180deg)}65%{transform:scale(1.18) rotate(14deg)}100%{transform:scale(1) rotate(0)}}
    /* 舞台元件 4 種吸睛追光特效 */
    @keyframes nfxSpotZoom{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(34,211,238,.8),0 0 26px rgba(34,211,238,.6)}35%{transform:scale(1.065);box-shadow:0 0 0 10px rgba(34,211,238,.25),0 0 32px rgba(34,211,238,.65)}70%{transform:scale(.99);box-shadow:0 0 0 18px rgba(34,211,238,0),0 0 18px rgba(34,211,238,.35)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(34,211,238,0),0 0 16px rgba(34,211,238,.25)}}
    @keyframes nfxSpotShake{0%{transform:translateX(0) scale(1);box-shadow:0 0 0 0 rgba(248,113,113,.85)}20%{transform:translateX(-5px) scale(1.04);box-shadow:0 0 0 8px rgba(248,113,113,.35)}40%{transform:translateX(5px) scale(1.04)}60%{transform:translateX(-3px) scale(1.02);box-shadow:0 0 0 16px rgba(248,113,113,0)}80%{transform:translateX(3px)}100%{transform:translateX(0) scale(1)}}
    @keyframes nfxSpotFlip{0%{transform:perspective(600px) rotateY(0) scale(1)}35%{transform:perspective(600px) rotateY(-12deg) scale(1.05);box-shadow:0 0 28px rgba(167,139,250,.65)}70%{transform:perspective(600px) rotateY(6deg) scale(1.02)}100%{transform:perspective(600px) rotateY(0) scale(1)}}
    @keyframes nfxSpotAmber{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(251,191,36,.85)}40%{transform:scale(1.055);box-shadow:0 0 0 12px rgba(251,191,36,.22),0 0 30px rgba(251,191,36,.6)}100%{transform:scale(1);box-shadow:0 0 0 18px rgba(251,191,36,0),0 0 16px rgba(251,191,36,.25)}}
    #cam .nfx-spot-zoom{outline:2.2px solid #22d3ee !important;outline-offset:2px;animation:nfxSpotZoom .95s cubic-bezier(.2,1.25,.35,1) !important;z-index:25}
    #cam .nfx-spot-shake{outline:2.2px solid #f87171 !important;outline-offset:2px;animation:nfxSpotShake .85s ease-out !important;z-index:25}
    #cam .nfx-spot-flip{outline:2.2px solid #a78bfa !important;outline-offset:2px;animation:nfxSpotFlip .9s ease-out !important;z-index:25}
    #cam .nfx-spot-amber{outline:2.2px solid #fbbf24 !important;outline-offset:2px;animation:nfxSpotAmber .9s ease-out !important;z-index:25}
  `;

  if (!document.getElementById('emailNounFxCss')) {
    const st = document.createElement('style');
    st.id = 'emailNounFxCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  // 精緻手繪 SVG 圖庫
  const SVG = {
    billion: `<svg viewBox="0 0 36 36" fill="none"><circle cx="13" cy="12" r="5" stroke="#22d3ee" stroke-width="2.1" fill="rgba(34,211,238,.18)"/><path d="M5 29c0-4.8 3.6-8 8-8s8 3.2 8 8" stroke="#22d3ee" stroke-width="2.1" stroke-linecap="round"/><text x="21" y="25" fill="#67e8f9" font-size="11" font-weight="800" font-family="monospace">10億</text></svg>`,
    qps: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25a12 12 0 1 1 24 0" stroke="#22d3ee" stroke-width="2.3" stroke-linecap="round"/><path d="M18 24 25 14" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/><circle cx="18" cy="24" r="2.6" fill="#fbbf24"/></svg>`,
    storage: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="10" rx="11" ry="4" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.18)"/><path d="M7 10v16c0 2.2 4.9 4 11 4s11-1.8 11-4V10" stroke="#60a5fa" stroke-width="2"/><path d="M7 18c0 2.2 4.9 4 11 4s11-1.8 11-4" stroke="#60a5fa" stroke-width="1.6"/></svg>`,
    send: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="10" width="21" height="15" rx="2.5" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.14)"/><path d="m5 11.5 9.5 7 9.5-7" stroke="#22d3ee" stroke-width="1.8"/><path d="M25 18h8m0 0-3-3m3 3-3 3" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    recv: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 4v9m0 0-3.5-3.5M18 13l3.5-3.5" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round"/><path d="M6 17h24l2 12H4l2-12Z" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.15)"/><path d="M5 23h7l2 3h8l2-3h7" stroke="#60a5fa" stroke-width="1.8"/></svg>`,
    folder: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 11a2.5 2.5 0 0 1 2.5-2.5H15l2.5 3h11A2.5 2.5 0 0 1 31 14v13a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 5 27V11Z" stroke="#fbbf24" stroke-width="2" fill="rgba(251,191,36,.15)"/><path d="M11 19h14M11 23.5h9" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,
    read: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 15.5 18 7l13 8.5" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="10.5" width="16" height="11" rx="1.5" fill="#e2e8f0" stroke="#34d399" stroke-width="1.4"/><path d="M13 14.5h10M13 17.5h7" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/><path d="M5 15.5V29a2 2 0 0 0 2 2h22a2 2 0 0 0 2-2V15.5l-13 8-13-8Z" stroke="#34d399" stroke-width="2" fill="rgba(16,52,44,.9)" stroke-linejoin="round"/></svg>`,
    unread: `<svg viewBox="0 0 36 36" fill="none"><rect x="5" y="11" width="26" height="18" rx="2.5" stroke="#f87171" stroke-width="2.1" fill="rgba(248,113,113,.16)"/><path d="m6 12.5 12 9 12-9" stroke="#f87171" stroke-width="2" stroke-linejoin="round"/><circle cx="30" cy="10" r="4.5" fill="#ef4444" stroke="#0b1016" stroke-width="1.6"/></svg>`,
    device: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="8" width="18" height="13" rx="2" stroke="#a78bfa" stroke-width="2" fill="rgba(167,139,250,.14)"/><path d="M9 24h8" stroke="#a78bfa" stroke-width="2" stroke-linecap="round"/><rect x="23" y="13" width="9" height="16" rx="2" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.18)"/><circle cx="27.5" cy="26" r="1" fill="#22d3ee"/></svg>`,
    search: `<svg viewBox="0 0 36 36" fill="none"><circle cx="16" cy="16" r="8.5" stroke="#22d3ee" stroke-width="2.3" fill="rgba(34,211,238,.14)"/><path d="m22.5 22.5 7.5 7.5" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round"/><path d="M12.5 15.5h7M12.5 18.5h4.5" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    attach: `<svg viewBox="0 0 36 36" fill="none"><path d="M23.5 13.5 14 23a4 4 0 0 1-5.6-5.6l10.5-10.5a6 6 0 0 1 8.5 8.5L16.5 26.3a2.2 2.2 0 0 1-3.1-3.1l9-9" stroke="#fbbf24" stroke-width="2.3" stroke-linecap="round"/></svg>`,
    shield: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 5 7 9.5v8.2c0 6.8 4.6 12.1 11 14.3 6.4-2.2 11-7.5 11-14.3V9.5L18 5Z" stroke="#a78bfa" stroke-width="2.2" fill="rgba(167,139,250,.16)" stroke-linejoin="round"/><path d="m13.5 18 3.2 3.2 6.3-6.5" stroke="#34d399" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg viewBox="0 0 36 36" fill="none"><rect x="8" y="16" width="20" height="14" rx="3" stroke="#34d399" stroke-width="2.2" fill="rgba(52,211,153,.15)"/><path d="M13 16v-4a5 5 0 0 1 10 0v4" stroke="#34d399" stroke-width="2.2" stroke-linecap="round"/><circle cx="18" cy="23" r="2" fill="#34d399"/></svg>`,
    web: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="7" width="28" height="22" rx="3" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.12)"/><path d="M4 13h28" stroke="#22d3ee" stroke-width="1.8"/><circle cx="8" cy="10" r="1.2" fill="#f87171"/><circle cx="11.5" cy="10" r="1.2" fill="#fbbf24"/><circle cx="15" cy="10" r="1.2" fill="#34d399"/></svg>`,
    globe: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11.5" stroke="#34d399" stroke-width="2" fill="rgba(52,211,153,.12)"/><ellipse cx="18" cy="18" rx="5.2" ry="11.5" stroke="#34d399" stroke-width="1.6"/><path d="M7 18h22" stroke="#34d399" stroke-width="1.6"/></svg>`,
    queue: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="10" width="28" height="16" rx="4" stroke="#a78bfa" stroke-width="2" fill="rgba(167,139,250,.14)"/><rect x="8" y="14" width="5" height="8" rx="1" fill="#a78bfa"/><rect x="15.5" y="14" width="5" height="8" rx="1" fill="#c4b5fd"/><rect x="23" y="14" width="5" height="8" rx="1" fill="#22d3ee"/></svg>`,
    server: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="6" width="24" height="10" rx="2.5" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.16)"/><rect x="6" y="20" width="24" height="10" rx="2.5" stroke="#60a5fa" stroke-width="2" fill="rgba(96,165,250,.16)"/><circle cx="11" cy="11" r="1.5" fill="#34d399"/><circle cx="11" cy="25" r="1.5" fill="#34d399"/><path d="M16 11h9M16 25h9" stroke="#93c5fd" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    cache: `<svg viewBox="0 0 36 36" fill="none"><path d="M20 4 8 20h9l-1 12 12-16h-9l1-12Z" stroke="#f87171" stroke-width="2.1" fill="rgba(248,113,113,.2)" stroke-linejoin="round"/></svg>`,
    cloud: `<svg viewBox="0 0 36 36" fill="none"><path d="M10 27h17a6 6 0 0 0 1-11.9A8 8 0 0 0 12.6 13 5.5 5.5 0 0 0 10 27Z" stroke="#fbbf24" stroke-width="2" fill="rgba(251,191,36,.15)" stroke-linejoin="round"/></svg>`,
    dns: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="9" r="3.5" stroke="#a78bfa" stroke-width="2" fill="rgba(167,139,250,.2)"/><circle cx="9" cy="26" r="3.5" stroke="#22d3ee" stroke-width="2"/><circle cx="27" cy="26" r="3.5" stroke="#34d399" stroke-width="2"/><path d="M16 12.2 10.8 22.6M20 12.2l5.2 10.4" stroke="#94a3b8" stroke-width="1.8"/></svg>`,
    offline: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 15a17 17 0 0 1 24 0M11 20a10 10 0 0 1 14 0M16 25.5a3 3 0 0 1 4 0" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/><path d="M7 7 29 29" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    retry: `<svg viewBox="0 0 36 36" fill="none"><path d="M28 18a10 10 0 1 1-2.9-7.1" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/><path d="M28 7v6h-6" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    key: `<svg viewBox="0 0 36 36" fill="none"><circle cx="13" cy="18" r="6" stroke="#fbbf24" stroke-width="2.2" fill="rgba(251,191,36,.16)"/><path d="M19 18h12M26 18v5M30 18v3.5" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    shard: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="6" width="8" height="24" rx="2" stroke="#22d3ee" stroke-width="1.9" fill="rgba(34,211,238,.15)"/><rect x="14" y="6" width="8" height="24" rx="2" stroke="#34d399" stroke-width="1.9" fill="rgba(52,211,153,.15)"/><rect x="24" y="6" width="8" height="24" rx="2" stroke="#a78bfa" stroke-width="1.9" fill="rgba(167,139,250,.15)"/></svg>`,
    lsm: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="6" width="24" height="6" rx="2" stroke="#f87171" stroke-width="1.9" fill="rgba(248,113,113,.22)"/><rect x="6" y="15" width="16" height="6" rx="2" stroke="#60a5fa" stroke-width="1.9" fill="rgba(96,165,250,.18)"/><rect x="6" y="24" width="24" height="6" rx="2" stroke="#34d399" stroke-width="1.9" fill="rgba(52,211,153,.18)"/></svg>`,
    socket: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 14h24m0 0-4.5-4.5M30 14l-4.5 4.5" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 23H6m0 0 4.5-4.5M6 23l4.5 4.5" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    warn: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6 4 30h28L18 6Z" stroke="#f87171" stroke-width="2.2" fill="rgba(248,113,113,.16)" stroke-linejoin="round"/><path d="M18 14v8" stroke="#fca5a5" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="26" r="1.5" fill="#fca5a5"/></svg>`,
    gear: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="5.5" stroke="#22d3ee" stroke-width="2.2"/><path d="M18 5v4M18 27v4M5 18h4M27 18h4M8.8 8.8l2.8 2.8M24.4 24.4l2.8 2.8M27.2 8.8l-2.8 2.8M11.6 24.4l-2.8 2.8" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    check: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" stroke="#34d399" stroke-width="2.2" fill="rgba(52,211,153,.16)"/><path d="m12.5 18.5 4 4 7.5-8" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    encode: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="9" width="12" height="18" rx="2" stroke="#fbbf24" stroke-width="1.9" fill="rgba(251,191,36,.15)"/><text x="6.5" y="21" fill="#fde68a" font-size="8.5" font-weight="800" font-family="monospace">01</text><path d="M17 18h4" stroke="#94a3b8" stroke-width="2"/><rect x="22" y="9" width="11" height="18" rx="2" stroke="#22d3ee" stroke-width="1.9" fill="rgba(34,211,238,.15)"/><text x="24" y="21" fill="#67e8f9" font-size="8.5" font-weight="800" font-family="monospace">A9</text></svg>`,
    region: `<svg viewBox="0 0 36 36" fill="none"><circle cx="11" cy="18" r="6.5" stroke="#22d3ee" stroke-width="2" fill="rgba(34,211,238,.15)"/><circle cx="25" cy="18" r="6.5" stroke="#34d399" stroke-width="2" fill="rgba(52,211,153,.15)"/><path d="M15 13.5c2-1.8 4-1.8 6 0M21 22.5c-2 1.8-4 1.8-6 0" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/></svg>`
  };

  // 全課程核心名詞辭典（按觸發關鍵字對應專屬 SVG 圖解與舞台搜尋同義詞）
  const CATALOG = [
    { id: 'billion', keys: ['十億', '10 億', '10億'], title: '× 10 億帳號', sub: '超大規模多租戶', icon: 'billion', tone: 'cy', match: ['10 億', '十億', '帳號'] },
    { id: 'qps', keys: ['QPS', '十萬', '十一萬', '每秒', '寄件量', '查詢量'], title: '高併發 QPS', sub: '約 100K+ 請求/秒', icon: 'qps', tone: 'cy', match: ['QPS', '寄件', '查詢'] },
    { id: 'body730', keys: ['七百三十', '730', '非附件'], title: '730 PB / 年', sub: '主旨＋正文資料量', icon: 'storage', tone: 'am', match: ['730', '非附件', '正文'] },
    { id: 'att1460', keys: ['一千四百六十', '1460', '1,460', '附件保存量'], title: '1,460 PB / 年', sub: '附件體積達正文 2 倍', icon: 'attach', tone: 'rd', match: ['1460', '1,460', '附件'] },
    { id: 'read', keys: ['已讀', '開一封信', '讀單封', '打開郵件', '讀信'], title: '已讀（打開信封）', sub: '信紙露出・狀態同步', icon: 'read', tone: 'gr', match: ['已讀', '讀信', '詳情'] },
    { id: 'unread', keys: ['未讀'], title: '未讀（封口紅點）', sub: '尚未開啟・可篩選', icon: 'unread', tone: 'rd', match: ['未讀', '已讀'] },
    { id: 'send', keys: ['寄信', '寄送', '寄件', '傳出', '投遞'], title: '寄信流程', sub: '提交 → 佇列 → 投遞', icon: 'send', tone: 'cy', match: ['寄信', '寄件', '傳出', '送出'] },
    { id: 'recv', keys: ['收信', '收件', '入站', '傳入'], title: '收信流程', sub: 'SMTP 接收 → 入匣', icon: 'recv', tone: 'cy', match: ['收信', '收件', '傳入', '外站'] },
    { id: 'folder', keys: ['資料夾', '收件匣', '信箱列表', '最新郵件'], title: '信箱資料夾', sub: 'Inbox / Sent / 自訂', icon: 'folder', tone: 'am', match: ['資料夾', 'folders', '收件匣'] },
    { id: 'device', keys: ['跨裝置', '手機', '多裝置', 'ActiveSync'], title: '跨裝置同步', sub: '手機＆瀏覽器一致', icon: 'device', tone: 'vi', match: ['裝置', '手機', 'ActiveSync'] },
    { id: 'attach', keys: ['附件', 'blob', '大檔'], title: '附件檔案', sub: '分離至物件儲存', icon: 'attach', tone: 'am', match: ['附件', '物件', 'S3'] },
    { id: 'search', keys: ['全文搜尋', '搜尋', '反向索引', '全文索引', '關鍵字'], title: '全文搜尋索引', sub: '反向索引快速找詞', icon: 'search', tone: 'cy', match: ['搜尋', '索引', '反向'] },
    { id: 'spam', keys: ['垃圾郵件', '垃圾信', '反垃圾', '惡意內容', '防毒', '掃描'], title: '反垃圾＆防毒', sub: '獨立過濾與惡意掃描', icon: 'shield', tone: 'vi', match: ['垃圾', '防毒', '掃描', '策略'] },
    { id: 'spf', keys: ['SPF'], title: 'SPF 寄件 IP 驗證', sub: '查 DNS 核對發信主機', icon: 'shield', tone: 'gr', match: ['SPF'] },
    { id: 'dkim', keys: ['DKIM'], title: 'DKIM 數位簽章', sub: '私鑰簽章・公鑰驗竄改', icon: 'key', tone: 'cy', match: ['DKIM'] },
    { id: 'dmarc', keys: ['DMARC'], title: 'DMARC 處置政策', sub: '驗證失敗拒收或隔離', icon: 'shield', tone: 'am', match: ['DMARC'] },
    { id: 'auth', keys: ['身份驗證', '身分驗證', '登入', '權限', '授權'], title: '身份與權限驗證', sub: '確認帳號・防越權', icon: 'lock', tone: 'gr', match: ['登入', '驗證', '權限'] },
    { id: 'webmail', keys: ['Webmail', '瀏覽器'], title: 'Webmail 瀏覽器', sub: 'HTTPS REST 互動介面', icon: 'web', tone: 'cy', match: ['Webmail', '瀏覽器'] },
    { id: 'https', keys: ['HTTPS', 'HTTP', 'REST', '端點', 'POST', 'GET'], title: 'HTTPS REST API', sub: '加密請求與 JSON 回應', icon: 'lock', tone: 'cy', match: ['HTTPS', 'API', 'Web 伺服器', 'POST', 'GET'] },
    { id: 'smtp', keys: ['SMTP'], title: 'SMTP 郵件傳輸', sub: '跨網域伺服器交接', icon: 'globe', tone: 'gr', match: ['SMTP'] },
    { id: 'pop', keys: ['POP'], title: 'POP3 下載取信', sub: '抓回本機・單機為主', icon: 'recv', tone: 'am', match: ['POP'] },
    { id: 'imap', keys: ['IMAP'], title: 'IMAP 雲端同步', sub: '伺服器為準・多機同步', icon: 'device', tone: 'cy', match: ['IMAP'] },
    { id: 'ws', keys: ['WebSocket', '即時伺服器', '即時推送', '長連線', 'JMAP'], title: 'WebSocket 即時推播', sub: '雙向長連線・新信秒達', icon: 'socket', tone: 'cy', match: ['即時', 'WebSocket', 'JMAP'] },
    { id: 'poll', keys: ['長輪詢', '輪詢'], title: '長輪詢備援', sub: '不支援 WS 時降級', icon: 'retry', tone: 'am', match: ['輪詢'] },
    { id: 'dns', keys: ['DNS', 'MX', '偏好值', 'nslookup'], title: 'DNS MX 路由查詢', sub: '偏好值越小越優先', icon: 'dns', tone: 'vi', match: ['DNS', 'MX', '偏好'] },
    { id: 'mime', keys: ['MIME', 'Base64', '編碼'], title: 'MIME / Base64', sub: '附件轉文字・體積 +33%', icon: 'encode', tone: 'am', match: ['MIME', 'Base64'] },
    { id: 'bcc', keys: ['Bcc', '密件副本', '標頭'], title: 'Bcc 密件隱藏', sub: '投遞複本移除 Bcc 標頭', icon: 'lock', tone: 'vi', match: ['Bcc', '標頭'] },
    { id: 'cursor', keys: ['游標', '分頁', '偏移量', '檢查點'], title: '游標穩定分頁', sub: '插入新信也不位移', icon: 'folder', tone: 'cy', match: ['游標', '分頁'] },
    { id: 'lb', keys: ['負載平衡', '閘道'], title: '負載平衡器', sub: '分散流量至後端節點', icon: 'server', tone: 'cy', match: ['負載平衡'] },
    { id: 'queue', keys: ['佇列', '排隊', '積壓', '非同步'], title: '耐久訊息佇列', sub: '削峰填谷・解耦重試', icon: 'queue', tone: 'vi', match: ['佇列', 'Queue'] },
    { id: 'worker', keys: ['Worker', '消費者', '郵件處理'], title: '非同步 Worker', sub: '獨立水平擴容消費', icon: 'gear', tone: 'cy', match: ['Worker', '處理'] },
    { id: 'cache', keys: ['快取', 'Redis', '熱資料'], title: 'Redis 高速快取', sub: '毫秒回應近期信箱', icon: 'cache', tone: 'rd', match: ['快取', 'Redis'] },
    { id: 'obj', keys: ['物件儲存', 'S3', 'Amazon S3'], title: '物件儲存 (S3)', sub: '專存大型二進位附件', icon: 'cloud', tone: 'am', match: ['物件', 'S3'] },
    { id: 'db', keys: ['郵件資料庫', '資料庫', 'Cassandra', '寬欄', '主資料'], title: '分散式資料庫', sub: '高寫入吞吐・信箱真相', icon: 'storage', tone: 'cy', match: ['資料庫', 'Cassandra', '主資料', '儲存'] },
    { id: 'part', keys: ['分區鍵', '分片'], title: 'Partition Key 分片', sub: '決定資料落在哪台節點', icon: 'shard', tone: 'cy', match: ['分區鍵', '分片', 'user_id'] },
    { id: 'clust', keys: ['集群鍵', 'TimeUUID', '排序'], title: 'Clustering Key 排序', sub: '分區內依時間精準排序', icon: 'key', tone: 'gr', match: ['集群鍵', 'TimeUUID'] },
    { id: 'lsm', keys: ['LSM', 'MemTable', 'SSTable', 'WAL', '壓實', '循序寫入'], title: 'LSM-Tree 寫入引擎', sub: 'WAL → MemTable → SSTable', icon: 'lsm', tone: 'vi', match: ['LSM', 'MemTable', 'SSTable', 'WAL'] },
    { id: 'offline', keys: ['離線', '斷線', '連不上', '故障', '壞掉', '失效', '中斷'], title: '節點故障／離線', sub: '隔離失效・保護主流程', icon: 'offline', tone: 'rd', match: ['離線', '故障', '失敗', '壞'] },
    { id: 'retry', keys: ['重試', '延後', '退避', '補抓'], title: '指數退避重試', sub: '暫時失敗自動排程補送', icon: 'retry', tone: 'am', match: ['重試', '延後', '錯誤'] },
    { id: 'reliable', keys: ['可靠性', '持久化', '落盤', '不遺失', '已承諾'], title: '持久化可靠性', sub: '先落盤再回成功・零遺失', icon: 'check', tone: 'gr', match: ['可靠', '持久'] },
    { id: 'avail', keys: ['可用性', '多副本', '副本', '複本', '降級'], title: '多副本高可用', sub: '單點故障仍能持續服務', icon: 'region', tone: 'cy', match: ['可用', '副本', '複本'] },
    { id: 'scale', keys: ['擴展性', '擴容', '可擴充性'], title: '獨立水平擴容', sub: '瓶頸組件各自加機器', icon: 'shard', tone: 'gr', match: ['擴展', '擴容', '擴充'] },
    { id: 'region', keys: ['主區', '備區', '跨區', '切換', '容災'], title: '跨區容災切換', sub: '主區故障快速接手服務', icon: 'region', tone: 'am', match: ['主區', '備區', '跨區'] },
    { id: 'dedup', keys: ['去重', '壓縮', '保留期', '九十天'], title: '壓縮與去重省空間', sub: '相同附件只存一份', icon: 'gear', tone: 'gr', match: ['去重', '壓縮', '保留'] },
    { id: 'maildir', keys: ['Maildir', 'tmp', '原子', '子目錄'], title: 'Maildir 原子寫入', sub: 'tmp → new → cur 防半截信', icon: 'folder', tone: 'cy', match: ['Maildir', 'tmp', 'new', 'cur'] },
    { id: 'thread', keys: ['In Reply To', 'References', 'JWZ', '對話串', '暫時節點', '祖先'], title: '對話串樹狀結構', sub: '依 Message-ID 串起回覆樹', icon: 'dns', tone: 'vi', match: ['In-Reply-To', 'References', 'JWZ', '對話串'] },
    { id: 'lease', keys: ['租約', '寫入世代', '腦裂', '雙主'], title: '租約防雙主腦裂', sub: '舊主失聯即失去寫入權', icon: 'lock', tone: 'rd', match: ['租約', '世代', '雙主', '主節點'] },
    { id: 'phish', keys: ['釣魚', '惡意連結', '假冒'], title: '釣魚與惡意連結防護', sub: '偵測偽造網域並警告用戶', icon: 'warn', tone: 'rd', match: ['釣魚', '連結', '警告'] },
    { id: 'engine', keys: ['現成引擎', 'Elasticsearch', '自建索引'], title: '搜尋引擎選型權衡', sub: '初期現成快・超大規模自建省', icon: 'search', tone: 'am', match: ['Elasticsearch', '現成', '引擎'] },
    { id: 'ops', keys: ['限流', '監控', '告警', '值班', '期末考', '實驗', '操作台', '落後', '資料流', '洗牌'], title: '實戰觀測與調控', sub: '指標監控・資料流演練', icon: 'warn', tone: 'am', match: ['限流', '監控', '實驗'] }
  ];

  let activeStepKey = '';
  let fired = new Set();
  let shownCards = [];
  let spotTimer = 0;

  function getDock() {
    const stage = document.getElementById('stage');
    if (!stage) return null;
    let dock = document.getElementById('nfxDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'nfxDock';
      stage.appendChild(dock);
    }
    return dock;
  }

  function fxFor(item) {
    if (item.fx) return item.fx;
    if (['billion', 'qps', 'body730', 'att1460', 'scale'].includes(item.id)) return 'fx-zoom';
    if (['offline', 'unread', 'spam', 'lease', 'phish', 'ops'].includes(item.id)) return 'fx-shake';
    if (['read', 'spf', 'dkim', 'dmarc', 'mime', 'bcc', 'part', 'clust', 'region', 'auth'].includes(item.id)) return 'fx-flip';
    if (['send', 'recv', 'smtp', 'https', 'webmail', 'ws', 'queue', 'dns', 'pop', 'imap', 'device'].includes(item.id)) return 'fx-swoosh';
    if (['retry', 'worker', 'dedup', 'poll'].includes(item.id)) return 'fx-spin';
    return 'fx-flipx';
  }

  function spotClassFor(item) {
    if (item.tone === 'rd') return 'nfx-spot-shake';
    if (item.tone === 'vi') return 'nfx-spot-flip';
    if (item.tone === 'am') return 'nfx-spot-amber';
    return 'nfx-spot-zoom';
  }

  function clearSpotlight() {
    clearTimeout(spotTimer);
    document.querySelectorAll('#cam .nfx-spot-zoom, #cam .nfx-spot-shake, #cam .nfx-spot-flip, #cam .nfx-spot-amber')
      .forEach(el => el.classList.remove('nfx-spot-zoom', 'nfx-spot-shake', 'nfx-spot-flip', 'nfx-spot-amber'));
  }

  function spotlightStage(item) {
    clearSpotlight();
    const cam = document.getElementById('cam');
    if (!cam || !item.match?.length) return;
    const cls = spotClassFor(item);
    const candidates = [...cam.querySelectorAll('.box, .em-q, .em-ent, .em-barw, .em-vpic, .em-lsm-row, .tbl tbody tr')];
    for (const kw of item.match) {
      const lower = kw.toLowerCase();
      const hit = candidates.find(el => !el.classList.contains('gone') && el.textContent.toLowerCase().includes(lower));
      if (hit) {
        void hit.offsetWidth;
        hit.classList.add(cls);
        spotTimer = setTimeout(() => hit.classList.remove(cls), 1400);
        return;
      }
    }
  }

  function renderDock() {
    const dock = getDock();
    if (!dock) return;
    const recent = shownCards.slice(-3);
    dock.innerHTML = recent.map((item, i) => {
      const isCur = i === recent.length - 1;
      const fx = isCur ? ' cur ' + fxFor(item) : ' prev';
      return `<div class="nfx-card t-${item.tone}${fx}">
        <div class="nfx-ic">${SVG[item.icon] || SVG.gear}</div>
        <div class="nfx-tx">
          <div class="nfx-tt">${item.title}</div>
          <div class="nfx-sb">${item.sub}</div>
        </div>
      </div>`;
    }).join('');
  }

  function reset(stepKey) {
    activeStepKey = stepKey || '';
    fired = new Set();
    shownCards = [];
    clearSpotlight();
    const dock = getDock();
    if (dock) dock.innerHTML = '';
  }

  const SKIP_DOCK = new Set(['brief', 'requirements', 'nonfunctional', 'estimate', 'mx', 'authentication']);

  function update(stepKey, say, wordEnd) {
    if (stepKey !== activeStepKey) reset(stepKey);
    if (!say || !Number.isFinite(wordEnd)) return;
    const sceneId = String(stepKey || '').split(':')[0];
    const showDock = !SKIP_DOCK.has(sceneId);
    // 找出目前唸到的位置新觸發的名詞（取最靠近 wordEnd 的那個）
    let latest = null;
    let latestPos = -1;
    for (const item of CATALOG) {
      if (fired.has(item.id)) continue;
      for (const kw of item.keys) {
        const pos = say.indexOf(kw);
        if (pos >= 0 && pos < wordEnd) {
          if (pos > latestPos) {
            latestPos = pos;
            latest = item;
          }
          break;
        }
      }
    }
    if (!latest) return;
    fired.add(latest.id);
    if (showDock) {
      shownCards = shownCards.filter(c => c.id !== latest.id);
      shownCards.push(latest);
      renderDock();
    }
    spotlightStage(latest);
  }

  window.EmailNounFX = { reset, update, catalog: CATALOG };
})();
