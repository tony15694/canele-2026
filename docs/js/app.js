// 可麗露之國：Ariel 的畫面
(function () {
  if (!window.LEVELS) { if (window.__BADKEY) localStorage.removeItem('canele-key'); if (window.__showGate) window.__showGate(!!window.__BADKEY); return; }
  const { C, I, G, CAST, ING } = window.ART;
  const DAYS = window.DAYS, LEVELS = window.LEVELS, SENT = [...window.SENTENCE];
  const $app = document.getElementById('app');
  let S = null;                 // 伺服器狀態
  let view = { name: 'home' };  // 目前畫面
  let pickDay = null;           // 使用者選的天（預覽可切換）
  const mem = JSON.parse(localStorage.getItem('canele-local') || '{}'); // 本機小記憶：看過故事、計時開始時間、草稿
  // 照片／影片的內容很大，不存進手機的本機記憶（超過容量會讓送出卡住），只留在這次開著的頁面裡
  const saveMem = () => { try { localStorage.setItem('canele-local', JSON.stringify(mem, (k, v) => (k === 'data' && typeof v === 'string' && v.length > 2000 && v.indexOf('data:') === 0) ? undefined : v)); } catch (e) { } };
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 小工具 ----------
  const OOTD_ON = (d) => d == null || d >= (window.OOTD_FROM_DAY || 0); // 第幾天開始用新名稱和親親
  const OT = (d) => (OOTD_ON(d) && window.OOTD_TITLE) || '今日 OOTD';
  const lid = (d, i) => `${d + 1}-${i + 1}`;
  // 暗號打散發放：第 n 關拿到的是句子裡第 CODE_ORDER[n] 個字（固定順序，兩邊裝置一致）
  const CODE_ORDER = [28, 17, 9, 5, 27, 10, 24, 7, 22, 19, 25, 20, 33, 12, 3, 8, 23, 34, 14, 4, 31, 29, 21, 18, 13, 11, 15, 26, 2, 6, 30, 0, 16, 1, 32];
  const charIndex = (d, i) => CODE_ORDER[LEVELS.slice(0, d).reduce((n, l) => n + l.length, 0) + i];
  const todayStr = () => {
    if (mem.fakeDate) return mem.fakeDate;
    const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  };
  const todayIndex = () => {
    const t = todayStr();
    if (t < DAYS[0].date) return -1;
    const i = DAYS.findIndex((d) => d.date === t);
    return i === -1 ? DAYS.length - 1 : i;
  };
  // 預計開始時間 = 劇本時間；最晚完成 = 下一關的開始時間，當天最後一關到 23:59
  const deadline = (d, i) => { const L = LEVELS[d]; if (!L[i].start) return ''; return (L[i + 1] && L[i + 1].start) || '23:59'; };
  const timeText = (d, i) => LEVELS[d][i].start ? `預計 ${LEVELS[d][i].start} 開始 · 最晚 ${deadline(d, i)} 前完成` : '';
  const lvState = (d, i) => (S.levels[lid(d, i)] || {});
  const isDone = (d, i) => lvState(d, i).status === 'done';
  const ootdOk = (d) => (S.days[d + 1] || {}).ootd === 'ok';
  const isOpen = (d, i) => {
    if (d > todayIndex()) return false;
    if (!ootdOk(d)) return false;
    if (i > 0 && !isDone(d, i - 1)) return false;
    if (d === 7 && i === 2 && !S.finalUnlocked) return false;
    return true;
  };
  const dayDone = (d) => LEVELS[d].every((_, i) => isDone(d, i));
  const doneCount = (d) => LEVELS[d].filter((_, i) => isDone(d, i)).length;
  const helpsOn = (d) => S.helps.filter((h) => h.day === d + 1);
  const helpsFor = (id) => S.helps.filter((h) => h.level === id);
  const usedCoupons = () => S.helps.map((h) => h.coupon).filter(Boolean);


  // 材料碎片：把材料圖切成 n 片扇形；got = 已拿到的片數；spread = 散開距離(px)
  function pieces(ingKey, n, got, spread = 14, cls = '') {
    const svg = I[ingKey]();
    let h = `<div class="pieces ${cls}">`;
    for (let k = 0; k < n; k++) {
      const a0 = -90 + 360 * k / n, a1 = -90 + 360 * (k + 1) / n, pts = ['50% 50%'];
      for (let s = 0; s <= 8; s++) { const a = (a0 + (a1 - a0) * s / 8) * Math.PI / 180; pts.push(`${50 + 80 * Math.cos(a)}% ${50 + 80 * Math.sin(a)}%`); }
      const mid = ((a0 + a1) / 2) * Math.PI / 180;
      h += `<div class="pc ${k < got ? '' : 'miss'}" style="clip-path:polygon(${pts.join(',')});--dx:${(Math.cos(mid) * spread).toFixed(1)}px;--dy:${(Math.sin(mid) * spread).toFixed(1)}px">${svg}</div>`;
    }
    return h + '</div>';
  }
  function toast(t, ms = 2200) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
    document.body.appendChild(el); setTimeout(() => el.remove(), ms);
  }
  function overlay(html, onBind) {
    const el = document.createElement('div'); el.className = 'overlay'; el.innerHTML = `<div class="card">${html}</div>`;
    document.body.appendChild(el); onBind && onBind(el, () => el.remove()); return el;
  }
  // ---- 音效：合成成 WAV 再用 <audio> 播放（iPhone 靜音模式下也會出聲）----
  function makeWav(notes, rate = 22050) { // notes: [[頻率Hz(0=休止), 秒數]]
    const total = notes.reduce((x, n) => x + n[1], 0) + .2, n = Math.ceil(total * rate), data = new Int16Array(n); let t = .03;
    notes.forEach(([f, dur]) => {
      const s0 = Math.floor(t * rate), len = Math.floor(dur * .95 * rate);
      if (f) for (let i = 0; i < len && s0 + i < n; i++) {
        const x = i / rate, env = Math.min(1, x / .02) * Math.exp(-3 * x / dur), ph = (f * x) % 1;
        data[s0 + i] = (4 * Math.abs(ph - .5) - 1) * env * .5 * 32767;
      }
      t += dur;
    });
    const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    new Int16Array(buf, 44).set(data);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
  // 鈴聲用同一個 <audio>，在她第一次點畫面時先「解鎖」，之後倒數到了才能自動響
  const sfx = new Audio(); let sfxReady = false; const bellSrc = {};
  const unlockSfx = () => {
    if (sfxReady) return; sfxReady = true;
    sfx.src = makeWav([[0, .05]]); const p = sfx.play(); p && p.catch && p.catch(() => { sfxReady = false; });
  };
  document.addEventListener('pointerdown', unlockSfx, true); document.addEventListener('touchend', unlockSfx, true);
  function beep(times = 1) {
    try {
      if (!bellSrc[times]) { const notes = []; for (let k = 0; k < times; k++) notes.push([880, .3], [1175, .25], [0, .15]); bellSrc[times] = makeWav(notes); }
      sfx.src = bellSrc[times]; sfx.currentTime = 0; const p = sfx.play(); p && p.catch && p.catch(() => { });
      navigator.vibrate && navigator.vibrate([200, 100, 200]);
    } catch (e) { }
  }
  const npc = (text, who = 'tony', mood) => `<div class="npc"><div class="who">${C[who]({ mood })}</div><div class="bubble">${text}</div></div>`;

  async function call(a, p) {
    try { S = await API.call(a, p); return S; }
    catch (e) { toast('網路好像不太穩，等一下再試，或直接跟阿寶口頭求救'); throw e; }
  }

  // ---------- 頁首 ----------
  function header(d) {
    const got = DAYS.map((_, k) => dayDone(k));
    const happy = doneCount(d) > 0 || dayDone(d);
    return `<div class="top"><div class="avatar">${C.canele({ hat: d >= 6 ? 'santa' : 'party2', mood: happy ? (dayDone(d) ? 'open' : undefined) : 'cry' })}</div>
      <div style="flex:1"><div class="codename">行動代號 Happy Birthday！Ariel</div><h1>可麗露之國</h1></div><div class="avatar tree">${I.tree()}</div></div>
      <div class="ingbar">${ING.map((k, n) => `<div class="ing ${got[n] ? 'got' : ''}" title="${DAYS[n].ing}">${I[k]()}</div>`).join('')}</div>
      <div class="muted small center">已找回 ${got.filter(Boolean).length} / 8 種材料</div>`;
  }

  // ---------- 首頁 ----------
  function renderHome() {
    const t = todayIndex();
    if (t < 0 && !API.preview) {
      $app.innerHTML = header(0) + `<div class="card center">${npc('任務還沒開始喔。12/18 那天，等可麗露師傅的訊號。')}</div>`; return;
    }
    const d = pickDay ?? Math.max(t, 0);
    const day = DAYS[d], ds = S.days[d + 1] || {};
    let html = header(d);
    html += `<div class="days daytabs">${DAYS.map((x, k) => `<button data-day="${k}" class="${k === d ? 'on' : ''} ${k > t ? 'future' : ''}">${x.date.slice(5).replace('-', '/')}</button>`).join('')}</div>`;
    html += `<div class="card"><div class="muted small">第 ${d + 1} 天 · ${day.date.slice(5).replace('-', '/')} · 今天的材料：${day.ing}</div><h2>${esc(day.title)}</h2>`;
    if (d > t) {
      html += `<p class="muted">這一天還沒到喔。</p></div>`;
    } else {
      html += `<div class="harvest-title first">✦ 今日任務 ✦</div>`;
      // OOTD
      if (ds.ootd !== 'ok') {
        html += `<div class="lv" data-go="ootd"><div class="num">✿</div><div><div class="t">${esc(OT(d))} ${ds.ootd === 'pending' ? '<span class="tag">師傅確認中</span>' : ds.ootd === 'back' ? '<span class="tag red">被退回</span>' : ''}</div><div class="s">兩個阿寶一起入鏡拍穿搭，開啟今天的第一關</div></div></div>`;
      } else {
        html += `<div class="lv done"><div class="num">✓</div><div><div class="t">${esc(OT(d))}</div><div class="s">穿搭已回報</div></div></div>`;
      }
      LEVELS[d].forEach((L, i) => {
        const st = lvState(d, i).status, open = isOpen(d, i), done = st === 'done';
        const tag = done ? '<span class="tag green">完成</span>' : st === 'pending' ? '<span class="tag">師傅確認中</span>' : st === 'back' ? '<span class="tag red">被退回</span>' : '';
        const sub = (d === 7 && i === 2 && !S.finalUnlocked && ootdOk(d) && isDone(d, 1)) ? L.locked : (L.start ? `${timeText(d, i)} · ${L.place}` : L.place);
        html += `<div class="lv ${done ? 'done' : ''} ${!open && !done ? 'locked' : ''}" ${open || done ? `data-level="${i}"` : ''}>
          <div class="num">${done ? '✓' : open ? i + 1 : '🔒'}</div><div><div class="t">第 ${i + 1} 關「${esc(L.title)}」${tag}</div><div class="s">${esc(sub)}</div></div></div>`;
      });
      html += `<div class="harvest-title">✦ 今日收穫 ✦</div>`;
      html += `<div class="row" style="margin-top:4px"><div class="center">${pieces(day.ingKey, LEVELS[d].length, doneCount(d), 10, 'sm')}<div class="muted small">${day.ing}碎片 ${doneCount(d)} / ${LEVELS[d].length}</div></div>
        <div class="center"><div class="frag codes">${LEVELS[d].map((_, i) => `<div class="${isDone(d, i) ? 'got' : ''}">${isDone(d, i) ? SENT[charIndex(d, i)] : '？'}</div>`).join('')}</div><div class="muted small">今天的暗號</div></div></div>`;
      const wrapped = (mem.wrapSeen || {})[d];
      if (dayDone(d) && d < 7 && wrapped) html += `<div class="lv done got-row" style="margin-top:10px"><div class="num">${I[day.ingKey]()}</div><div style="flex:1"><div class="t">已取得「${day.ing}」</div><div class="s">${day.ing}碎片 ${LEVELS[d].length} / ${LEVELS[d].length} 已合成</div></div></div>
        <div class="lv done got-row" data-go="gift"><div class="num gift">${G[day.giftArt] ? G[day.giftArt]() : '🎁'}</div><div style="flex:1"><div class="t">獲得禮物</div><div class="s">${esc(day.gift)}</div></div><div class="muted small">禮物的意義 ›</div></div>`;
      else if (dayDone(d)) html += `<button class="btn green" data-go="wrap">${d === 7 ? '重看最終結算' : `合成「${day.ing}」，兌換今天的禮物`}</button>`;
      if (d < 7 && (dayDone(d) || (mem.wrapSeen || {})[d])) html += `<button class="btn ghost" data-go="tomorrow">🌙 明日預告：${DAYS[d + 1].date.slice(5).replace('-', '/')} 的摘要與任務</button>`;
      html += `</div>`;
    }
    // 其他入口
    const extras = [];
    extras.push(`<button class="btn small ghost" data-go="bag">🎒 我的收藏</button>`);
    extras.push(`<button class="btn small ghost" data-go="trip">🗺️ 行程查詢</button>`);
    if (dayDone(7)) extras.push(`<button class="btn small ghost" data-go="mvp">🏆 MVP 結算</button>`);
    if (S.video && S.finalUnlocked) extras.push(`<button class="btn small ghost" data-go="video">🎬 四週年影片</button>`);
    extras.push(`<button class="btn small ghost" data-go="coupons">我的求救券</button>`);
    extras.push(isDone(6, 2) || lvState(6, 2).status || isOpen(6, 2)
      ? `<button class="btn small ghost" data-go="truth">真心話信箱</button>`
      : `<button class="btn small ghost" disabled style="opacity:.4" title="12/24 開啟">🔒 真心話信箱</button>`);
    if (todayStr() >= '2026-12-23' && S.birthdaySeen) extras.push(`<button class="btn small ghost" data-go="birthday">再聽一次生日歌</button>`);
    if (todayStr() >= '2026-12-25' && mem.xmasSeen) extras.push(`<button class="btn small ghost" data-go="xmas">再聽一次聖誕歌</button>`);
    extras.push(`<button class="btn small ghost" data-go="rules">任務規則</button>`);
    extras.push(`<button class="btn small ghost" data-go="story">重看故事</button>`);
    extras.push(`<button class="btn small ghost" data-go="side">📜 支線任務${(S.sideList || []).length ? `（${(S.sideList || []).filter((q) => q.done).length}）` : ''}</button>`);
    html += `<div class="center">${extras.join('')}</div>`;
    $app.innerHTML = html;
    // 快到最晚完成時間（30 分鐘內）就提醒一次
    if (d === t && !mem.fakeDate) LEVELS[d].forEach((L, i) => {
      const dl = deadline(d, i); if (!dl || isDone(d, i) || !isOpen(d, i)) return;
      const [hh, mm] = dl.split(':').map(Number), now = new Date(), left = (hh * 60 + mm) - (now.getHours() * 60 + now.getMinutes());
      const k = 'warn-' + lid(d, i);
      if (left > 0 && left <= 30 && !mem[k]) { mem[k] = 1; saveMem(); toast(`第 ${i + 1} 關「${L.title}」最晚 ${dl} 前要完成喔！`, 5000); }
    });
    // 師傅剛確認通過的關卡：跳出完成畫面（每關一次）
    if (!document.querySelector('.overlay')) {
      outer: for (let dd = 0; dd < LEVELS.length; dd++) for (let ii = 0; ii < LEVELS[dd].length; ii++)
        if (isDone(dd, ii) && LEVELS[dd][ii].confirm && !(mem.cel || {})[lid(dd, ii)]) { celebrate(dd, ii, true); break outer; }
    }
    $app.querySelectorAll('[data-day]').forEach((b) => b.onclick = () => { pickDay = +b.dataset.day; render(); });
    $app.querySelectorAll('[data-level]').forEach((b) => b.onclick = () => go({ name: 'level', d, i: +b.dataset.level }));
    $app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go({ name: b.dataset.go, d }));
  }

  // ---------- 故事 ----------
  function renderStory() {
    $app.innerHTML = `${mem.storySeen ? '<button class="btn small ghost" data-back>← 上一頁</button>' : ''}
      <div class="story-top"><h1 class="story-title">拯救可麗露之國</h1><div class="story-row"><div class="avatar bounce">${C.tony({ mood: 'cry' })}</div><div class="code-tag"><div class="small">行動代號</div><div class="big" id="code" style="visibility:${mem.storySeen ? 'visible' : 'hidden'}">Happy Birthday！Ariel</div></div></div></div>
      <div class="card story-card"><span class="read" data-text="${esc(window.STORY.join('\n\n'))}"></span><p class="center muted small" id="skip">（點一下文字可以直接看完）</p></div>
      <div class="cast talk">${CAST.map((k, j) => `<div data-say="${j}">${C[k]({ mood: 'cry' })}</div>`).join('')}</div>
      <button class="btn" id="ok" style="visibility:hidden">接受任務</button>`;
    const SAY = ['不要碰我啦！', '生日快樂', '想吃嗎？', '妳能拯救可麗露之國嗎？', '吃我會變胖喔！', '請點接受任務'];
    $app.querySelectorAll('[data-say]').forEach((c) => c.onclick = () => {
      $app.querySelectorAll('.say-bubble').forEach((x) => x.remove());
      const t = document.createElement('div'); t.className = 'say-bubble'; t.textContent = SAY[+c.dataset.say] || '嗨！';
      c.appendChild(t); c.classList.remove('wiggle'); void c.offsetWidth; c.classList.add('wiggle');
      setTimeout(() => t.remove(), 2200);
    });
    const rd = $app.querySelector('.read'), okb = document.getElementById('ok');
    if (mem.storySeen) okb.style.visibility = '';
    rd.addEventListener('readdone', () => { okb.style.visibility = ''; okb.classList.add('pop'); const sk = document.getElementById('skip'); if (sk) sk.remove(); });
    const code = document.getElementById('code');
    rd.addEventListener('readstep', (e) => { if (code.style.visibility !== 'visible' && e.detail.includes('行動代號是「')) { code.style.visibility = 'visible'; code.classList.add('pop'); fireworks(); } });
    rd.addEventListener('readdone', () => { if (code.style.visibility !== 'visible') { code.style.visibility = 'visible'; code.classList.add('pop'); fireworks(); } });
    readOut(rd);
    document.getElementById('ok').onclick = () => { mem.storySeen = true; saveMem(); go({ name: mem.rulesSeen ? 'home' : 'rules' }); };
    bindBack();
  }


  // ---------- 任務規則 ----------
  function renderRules() {
    const first = !mem.rulesSeen;
    const sec = (t, body, pic) => `<div class="card"><div class="row" style="align-items:flex-start">${pic ? `<div style="flex:none;width:64px;height:64px">${pic}</div>` : ''}<div><h3>${t}</h3>${body}</div></div></div>`;
    const slides = [
      `${sec('需要蒐集的材料', `<p>做可麗露需要 8 種材料，每天找回一種：</p><div class="ingbar">${ING.map((k) => `<div class="ing got">${I[k]()}</div>`).join('')}</div>
        <p class="small muted center">${DAYS.map((x) => x.ing).join('、')}</p>`)}`,
      `${sec('成長機制', `<ul><li>每完成 1 關，就得到當天材料的 1 片碎片和 1 個暗號。</li><li>當天碎片全部集滿，就能合成一份完整的材料。</li><li>8 種材料全部到齊，就能做出新的可麗露，拯救可麗露之國。</li></ul><button class="btn small ghost" data-link="bag">🎒 看我的收藏 ›</button>`, I.vanilla())}`,
      `${sec('任務關卡', `<p>任務從 12/18 到 12/25，<br>一共 8 天、35 關。</p><ul>
        <li>每天第一件事是「${esc(OT())}」：兩個阿寶一起入鏡拍穿搭、噴上屬於你／妳的香水、互相親吻一次，師傅確認後才會開啟當天第 1 關。</li>
        <li>完成一關，下一關就會自動打開。</li>
        
        <li>拍照、上傳的關卡要等師傅確認；被退回的話，照師傅的理由再試一次。</li></ul>`, C.tony())}`,
      `${sec('獎勵禮物', `<ul><li>每天合成材料後，可以拿材料跟可麗露師傅兌換當天的禮物。</li><li>每天結束時，還會收到明天的前情提要和行程總覽。</li></ul>`, `<div style="font-size:48px;text-align:center">🎁</div>`)}`,
      `${sec('暗號的作用', `<ul><li>每完成一關會取得一個暗號，特定關卡除外，妳總共需要搜集到 35 個暗號。暗號是打散發放的，順序不代表句子裡的位置。地圖上會顯示已經拿到的暗號。</li><li>最後一天，要把全部暗號排成一句話，這是讓可麗露之國重生的最後一把鑰匙。</li></ul><button class="btn small ghost" data-link="bag">🎒 看我收集到的暗號 ›</button>`, `<div class="tile fixed" style="width:56px;height:56px;font-size:1.6rem">？</div>`)}`,
      `${sec('求救機制', `<ul><li>每一關都有「求救」按鈕，按下去會拿到這一關的提示。</li><li>每天第 1 次求救免費。</li><li>${window.HELP_RULE === 'one' ? '當天第 2 次求救，要從 4 張求救券選 1 張付給 NPC Tony，付費求救每天只有 1 次。' : '當天第 2 次起，每次要付 1 張求救券給 NPC Tony，每張券每天只能用 1 次。'}</li><li>求救次數每天都會重置。</li><li>當天求救用完了，或網頁打不開，可以直接跟阿寶口頭求救。</li></ul><button class="btn small ghost" data-link="coupons">🎟️ 看我的求救券 ›</button>`, C.souffle())}`,
      `${sec('答錯的話', `<ul><li>答錯時，螞蟻軍團會偷吃一口可麗露，要等 30 秒才能再答。</li><li>有計時的關卡，時間到還沒完成，就會自動求救。</li><li>答錯不會扣碎片。</li></ul>`, C.ant())}`,
      `${sec('支線任務', `<p>${esc(window.SIDE_RULE || '請留意 LINE 訊息，不定時會有支線任務！')}</p>`, '<div style="font-size:44px;text-align:center">📜</div>')}`
    ];
    let k = view.slide || 0;
    const draw = () => {
      const last = k === slides.length - 1;
      $app.innerHTML = `${first ? '' : '<button class="btn small ghost" data-back>← 上一頁</button>'}<h2>任務規則</h2>
        ${k === 0 ? npc('出發前，先把可麗露之國的規則看清楚喔！') : ''}
        <div class="slide" id="sl">${slides[k]}</div>
        <div class="dots">${slides.map((_, j) => `<span class="${j === k ? 'on' : ''}" data-j="${j}"></span>`).join('')}</div>
        <p class="center muted small">${last ? '規則都看完了！' : `第 ${k + 1} / ${slides.length} 張　👉 點「下一張」或往左滑，看下一條規則`}</p>
        <div class="row">${k > 0 ? '<button class="btn ghost" id="pv">‹ 上一張</button>' : ''}${last ? `<button class="btn" id="ok">${first ? '我看懂了，出發！' : '回到地圖'}</button>` : '<button class="btn" id="nx">下一張 ›</button>'}</div>`;
      bindBack();
      const to = (j) => { k = Math.max(0, Math.min(slides.length - 1, j)); view.slide = k; draw(); };
      const nx = document.getElementById('nx'), pv = document.getElementById('pv'), ok = document.getElementById('ok');
      if (nx) nx.onclick = () => to(k + 1);
      if (pv) pv.onclick = () => to(k - 1);
      if (ok) ok.onclick = () => { if (first) { try { API.call('rulesOk').catch(() => { }); } catch (e) { } } mem.rulesSeen = true; saveMem(); go({ name: 'home' }); };
      $app.querySelectorAll('[data-j]').forEach((d) => d.onclick = () => to(+d.dataset.j));
      $app.querySelectorAll('[data-link]').forEach((b) => b.onclick = () => go({ name: b.dataset.link }));
      const sl = document.getElementById('sl'); let x0 = null;
      sl.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      sl.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx < -50) to(k + 1); else if (dx > 50) to(k - 1); });
    };
    draw();
  }

  // ---------- OOTD ----------
  function renderOotd(d) {
    const ds = S.days[d + 1] || {};
    if (ds.ootd === 'ok') { view = { name: 'home' }; return renderHome(); }
    let html = `<button class="btn small ghost" data-back>← 回到地圖</button>`;
    if (ds.ootd === 'pending') {
      html += npc('師傅確認中…確認後，今天的第一份密令就會送到。');
    } else {
      html += npc(`${esc(DAYS[d].ootdText || '早安，阿寶！出發前先回報今天的穿搭。兩個阿寶一起入鏡拍一張，上傳給可麗露師傅檢查。')}${window.OOTD_KISS && OOTD_ON(d) ? '\n\n' + esc(window.OOTD_KISS) : ''}${ds.ootd === 'back' ? `\n\n師傅退回了這一份：${esc(ds.reason || '')}。再試一次吧！` : ''}`);
      html += `<div class="card">${uploader('ootd', ['今天的穿搭照'])}<button class="btn" id="send" disabled>送出</button></div>`;
    }
    $app.innerHTML = html;
    bindBack();
    const files = bindUploader('ootd', 1, () => document.getElementById('send').disabled = !files.every(Boolean));
    const btn = document.getElementById('send');
    if (btn) btn.onclick = async () => { btn.disabled = true; btn.textContent = '上傳中…'; await call('ootd', { day: d + 1, files }); render(); };
  }

  // 上傳格
  function uploader(key, labels, video) {
    return `<div class="uploads">${labels.map((l, k) => `<label class="up" id="up-${key}-${k}"><span>＋<br>${esc(l)}</span>
      <input type="file" accept="${video ? 'image/*,video/*' : 'image/*'}" data-k="${k}"></label>`).join('')}</div>`;
  }
  function bindUploader(key, n, onChange) {
    const files = new Array(n).fill(null);
    for (let k = 0; k < n; k++) {
      const box = document.getElementById(`up-${key}-${k}`); if (!box) continue;
      box.querySelector('input').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        if (f.type.startsWith('video') && f.size > (window.VIDEO_MAX_MB || 25) * 1048576) {
          e.target.value = ''; toast(`這段影片 ${Math.round(f.size / 1048576)} MB，太大了傳不上去。請錄短一點（10 秒左右）再選一次 🎬`, 4500); return;
        }
        box.querySelector('span').textContent = '處理中…';
        files[k] = await API.readFile(f);
        box.classList.add('filled');
        box.querySelector('span').innerHTML = f.type.startsWith('video') ? '🎬<br>' + esc(f.name) : '';
        if (f.type.startsWith('image')) { let im = box.querySelector('img'); if (!im) { im = document.createElement('img'); box.prepend(im); } im.src = files[k].data; }
        onChange && onChange();
      };
    }
    return files;
  }
  const bindBack = () => $app.querySelectorAll('[data-back]').forEach((b) => {
    const prev = stack[stack.length - 1];
    b.textContent = '← 上一頁'; b.onclick = () => { if (USE_HISTORY && history.state && history.state.canele && stack.length) history.back(); else back(); };
    if (prev && prev.name !== 'home') {
      const h = document.createElement('button'); h.className = 'btn small ghost'; h.textContent = '🏠 回到地圖'; h.onclick = () => go({ name: 'home' });
      b.after(h);
    }
  });

  // ---------- 關卡 ----------
  function renderLevel(d, i) {
    const L = LEVELS[d][i], id = lid(d, i), st = lvState(d, i);
    const helps = helpsFor(id);
    let html = `<button class="btn small ghost" data-back>← 回到地圖</button>
      <div class="muted small">第 ${d + 1} 天 · 第 ${i + 1} 關${L.start ? ` · ${timeText(d, i)}` : ''} · ${esc(L.place)}</div>
      <h2>「${esc(L.title)}」</h2>`;
    if (L.intro) html += npc(esc(L.intro));
    if (L.pose) html += `<div class="card small center">示範照<img class="pose" src="${L.pose}" alt="" onerror="this.replaceWith('（預覽版不放照片，正式版會顯示你給我的示範照）')"></div>`;
    if (st.status === 'done') {
      html += `<div class="card green center"><h3>任務完成！</h3><p>獲得${DAYS[d].ing}碎片，以及暗號「${SENT[charIndex(d, i)]}」。</p>${L.after ? `<p class="pre">${esc(L.after)}</p>` : ''}${L.explain ? `<p class="muted pre">${esc(L.explain)}</p>` : ''}</div>`;
    } else if (st.status === 'pending') {
      html += `<div class="card center">${npc('已送出！可麗露師傅確認中，請稍候。')}</div>`;
    } else {
      if (st.status === 'back') html += `<div class="card red">師傅退回了這一份：${esc(st.reason || '')}。再試一次吧！</div>`;
      html += `<div id="steps"></div>`;
    }
    if (L.letter) html += `<div class="card"><h3>給壽星的信</h3><p class="pre">${esc(S.letter || '（信還在路上，師傅寫好後會出現在這裡）')}</p></div>`;
    if (helps.length && L.helpAction !== 'reveal') html += `<div class="card red"><b>求救提示</b><p class="pre">${esc(L.hint)}</p></div>`;
    if (st.status !== 'done' && st.status !== 'pending') html += `<button class="btn ghost" id="help">求救</button>`;
    $app.innerHTML = html;
    bindBack();
    const h = document.getElementById('help'); if (h) h.onclick = () => askHelp(d, i);
    if (document.getElementById('steps')) runSteps(d, i);
  }

  // 求救流程
  function askHelp(d, i, forced) {
    const L = LEVELS[d][i], id = lid(d, i);
    // 每天重置：當天第 1 次免費；付費依 HELP_RULE（each = 每張券每天各一次；one = 每天只能付費一次）
    const today = helpsOn(d), free = today.length === 0;
    const used = today.map((h) => h.coupon).filter(Boolean);
    const left = (window.HELP_RULE === 'one' && used.length) ? [] : window.COUPONS.filter((c) => !used.includes(c.id));
    const done = async (coupon) => { await call('help', { day: d + 1, id, coupon }); showHint(d, i); };
    const head = forced ? '<p><b>時間到！</b>師傅來幫忙了。</p>' : '';
    if (free) {
      overlay(`${head}${npc('今天的免費求救還在，要使用嗎？')}<button class="btn" id="y">使用免費求救</button>${forced ? '' : '<button class="btn ghost" id="n">先不用</button>'}`,
        (el, close) => { el.querySelector('#y').onclick = () => { close(); done(null); }; const n = el.querySelector('#n'); if (n) n.onclick = close; });
      return;
    }
    if (!left.length) {
      overlay(`${head}${npc('今天的求救次數用完了，明天會重置。真的卡住的話，直接跟阿寶口頭求救吧，師傅會幫妳放行。')}${forced ? `<div class="card red pre">${esc(L.hint)}</div>` : ''}<button class="btn" id="n">好</button>`, (el, close) => el.querySelector('#n').onclick = close);
      return;
    }
    overlay(`${head}${npc(window.HELP_RULE === 'one' ? '今天的免費求救用完了。要付一張券給可麗露師傅嗎？付費求救每天只有一次，明天會重置。' : '今天的免費求救用完了。要付一張券給可麗露師傅嗎？每張券每天只能用一次，明天會重置。')}
      ${window.COUPONS.map((c) => `<button class="coupon ${used.includes(c.id) ? 'used' : ''}" data-c="${c.id}">🎟️ <span><b>${esc(c.name)}</b><br><span class="muted small">${esc(c.note)}</span></span></button>`).join('')}
      ${forced ? '' : '<button class="btn ghost" id="n">先不用</button>'}`,
      (el, close) => {
        el.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { close(); done(b.dataset.c); });
        const n = el.querySelector('#n'); if (n) n.onclick = close;
      });
  }
  function showHint(d, i) {
    const L = LEVELS[d][i];
    if (L.helpAction === 'reveal' || L.helpAction === 'narrow') { toast('師傅出手了！'); render(); return; }
    overlay(`${npc(esc(L.hint))}<button class="btn" id="ok">知道了</button>`, (el, close) => el.querySelector('#ok').onclick = () => { close(); render(); });
  }

  // 答錯：螞蟻動畫 + 30 秒
  const wrongCount = {};
  function wrong(d, i, step) {
    const id = lid(d, i); wrongCount[id] = (wrongCount[id] || 0) + 1;
    const forceAfter = step.forceHelpAfter;
    if (forceAfter && wrongCount[id] >= forceAfter && !helpsFor(id).length) { wrongCount[id] = 0; askHelp(d, i, true); return; }
    let sec = 30;
    const el = overlay(`<div class="ants"><div class="a">${C.ant()}</div><div class="a">${C.ant()}</div><div class="a">${C.ant()}</div></div>
      <h3 class="center">螞蟻偷吃了一口可麗露！</h3><p class="center" id="cd">${sec} 秒後再試一次</p>
      ${wrongCount[id] >= 3 ? '<p class="center muted">卡住了嗎？可以按「求救」喔。</p>' : ''}`);
    const t = setInterval(() => { sec--; const c = el.querySelector('#cd'); if (c) c.textContent = `${sec} 秒後再試一次`; if (sec <= 0) { clearInterval(t); el.remove(); } }, 1000);
  }

  // 逐步執行關卡步驟
  function runSteps(d, i) {
    const L = LEVELS[d][i], id = lid(d, i);
    const draft = (mem.draft = mem.draft || {})[id] = mem.draft[id] || { step: 0, data: {} };
    // 重新打開頁面時，照片／影片內容沒有存在手機裡：回到第一個缺檔案的上傳步驟重傳
    const lostFile = (v) => Array.isArray(v) && v.some((f) => f && typeof f === 'object' && f.type && !f.data && !f.id && !f.url);
    const lost = Object.keys(draft.data).filter((k) => lostFile(draft.data[k]));
    if (lost.length) {
      const up = L.steps.findIndex((s, k) => k < draft.step && ['photo', 'wishes'].includes(s.type) && (draft.data['files' + k] === undefined || lost.includes('files' + k)));
      lost.forEach((k) => delete draft.data[k]);
      draft.step = up >= 0 ? up : 0; saveMem();
    }
    const box = document.getElementById('steps');
    const send = async () => {
      const msg = (x) => box.innerHTML = `<p class="center muted">${x}<br><span class="small">照片和影片比較大，請保持畫面開著，不要切走</span></p>`;
      msg('送出中…');
      try {
        // 先一個一個上傳照片／影片，換成雲端檔案；後台不支援就整關一起送
        const todo = []; Object.values(draft.data).forEach((v) => Array.isArray(v) && v.forEach((f, j) => f && typeof f.data === 'string' && f.data.indexOf('data:') === 0 && todo.push([v, j])));
        for (let n = 0; n < todo.length; n++) {
          msg(`上傳中…（${n + 1} / ${todo.length}）`);
          const [arr, j] = todo[n], ref = await API.upload(id, d + 1, n + 1, arr[j]);
          if (!ref) break;
          arr[j] = ref; saveMem();
        }
        msg('送出中…');
        await call('submit', { id, day: d + 1, confirm: !!L.confirm, data: draft.data });
      }
      catch (e) {
        box.innerHTML = `<div class="card center"><p>上傳沒有成功 😢</p><p class="muted small">可能是網路不穩，或影片太大。可以再試一次；影片太大的話，按「重新選檔案」，錄短一點（10 秒左右）再上傳。</p>
          <button class="btn" id="retry">再試一次</button><button class="btn ghost" id="redo">重新選檔案</button></div>`;
        box.querySelector('#retry').onclick = send;
        box.querySelector('#redo').onclick = () => { const k = L.steps.map((s) => s.type).lastIndexOf('photo'); if (k >= 0) { delete draft.data['files' + k]; draft.step = k; } else { draft.step = 0; draft.data = {}; } saveMem(); draw(); };
        return;
      }
      delete mem.draft[id]; saveMem();
      if (!L.confirm) celebrate(d, i); else render();
    };
    const next = async (data) => {
      Object.assign(draft.data, data || {});
      draft.step++; saveMem();
      if (draft.step >= L.steps.length) send(); else draw();
    };
    const draw = () => {
      const step = L.steps[draft.step];
      const multi = L.steps.length > 1 ? `<div class="muted small">步驟 ${draft.step + 1} / ${L.steps.length}</div>` : '';
      box.innerHTML = `<div class="card">${multi}<div id="sb"></div></div>`;
      STEP[step.type](document.getElementById('sb'), step, next, { d, i, id, L, k: draft.step });
    };
    draw();
  }

  function celebrate(d, i, approved) {
    const L = LEVELS[d][i], last = i === LEVELS[d].length - 1;
    (mem.cel = mem.cel || {})[lid(d, i)] = 1; saveMem();
    overlay(`<div class="hero pop">${C.canele({ mood: 'open' })}</div><h2 class="center">${approved ? '師傅確認通過！' : '任務完成！'}</h2>${approved ? `<p class="center muted">第 ${i + 1} 關「${esc(L.title)}」</p>` : ''}
      <div class="row"><div class="center">${pieces(DAYS[d].ingKey, LEVELS[d].length, doneCount(d), 10, 'sm pop')}<div class="small">${DAYS[d].ing}碎片 ${doneCount(d)}/${LEVELS[d].length}</div></div>
      <div class="center"><div class="frag codes"><div class="got pop">${SENT[charIndex(d, i)]}</div></div><div class="small">暗號</div></div></div>
      <p class="center muted small">碎片用來合成材料；暗號要留到最後一天。</p>
      ${L.after ? `<p class="pre center">${esc(L.after)}</p>` : ''}${L.explain ? `<div class="card green small pre"><b>答對解說</b><br>${esc(L.explain)}</div>` : ''}
      <button class="btn" id="ok">${last ? `碎片到齊了！合成「${DAYS[d].ing}」` : '繼續冒險'}</button>`,
      (el, close) => el.querySelector('#ok').onclick = () => { close(); last ? go({ name: 'wrap', d }) : go({ name: 'home' }); });
  }

  // ---------- 各種步驟 ----------
  const STEP = {};
  STEP.text = (el, s, next) => {
    el.innerHTML = `<label class="field">${esc(s.label)}</label>${s.long ? '<textarea id="t"></textarea>' : '<input type="text" id="t">'}
      ${s.min ? `<div class="muted small" id="cnt">0 / ${s.min} 字</div>` : ''}<button class="btn" id="ok" disabled>送出</button>`;
    const t = el.querySelector('#t'), ok = el.querySelector('#ok');
    t.oninput = () => { const n = [...t.value.trim()].length; ok.disabled = n < (s.min || 1); const c = el.querySelector('#cnt'); if (c) c.textContent = `${n} / ${s.min} 字`; };
    ok.onclick = () => next({ [s.key]: t.value.trim() });
  };
  STEP.photo = (el, s, next, ctx) => {
    el.innerHTML = `${uploader(ctx.id + 's', s.labels, s.video)}<button class="btn" id="ok" disabled>送出</button>`;
    const ok = el.querySelector('#ok');
    const files = bindUploader(ctx.id + 's', s.count, () => ok.disabled = !files.every(Boolean));
    ok.onclick = () => { ok.disabled = true; ok.textContent = '上傳中…'; next({ ['files' + ctx.k]: files }); };
  };
  STEP.wishes = (el, s, next, ctx) => {
    const modes = { a: { t: 'A. 主動跟 2 位朋友說「請祝我生日快樂」', n: 2, lab: '朋友' }, b: { t: 'B. 收集 5 位朋友祝妳生日快樂的訊息', n: 5, lab: '朋友' } };
    const pick = () => {
      el.innerHTML = `<label class="field center">選一種方式</label>${Object.entries(modes).map(([k, m]) => `<button class="btn ghost" data-m="${k}">${esc(m.t)}</button>`).join('')}`;
      el.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => show(b.dataset.m));
    };
    const show = (k) => {
      const m = modes[k], labels = Array.from({ length: m.n }, (_, j) => `${m.lab} ${j + 1} 的祝福截圖`);
      el.innerHTML = `<div class="muted small center">${esc(m.t)}</div>${uploader(ctx.id + k, labels)}<button class="btn" id="ok" disabled>送出</button><button class="btn ghost small" id="sw">換另一種方式</button>`;
      const ok = el.querySelector('#ok');
      const files = bindUploader(ctx.id + k, m.n, () => ok.disabled = !files.every(Boolean));
      el.querySelector('#sw').onclick = pick;
      ok.onclick = () => { ok.disabled = true; ok.textContent = '上傳中…'; next({ wishMode: k, ['files' + ctx.k]: files }); };
    };
    pick();
  };
  STEP.rating = (el, s, next) => {
    const icon = s.icon === 'matcha' ? I.matcha : s.icon === 'souffle' ? I.souffleIcon : I.caneleIcon;
    let v = 0;
    const draw = () => {
      el.innerHTML = `<label class="field center">${esc(s.label)}</label><div class="stars">${[1, 2, 3, 4, 5].map((k) => `<button data-v="${k}" class="${k <= v ? 'on' : ''}">${icon(true)}</button>`).join('')}</div>
        <button class="btn" id="ok" ${v ? '' : 'disabled'}>送出 ${v || ''} 顆</button>`;
      el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => { v = +b.dataset.v; draw(); });
      el.querySelector('#ok').onclick = () => next({ ['rating_' + s.icon]: v });
    };
    draw();
  };
  STEP.found = (el, s, next, ctx) => {
    // notBefore：當天這個時間之前按鈕是鎖住的
    const until = s.notBefore ? new Date(`${DAYS[ctx.d].date}T${s.notBefore}:00`) : null;
    const locked = () => until && Date.now() < until.getTime();
    el.innerHTML = `${s.label ? `<h3>${esc(s.label)}</h3>` : ''}${s.say ? npc(esc(s.say), 'souffle') : ''}<button class="btn" id="ok">${esc(s.button || '找到了！')}</button>
      <p class="center muted small" id="lk"></p>`;
    const ok = el.querySelector('#ok'), lk = el.querySelector('#lk');
    const check = () => {
      if (!document.body.contains(el)) return clearInterval(t);
      const l = locked(); ok.disabled = l;
      lk.innerHTML = l ? `🔒 ${s.notBefore} 之後才能按喔${API.preview ? '　<a href="#" id="skip">（預覽：先跳過）</a>' : ''}` : '';
      const sk = el.querySelector('#skip'); if (sk) sk.onclick = (e) => { e.preventDefault(); clearInterval(t); ok.disabled = false; lk.textContent = ''; };
    };
    const t = setInterval(check, 20000); check();
    ok.onclick = () => { clearInterval(t); next({}); };
  };
  STEP.choice = (el, s, next, ctx) => {
    let sel = -1;
    const draw = () => {
      el.innerHTML = `<h3>${esc(s.label)}</h3>${s.options.map((o, k) => `<button class="opt ${k === sel ? 'sel' : ''}" data-k="${k}">${'ABCD'[k]}　${esc(o)}</button>`).join('')}<button class="btn" id="ok" ${sel < 0 ? 'disabled' : ''}>確定</button>`;
      el.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { sel = +b.dataset.k; draw(); });
      el.querySelector('#ok').onclick = () => sel === s.answer ? next({ choice: sel }) : wrong(ctx.d, ctx.i, s);
    };
    draw();
  };
  STEP.riddle = (el, s, next, ctx) => {
    el.innerHTML = `<label class="field">${esc(s.label)}</label><input type="text" id="t"><button class="btn" id="ok">確定</button>`;
    el.querySelector('#ok').onclick = () => {
      const v = el.querySelector('#t').value.trim().toLowerCase().replace(/\s/g, '');
      s.answers.some((a) => v.includes(a.toLowerCase())) ? next({ answer: v }) : wrong(ctx.d, ctx.i, s);
    };
  };
  // 計時器（存開始時間，重新整理也不會重來）
  function countdown(el, key, seconds, onEnd, opts = {}) {
    mem.timers = mem.timers || {};
    if (!mem.timers[key]) { mem.timers[key] = Date.now(); saveMem(); }
    const end = mem.timers[key] + seconds * 1000;
    const rang = new Set();
    const tick = () => {
      if (!document.body.contains(el)) return clearInterval(t);
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      el.classList.toggle('low', left <= 60);
      if (opts.bells) [180, 60].forEach((b) => { if (left <= b && left > b - 2 && !rang.has(b)) { rang.add(b); beep(2); toast(`剩 ${b / 60} 分鐘！`); } });
      if (left <= 0) { clearInterval(t); beep(3); onEnd(); }
    };
    const t = setInterval(tick, 500); tick();
    const stop = () => { clearInterval(t); delete mem.timers[key]; saveMem(); };
    stop.pause = () => clearInterval(t); // 只停畫面，不重設時間
    return stop;
  }
  STEP.code = (el, s, next, ctx) => {
    const answer = (S.codes && S.codes[ctx.id]) || s.answer;
    el.innerHTML = `${s.timer ? '<div class="timer" id="tm"></div>' : ''}<label class="field">${esc(s.label)}</label><input type="text" id="t" autocomplete="off"><button class="btn" id="ok">確定</button>`;
    let stop = () => { };
    if (s.timer) stop = countdown(el.querySelector('#tm'), ctx.id, s.timer * 60, () => { if (!helpsFor(ctx.id).length) askHelp(ctx.d, ctx.i, true); }, { bells: true });
    el.querySelector('#ok').onclick = () => {
      const v = el.querySelector('#t').value.trim();
      if (v.toLowerCase() === String(answer).toLowerCase()) { stop(); next({ code: v }); } else wrong(ctx.d, ctx.i, s);
    };
  };
  STEP.order = (el, s, next, ctx) => {
    let picked = [], started = !!(mem.timers && mem.timers[ctx.id + 'o']);
    const items = s.items.map((t, k) => ({ t, k })).sort(() => Math.random() - .5);
    let stop = () => { };
    const draw = () => {
      if (!started) {
        el.innerHTML = `<h3>${esc(s.label)}</h3><p class="muted">按下開始後才會出現卡片，計時 ${s.timerSec} 秒。</p><button class="btn" id="go">開始</button>`;
        el.querySelector('#go').onclick = () => { started = true; draw(); };
        return;
      }
      el.innerHTML = `<div class="timer" id="tm"></div><h3>${esc(s.label)}</h3>
        <div class="slots">${s.items.map((_, k) => `<div class="slot ${picked[k] != null ? 'filled' : ''}" data-u="${k}">${k + 1}. ${picked[k] != null ? esc(s.items[picked[k]]) : ''}</div>`).join('')}</div>
        <div class="chips">${items.map((it) => `<button class="chip ${picked.includes(it.k) ? 'used' : ''}" data-k="${it.k}">${esc(it.t)}</button>`).join('')}</div>
        <p class="muted small">點卡片依序放進去；點上面的格子可以拿回來。</p>`;
      stop = countdown(el.querySelector('#tm'), ctx.id + 'o', s.timerSec, () => {
        stop(); started = false; picked = [];
        askHelp(ctx.d, ctx.i, true);
      });
      el.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
        picked.push(+b.dataset.k);
        if (picked.length === s.items.length) {
          if (picked.every((v, k) => v === k)) { stop(); next({ order: true }); return; }
          stop(); started = false; picked = []; wrong(ctx.d, ctx.i, s); setTimeout(draw, 50); return;
        }
        stop.pause(); draw();
      });
      el.querySelectorAll('[data-u]').forEach((b) => b.onclick = () => { stop.pause(); picked = picked.slice(0, +b.dataset.u); draw(); });
    };
    draw();
  };
  STEP.ticket = (el, s, next, ctx) => {
    let miss = false;
    const draw = () => {
      el.innerHTML = miss
        ? `${npc('沒關係！拍一張岩永梅壽軒的建築物，也算完成任務。')}${uploader(ctx.id + 't', ['岩永梅壽軒的建築物'])}<button class="btn" id="ok" disabled>送出</button><button class="btn ghost small" id="sw">我有搶到</button>`
        : `<label class="field">妳的號碼</label><input type="number" id="n" inputmode="numeric">${uploader(ctx.id + 't', ['拿著戰利品的照片'])}<button class="btn" id="ok" disabled>送出</button><button class="btn ghost small" id="sw">沒搶到</button>`;
      const ok = el.querySelector('#ok');
      const files = bindUploader(ctx.id + 't', 1, () => check());
      const n = el.querySelector('#n');
      const check = () => ok.disabled = !(files[0] && (miss || (n && n.value)));
      if (n) n.oninput = check;
      el.querySelector('#sw').onclick = () => { miss = !miss; draw(); };
      ok.onclick = () => { ok.disabled = true; next({ ticket: miss ? '沒搶到' : n.value, files }); };
    };
    draw();
  };
  STEP.timer = (el, s, next, ctx) => {
    const running = mem.timers && mem.timers[ctx.id];
    if (!running) {
      el.innerHTML = `<p>阿寶不能看到喔！準備好就按開始。</p><button class="btn" id="go">${esc(s.start)}</button>`;
      el.querySelector('#go').onclick = () => { mem.timers = mem.timers || {}; mem.timers[ctx.id] = Date.now(); saveMem(); STEP.timer(el, s, next, ctx); };
      return;
    }
    el.innerHTML = `<div class="timer" id="tm"></div><p class="center">快去挑禮物！</p><button class="btn green" id="ok">${esc(s.done)}</button>`;
    const stop = countdown(el.querySelector('#tm'), ctx.id, s.minutes * 60, () => overlay(`${npc(esc(s.timeup))}<button class="btn" id="k">好</button>`, (o, c) => o.querySelector('#k').onclick = c), { bells: true });
    el.querySelector('#ok').onclick = () => { stop(); next({ secret: '完成' }); };
  };
  STEP.guess = (el, s, next, ctx) => {
    const k = 'guess-' + ctx.id;
    let r = mem[k] || { lo: s.min, hi: s.max, n: 0 };
    if (helpsFor(ctx.id).length && (r.lo < 1200 || r.hi > 1250)) r = { lo: Math.max(r.lo, 1200), hi: Math.min(r.hi, 1250), n: r.n };
    const draw = (msg) => {
      el.innerHTML = `<div class="timer">${r.lo} ～ ${r.hi}</div>${msg ? `<p class="center"><b>${msg}</b></p>` : ''}<p class="center muted small">已經猜了 ${r.n} 次</p>
        <input type="number" id="t" inputmode="numeric" placeholder="輸入一個數字"><button class="btn" id="ok">猜！</button>`;
      el.querySelector('#ok').onclick = () => {
        const v = parseInt(el.querySelector('#t').value, 10);
        if (!(v >= r.lo && v <= r.hi)) return toast(`請輸入 ${r.lo} 到 ${r.hi} 之間的數字`);
        r.n++;
        if (v === s.answer) { delete mem[k]; saveMem(); next({ guesses: r.n }); return; }
        if (v < s.answer) r.lo = v + 1; else r.hi = v - 1;
        mem[k] = r; saveMem(); draw(`${v < s.answer ? '太小了！' : '太大了！'}目前範圍是 ${r.lo} 到 ${r.hi}，繼續猜！`);
      };
    };
    draw();
  };
  STEP.wish = (el, s, next) => {
    el.innerHTML = `<label class="field">我的生日願望</label><textarea id="t"></textarea>
      <div class="row"><button class="opt sel" data-share="0">只有我看得到</button><button class="opt" data-share="1">分享給阿寶</button></div><button class="btn" id="ok" disabled>許願</button>`;
    let share = 0; const t = el.querySelector('#t'), ok = el.querySelector('#ok');
    el.querySelectorAll('[data-share]').forEach((b) => b.onclick = () => { share = +b.dataset.share; el.querySelectorAll('[data-share]').forEach((x) => x.classList.toggle('sel', x === b)); });
    t.oninput = () => ok.disabled = !t.value.trim();
    ok.onclick = () => { if (!share) { mem.myWish = t.value.trim(); saveMem(); } next(share ? { wish: t.value.trim(), shared: true } : { wish: '（只有壽星看得到）', shared: false }); };
  };
  // 真心話題目卡片（關卡裡和「真心話信箱」共用）
  const truthOpen = () => todayStr() >= (window.TRUTH_REVEAL || '2027-01-05');
  function truthHtml() {
    const qs = window.TRUTH_QUESTIONS.concat(S.truth.extra || []);
    return qs.map((q, k) => {
      const a = S.truth.answers['q' + k] || {};
      return `<div class="card"><b>${k + 1}. ${esc(q)}</b><label class="field small">妳的回答</label><textarea data-q="q${k}">${esc(a.ariel || '')}</textarea>
        <button class="btn small" data-save="q${k}">存起來</button>
        <p class="small"><b>阿寶的回答：</b>${truthOpen() ? (a.tony ? esc(a.tony) : '<span class="muted">（阿寶還在想）</span>') : `<span class="muted">${a.tony ? '🔒 阿寶寫好了' : '（阿寶還在想）'}，1/5 才會公開</span>`}</p></div>`;
    }).join('') + `<div class="card"><label class="field">還有想問的請打上來</label><input type="text" id="nq"><button class="btn small" id="add">新增</button></div>`;
  }
  function bindTruth(root, redraw) {
    root.querySelectorAll('[data-save]').forEach((b) => b.onclick = async () => { const q = b.dataset.save; await call('truth', { qid: q, who: 'ariel', text: root.querySelector(`[data-q="${q}"]`).value }); toast('存好了'); });
    root.querySelector('#add').onclick = async () => { const v = root.querySelector('#nq').value.trim(); if (!v) return; await saveTruthDrafts(root); await call('addQuestion', { text: v }); redraw(); };
  }
  async function saveTruthDrafts(root) { // 按「收下」時，把有寫但還沒按存起來的回答一起存
    for (const t of root.querySelectorAll('textarea[data-q]')) {
      const q = t.dataset.q, old = (S.truth.answers[q] || {}).ariel || '';
      if (t.value.trim() && t.value !== old) await call('truth', { qid: q, who: 'ariel', text: t.value });
    }
  }
  STEP.truth = (el, s, next) => {
    const draw = () => {
      el.innerHTML = `<p class="muted small">沒有正確答案，也沒有時間限制。寫好按「存起來」，阿寶也會寫下他的答案。為了不影響旅途的心情，雙方的答案要到 1/5 才會同時公開喔。</p>${truthHtml()}
        <p class="muted small">題目若填寫不完，或需要更多時間填寫，請按「收下」就過關。題目存在「真心話信箱」，旅程結束後也能打開來寫。</p>
        <button class="btn" id="ok">收下</button>`;
      bindTruth(el, draw);
      el.querySelector('#ok').onclick = async () => { await saveTruthDrafts(el); next({ received: true }); };
    };
    draw();
  };
  STEP.birthday = (el, s, next, ctx) => {
    const places = s.places || [];
    const draw1 = () => {
      el.innerHTML = `<h3>今年是我們在一起後第幾次一起過生日？</h3><div class="row"><span>第</span><input type="number" id="n" inputmode="numeric" style="flex:2"><span>次</span></div><button class="btn" id="ok">確定</button>`;
      el.querySelector('#ok').onclick = () => +el.querySelector('#n').value === 5 ? draw2() : wrong(ctx.d, ctx.i, s);
    };
    const draw2 = () => {
      el.innerHTML = `<h3>沒錯！那這幾次生日，各是在哪裡過的？照順序填進 5 個格子。</h3>
        ${[1, 2, 3, 4, 5].map((k) => `<label class="field">第 ${k} 次</label><input type="text" data-p="${k - 1}">`).join('')}<button class="btn" id="ok">確定</button>`;
      el.querySelector('#ok').onclick = () => {
        const vals = [...el.querySelectorAll('[data-p]')].map((x) => x.value.trim());
        const ok = places.every((p, k) => [].concat(p).some((w) => vals[k].includes(w)));
        ok ? next({ answer: vals.join('、') }) : wrong(ctx.d, ctx.i, s);
      };
    };
    draw1();
  };
  // 最終拼圖：35 個暗號先組成 7 個詞組，再排出正確順序
  const CHUNK_LEN = [9, 4, 7, 4, 4, 4, 3]; // 即便手中沒有地圖，／也想尋找／能讓妳綻放笑容／的景色，／並把路程／化作花束／獻給妳
  STEP.jigsaw = (el, s, next, ctx) => {
    let at = 0; const CH = CHUNK_LEN.map((n) => { const t = SENT.slice(at, at + n).join(''); at += n; return t; });
    const N = CH.length, reveal = helpsFor(ctx.id).length; // 求救：第 1 次給頭尾，之後每次多給 1 塊
    const locked = new Set(mem.jigLock || []);
    if (reveal) { locked.add(0); locked.add(N - 1); for (let k = 1; k < reveal; k++) locked.add(k); }
    let order = mem.jig2;
    if (!order) { do { order = CH.map((_, k) => k).sort(() => Math.random() - .5); } while (order.every((k, i) => k === i)); mem.jig2 = order; saveMem(); }
    let slots = CH.map((_, k) => locked.has(k) ? k : null);
    const draw = (msg) => {
      el.innerHTML = `<p class="center muted small">35 個暗號已經組成 ${N} 個詞組，把它們排成一句完整的話。</p>
        <div class="chunks line">${slots.map((k, i) => k == null ? `<div class="chunk empty">${i + 1}</div>` : locked.has(i) ? `<div class="chunk fixed">${CH[k]}</div>` : `<button class="chunk" data-rm="${i}">${CH[k]}</button>`).join('')}</div>
        <div class="chunks pool">${order.filter((k) => !slots.includes(k)).map((k) => `<button class="chunk" data-k="${k}">${CH[k]}</button>`).join('')}</div>
        <p class="muted small center">${msg || '點下面的詞組放進句子；點句子裡的詞組可以拿回來。排滿就會檢查，排對的會留下來。'}</p>`;
      el.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
        const i = slots.indexOf(null); slots[i] = +b.dataset.k;
        if (!slots.includes(null)) {
          if (slots.every((k, i) => k === i)) { mem.jigLock = null; saveMem(); return next({ sentence: CH.join('') }); }
          let right = 0;
          slots = slots.map((k, i) => { if (k === i) { locked.add(i); right++; return k; } return null; });
          mem.jigLock = [...locked]; saveMem(); // 最終關答錯不用等，直接再排
          return draw(right ? `有 ${right} 個位置排對了，已經幫妳固定住，再試試剩下的！` : '這次沒有排對的位置，再想想看！');
        }
        draw();
      });
      el.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => { slots[+b.dataset.rm] = null; draw(); });
    };
    draw();
  };

  // 碎片往中間靠攏、拼成完整材料，閃一下
  function mergePieces(done) {
    const box = document.querySelector('.pieces.big'); if (!box) return done();
    box.classList.add('merge'); document.getElementById('nx').disabled = true;
    setTimeout(() => box.classList.add('flash'), 900);
    setTimeout(done, 1500);
  }

  // ---------- 明日預告（可重複進來看）----------
  function tomorrowHtml(d) {
    const day = DAYS[d], nd = d + 1, nx = DAYS[nd];
    return `<h3>明日前情提要</h3><div class="npc"><div class="who">${C.canele({ hat: d >= 6 ? 'santa' : 'party2' })}</div><div class="bubble">${esc(day.teaser)}</div></div>`+`
      ${day.plan ? `<div class="card"><h3>明日行程總覽 ${nx.date.slice(5).replace('-', '/')}</h3>${day.outfit ? `<p class="outfit">👗 明日穿搭：<b>${esc(day.outfit)}</b></p>` : ''}<ul>${day.plan.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="card"><h3>明日任務 · ${esc(nx.title)}</h3><div class="muted small">要找回的材料：${nx.ing}（${LEVELS[nd].length} 片碎片）</div>
        <ul><li>${esc(OT(nd))}：兩人一起入鏡拍穿搭${OOTD_ON(nd) ? '、噴上屬於你／妳的香水、互相親吻一次' : ''}</li>${LEVELS[nd].map((L, i) => `<li>第 ${i + 1} 關「${esc(L.title)}」${L.start ? `<span class="muted small">　預計 ${L.start} 開始</span>` : ''}</li>`).join('')}</ul>
        <div class="muted small">任務細節到時候才會揭曉喔。</div></div>`;
  }
  function renderTomorrow(d) {
    if (!(d >= 0 && d < 7)) return go({ name: 'home' });
    $app.innerHTML = `<button class="btn small ghost" data-back>← 上一頁</button><div class="card">${tomorrowHtml(d)}<button class="btn green" id="bk">回到地圖</button></div>`;
    bindBack(); document.getElementById('bk').onclick = () => go({ name: 'home' });
  }

  // ---------- 每日結算 ----------
  function renderWrap(d) {
    const day = DAYS[d];
    if (d === 7) return renderFinale();
    const n = LEVELS[d].length;
    const steps = [
      () => `<h2 class="center">今天的${day.ing}碎片全部到齊！</h2>${pieces(day.ingKey, n, n, 34, 'big')}<p class="center muted">${n} 片碎片</p><button class="btn" id="nx">合成！</button>`,
      () => `<div class="hero pop glow" style="width:150px;height:150px">${I[day.ingKey]()}</div><h2 class="center">獲得完整的「${day.ing}」！</h2><p class="center">用它跟可麗露師傅換一份禮物吧。</p><button class="btn" id="nx">兌換禮物</button>`,
      () => `<h3>禮物的意義</h3>${npc(`<span class="read" data-text="${esc(day.meaning)}"></span>`)}${day.photo ? `<img class="gift-photo" src="${esc(day.photo)}" alt="">` : ''}<button class="btn" id="nx">打開禮物</button>`,
      () => `<div class="hero pop" style="width:170px;height:170px">${G[day.giftArt] ? G[day.giftArt]() : '🎁'}</div><h2 class="center">${esc(day.gift)}</h2><div class="cast party">${CAST.map((k) => `<div>${C[k]({ hat: d === 5 ? 'party' : undefined })}</div>`).join('')}</div><button class="btn" id="nx">明天的任務是…</button>`,
      () => { (mem.wrapSeen = mem.wrapSeen || {})[d] = 1; saveMem(); return tomorrowHtml(d) + `<p class="center muted small">之後可以在首頁點「明日預告」重看這一頁。</p><button class="btn green" id="nx">回到地圖</button>`; }
    ];
    let k = 0;
    const draw = () => {
      $app.innerHTML = `<div class="card">${steps[k]()}</div>`;
      document.getElementById('nx').onclick = () => {
        if (k === 0) { mergePieces(() => { k++; draw(); }); return; }
        if (++k >= steps.length) return go({ name: 'home' });
        if (k >= 3) { (mem.wrapSeen = mem.wrapSeen || {})[d] = 1; saveMem(); }
        draw();
      };
    };
    draw();
  }

  // ---------- 最終結算（12/25）----------
  function renderFinale() {
    if (S.rating) return renderFinaleDone();
    const day = DAYS[7];
    const video = S.video || '';
    const steps = [
      () => `<div class="line">${SENT.map((c) => `<div class="tile fixed pop">${c}</div>`).join('')}</div>${npc('妳做到了！')}<button class="btn" id="nx">繼續</button>`,
      () => `${pieces('butter', 3, 3, 34, 'big')}<p class="center">奶油碎片 3/3</p><button class="btn" id="nx">合成奶油</button>`,
      () => `<div class="hero pop glow">${I.butter()}</div><h2 class="center">叮！獲得完整的「奶油」！</h2><p class="center">8 種材料，全部到齊了。</p><button class="btn" id="nx">放進烤模</button>`,
      () => `<div class="ingbar" id="ings">${ING.map((k, n) => `<div class="ing got" style="--tx:${(3.5 - n) * 40}px;--ty:160px">${I[k]()}</div>`).join('')}</div><div class="timer" id="oven">烤箱預熱中…</div><button class="btn" id="nx" disabled>…</button>`,
      () => `<div class="hero pop" style="width:200px;height:200px">${I.bigCanele()}</div><h2 class="center">新的可麗露誕生了！</h2>
        <div class="cast party talk">${CAST.map((k, j) => `<div data-say="${j}">${C[k]({ mood: 'open' })}</div>`).join('')}</div><p class="center muted small">（點點看甜點們）</p>
        <p class="center">螞蟻軍團被趕跑了，可麗露之國重現光彩！</p><button class="btn" id="nx">用大可麗露兌換禮物</button>`,
      () => `<h3>禮物的意義</h3>${npc(`<span class="read" data-text="${esc(day.meaning)}"></span>`)}${day.photo ? `<img class="gift-photo" src="${esc(day.photo)}" alt="">` : ''}<button class="btn" id="nx">打開禮物</button>`,
      () => `<div class="hero pop" style="width:170px;height:170px">${G.video()}</div><h2 class="center">${esc(day.gift)}</h2>${video ? `<a class="btn" href="${esc(video)}" target="_blank" rel="noopener">▶ 播放影片</a>` : '<p class="center muted">（影片準備中）</p>'}<button class="btn ghost" id="nx">看完了，繼續</button>`,
      () => ratingHTML()
    ];
    let k = 0;
    const draw = () => {
      $app.innerHTML = `<div class="card">${steps[k]()}</div>`;
      if (k === steps.length - 1) return bindRating();
      bindCastSay();
      const nx = document.getElementById('nx');
      if (k === 3) {
        setTimeout(() => document.querySelectorAll('#ings > div').forEach((x, n) => setTimeout(() => x.classList.add('fly'), n * 180)), 300);
        let c = 3; const ov = document.getElementById('oven');
        setTimeout(() => { const t = setInterval(() => { ov.textContent = c > 0 ? `烘烤中… ${c}` : '叮！'; if (c-- < 0) { clearInterval(t); nx.disabled = false; nx.textContent = '打開烤箱'; } }, 800); }, 1800);
      }
      nx.onclick = () => {
        if (k === 1) { mergePieces(() => { k++; draw(); }); return; }
        if (k === 6) { try { API.call('videoDone').catch(() => { }); } catch (e) { } } // 看完影片 → LINE 群組發訊息
        k++; draw();
      };
    };
    draw();
  }
  function mediaList() {
    const out = [];
    const walk = (o, label) => {
      if (Array.isArray(o)) return o.forEach((x) => walk(x, label));
      if (!o || typeof o !== 'object') return;
      if (typeof o.type === 'string' && (o.data !== undefined || o.url)) { out.push({ video: o.type.startsWith('video'), src: o.url || o.data || '', thumb: o.thumb || (o.type.startsWith('video') ? '' : o.data) || '', label }); return; }
      Object.values(o).forEach((x) => walk(x, label));
    };
    DAYS.forEach((day, d) => {
      const date = day.date.slice(5).replace('-', '/');
      const od = (S.days || {})[d + 1]; if (od) walk(od.photo, `${date} OOTD`);
      LEVELS[d].forEach((L, i) => { const l = (S.levels || {})[`${d + 1}-${i + 1}`]; if (l) walk(l.data, `${date} ${L.title}`); });
    });
    (S.sideMedia || []).forEach((m) => { // LINE 支線任務傳的照片／影片
      const t = new Date(m.at), date = `${String(t.getMonth() + 1).padStart(2, '0')}/${String(t.getDate()).padStart(2, '0')}`;
      out.push({ video: !!m.video, src: 'https://drive.google.com/file/d/' + m.id + '/view', thumb: m.video ? '' : 'https://drive.google.com/thumbnail?id=' + m.id + '&sz=w600', label: `${date} 支線任務${m.n}` });
    });
    return out;
  }
  function mvpHtml() {
    const media = mediaList(), img = media.filter((m) => !m.video).length, vid = media.length - img;
    const ings = DAYS.map((day, d) => dayDone(d) ? day : null).filter(Boolean);
    const gifts = DAYS.map((day, d) => (d < 7 ? (mem.wrapSeen || {})[d] : dayDone(7)) ? day : null).filter(Boolean);
    return `<div class="mvp"><h3 class="center">🏆 MVP 結算</h3>
      <div class="mvp-stats"><div class="mvp-tap" data-album="photo"><b>${img}</b><br><span class="small">📸 照片 ›</span></div><div class="mvp-tap" data-album="video"><b>${vid}</b><br><span class="small">🎬 動動 ›</span></div><div class="mvp-stat ing"><b>${ings.length}</b> / 8<br><span class="small">🧺 材料</span></div><div class="mvp-stat gift"><b>${gifts.length}</b> / 8<br><span class="small">🎁 禮物</span></div></div>
      <div class="mvp-sec ing"><div class="mvp-h">🧺 收集到的材料</div><div class="mvp-grid">${ings.map((day) => `<div><div class="mvp-ic">${I[day.ingKey]()}</div><span>${esc(day.ing)}</span></div>`).join('') || '<p class="muted small" style="grid-column:1/-1">還沒收集到，繼續加油！</p>'}</div></div>
      <div class="mvp-sec gift"><div class="mvp-h">🎁 收集到的禮物</div><div class="mvp-grid gifts">${gifts.map((day) => `<div><div class="mvp-ic">${G[day.giftArt] ? G[day.giftArt]() : '🎁'}</div><span>${esc(day.gift)}</span></div>`).join('') || '<p class="muted small" style="grid-column:1/-1">還沒收集到，繼續加油！</p>'}</div></div></div>`;
  }
  function ratingHTML() {
    if (S.rating) return `<h2 class="center">謝謝阿寶的 5 顆可麗露！</h2><div class="cast party talk">${CAST.map((k, j) => `<div data-say="${j}">${C[k]({ mood: 'open' })}</div>`).join('')}</div><p class="center muted small">（點點看甜點們）</p><p class="center pre">${esc(S.rating.msg || '')}</p>${mvpHtml()}<button class="btn green" data-home>回到地圖</button>`;
    return `<div class="hero">${C.tony()}</div><h3 class="center">請替這趟旅程和 NPC Tony 評分。</h3><div class="stars">${[1, 2, 3, 4, 5].map((k) => `<button data-v="${k}">${I.caneleIcon(true)}</button>`).join('')}</div><div id="rt"></div>`;
  }
  function bindCastSay(root, list) {
    const SAY = list || window.FINALE_SAY || ['妳好棒！'];
    let last = -1;
    (root || $app).querySelectorAll('.talk [data-say]').forEach((c) => c.onclick = () => {
      (root || $app).querySelectorAll('.say-bubble').forEach((x) => x.remove());
      let k; if (!c.dataset.line) { do { k = Math.floor(Math.random() * SAY.length); } while (k === last && SAY.length > 1); last = k; }
      const t = document.createElement('div'); t.className = 'say-bubble'; t.textContent = c.dataset.line || SAY[k];
      c.appendChild(t); c.classList.remove('wiggle'); void c.offsetWidth; c.classList.add('wiggle');
      setTimeout(() => t.remove(), 2200);
    });
  }
  function bindRating() {
    const h = $app.querySelector('[data-home]'); if (h) h.onclick = () => go({ name: 'home' });
    bindCastSay();
    $app.querySelectorAll('[data-album]').forEach((b) => b.onclick = () => go({ name: 'album', kind: b.dataset.album }));
    const teases = ['螞蟻軍團把這個分數搬走了！', '可麗露師傅表示不接受。', '這個分數還在烤箱裡，還沒烤好。', '差一點點！再往右邊看看？'];
    $app.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
      const v = +b.dataset.v;
      $app.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', +x.dataset.v <= v));
      const rt = document.getElementById('rt');
      if (v < 5) { rt.innerHTML = `<p class="center">🔒 ${teases[v - 1]}</p>`; return; }
      rt.innerHTML = `<p class="center">5 顆可麗露！</p><label class="field">留一句話給阿寶</label><textarea id="msg"></textarea><button class="btn" id="ok">送出評分</button>`;
      document.getElementById('ok').onclick = async () => { await call('rating', { score: 5, msg: document.getElementById('msg').value.trim() }); renderFinaleDone(); };
    });
  }
  function renderFinaleDone() { $app.innerHTML = `<div class="card">${ratingHTML()}</div>`; bindRating(); }

  function renderMvp() {
    $app.innerHTML = `<button class="btn small ghost" data-back>← 上一頁</button><div class="card">${mvpHtml()}</div>`;
    bindBack();
    $app.querySelectorAll('[data-album]').forEach((b) => b.onclick = () => go({ name: 'album', kind: b.dataset.album }));
  }
  // ---------- 相簿（MVP 結算點進來）----------
  function renderAlbum() {
    const video = view.kind === 'video', list = mediaList().filter((m) => m.video === video);
    $app.innerHTML = `<button class="btn small ghost" data-back>← 上一頁</button><h2>${video ? '🎬 我們的動動' : '📸 我們的照片'}（${list.length}）</h2>
      <div class="album">${list.map((m) => video
        ? (m.src ? `<a class="album-it vid" href="${esc(m.src)}" target="_blank" rel="noopener"><div class="ph">▶</div><span>${esc(m.label)}</span></a>` : `<div class="album-it vid"><div class="ph">🎬</div><span>${esc(m.label)}</span></div>`)
        : `<div class="album-it" data-k="${list.indexOf(m)}">${m.thumb ? `<img src="${esc(m.thumb)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="ph">📷</div>'}<span>${esc(m.label)}</span></div>`).join('') || '<p class="muted">還沒有內容。</p>'}</div>
      ${API.preview && video ? '<p class="muted small">預覽版不會存影片，正式版點一下就能播放。</p>' : ''}`;
    bindBack();
    const big = (m) => (m.thumb || '').replace(/sz=w\d+/, 'sz=w1600') || m.src;
    const open = (k) => {
      document.querySelectorAll('.lightbox').forEach((x) => x.remove());
      const m = list[k], lb = document.createElement('div'); lb.className = 'lightbox';
      lb.innerHTML = `<button class="lb-x">✕</button><div class="lb-stage"><img src="${esc(big(m))}" referrerpolicy="no-referrer" draggable="false"></div><div class="lb-cap">${esc(m.label)}　${k + 1} / ${list.length}</div>
        ${k > 0 ? '<button class="lb-nav prev">‹</button>' : ''}${k < list.length - 1 ? '<button class="lb-nav next">›</button>' : ''}<div class="lb-tip">兩指可以放大，點兩下也可以放大／縮回</div>`;
      const img = lb.querySelector('img');
      let sc = 1, tx = 0, ty = 0, pinch = null, pan = null, x0 = null, moved = false, lastTap = 0;
      const apply = () => { img.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`; };
      const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
      lb.addEventListener('touchstart', (e) => {
        moved = false;
        if (e.touches.length === 2) { pinch = { d: dist(e.touches), s: sc }; pan = null; x0 = null; }
        else if (e.touches.length === 1) { const t = e.touches[0]; if (sc > 1) pan = { x: t.clientX - tx, y: t.clientY - ty }; else x0 = t.clientX; }
      }, { passive: true });
      lb.addEventListener('touchmove', (e) => {
        e.preventDefault(); moved = true;
        if (pinch && e.touches.length === 2) { sc = Math.min(4, Math.max(1, pinch.s * dist(e.touches) / pinch.d)); if (sc === 1) { tx = 0; ty = 0; } apply(); }
        else if (pan && e.touches.length === 1) { tx = e.touches[0].clientX - pan.x; ty = e.touches[0].clientY - pan.y; apply(); }
      }, { passive: false });
      lb.addEventListener('touchend', (e) => {
        if (e.touches.length === 0) {
          if (pinch && sc < 1.05) { sc = 1; tx = 0; ty = 0; apply(); }
          if (x0 !== null && sc === 1) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { if (dx < 0 && k < list.length - 1) open(k + 1); else if (dx > 0 && k > 0) open(k - 1); } }
          pinch = null; pan = null; x0 = null;
        }
      });
      lb.onclick = (e) => {
        const c = e.target.classList;
        if (c.contains('prev')) return open(k - 1); if (c.contains('next')) return open(k + 1);
        if (c.contains('lb-x')) return lb.remove();
        if (moved) return;
        if (e.target === img) { const now = Date.now(); if (now - lastTap < 300) { sc = sc > 1 ? 1 : 2.5; tx = 0; ty = 0; apply(); } lastTap = now; return; }
        if (sc === 1) lb.remove();
      };
      document.body.appendChild(lb);
    };
    $app.querySelectorAll('[data-k]').forEach((x) => x.onclick = () => open(+x.dataset.k));
  }

  // ---------- 真心話信箱 ----------
  function renderTruth() {
    $app.innerHTML = `<button class="btn small ghost" data-back>← 回到地圖</button><h2>真心話信箱</h2><p class="muted">沒有正確答案，也沒有時間限制。寫好按「存起來」，阿寶也會寫下他的答案。為了不影響旅途的心情，雙方的答案要到 1/5 才會同時公開喔。</p>${truthHtml()}`;
    bindBack(); bindTruth($app, render);
  }


  // ---------- 求救券 ----------
  // ---------- 單一禮物頁：禮物圖、名稱、禮物的意義 ----------
  function renderGift(d) {
    const day = DAYS[d];
    if (!day || !(d < 7 ? (mem.wrapSeen || {})[d] : dayDone(7))) return go({ name: 'home' });
    $app.innerHTML = `<button class="btn small ghost" data-back>← 回到地圖</button>
      <div class="card"><div class="muted small center">${day.date.slice(5).replace('-', '/')} · 用「${day.ing}」換到的禮物</div>
        <div class="hero" style="width:170px;height:170px">${G[day.giftArt] ? G[day.giftArt]() : '🎁'}</div>
        <h2 class="center">${esc(day.gift)}</h2>
        <h3>禮物的意義</h3>${npc(`<span class="read" data-text="${esc(day.meaning)}"></span>`)}${day.photo ? `<img class="gift-photo" src="${esc(day.photo)}" alt="">` : ''}</div>`;
    bindBack();
  }

  // ---------- 行程查詢 ----------
  function renderTrip() {
    const KIND = { fly: '✈️', train: '🚆', sight: '📸', food: '🍴', shop: '🛍️', hotel: '🏨', onsen: '♨️', other: '✨' };
    const t = todayIndex();
    const canSee = (d) => window.TRIP_SHOW_ALL || d <= Math.max(t, 0) + 1;
    let q = view.q || '', pick = view.pick ?? null;
    const mark = (str) => { const e = esc(str); return q ? e.split(esc(q)).join(`<mark>${esc(q)}</mark>`) : e; };
    const draw = () => {
      const days = window.TRIP.map((day, d) => ({ day, d })).filter(({ d }) => pick == null || pick === d);
      let found = 0;
      const cards = days.map(({ day, d }) => {
        const md = day.date.slice(5).replace('-', '/');
        if (!canSee(d)) return q ? '' : `<div class="card trip locked"><div class="trip-h"><b>${md}</b><span class="muted small">第 ${d + 1} 天</span></div><p class="muted small center">🔒 這天的行程還沒解鎖，前一天就會打開喔。</p></div>`;
        const hay = (x) => (x.x + ' ' + (x.n || '') + ' ' + x.t + ' ' + day.area + ' ' + day.hotel + ' ' + md).toLowerCase();
        const items = day.items.filter((x) => !q || hay(x).includes(q.toLowerCase()));
        if (q && !items.length) return '';
        found += items.length;
        return `<div class="card trip ${d === t ? 'today' : ''}"><div class="trip-h"><b>${md}</b><span>${mark(day.area)}</span>${d === t ? '<span class="tag">今天</span>' : ''}</div>
          <div class="small muted">🏨 ${mark(day.hotel)}</div>
          <ul class="tl">${items.map((x) => `<li><span class="tm">${x.t || ''}</span><span class="ic">${KIND[x.k] || '•'}</span><span class="tx">${mark(x.x)}${x.m ? ` <a class="map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.m)}" target="_blank" rel="noopener">📍地圖</a>` : ''}${x.n ? `<span class="tn">${mark(x.n)}</span>` : ''}</span></li>`).join('')}</ul></div>`;
      }).join('');
      $app.querySelector('#trip').innerHTML = (q ? `<p class="muted small center">找到 ${found} 筆和「${esc(q)}」有關的行程</p>` : '') + (cards || `<div class="card center muted">找不到「${esc(q)}」，換個關鍵字試試看（例如：新幹線、晚餐、溫泉、熊本）。</div>`);
      $app.querySelectorAll('[data-pick]').forEach((b) => b.classList.toggle('on', String(pick) === b.dataset.pick || (pick == null && b.dataset.pick === 'all')));
    };
    $app.innerHTML = `<button class="btn small ghost" data-back>← 上一頁</button><h2>🗺️ 行程查詢</h2>
      ${window.TRIP_DOC ? `<a class="btn ghost doc-link" href="${esc(window.TRIP_DOC)}" target="_blank" rel="noopener"><span class="doc-ic">${I.bear()}</span>熊本行程表 ›</a>` : ''}
      <input type="search" id="q" placeholder="搜尋：地點、交通、吃的、飯店⋯" value="${esc(q)}" autocomplete="off">
      <div class="chips">${['全部'].concat(window.TRIP.map((x) => x.date.slice(5).replace('-', '/'))).map((x, j) => `<button data-pick="${j ? j - 1 : 'all'}">${x}</button>`).join('')}</div>
      <div class="chips small">${['新幹線', '晚餐', '溫泉', '飯店', '飛機'].map((x) => `<button data-kw="${x}">#${x}</button>`).join('')}</div>
      <div id="trip"></div>`;
    bindBack();
    const qi = document.getElementById('q');
    qi.oninput = () => { q = qi.value.trim(); view.q = q; draw(); };
    $app.querySelectorAll('[data-pick]').forEach((b) => b.onclick = () => { pick = b.dataset.pick === 'all' ? null : +b.dataset.pick; view.pick = pick; draw(); });
    $app.querySelectorAll('[data-kw]').forEach((b) => b.onclick = () => { q = b.dataset.kw === '飛機' ? '起飛' : b.dataset.kw === '飯店' ? '住' : b.dataset.kw; qi.value = q; view.q = q; draw(); });
    draw();
  }

  // ---------- 我的收藏：碎片、材料、禮物、暗號 ----------
  function renderBag() {
    const got = (d) => d < 7 ? !!(mem.wrapSeen || {})[d] : dayDone(7);
    const codes = []; LEVELS.forEach((L, d) => L.forEach((_, i) => codes.push(isDone(d, i) ? SENT[charIndex(d, i)] : null)));
    codes.sort((a, b) => (a ? 0 : 1) - (b ? 0 : 1)); // 拿到的排前面，照拿到的順序，不透露在句子裡的位置
    const nCode = codes.filter((x) => x).length, nIng = DAYS.filter((_, d) => dayDone(d)).length, nGift = DAYS.filter((_, d) => got(d)).length;
    let html = `<button class="btn small ghost" data-back>← 回到地圖</button><h2>🎒 我的收藏</h2>
      <div class="card"><div class="row center small"><div><b>${DAYS.reduce((a, _, d) => a + doneCount(d), 0)}</b> / 35<br>碎片</div><div><b>${nIng}</b> / 8<br>材料</div><div><b>${nGift}</b> / 8<br>禮物</div><div><b>${nCode}</b> / 35<br>暗號</div></div></div>
      <div class="card"><h3>暗號收集</h3><div class="frag codes" style="flex-wrap:wrap;justify-content:center">${codes.map((c) => `<div class="${c ? 'got' : ''}">${c || '？'}</div>`).join('')}</div>
        <p class="muted small">暗號是打散發放的，集滿 35 個，最後一天再把它們拼成一句話。</p></div>`;
    { const media = mediaList(), ph = media.filter((m) => !m.video), nv = media.length - ph.length;
      html += `<div class="card"><h3>任務照片與動動</h3><p class="muted small">完成任務上傳的照片、影片都在這裡，也包含 LINE 群組的支線任務。</p>
        ${ph.length ? `<div class="bag-strip" data-album="photo">${ph.slice(-6).reverse().map((m) => m.thumb ? `<img src="${esc(m.thumb)}" loading="lazy" referrerpolicy="no-referrer">` : '<div class="ph">📷</div>').join('')}</div>` : ''}
        <div class="row center"><button class="btn small" data-album="photo">📸 照片（${ph.length}）</button><button class="btn small" data-album="video">🎬 動動（${nv}）</button></div></div>`; }
    DAYS.forEach((day, d) => {
      const n = LEVELS[d].length, c = doneCount(d), future = d > todayIndex();
      html += `<div class="card ${future ? 'muted' : ''}" style="${future ? 'opacity:.55' : ''}${got(d) ? ';cursor:pointer' : ''}" ${got(d) ? `data-gift="${d}"` : ''}>
        <div class="muted small">${day.date.slice(5).replace('-', '/')} · 第 ${d + 1} 天</div>
        <div class="row" style="align-items:center;gap:12px">
          <div class="center" style="flex:none;margin-right:6px">${pieces(day.ingKey, n, c, 10, 'sm')}<div class="small muted">碎片 ${c}/${n}</div></div>
          <div style="flex:1"><div><b>材料：</b>${dayDone(d) ? `${day.ing} ✓` : future ? '？' : `${day.ing}（還差 ${n - c} 片）`}</div>
            <div><b>禮物：</b>${got(d) ? esc(day.gift) + '<div class="small muted">點這裡看禮物的意義 ›</div>' : '？（合成材料後揭曉）'}</div></div>
          <div style="flex:none;width:60px;height:60px">${got(d) && G[day.giftArt] ? G[day.giftArt]() : `<div class="chunk empty" style="height:56px;display:grid;place-items:center">🎁</div>`}</div>
        </div></div>`;
    });
    $app.innerHTML = html; bindBack();
    $app.querySelectorAll('[data-gift]').forEach((c) => c.onclick = () => go({ name: 'gift', d: +c.dataset.gift }));
    $app.querySelectorAll('[data-album]').forEach((b) => b.onclick = () => go({ name: 'album', kind: b.dataset.album }));
  }
  // ---------- 支線任務（LINE 群組發的）----------
  // ---------- 四週年影片（最終關解鎖後隨時可以重看）----------
  function renderVideo() {
    const v = S.video || '', m = v.match(/\/d\/([\w-]+)/), day = DAYS[7];
    $app.innerHTML = `<button class="btn small ghost" data-back>← 回到地圖</button><h2>🎬 四週年影片</h2>
      <div class="card center"><div class="hero" style="width:120px;height:120px">${G.video()}</div><h3>${esc(day.gift || '四週年影片')}</h3>
      ${m ? `<div class="vidbox"><iframe src="https://drive.google.com/file/d/${m[1]}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe></div>` : ''}
      ${v ? `<a class="btn" href="${esc(v)}" target="_blank" rel="noopener">▶ 用 Google 雲端開啟（畫面比較大）</a>` : '<p class="muted">（影片準備中）</p>'}</div>`;
    bindBack();
  }
  function renderSide() {
    const L = S.sideList || [], done = L.filter((q) => q.done).length;
    const md = (t) => { const x = new Date(t); return `${String(x.getMonth() + 1).padStart(2, '0')}/${String(x.getDate()).padStart(2, '0')}`; };
    const thumb = (id) => 'https://drive.google.com/thumbnail?id=' + id + '&sz=w400', view = (id) => 'https://drive.google.com/file/d/' + id + '/view';
    let html = `<button class="btn small ghost" data-back>← 回到地圖</button><h2>📜 支線任務</h2>
      <div class="card center"><div class="row center small"><div><b>${done}</b><br>已完成</div><div><b>${L.length}</b><br>已收到</div></div>
      <p class="muted small">${esc(window.SIDE_RULE || '請留意 LINE 訊息，不定時會有支線任務！')}</p></div>`;
    if (!L.length) html += `<div class="card center muted">還沒有支線任務，留意 LINE 群組喔！</div>`;
    L.slice().reverse().forEach((q) => {
      const ph = q.media.filter((m) => !m.video), vd = q.media.filter((m) => m.video);
      html += `<div class="card"><div class="muted small">${md(q.sent)} 收到${q.done && q.at ? `　·　${md(q.at)} 完成` : ''}</div>
        <h3>支線任務${q.n}　${q.done ? '<span class="tag green">✅ 已完成</span>' : '<span class="tag">⏳ 進行中</span>'}</h3>
        <p class="pre">${esc(q.text)}</p>
        ${q.imgs.length ? `<div class="muted small">指定模板</div><div class="bag-strip">${q.imgs.map((id) => `<a href="${view(id)}" target="_blank" rel="noopener"><img src="${/^data:/.test(id) ? id : thumb(id)}" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div>` : ''}
        ${q.done && q.answer ? `<p><b>答案：</b>${esc(q.answer)}${q.said ? `<br><span class="muted small">妳答的是「${esc(q.said)}」</span>` : ''}</p>` : ''}
        ${ph.length ? `<div class="muted small">📸 照片（${ph.length}）</div><div class="bag-strip">${ph.map((m) => `<a href="${view(m.id)}" target="_blank" rel="noopener"><img src="${thumb(m.id)}" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div>` : ''}
        ${vd.length ? `<div class="muted small">🎬 動動（${vd.length}）</div><div class="row">${vd.map((m, k) => `<a class="btn small ghost" href="${view(m.id)}" target="_blank" rel="noopener">▶ 影片 ${k + 1}</a>`).join('')}</div>` : ''}
      </div>`;
    });
    $app.innerHTML = html; bindBack();
  }
  function renderCoupons() {
    const d = Math.max(todayIndex(), 0), today = helpsOn(d), usedToday = today.map((h) => h.coupon).filter(Boolean);
    const count = (id) => S.helps.filter((h) => h.coupon === id).length;
    const oneDone = window.HELP_RULE === 'one' && usedToday.length;
    $app.innerHTML = `<button class="btn small ghost" data-back>← 回到地圖</button><h2>我的求救券</h2>
      <p class="muted">每天第 1 次求救免費（今天${today.length ? '已經用過' : '還沒用'}）。${window.HELP_RULE === 'one' ? '之後當天還可以再付 1 張券求救 1 次。' : '之後每次求救付 1 張券，每張券每天只能用 1 次。'}每天都會重置。</p>
      ${window.COUPONS.map((c) => { const u = usedToday.includes(c.id) || oneDone; return `<div class="coupon" style="${u ? 'opacity:.45' : ''}">🎟️ <span><b>${esc(c.name)}</b><br><span class="muted small">今天${u ? '不能再用了' : '可以用'}　·　累計付給 NPC Tony ${count(c.id)} 張${c.note ? '　·　' + esc(c.note) : ''}</span></span></div>`; }).join('')}
      <p class="muted small">付出去的券都要兌現喔！</p>`;
    bindBack();
  }

  // ---------- 生日彩蛋 ----------
  function playBirthday() {
    // 生日快樂歌旋律（公有領域）
    const N = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
    const song = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2], ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2], ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
    try {
      if (!playBirthday.src) playBirthday.src = makeWav(song.map(([k, b]) => [N[k], b * .42]));
      if (playBirthday.audio) playBirthday.audio.pause();
      const a = new Audio(playBirthday.src); playBirthday.audio = a;
      const p = a.play(); if (p && p.catch) p.catch(() => toast('音樂播放被瀏覽器擋住了，請把音量調大再按一次「開始」'));
    } catch (e) { }
  }
  function playXmas() {
    // We Wish You a Merry Christmas（公有領域旋律）
    const N = { D4: 294, E4: 330, Fs4: 370, G4: 392, A4: 440, B4: 494, C5: 523 };
    const song = [['D4', 1], ['G4', 1], ['G4', .5], ['A4', .5], ['G4', .5], ['Fs4', .5], ['E4', 1], ['E4', 1], ['E4', 1], ['A4', 1], ['A4', .5], ['B4', .5], ['A4', .5], ['G4', .5], ['Fs4', 1], ['D4', 1], ['D4', 1],
      ['B4', 1], ['B4', .5], ['C5', .5], ['B4', .5], ['A4', .5], ['G4', 1], ['E4', 1], ['D4', .5], ['D4', .5], ['E4', 1], ['A4', 1], ['Fs4', 1], ['G4', 3]];
    try {
      if (!playXmas.src) playXmas.src = makeWav(song.map(([k, b]) => [N[k], b * .4]));
      const a = new Audio(playXmas.src); playXmas.audio = a;
      const p = a.play(); if (p && p.catch) p.catch(() => toast('音樂播放被瀏覽器擋住了，請把音量調大再按一次「開始」'));
    } catch (e) { }
  }
  function xmasPopup() {
    overlay(`<h1 class="center">${esc(window.XMAS_TITLE || 'Merry Xmas，Ariel！')}</h1><div class="talk"><div class="hero" data-say data-line="${esc(window.XMAS_HERO || 'Merry Xmas！Ariel')}">${C.canele({ hat: 'santa', mood: 'open' })}</div>
      <div class="cast" id="cast">${CAST.map((k) => `<div data-say>${C[k]({ hat: 'santa' })}</div>`).join('')}</div></div><p class="center muted small">（點點看甜點們）</p><p class="center muted">🔊 請先把手機音量打開，會有額外驚喜喔！</p><button class="btn" id="go">開始</button><button class="btn ghost" id="x">關閉</button>`,
      (el, close) => {
        bindCastSay(el, window.XMAS_SAY);
        const seen = () => { if (!mem.xmasSeen) { mem.xmasSeen = 1; saveMem(); } };
        el.querySelector('#go').onclick = () => { el.querySelector('.card').classList.add('party'); playXmas(); seen(); };
        el.querySelector('#x').onclick = () => { playXmas.audio && playXmas.audio.pause(); const first = !mem.xmasSeen; seen(); close(); if (first) render(); };
      });
  }
  function birthdayPopup() {
    overlay(`<h1 class="center">Happy Birthday，Ariel！</h1><div class="talk"><div class="hero" data-say>${C.canele({ hat: 'party2', mood: 'open' })}</div>
      <div class="cast" id="cast">${CAST.map((k) => `<div data-say>${C[k]({ hat: 'party' })}</div>`).join('')}</div></div><p class="center muted small">（點點看甜點們）</p><p class="center muted">🔊 請先把手機音量打開，會有額外驚喜喔！</p><button class="btn" id="go">開始</button><button class="btn ghost" id="x">關閉</button>`,
      (el, close) => {
        bindCastSay(el, window.BDAY_SAY);
        el.querySelector('#go').onclick = () => { el.querySelector('.card').classList.add('party'); playBirthday(); if (!S.birthdaySeen) call('birthdaySeen'); };
        el.querySelector('#x').onclick = () => { playBirthday.audio && playBirthday.audio.pause(); if (!S.birthdaySeen) call('birthdaySeen').then(render); close(); };
      });
  }

  // ---------- 導覽 ----------
  // 上一頁：記住走過的頁面；手機的返回手勢也會回到上一頁
  const stack = [];
  // 只有正式網站（不是嵌在預覽框裡）才接手機的返回手勢；預覽框裡用瀏覽器歷史會整頁跳掉變白屏
  const USE_HISTORY = (() => { try { return window.top === window; } catch (e) { return false; } })();
  function go(v, isBack) {
    if (!isBack) {
      if (v.name === 'home') stack.length = 0;
      else if (view && !(view.name === v.name && view.d === v.d && view.i === v.i)) { stack.push(view); if (USE_HISTORY) try { history.pushState({ canele: 1 }, ''); } catch (e) { } }
    }
    document.querySelectorAll('.lightbox').forEach((x) => x.remove());
    view = v; window.scrollTo(0, 0); render();
  }
  function back() { go(stack.pop() || { name: 'home' }, true); }
  window.addEventListener('popstate', () => { if (USE_HISTORY && (stack.length || view.name !== 'home')) back(); });
  function setIcon() {
    const x = todayIndex() >= 6 ? 'xmas' : 'icon';
    const a = document.querySelector('link[rel="apple-touch-icon"]'), f = document.querySelector('link[rel="icon"]');
    if (a) a.href = `icons/${x}-180.png`; if (f) f.href = `icons/${x}-192.png`;
  }
  function render() {
    setIcon(); document.querySelectorAll('.lightbox').forEach((x) => x.remove());
    if (!mem.storySeen && view.name !== 'story') view = { name: 'story' };
    else if (mem.storySeen && !mem.rulesSeen && !['rules', 'bag', 'coupons'].includes(view.name)) view = { name: 'rules' };
    const d = view.d ?? pickDay ?? Math.max(todayIndex(), 0);
    ({ home: renderHome, story: renderStory, ootd: () => renderOotd(d), level: () => renderLevel(view.d, view.i), wrap: () => renderWrap(d), tomorrow: () => renderTomorrow(d), truth: renderTruth, album: renderAlbum, mvp: renderMvp, coupons: renderCoupons, bag: renderBag, trip: renderTrip, gift: () => renderGift(d), rules: renderRules, side: renderSide, video: renderVideo, birthday: () => { birthdayPopup(); view = { name: 'home' }; renderHome(); }, xmas: () => { xmasPopup(); view = { name: 'home' }; renderHome(); } }[view.name] || renderHome)();
    devbar();
    if (todayStr() >= '2026-12-23' && !S.birthdaySeen && !document.querySelector('.overlay') && mem.storySeen) birthdayPopup();
    if (todayStr() >= '2026-12-25' && !mem.xmasSeen && !document.querySelector('.overlay') && mem.storySeen && mem.rulesSeen) xmasPopup();
  }

  // ---------- 預覽工具列（正式版不會出現）----------
  // ---------- 回到最上面（每一頁都有，往下滑才出現）----------
  { const tb = document.createElement('button'); tb.className = 'totop'; tb.setAttribute('aria-label', '回到最上面'); tb.textContent = '⬆';
    tb.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(tb);
    const upd = () => tb.classList.toggle('on', window.scrollY > 300); window.addEventListener('scroll', upd, { passive: true }); upd(); }
  function devbar() {
    if (!API.preview) return;
    document.body.classList.add('has-devbar');
    let bar = document.querySelector('.devbar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'devbar'; document.body.appendChild(bar); }
    bar.innerHTML = `<div class="in">預覽：<select id="dvDate">${['（今天）'].concat(DAYS.map((x) => x.date)).map((x) => `<option ${mem.fakeDate === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <button id="dvOk">師傅：全部通過</button><button id="dvFinal">解鎖最終關</button><button id="dvReset">重來</button><a href="admin.html" style="color:#fff">開師傅後台 →</a></div>`;
    bar.querySelector('#dvDate').onchange = (e) => { mem.fakeDate = e.target.value.startsWith('2026') ? e.target.value : null; saveMem(); pickDay = null; render(); };
    bar.querySelector('#dvOk').onclick = async () => {
      for (const k in S.days) if (S.days[k].ootd === 'pending') await API.call('approveOotd', { day: k });
      for (const k in S.levels) if (S.levels[k].status === 'pending') await API.call('approve', { id: k });
      S = await API.call('state'); toast('師傅確認完畢'); render();
    };
    bar.querySelector('#dvFinal').onclick = async () => { S = await API.call('unlockFinal'); toast('最終關已解鎖'); render(); };
    bar.querySelector('#dvReset').onclick = async () => { await API.call('reset'); localStorage.removeItem('canele-local'); location.reload(); };
  }

  // 朗讀效果：.read 的文字一個字一個字出現，標點會停頓；點一下文字可以直接顯示全部
  function readOut(el) {
    if (el.dataset.started) return; el.dataset.started = '1';
    const text = el.dataset.text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    let n = 0, timer;
    const cursor = document.createElement('span'); cursor.className = 'read-cursor'; cursor.textContent = '▍';
    const show = () => { el.textContent = text.slice(0, n); if (n < text.length) el.appendChild(cursor); else if (!el.dataset.done) { el.dataset.done = '1'; el.dispatchEvent(new Event('readdone')); } };
    const step = () => {
      if (!el.isConnected) return;
      n++; show(); el.dispatchEvent(new CustomEvent('readstep', { detail: text.slice(0, n) }));
      if (n >= text.length) return;
      const ch = text[n - 1];
      timer = setTimeout(step, '。！？!?'.includes(ch) ? 550 : '，、,~；：\n'.includes(ch) ? 300 : 85);
    };
    (el.closest('.bubble, .story-card') || el).addEventListener('click', () => { clearTimeout(timer); n = text.length; show(); });
    timer = setTimeout(step, 400);
  }
  new MutationObserver(() => document.querySelectorAll('.read:not([data-started])').forEach(readOut)).observe(document.body, { childList: true, subtree: true });

  // 煙火特效：在畫面上方放幾發，約 3 秒
  function fireworks(bursts = 6) {
    const cv = document.createElement('canvas'); cv.className = 'fireworks';
    const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = Math.min(innerHeight, 420) * devicePixelRatio;
    document.body.appendChild(cv); const g = cv.getContext('2d'), R = devicePixelRatio;
    const COLORS = ['#e0565f', '#f0a500', '#3fa865', '#d4549b', '#f2c14e', '#ff7a45'];
    const parts = []; let t0 = performance.now();
    const boom = () => {
      const x = W * (.15 + Math.random() * .7), y = H * (.15 + Math.random() * .45), c = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let k = 0; k < 70; k++) { const a = Math.PI * 2 * k / 70 + Math.random() * .1, v = (2.2 + Math.random() * 3) * R; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: Math.random() < .15 ? '#f2c14e' : c }); }
    };
    for (let k = 0; k < bursts; k++) setTimeout(boom, k * 380);
    const tick = (now) => {
      g.clearRect(0, 0, W, H);
      parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .04 * R; p.vx *= .985; p.vy *= .985; p.life -= .012; if (p.life > 0) { g.globalAlpha = p.life; g.strokeStyle = p.c; g.lineWidth = 3 * R; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); g.lineTo(p.x, p.y); g.stroke(); } });
      if (now - t0 < bursts * 380 + 2200) requestAnimationFrame(tick); else cv.remove();
    };
    requestAnimationFrame(tick);
  }

  // 下雪（背景，不擋點擊）
  (function snow() {
    const box = document.createElement('div'); box.className = 'snow';
    for (let k = 0; k < 40; k++) {
      const f = document.createElement('i'), flake = k % 3 === 0, sz = flake ? 12 + Math.random() * 10 : 4 + Math.random() * 7;
      if (flake) { f.className = 'flake'; f.textContent = '❄'; f.style.fontSize = sz + 'px'; } else { f.style.width = f.style.height = sz + 'px'; }
      f.style.left = Math.random() * 100 + '%';
      f.style.animationDuration = `${7 + Math.random() * 9}s,${3 + Math.random() * 3}s`;
      f.style.animationDelay = `${-Math.random() * 16}s,${-Math.random() * 3}s`;
      f.style.opacity = .6 + Math.random() * .4;
      box.appendChild(f);
    }
    document.body.appendChild(box);
  })();

  // 啟動
  (async () => {
    try { S = await API.call('state'); } catch (e) { $app.innerHTML = '<div class="card">連不上可麗露之國，請重新整理，或跟阿寶口頭求救。</div>'; return; }
    if (API.preview && !mem.fakeDate) { mem.fakeDate = DAYS[0].date; saveMem(); }
    const tq = new URLSearchParams(location.search).get('test'); // 師傅測試用：網址加 ?test=2026-12-19 假裝是那天；?test=off 關掉
    if (tq === 'reset') { Object.keys(mem).forEach((k) => delete mem[k]); saveMem(); } // 清掉這支手機記得的東西（看過故事、計時、拼圖草稿…）
    else if (tq) { if (/^2026-12-\d\d$/.test(tq)) mem.fakeDate = tq; else delete mem.fakeDate; saveMem(); }
    if (!API.preview && mem.fakeDate) { const t = document.createElement('div'); t.className = 'test-tag'; t.textContent = `測試模式：${mem.fakeDate.slice(5).replace('-', '/')}`; document.body.appendChild(t); }
    render();
    if (!API.preview) setInterval(async () => { if (document.querySelector('.overlay') || view.name === 'level') return; S = await API.call('state'); if (view.name === 'home') renderHome(); }, 30000);
  })();
})();
