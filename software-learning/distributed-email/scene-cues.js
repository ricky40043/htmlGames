/* 分散式 Email 服務｜全課程 194 步驟逐句動態演出增強層（確保每一句話都有對應視覺動作） */
(() => {
  'use strict';
  const SC = window.EMAIL_CUSTOM_SCENES;
  if (!SC) return;

  function addCues(sceneId, stepIdx, cues) {
    const def = SC[sceneId];
    if (!def || !def.steps || !def.steps[stepIdx]) return;
    const cur = def.steps[stepIdx];
    if (typeof cur === 'function') {
      def.steps[stepIdx] = { init: cur, cues };
    } else if (cur && typeof cur === 'object') {
      cur.cues = (cur.cues || []).concat(cues);
    }
  }

  // 安全小幫手：短暫強調元素並依語意套用不同物理動效（彈跳/震動/微翻/發光）
  function pop(S, ids, glowCls = 'glow', fxCls = 'nfx-spot-zoom') {
    const arr = [].concat(ids);
    S.glow(arr, glowCls);
    arr.forEach(id => {
      const el = S.$(id);
      if (!el) return;
      el.classList.remove('nfx-spot-zoom', 'nfx-spot-shake', 'nfx-spot-flip', 'nfx-spot-amber');
      void el.offsetWidth;
      el.classList.add(fxCls);
    });
  }
  function clearPop(S, ids) {
    const arr = [].concat(ids);
    S.unglow(arr);
    arr.forEach(id => {
      const el = S.$(id);
      if (el) el.classList.remove('nfx-spot-zoom', 'nfx-spot-shake', 'nfx-spot-flip', 'nfx-spot-amber');
    });
  }

  /* ==================== 序章 & 第 1 章 ==================== */
  addCues('brief', 3, [
    { on: '寄件積壓', do: S => pop(S, 'st1', 'glow-a', 'nfx-spot-amber') },
    { on: '索引落後', do: S => { clearPop(S, 'st1'); pop(S, 'st2', 'glow-r', 'nfx-spot-shake'); }},
    { on: '主區故障', do: S => { clearPop(S, 'st2'); pop(S, 'st3', 'glow-r', 'nfx-spot-shake'); }},
    { on: '期末考', do: S => { clearPop(S, 'st3'); pop(S, 'bn', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('estimate', 3, [
    { on: '資料複本', do: S => pop(S, 'k1', 'glow', 'nfx-spot-zoom') },
    { on: '全文索引', do: S => { clearPop(S, 'k1'); pop(S, 'k2', 'glow', 'nfx-spot-flip'); }},
    { on: '壓縮', do: S => { clearPop(S, 'k2'); pop(S, 'k4', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '流量尖峰', do: S => { clearPop(S, 'k4'); pop(S, 'k3', 'glow-a', 'nfx-spot-shake'); }}
  ]);

  addCues('estimate', 4, [
    { on: '九十天', do: S => pop(S, 'pillars', 'glow-a', 'nfx-spot-amber') },
    { on: '提高到三', do: S => pop(S, 'k1', 'glow-r', 'nfx-spot-shake') },
    { on: '寄件 Worker', do: S => { clearPop(S, ['k1', 'pillars']); pop(S, 'eq_qps', 'glow', 'nfx-spot-zoom'); }},
    { on: '擴充儲存', do: S => { clearPop(S, 'eq_qps'); pop(S, 'pillars', 'glow-r', 'nfx-spot-zoom'); }}
  ]);

  /* ==================== 第 2 章：協定、MX、MIME、傳統伺服器、Maildir ==================== */
  addCues('protocol-roles', 3, [
    { on: 'Webmail', do: S => pop(S, 'https', 'glow', 'nfx-spot-zoom') },
    { on: 'SMTP', do: S => { clearPop(S, 'https'); S.pkt('s_a', 's_b', { via: 'p_s2', color: 'cy', label: '✉️ SMTP' }); pop(S, 's_b', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('protocol-roles', 4, [
    { on: 'ActiveSync', do: S => pop(S, 'sync', 'glow', 'nfx-spot-flip') },
    { on: '傳統協定', do: S => { clearPop(S, 'sync'); pop(S, ['pop', 'imap'], 'glow-a', 'nfx-spot-amber'); }},
    { on: '網頁介面', do: S => { clearPop(S, ['pop', 'imap']); pop(S, 'https', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('mx', 0, [
    { on: '收件地址', do: S => pop(S, 'snd', 'glow', 'nfx-spot-zoom') },
    { on: 'DNS', do: S => { clearPop(S, 'snd'); S.pkt(null, null, { via: 'a_dns', color: 'cy', label: 'MX?' }); pop(S, 'dns', 'glow', 'nfx-spot-flip'); }},
    { on: 'nslookup', do: S => S.lines('cmd', [0], 'hl') },
    { on: 'MX', do: S => S.lines('cmd', [1, 2], 'hl') },
    { on: '偏好值', do: S => S.lines('cmd', [3, 4, 5, 6, 7, 8], 'ok') }
  ]);

  addCues('mx', 4, [
    { on: '偏好值變動', do: S => pop(S, ['mx1', 'mx2'], 'glow-a', 'nfx-spot-amber') },
    { on: '地址無效', do: S => { clearPop(S, ['mx1', 'mx2']); pop(S, 'bn', 'glow-r', 'nfx-spot-shake'); }}
  ]);

  addCues('mime', 0, [
    { on: '純文字', do: S => pop(S, 'p_txt', 'glow-g', 'nfx-spot-zoom') },
    { on: '附件', do: S => { clearPop(S, 'p_txt'); pop(S, 'p_att', 'glow-a', 'nfx-spot-amber'); }},
    { on: '分隔方式', do: S => { clearPop(S, 'p_att'); pop(S, 'p_hdr', 'glow', 'nfx-spot-flip'); }}
  ]);

  addCues('mime', 2, [
    { on: 'multipart', do: S => S.lines('mc', [0], 'hl') },
    { on: 'PDF', do: S => S.lines('mc', [4, 5, 6, 7], 'ok') },
    { on: 'boundary', do: S => S.lines('mc', [1, 4, 8], 'hl') }
  ]);

  addCues('mime', 3, [
    { on: '二十 MB', do: S => pop(S, 'lim', 'glow-a', 'nfx-spot-amber') },
    { on: '可配置', do: S => pop(S, 'lim', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('mime', 4, [
    { on: '超過限制', do: S => pop(S, 'lim', 'glow-r', 'nfx-spot-shake') },
    { on: '大型物件', do: S => { clearPop(S, 'lim'); pop(S, 'p_att', 'glow', 'nfx-spot-flip'); }},
    { on: 'MIME 結構', do: S => { clearPop(S, 'p_att'); pop(S, 'bn', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('classic-flow', 0, [
    { on: 'Outlook 客戶端', do: S => pop(S, 'c_out', 'glow', 'nfx-spot-zoom') },
    { on: 'SMTP 提交', do: S => { clearPop(S, 'c_out'); S.pkt(null, null, { via: 'a_s1', color: 'cy', label: '✉️' }); pop(S, 'out_smtp', 'glow', 'nfx-spot-zoom'); }},
    { on: '單機儲存', do: S => { clearPop(S, 'out_smtp'); S.pkt(null, null, { via: 'a_o_sav', color: 'gr', label: '💾' }); pop(S, 'out_db', 'glow-g', 'nfx-spot-flip'); }}
  ]);

  addCues('classic-flow', 1, [
    { on: 'MX', do: S => { S.pkt('out_smtp', 'dns', { via: 'a_dns', color: 'am', label: 'MX?' }); pop(S, 'dns', 'glow-a', 'nfx-spot-flip'); }},
    { on: '收件主機', do: S => { clearPop(S, 'dns'); pop(S, 'gm_smtp', 'glow', 'nfx-spot-zoom'); }}
  ]);

  addCues('classic-flow', 2, [
    { on: '交換信封', do: S => { S.pkt(null, null, { via: 'a_s2', color: 'cy', label: '✉️' }); pop(S, 'gm_smtp', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '網路連線中斷', do: S => pop(S, 'out_smtp', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('classic-flow', 3, [
    { on: '保存郵件', do: S => { clearPop(S, 'out_smtp'); S.pkt(null, null, { via: 'a_s3', color: 'gr', label: '💾' }); pop(S, 'gm_db', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '分類或隔離', do: S => pop(S, 'gm_smtp', 'glow-a', 'nfx-spot-amber') }
  ]);

  addCues('classic-flow', 4, [
    { on: 'Bob', do: S => { clearPop(S, ['gm_smtp', 'gm_db']); pop(S, 'bob', 'glow', 'nfx-spot-zoom'); }},
    { on: 'IMAP 或 POP', do: S => { S.pkt(null, null, { via: 'a_g_get', color: 'gr', rev: true, label: '✉️', done: () => S.pkt(null, null, { via: 'a_s4', color: 'gr', rev: true, label: '✉️' }) }); pop(S, 'c_gm', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '關掉電腦', do: S => pop(S, 'alice', 'glow-a', 'nfx-spot-flip') }
  ]);

  addCues('maildir', 0, [
    { on: 'home', do: S => pop(S, 'd_home', 'glow', 'nfx-spot-zoom') },
    { on: 'user 一', do: S => { clearPop(S, 'd_home'); pop(S, ['d_u1', 'd_m1'], 'glow', 'nfx-spot-zoom'); }},
    { on: 'user 二', do: S => { clearPop(S, ['d_u1', 'd_m1']); pop(S, ['d_u2', 'd_m2'], 'glow-a', 'nfx-spot-flip'); }}
  ]);

  addCues('maildir', 2, [
    { on: '數十億', do: S => pop(S, 'lim', 'glow-r', 'nfx-spot-shake') },
    { on: '磁碟損毀', do: S => pop(S, 'lim', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('maildir', 3, [
    { on: '多媒體', do: S => pop(S, 'evo', 'glow-a', 'nfx-spot-amber') },
    { on: '全文搜尋', do: S => pop(S, 'evo', 'glow', 'nfx-spot-zoom') }
  ]);

  addCues('maildir', 4, [
    { on: '分片', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') },
    { on: '升級的時機', do: S => pop(S, 'bn', 'glow', 'nfx-spot-flip') }
  ]);

  /* ==================== 第 3 章：Webmail API 設計 ==================== */
  addCues('api-context', 0, [
    { on: '原生客戶端', do: S => { S.pkt('c_nat', 'gw_m', { via: 'l1', color: 'cy' }); pop(S, ['c_nat', 'gw_m'], 'glow', 'nfx-spot-zoom'); }},
    { on: '兩家郵件伺服器', do: S => { clearPop(S, ['c_nat', 'gw_m']); S.pkt('c_rem', 'gw_s', { via: 'l3', color: 'vi' }); pop(S, ['c_rem', 'gw_s'], 'glow', 'nfx-spot-flip'); }},
    { on: 'Webmail', do: S => { clearPop(S, ['c_rem', 'gw_s']); S.pkt('c_web', 'gw_w', { via: 'l2', color: 'cy' }); pop(S, ['c_web', 'gw_w'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('api-context', 2, [
    { on: '已受理', do: S => { S.pkt('gw_w', 'c_web', { via: 'l2', rev: true, color: 'gr', label: '202 已受理' }); pop(S, 'gw_w', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '外站接手', do: S => { clearPop(S, 'gw_w'); S.pkt('gw_w', 'gw_s', { via: 'l_ws', color: 'am', label: '非同步投遞' }); pop(S, 'gw_s', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('api-context', 3, [
    { on: '四個端點', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('write-and-folders', 0, [
    { on: 'POST', do: S => { S.pkt('req1', 'c1', { via: 'a_r1', color: 'cy' }); pop(S, 'req1', 'glow', 'nfx-spot-zoom'); }},
    { on: 'To', do: S => S.lines('c1', [2], 'hl') },
    { on: 'Cc', do: S => S.lines('c1', [3], 'hl') },
    { on: 'Bcc', do: S => S.lines('c1', [4], 'bad') },
    { on: '附件', do: S => S.lines('c1', [5], 'ok') }
  ]);

  addCues('write-and-folders', 2, [
    { on: 'GET', do: S => { S.pkt('req2', 'c2', { via: 'a_r2', color: 'gr' }); pop(S, 'req2', 'glow-g', 'nfx-spot-zoom'); }},
    { on: 'id', do: S => S.lines('c2', [2, 3, 4], 'ok') }
  ]);

  addCues('write-and-folders', 3, [
    { on: 'All', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-amber') },
    { on: '語意標記', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('write-and-folders', 4, [
    { on: '寄信回傳', do: S => pop(S, 'q1', 'glow', 'nfx-spot-zoom') },
    { on: '資料夾查詢', do: S => { clearPop(S, 'q1'); pop(S, 'req2', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('list-and-detail', 0, [
    { on: '郵件列表', do: S => { S.lines('c_list', [0], 'hl'); pop(S, 'c_list', 'glow', 'nfx-spot-zoom'); }},
    { on: '摘要', do: S => S.lines('c_list', [1, 2], 'ok') }
  ]);

  addCues('list-and-detail', 1, [
    { on: '第一到五十', do: S => S.rowcls('pg', 0, 'hl', true) },
    { on: '第五十一到一百', do: S => S.rowcls('pg', 1, 'hl', true) },
    { on: '偏移量', do: S => pop(S, 'pg', 'glow-a', 'nfx-spot-shake') },
    { on: '游標', do: S => { S.rowcls('pg', [0, 1], 'ok', true); pop(S, 'pg', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('list-and-detail', 2, [
    { on: '第七十三', do: S => { S.rowcls('pg', 2, 'hl', true); pop(S, 'pg', 'glow', 'nfx-spot-flip'); }}
  ]);

  addCues('list-and-detail', 3, [
    { on: 'user id', do: S => S.lines('c_det', [2], 'hl') },
    { on: 'from', do: S => S.lines('c_det', [3], 'hl') },
    { on: 'to', do: S => S.lines('c_det', [4], 'hl') },
    { on: '已讀', do: S => S.lines('c_det', [5], 'ok') }
  ]);

  addCues('list-and-detail', 4, [
    { on: '附件清單', do: S => S.lines('c_det', [6], 'ok') },
    { on: '物件服務', do: S => { S.pkt('c_det', 'att', { via: 'a_att', color: 'gr', label: '授權 URL' }); pop(S, 'att', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  /* ==================== 第 4 章：高階架構、推送與儲存 ==================== */
  addCues('overview', 1, [
    { on: 'Web 伺服器', do: S => pop(S, 'web_srv', 'glow', 'nfx-spot-zoom') },
    { on: '下游資料庫', do: S => { clearPop(S, 'web_srv'); S.pkt('web_srv', 'st_grp', { via: 'a_ws_st', color: 'cy', label: '寫入/查詢' }); pop(S, 'st_meta', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('overview', 2, [
    { on: '郵件資料庫', do: S => pop(S, 'st_meta', 'glow', 'nfx-spot-zoom') },
    { on: '大附件', do: S => { clearPop(S, 'st_meta'); pop(S, 'st_att', 'glow-a', 'nfx-spot-amber'); }},
    { on: '打開列表', do: S => { clearPop(S, 'st_att'); pop(S, 'bn', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('overview', 4, [
    { on: '單機', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-shake') },
    { on: '各自分開', do: S => { pop(S, ['web_srv', 'rt_srv', 'st_meta', 'st_att', 'st_cache', 'st_search'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('push-and-store', 1, [
    { on: 'Apache James', do: S => { S.pkt('g_rt', 'jm', { via: 'a_jm', color: 'vi', label: 'JMAP/WS' }); pop(S, 'jm', 'glow', 'nfx-spot-flip'); }},
    { on: '長連線', do: S => pop(S, 'ws', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('push-and-store', 4, [
    { on: '反向索引', do: S => pop(S, 'sr', 'glow', 'nfx-spot-zoom') },
    { on: '附件儲存', do: S => { clearPop(S, 'sr'); pop(S, 's3', 'glow-a', 'nfx-spot-amber'); }},
    { on: '熱資料快取', do: S => { clearPop(S, 's3'); pop(S, 'rd', 'glow-r', 'nfx-spot-zoom'); }},
    { on: '全文索引', do: S => { clearPop(S, 'rd'); pop(S, 'sr', 'glow-g', 'nfx-spot-flip'); }}
  ]);

  /* ==================== 第 5 章：寄信、同域與收信流程 ==================== */
  addCues('send-flow', 4, [
    { on: 'HTTP 入口', do: S => pop(S, 'ws', 'glow', 'nfx-spot-zoom') },
    { on: '外站暫時故障', do: S => { clearPop(S, 'ws'); pop(S, 'q_out', 'glow-a', 'nfx-spot-shake'); }},
    { on: 'SMTP 消費者', do: S => { clearPop(S, 'q_out'); pop(S, 'w_out', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('in-domain', 0, [
    { on: '同網域', do: S => { S.pkt('web', 'l_chk', { via: 'al0', color: 'gr', label: '✉️' }); pop(S, 'l_chk', 'glow-a', 'nfx-spot-amber'); }},
    { on: '已寄件', do: S => { clearPop(S, 'l_chk'); S.pkt('l_chk', 'l_db', { via: 'al1', color: 'gr' }); pop(S, 'l_db', 'glow-g', 'nfx-spot-zoom'); }},
    { on: 'REST API', do: S => { clearPop(S, 'l_db'); S.pkt('l_db', 'l_api', { via: 'al2', color: 'gr' }); pop(S, 'l_api', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('in-domain', 1, [
    { on: '暫時錯誤', do: S => { S.pkt('web', 'ex_s', { via: 'ae0', color: 'am', label: '421' }); pop(S, 'ex_s', 'glow-r', 'nfx-spot-shake'); }},
    { on: '指數退避', do: S => { clearPop(S, 'ex_s'); S.pkt('ex_s', 'bk', { via: 'ae1', color: 'am', label: '1→2→4m' }); pop(S, 'bk', 'glow-a', 'nfx-spot-amber'); }},
    { on: '永久失敗', do: S => pop(S, 'ex_s', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('in-domain', 2, [
    { on: 'Alice', do: S => S.rowcls('rec3', 0, 'ok', true) },
    { on: 'Bob', do: S => S.rowcls('rec3', 1, 'hl', true) },
    { on: '無效', do: S => S.rowcls('rec3', 2, 'bad', true) },
    { on: '失敗佇列', do: S => { S.pkt('bk', 'dlq', { via: 'adlq', color: 'rd', label: 'DLQ' }); pop(S, 'dlq', 'glow-r', 'nfx-spot-shake'); }}
  ]);

  addCues('in-domain', 3, [
    { on: '目的網域', do: S => pop(S, 'met', 'glow', 'nfx-spot-zoom') },
    { on: '所有網域都積壓', do: S => pop(S, 'met', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('in-domain', 4, [
    { on: '瓶頸在外站', do: S => pop(S, 'ex_s', 'glow-r', 'nfx-spot-shake') },
    { on: '水平擴展', do: S => { clearPop(S, 'ex_s'); pop(S, 'met', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('receive-entry', 4, [
    { on: '寫入佇列時失敗', do: S => pop(S, 'q_in', 'glow-r', 'nfx-spot-shake') },
    { on: '清理', do: S => { clearPop(S, 'q_in'); pop(S, 's7_obj', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  /* ==================== 第 6 章：儲存模型、分區鍵、明細、已讀投影、對話串、主從 ==================== */
  addCues('workload', 0, [
    { on: '寄件者', do: S => pop(S, 'hd', 'glow', 'nfx-spot-zoom') },
    { on: '正文', do: S => { clearPop(S, 'hd'); pop(S, 'bd', 'glow-a', 'nfx-spot-flip'); }}
  ]);

  addCues('workload', 1, [
    { on: '十六天', do: S => pop(S, 'bar82', 'glow-a', 'nfx-spot-zoom') }
  ]);

  addCues('workload', 2, [
    { on: '零碎區塊', do: S => pop(S, 'io', 'glow-r', 'nfx-spot-shake') },
    { on: '快取和分層', do: S => pop(S, 'io', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('workload', 3, [
    { on: '高可用', do: S => pop(S, 'rec', 'glow', 'nfx-spot-zoom') },
    { on: '增量備份', do: S => pop(S, 'rec', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('workload', 4, [
    { on: '五十萬', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-zoom') },
    { on: '搜尋索引', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('choose-storage', 0, [
    { on: '關聯式', do: S => { S.rowcls('cmp', 0, 'hl', true); pop(S, 'cmp', 'glow', 'nfx-spot-zoom'); }},
    { on: '成本會上升', do: S => S.rowcls('cmp', 0, 'bad', true) }
  ]);

  addCues('choose-storage', 1, [
    { on: '物件儲存', do: S => { S.rowcls('cmp', 1, 'hl', true); pop(S, 'cmp', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('choose-storage', 2, [
    { on: '寬欄資料庫', do: S => { S.rowcls('cmp', 2, 'ok', true); pop(S, 'cmp', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('choose-storage', 3, [
    { on: '自製', do: S => { S.rowcls('cmp', 3, 'hl', true); pop(S, 'cmp', 'glow', 'nfx-spot-flip'); }}
  ]);

  addCues('choose-storage', 4, [
    { on: '主資料庫', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('partition', 0, [
    { on: 'user id', do: S => pop(S, 't1', 'glow', 'nfx-spot-zoom') },
    { on: '單一分區', do: S => pop(S, 'n1', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('partition', 1, [
    { on: '複合分區鍵', do: S => pop(S, 't2', 'glow', 'nfx-spot-zoom') }
  ]);

  addCues('partition', 2, [
    { on: '分區鍵', do: S => pop(S, 'n2', 'glow', 'nfx-spot-zoom') },
    { on: 'TIMEUUID', do: S => pop(S, 'n2', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('partition', 3, [
    { on: '倒序', do: S => pop(S, 'sample', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('partition', 4, [
    { on: '變熱', do: S => pop(S, 'bn', 'glow-r', 'nfx-spot-shake') },
    { on: '分桶', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('detail-table', 0, [
    { on: 'user id', do: S => { S.pkt('lst', 'auth', { via: 'a1', color: 'cy', label: 'user_id' }); pop(S, 'auth', 'glow', 'nfx-spot-zoom'); }}
  ]);

  addCues('detail-table', 1, [
    { on: 'emails by user', do: S => { S.pkt('auth', 'e_usr', { via: 'a2', color: 'gr' }); pop(S, 'e_usr', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('detail-table', 2, [
    { on: '附件表', do: S => { S.pkt('e_usr', 'e_att', { via: 'a3', color: 'am' }); pop(S, 'e_att', 'glow-a', 'nfx-spot-flip'); }}
  ]);

  addCues('detail-table', 3, [
    { on: '權限', do: S => pop(S, 'auth', 'glow-g', 'nfx-spot-zoom') },
    { on: '物件儲存', do: S => { clearPop(S, 'auth'); S.pkt('e_att', 's3', { via: 'a4', color: 'gr', label: '串流下載' }); pop(S, 's3', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('detail-table', 4, [
    { on: '列表投影', do: S => pop(S, 'bn', 'glow', 'nfx-spot-zoom') },
    { on: '快取和索引', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('read-model', 0, [
    { on: '關聯式', do: S => pop(S, 'sql', 'glow', 'nfx-spot-zoom') },
    { on: '索引', do: S => pop(S, 'wide', 'glow-a', 'nfx-spot-flip') }
  ]);

  addCues('read-model', 1, [
    { on: '大量讀取', do: S => pop(S, 'wide', 'glow-r', 'nfx-spot-shake') },
    { on: '兩個投影', do: S => { clearPop(S, 'wide'); pop(S, ['tb_un', 'tb_rd'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('read-model', 2, [
    { on: '未讀表', do: S => pop(S, 'tb_un', 'glow-r', 'nfx-spot-zoom') },
    { on: '已讀表', do: S => { clearPop(S, 'tb_un'); pop(S, 'tb_rd', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('read-model', 4, [
    { on: '寫入成本', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-amber') },
    { on: '重建投影', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('thread-headers', 0, [
    { on: 'Message ID', do: S => pop(S, 'ma', 'glow', 'nfx-spot-zoom') },
    { on: 'In Reply To', do: S => { clearPop(S, 'ma'); S.pkt('mb', 'ma', { via: 'ab', color: 'cy', label: '回覆 A' }); pop(S, 'mb', 'glow-g', 'nfx-spot-flip'); }}
  ]);

  addCues('thread-headers', 1, [
    { on: '指向 B', do: S => { S.pkt('mc', 'mb', { via: 'bc', color: 'cy' }); pop(S, 'mc', 'glow', 'nfx-spot-zoom'); }},
    { on: 'References', do: S => { S.pkt('mc', 'ma', { via: 'ac', color: 'am', label: '祖先 A,B' }); pop(S, ['ma', 'mb', 'mc'], 'glow-a', 'nfx-spot-flip'); }}
  ]);

  addCues('thread-headers', 2, [
    { on: 'JWZ', do: S => pop(S, 'tr_a', 'glow', 'nfx-spot-zoom') },
    { on: '節點接起來', do: S => { S.pkt('tr_a', 'tr_b', { via: 't_ab', color: 'gr', done: () => S.pkt('tr_b', 'tr_c', { via: 't_bc', color: 'gr' }) }); pop(S, ['tr_b', 'tr_c'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('thread-headers', 3, [
    { on: '暫時節點', do: S => pop(S, 'ms_b', 'glow-a', 'nfx-spot-shake') },
    { on: '填內容', do: S => { clearPop(S, 'ms_b'); S.pkt('ms_a', 'ms_b', { via: 'm_ab', color: 'gr', done: () => S.pkt('ms_b', 'ms_c', { via: 'm_bc', color: 'gr' }) }); pop(S, ['ms_b', 'ms_c'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('thread-headers', 4, [
    { on: '已讀標籤', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('primary', 0, [
    { on: '一個主節點', do: S => pop(S, 'pri', 'glow', 'nfx-spot-zoom') },
    { on: '先標已讀', do: S => { S.pkt('u1', 'pri', { via: 'w1', color: 'cy', label: '① 已讀' }); pop(S, 'u1', 'glow', 'nfx-spot-zoom'); }},
    { on: '刪除', do: S => { clearPop(S, 'u1'); S.pkt('u2', 'pri', { via: 'w2', color: 'am', label: '② 刪除' }); pop(S, 'u2', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('primary', 1, [
    { on: '複寫到副本', do: S => { S.pkt('pri', 'rep1', { via: 'r1', color: 'gr' }); S.pkt('pri', 'rep2', { via: 'r2', color: 'gr', delay: 200 }); pop(S, ['rep1', 'rep2'], 'glow-g', 'nfx-spot-zoom'); }},
    { on: '整區故障', do: S => pop(S, 'rep2', 'glow-a', 'nfx-spot-amber') }
  ]);

  addCues('primary', 3, [
    { on: '舊主', do: S => pop(S, 'pri', 'glow-r', 'nfx-spot-shake') },
    { on: '租約', do: S => { clearPop(S, 'pri'); pop(S, 'fen', 'glow-r', 'nfx-spot-flip'); }}
  ]);

  addCues('primary', 4, [
    { on: '恢復寫入', do: S => pop(S, 'rep1', 'glow-g', 'nfx-spot-zoom') },
    { on: '暫停', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-amber') }
  ]);

  /* ==================== 第 7 章：送達率、回饋迴路與驗證 ==================== */
  addCues('reputation', 0, [
    { on: '二五零', do: S => pop(S, 's1', 'glow', 'nfx-spot-zoom') },
    { on: '收件匣', do: S => { S.pkt('s2', 'b_in', { via: 'a1', color: 'gr', label: '✓ 正常' }); pop(S, 'b_in', 'glow-g', 'nfx-spot-zoom'); }},
    { on: '垃圾匣', do: S => { clearPop(S, 'b_in'); S.pkt('s2', 'b_sp', { via: 'a2', color: 'am', label: '⚠ 垃圾' }); pop(S, 'b_sp', 'glow-a', 'nfx-spot-amber'); }},
    { on: '隔離', do: S => { clearPop(S, 'b_sp'); S.pkt('s2', 'b_qu', { via: 'a3', color: 'rd', label: '✕ 拒收' }); pop(S, 'b_qu', 'glow-r', 'nfx-spot-shake'); }}
  ]);

  addCues('reputation', 1, [
    { on: '專用 IP', do: S => pop(S, 'ip', 'glow', 'nfx-spot-flip') }
  ]);

  addCues('reputation', 2, [
    { on: '交易通知', do: S => pop(S, 't1', 'glow-g', 'nfx-spot-zoom') },
    { on: '行銷郵件', do: S => { clearPop(S, 't1'); pop(S, 't2', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('reputation', 3, [
    { on: '信譽', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-amber') },
    { on: '及早介入', do: S => pop(S, 'bn', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('reputation', 4, [
    { on: '目的網域', do: S => pop(S, 'bn', 'glow', 'nfx-spot-zoom') }
  ]);

  addCues('feedback', 0, [
    { on: '軟退信', do: S => { S.pkt('proc', 'q_soft', { via: 'f_soft', color: 'am', label: '4xx 退避' }); pop(S, 'q_soft', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('feedback', 1, [
    { on: '硬退信', do: S => { S.pkt('proc', 'q_hard', { via: 'f_hard', color: 'rd', label: '550 停送' }); pop(S, 'q_hard', 'glow-r', 'nfx-spot-shake'); }}
  ]);

  addCues('feedback', 2, [
    { on: '投訴', do: S => { S.pkt('proc', 'q_comp', { via: 'f_comp', color: 'vi', label: '垃圾舉報' }); pop(S, 'q_comp', 'glow-r', 'nfx-spot-shake'); }}
  ]);

  addCues('feedback', 3, [
    { on: '失敗佇列', do: S => pop(S, 'bn', 'glow-r', 'nfx-spot-shake') },
    { on: '目的網域', do: S => pop(S, 'bn', 'glow', 'nfx-spot-zoom') }
  ]);

  addCues('feedback', 4, [
    { on: '三種結果', do: S => pop(S, ['q_soft', 'q_hard', 'q_comp'], 'glow-a', 'nfx-spot-zoom') }
  ]);

  addCues('authentication', 3, [
    { on: 'SPF', do: S => pop(S, 'gate_spf', 'glow-g', 'nfx-spot-zoom') },
    { on: 'DKIM', do: S => { clearPop(S, 'gate_spf'); pop(S, 'gate_dkim', 'glow-g', 'nfx-spot-flip'); }},
    { on: 'DMARC', do: S => { clearPop(S, 'gate_dkim'); pop(S, 'gate_dmarc', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('authentication', 4, [
    { on: '釣魚', do: S => pop(S, 'bn', 'glow-r', 'nfx-spot-shake') },
    { on: '使用者警告', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  /* ==================== 第 8 章：郵件搜尋、反向索引、Elasticsearch 與 LSM ==================== */
  addCues('search-workload', 0, [
    { on: '關鍵字', do: S => pop(S, 'q', 'glow', 'nfx-spot-zoom') },
    { on: '可以讀取的信箱', do: S => pop(S, 'q', 'glow-g', 'nfx-spot-flip') }
  ]);

  addCues('search-workload', 1, [
    { on: '網路搜尋', do: S => S.rowcls('t86', 0, 'hl', true) },
    { on: '單一帳號', do: S => S.rowcls('t86', 1, 'hl', true) }
  ]);

  addCues('search-workload', 2, [
    { on: '大量寫入', do: S => { S.rowcls('t86', 2, 'bad', true); pop(S, 't86', 'glow-a', 'nfx-spot-shake'); }}
  ]);

  addCues('search-workload', 3, [
    { on: '已刪或無權讀', do: S => { S.rowcls('t86', 3, 'ok', true); pop(S, 't86', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('search-workload', 4, [
    { on: '索引延遲', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-amber') },
    { on: '搜尋回應時間', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('inverted', 0, [
    { on: '分詞', do: S => { S.pkt('m1', 'tok', { via: 'i1', color: 'cy' }); S.pkt('m2', 'tok', { via: 'i2', color: 'cy', delay: 200 }); pop(S, 'tok', 'glow', 'nfx-spot-zoom'); }}
  ]);

  addCues('inverted', 1, [
    { on: '搜尋租約', do: S => { S.pkt('tok', 'inv', { via: 'i3', color: 'gr', label: '租約→A,B' }); pop(S, 'inv', 'glow-g', 'nfx-spot-flip'); }}
  ]);

  addCues('inverted', 2, [
    { on: '存取狀態', do: S => { S.pkt('inv', 'acl', { via: 'i4', color: 'am', label: '權限過濾' }); pop(S, 'acl', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('inverted', 3, [
    { on: '排序', do: S => { S.pkt('acl', 'res', { via: 'i5', color: 'gr', label: '命中清單' }); pop(S, 'res', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('elastic', 0, [
    { on: '同步查詢', do: S => { S.pkt('q_s', 'q_api', { via: 'a_sync', color: 'cy', label: '同步查' }); pop(S, ['q_api', 'es1', 'es2', 'es3'], 'glow', 'nfx-spot-zoom'); }}
  ]);

  addCues('elastic', 1, [
    { on: 'Kafka', do: S => { S.pkt('ev1', 'kafka', { via: 'k1', color: 'am' }); S.pkt('ev2', 'kafka', { via: 'k2', color: 'am', delay: 180 }); pop(S, 'kafka', 'glow-a', 'nfx-spot-amber'); }}
  ]);

  addCues('elastic', 2, [
    { on: '消費者', do: S => { S.pkt('kafka', 'cons', { via: 'kc', color: 'am', done: () => S.pkt('cons', 'q_api', { via: 'ca', color: 'am' }) }); pop(S, 'cons', 'glow', 'nfx-spot-flip'); }}
  ]);

  addCues('elastic', 3, [
    { on: '斷線', do: S => pop(S, 'sync_note', 'glow-r', 'nfx-spot-shake') },
    { on: '全量重建', do: S => pop(S, 'sync_note', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('elastic', 4, [
    { on: '剛收到', do: S => pop(S, 'tip', 'glow-g', 'nfx-spot-zoom') },
    { on: '剛刪掉', do: S => pop(S, 'tip', 'glow-a', 'nfx-spot-shake') }
  ]);

  addCues('lsm', 0, [
    { on: '磁碟輸入輸出', do: S => pop(S, 'prob', 'glow-r', 'nfx-spot-shake') }
  ]);

  addCues('lsm', 1, [
    { on: '記憶體', do: S => pop(S, 'l0', 'glow-r', 'nfx-spot-zoom') }
  ]);

  addCues('lsm', 2, [
    { on: '第一層', do: S => { S.pkt('l0', 'l1', { via: 'm01', color: 'am' }); pop(S, 'l1', 'glow-a', 'nfx-spot-zoom'); }},
    { on: '第二', do: S => { S.pkt('l1', 'l2', { via: 'm12', color: 'cy' }); pop(S, 'l2', 'glow', 'nfx-spot-zoom'); }},
    { on: '第四層', do: S => { S.pkt('l2', 'l3', { via: 'm23', color: 'cy', done: () => S.pkt('l3', 'l4', { via: 'm34', color: 'gr' }) }); pop(S, ['l3', 'l4'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('lsm', 3, [
    { on: '寫放大', do: S => pop(S, 'bn', 'glow-a', 'nfx-spot-shake') }
  ]);

  addCues('lsm', 4, [
    { on: '不常變', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('search-choice', 0, [
    { on: 'Elasticsearch', do: S => { S.rowcls('t87', 0, 'hl', true); pop(S, 't87', 'glow', 'nfx-spot-zoom'); }}
  ]);

  addCues('search-choice', 1, [
    { on: '不同步', do: S => { S.rowcls('t87', 1, 'bad', true); pop(S, 't87', 'glow-a', 'nfx-spot-shake'); }}
  ]);

  addCues('search-choice', 2, [
    { on: '重建索引', do: S => { S.rowcls('t87', 2, 'ok', true); pop(S, 't87', 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('search-choice', 3, [
    { on: '開發成本低', do: S => pop(S, 'c1', 'glow', 'nfx-spot-zoom') }
  ]);

  addCues('search-choice', 4, [
    { on: '原生搜尋', do: S => pop(S, 'c2', 'glow-g', 'nfx-spot-flip') }
  ]);

  /* ==================== 第 9 至 11 章：跨區、容錯、隱私、去重與實戰 ==================== */
  addCues('regions', 0, [
    { on: '美國資料中心', do: S => { S.pkt('u_ok', 'us1_s', { via: 'u1_s', color: 'gr', done: () => S.pkt('us1_s', 'us1_d', { via: 'u1_d', color: 'gr' }) }); pop(S, ['us1_s', 'us1_d'], 'glow-g', 'nfx-spot-zoom'); }}
  ]);

  addCues('regions', 1, [
    { on: '跨地區複寫', do: S => { S.pkt('us1_d', 'eu1_d', { via: 'rep1', color: 'cy', label: '跨區複寫' }); pop(S, 'eu1_d', 'glow', 'nfx-spot-flip'); }}
  ]);

  addCues('regions', 4, [
    { on: '恢復時間', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('failure-coverage', 0, [
    { on: '節點故障', do: S => pop(S, 'f1', 'glow-r', 'nfx-spot-shake') },
    { on: '安全升主', do: S => pop(S, 'f1', 'glow-g', 'nfx-spot-zoom') }
  ]);
  addCues('failure-coverage', 1, [
    { on: '網路故障', do: S => pop(S, 'f2', 'glow-a', 'nfx-spot-shake') },
    { on: '降級', do: S => pop(S, 'f2', 'glow-g', 'nfx-spot-zoom') }
  ]);
  addCues('failure-coverage', 2, [
    { on: '事件延遲', do: S => pop(S, 'f3', 'glow-a', 'nfx-spot-amber') },
    { on: '補回來', do: S => pop(S, 'f3', 'glow-g', 'nfx-spot-zoom') }
  ]);
  addCues('failure-coverage', 3, [
    { on: '佇列積壓', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('privacy-security', 0, [
    { on: '敏感內容', do: S => pop(S, 'r1', 'glow-a', 'nfx-spot-amber') }
  ]);
  addCues('privacy-security', 1, [
    { on: '刪除', do: S => pop(S, 'r2', 'glow-r', 'nfx-spot-shake') }
  ]);
  addCues('privacy-security', 2, [
    { on: '可疑內容', do: S => pop(S, 's1', 'glow', 'nfx-spot-zoom') }
  ]);
  addCues('privacy-security', 3, [
    { on: '加密', do: S => pop(S, 's2', 'glow-g', 'nfx-spot-flip') },
    { on: '保留規則', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('dedup', 0, [
    { on: '內容指紋', do: S => { S.pkt('m_all', 'hash', { via: 'd1', color: 'cy', label: 'SHA-256' }); pop(S, 'hash', 'glow', 'nfx-spot-flip'); }}
  ]);
  addCues('dedup', 1, [
    { on: '只存一份', do: S => { S.pkt('hash', 'obj', { via: 'd2', color: 'gr' }); pop(S, 'obj', 'glow-g', 'nfx-spot-zoom'); }}
  ]);
  addCues('dedup', 2, [
    { on: '陌生人', do: S => pop(S, 'ref3', 'glow-r', 'nfx-spot-shake') }
  ]);
  addCues('dedup', 3, [
    { on: '回收物件', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('recap', 0, [
    { on: '十億', do: S => pop(S, ['s1', 'i1'], 'glow', 'nfx-spot-zoom') },
    { on: 'Webmail', do: S => { clearPop(S, ['s1', 'i1']); pop(S, ['s2', 'i2'], 'glow', 'nfx-spot-zoom'); }}
  ]);
  addCues('recap', 1, [
    { on: '分區', do: S => pop(S, ['s3', 'i3'], 'glow-g', 'nfx-spot-zoom') }
  ]);
  addCues('recap', 2, [
    { on: '故障', do: S => pop(S, ['s4', 'i4'], 'glow-a', 'nfx-spot-amber') }
  ]);
  addCues('recap', 3, [
    { on: '參考資料', do: S => pop(S, 'bn', 'glow', 'nfx-spot-zoom') }
  ]);
  addCues('recap', 4, [
    { on: '期末考', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }
  ]);

  addCues('exam', 0, [{ on: '系統責任', do: S => pop(S, ['e1', 'e2', 'e3'], 'glow', 'nfx-spot-zoom') }]);
  addCues('exam', 1, [{ on: '暫時錯誤', do: S => pop(S, 'e2', 'glow-a', 'nfx-spot-amber') }]);
  addCues('exam', 2, [{ on: '資料流', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }]);

  addCues('sandbox', 0, [{ on: '外站接收速率', do: S => pop(S, 'sb1', 'glow-a', 'nfx-spot-shake') }]);
  addCues('sandbox', 1, [{ on: '索引落後', do: S => pop(S, 'sb2', 'glow', 'nfx-spot-flip') }, { on: '跨區', do: S => pop(S, 'sb3', 'glow-g', 'nfx-spot-zoom') }]);
  addCues('sandbox', 2, [{ on: '因果關係', do: S => pop(S, 'bn', 'glow-g', 'nfx-spot-zoom') }]);

  addCues('operations', 0, [{ on: '重試策略', do: S => pop(S, 'op1', 'glow-a', 'nfx-spot-amber') }]);
  addCues('operations', 1, [{ on: '索引', do: S => { S.pkt('op1', 'op2', { via: 'oa1', color: 'cy' }); pop(S, 'op2', 'glow', 'nfx-spot-zoom'); }}]);
  addCues('operations', 2, [{ on: '主區故障', do: S => { S.pkt('op2', 'op3', { via: 'oa2', color: 'rd' }); pop(S, 'op3', 'glow-r', 'nfx-spot-shake'); }}]);
  addCues('operations', 3, [{ on: '服務目標', do: S => { S.pkt('op3', 'op4', { via: 'oa3', color: 'gr' }); pop(S, ['op4', 'bn'], 'glow-g', 'nfx-spot-zoom'); }}]);
})();
