// 師傅後台（Tony 用）
(function () {
  if (!window.LEVELS) { if (window.__BADKEY) localStorage.removeItem('canele-admin-key'); if (window.__showGate) window.__showGate(!!window.__BADKEY); return; }
  const DAYS = window.DAYS, LEVELS = window.LEVELS, SENT = [...window.SENTENCE];
  const $ = document.getElementById('app');
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let S = null, tab = 'todo';
  const toast = (t) => { const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2000); };
  const call = async (a, p) => { S = await API.call(a, Object.assign({ admin: true }, p)); return S; };
  const title = (id) => { const [d, i] = id.split('-').map(Number); return `${DAYS[d - 1].date.slice(5).replace('-', '/')} 第 ${i} 關「${LEVELS[d - 1][i - 1].title}」`; };

  // 顯示上傳的檔案和文字
  // ---------- 目前進度 ----------
  const OT = (d) => esc((d >= (window.OOTD_FROM_DAY || 0) && window.OOTD_TITLE) || '今日 OOTD');
  const lvDone = (d, i) => ((S.levels[`${d + 1}-${i + 1}`] || {}).status === 'done');
  function lvState(d, i) { // done / pending / back / open / wait
    const x = S.levels[`${d + 1}-${i + 1}`] || {};
    if (x.status === 'done' || x.status === 'pending' || x.status === 'back') return x.status;
    if ((S.days[d + 1] || {}).ootd !== 'ok') return 'wait';
    if (i > 0 && !lvDone(d, i - 1)) return 'wait';
    if (LEVELS[d][i].locked && !S.finalUnlocked) return 'lockedFinal';
    return 'open';
  }
  const BADGE = { done: '<span class="tag green">✓ 完成</span>', pending: '<span class="tag">⏳ 等你確認</span>', back: '<span class="tag red">↩ 已退回，她要重做</span>',
    open: '<span class="tag blue">▶ 進行中（她還在做）</span>', wait: '<span class="tag grey">還沒開啟</span>', lockedFinal: '<span class="tag grey">🔒 等你解鎖最終關</span>' };
  function todayIdx() {
    const t = new Date(), s = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    let k = DAYS.findIndex((x) => x.date === s);
    if (k < 0) k = s < DAYS[0].date ? 0 : DAYS.length - 1;
    return k;
  }
  function stepText(s, d, i) {
    const L = s.label ? esc(s.label) : '';
    switch (s.type) {
      case 'text': return '填寫：' + L;
      case 'photo': return `上傳照片／影片 ${s.count || 1} 個：${esc((s.labels || []).join('、'))}`;
      case 'code': return `輸入${L}${s.timer ? `（${s.timer} 分鐘內）` : ''}　答案：<b>${esc((S.codes || {})[`${d + 1}-${i + 1}`] || '（後台設定）')}</b>`;
      case 'found': return `按「${esc(s.button || '找到了')}」${s.notBefore ? `（${s.notBefore} 後才能按）` : ''}`;
      case 'choice': return `選擇題：${L}　答案：<b>${esc((s.options || [])[s.answer] || '')}</b>`;
      case 'riddle': return `猜謎：${L}　答案：<b>${esc((s.answers || []).join(' / '))}</b>`;
      case 'guess': return `終極密碼 ${s.min}～${s.max}　答案：<b>${s.answer}</b>`;
      case 'rating': return '評分：' + L;
      case 'order': return '排序：' + L;
      case 'timer': return `${s.minutes} 分鐘計時：按「${esc(s.start || '開始')}」，完成後按「${esc(s.done || '完成')}」`;
      default: return L || ({ wishes: '朋友祝福截圖（2 位或 5 位）', wish: '寫下生日願望', truth: '真心話題目', jigsaw: '拼暗號句子', ticket: '輸入號碼牌＋拍戰利品', birthday: '生日彩蛋' }[s.type] || s.type);
    }
  }
  function lvBody(d, i) {
    const L = LEVELS[d][i];
    return `<div class="lvbody">
      <p class="small muted">📍 ${esc(L.place || '')}${L.start ? '　🕐 預計 ' + L.start : ''}${L.confirm ? '　👉 要你審核' : ''}</p>
      ${L.intro ? `<p class="pre">${esc(L.intro)}</p>` : ''}
      <p class="small"><b>她要做：</b></p><ul class="small">${(L.steps || []).map((s) => `<li>${stepText(s, d, i)}</li>`).join('')}</ul>
      ${L.hint ? `<p class="small">💡 求救提示：${esc(L.hint)}</p>` : ''}
      ${L.after ? `<p class="small muted">過關後顯示：${esc(L.after)}</p>` : ''}</div>`;
  }
  function nowCard() {
    const d = todayIdx(), day = DAYS[d], ds = S.days[d + 1] || {};
    const total = LEVELS.reduce((n, l) => n + l.length, 0), done = Object.values(S.levels).filter((x) => x.status === 'done').length;
    const todayDone = LEVELS[d].filter((_, i) => lvDone(d, i)).length;
    let now; const cur = ds.ootd === 'ok' ? LEVELS[d].findIndex((_, j) => !lvDone(d, j)) : -1;
    if (ds.ootd !== 'ok') now = `${OT(d)}　${{ pending: BADGE.pending, back: BADGE.back }[ds.ootd] || '<span class="tag grey">她還沒上傳</span>'}`;
    else {
      const i = LEVELS[d].findIndex((_, j) => !lvDone(d, j));
      now = i < 0 ? '今天的關卡全部完成 🎉' : `第 ${i + 1} 關「${esc(LEVELS[d][i].title)}」　${BADGE[lvState(d, i)]}`;
    }
    const rows = [`<div class="lv ${ds.ootd === 'ok' ? 'done' : ''}"><div class="num">${ds.ootd === 'ok' ? '✓' : '✿'}</div><div class="t">${OT(d)}</div><div style="margin-left:auto">${ds.ootd === 'ok' ? BADGE.done : { pending: BADGE.pending, back: BADGE.back }[ds.ootd] || '<span class="tag grey">還沒上傳</span>'}</div></div>`]
      .concat(LEVELS[d].map((L, i) => `<details class="lvd" ${i === cur ? 'open' : ''}><summary><div class="lv ${lvDone(d, i) ? 'done' : ''}"><div class="num">${lvDone(d, i) ? '✓' : i + 1}</div><div class="t">${esc(L.title)}</div><div style="margin-left:auto">${BADGE[lvState(d, i)]} <span class="muted small">▾</span></div></div></summary>${lvBody(d, i)}</details>`));
    return `<div class="card nowcard"><h3>📍 目前進度：${day.date.slice(5).replace('-', '/')}</h3>
      <p class="nowline">現在在：<b>${now}</b></p>
      <p class="muted small">👇 點任一關可以看任務內容　·　今天 ${todayDone} / ${LEVELS[d].length} 關完成　·　全部 ${done} / ${total} 關</p>${rows.join('')}</div>`;
  }
  function showData(data) {
    if (!data) return '';
    let h = '';
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) h += `<div class="uploads">${v.filter(Boolean).map((f) => f.url
        ? (f.type || '').startsWith('video') ? `<a class="up filled" href="${esc(f.url)}" target="_blank" rel="noopener">🎬 打開影片</a>` : `<a class="up filled" href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.thumb || f.url)}"></a>`
        : f.data ? `<div class="up filled"><img src="${esc(f.data)}"></div>` : `<div class="up filled">🎬 ${esc(f.name)}</div>`).join('')}</div>`;
      else if (k.startsWith('rating')) h += `<p>評分：${'★'.repeat(v)}${'☆'.repeat(5 - v)}</p>`;
      else if (typeof v !== 'object') h += `<p><b>${esc(LABELS[k] || k)}</b>：${esc(v)}</p>`;
    }
    return h;
  }
  const LABELS = window.ADMIN_LABELS || {};
  const sideImg = (id) => /^data:/.test(id) ? id : 'https://drive.google.com/thumbnail?id=' + id + '&sz=w300';

  function render() {
    const pend = [];
    Object.entries(S.days).forEach(([d, x]) => x.ootd === 'pending' && pend.push({ kind: 'ootd', d, x }));
    Object.entries(S.levels).forEach(([id, x]) => x.status === 'pending' && pend.push({ kind: 'lv', id, x }));
    const tabs = [['todo', `待確認${pend.length ? `（${pend.length}）` : ''}`], ['progress', '進度'], ['truth', '真心話'], ['coupons', '券夾'], ['side', '支線'], ['settings', '設定']];
    let h = `<div class="top"><div class="avatar">${ART.C.tony()}</div><div><div class="codename">師傅後台</div><h1>可麗露之國</h1></div></div>
      <div class="days">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}<button id="refresh">重新整理</button></div>`;
    if (tab === 'todo' || tab === 'progress') h += nowCard();
    if (tab === 'todo') {
      if (!pend.length) h += `<div class="card center muted">目前沒有要確認的東西。</div>`;
      pend.forEach((p) => {
        if (p.kind === 'ootd') h += `<div class="card"><h3>${DAYS[p.d - 1].date.slice(5).replace('-', '/')} ${esc((p.d - 1 >= (window.OOTD_FROM_DAY || 0) && window.OOTD_TITLE) || '今日 OOTD')}</h3>${showData({ f: [p.x.photo] })}
          <button class="btn green" data-ok-ootd="${p.d}">兩人都有入鏡，開啟第 1 關</button><button class="btn ghost" data-no-ootd="${p.d}">退回</button></div>`;
        else h += `<div class="card"><h3>${esc(title(p.id))}</h3>${p.x.data && Object.keys(p.x.data).length ? showData(p.x.data) : '<p class="muted">她按下了「找到了」。確認她真的找到禮物後再按通過。</p>'}
          <button class="btn green" data-ok="${p.id}">通過</button><button class="btn ghost" data-no="${p.id}">退回</button></div>`;
      });
    }
    if (tab === 'progress') {
      h += `<div class="card ${S.finalUnlocked ? 'green' : 'red'}"><h3>12/25 最終關</h3>${S.finalUnlocked ? '<p>已解鎖。</p>' : '<p>兩人分開、各自回到家後再按。</p><button class="btn" id="final">解鎖最終關</button>'}</div>`;
      DAYS.forEach((day, d) => {
        const ds = S.days[d + 1] || {};
        h += `<div class="card ${d === todayIdx() ? 'today' : ''}"><h3>${day.date.slice(5).replace('-', '/')} ${esc(day.title)}${d === todayIdx() ? ' <span class="tag red">今天</span>' : ''}</h3>
          <div class="lv ${ds.ootd === 'ok' ? 'done' : ''}"><div class="num">${ds.ootd === 'ok' ? '✓' : '✿'}</div><div><div class="t">OOTD</div><div class="s">${ds.ootd === 'ok' ? BADGE.done : { pending: BADGE.pending, back: BADGE.back }[ds.ootd] || '<span class="tag grey">還沒上傳</span>'}</div></div>
          ${ds.ootd !== 'ok' ? `<button class="btn small" data-ok-ootd="${d + 1}">直接開啟</button>` : ''}</div>`;
        LEVELS[d].forEach((L, i) => {
          const id = `${d + 1}-${i + 1}`, x = S.levels[id] || {};
          h += `<div class="lv ${x.status === 'done' ? 'done' : ''}"><div class="num">${x.status === 'done' ? '✓' : i + 1}</div><div style="flex:1"><div class="t">${esc(L.title)}　<span class="muted small">暗號「${SENT[LEVELS.slice(0, d).reduce((n, l) => n + l.length, 0) + i]}」</span></div>
            <div class="s">${BADGE[lvState(d, i)]}${x.status === 'back' && x.reason ? ' ' + esc(x.reason) : ''}</div><details><summary class="small">看任務內容</summary>${lvBody(d, i)}</details>${x.data ? `<details><summary class="small">看她的回答</summary>${showData(x.data)}</details>` : ''}</div>
            ${x.status !== 'done' ? `<button class="btn small" data-ok="${id}">放行</button>` : ''}</div>`;
        });
        h += `</div>`;
      });
      if (S.rating) h += `<div class="card green"><h3>她的評分</h3><p>${S.rating.score} 顆可麗露</p><p class="pre">${esc(S.rating.msg)}</p></div>`;
    }
    if (tab === 'truth') {
      const qs = window.TRUTH_QUESTIONS.concat(S.truth.extra || []);
      h += `<p class="muted">你們兩個都要回答：在「我的回答」寫你自己的答案。雙方的答案 1/2 才會同時公開，之後她看得到你的、你也看得到她的。</p>`;
      const open = (JSON.parse(localStorage.getItem('canele-local') || '{}').fakeDate || new Date().toLocaleDateString('sv')) >= (window.TRUTH_REVEAL || '2027-01-02');
      qs.forEach((q, k) => {
        const a = S.truth.answers['q' + k] || {};
        h += `<div class="card"><b>${k + 1}. ${esc(q)}</b><p class="small"><b>Ariel：</b>${open ? esc(a.ariel || '（還沒寫）') : `<span class="muted">${a.ariel ? '🔒 她寫好了' : '（還沒寫）'}，1/2 才會公開</span>`}</p>
          <label class="field small">我的回答</label><textarea data-tony="q${k}">${esc(a.tony || '')}</textarea><button class="btn small" data-save="q${k}">存起來</button></div>`;
      });
    }
    if (tab === 'coupons') {
      h += `<div class="card"><h3>她付給你的券</h3>${S.helps.length ? S.helps.map((x) => `<p>${esc(title(x.level))}：${x.coupon ? '🎟️ ' + esc((window.COUPONS.find((c) => c.id === x.coupon) || {}).name) : '當天免費求救'}<br><span class="muted small">${new Date(x.at).toLocaleString('zh-TW')}</span></p>`).join('') : '<p class="muted">還沒有求救紀錄。</p>'}</div>`;
    }
    if (tab === 'side') {
      const L = S.side || [];
      h += `<div class="card"><h3>LINE 支線任務</h3><p class="muted small">在 LINE 群組打「支線任務1」「支線任務2」…，官方帳號就會回覆這裡寫好的內容（回覆不吃免費額度）。只認師傅本人打的字，Ariel 打了不會有反應。<br>任務發出後就算「進行中」，這段時間群組裡傳的照片會自動存到雲端資料夾「可麗露之國 2026／支線任務」，也會記在試算表「紀錄」；做完在群組打「任務完成」或按下面的按鈕。<br>有填答案的支線：她在群組打的字只要「包含」任何一個答案就算答對，官方帳號會回「✅ 支線任務完成！辛苦了，阿寶～」並自動結束（空格、全形半形、大小寫都不影響）。沒中的話會回「再找找看～」（沒設答案的支線，打字不會有回應）。<br>${S.lineMaster === false ? '⚠️ 還沒認師傅：請你在群組打一次「師傅報到」（要在 Ariel 加入前，或你自己打就好）。' : S.lineMaster ? '✅ 已認得師傅。' : ''}</p></div>`;
      L.forEach((q) => { h += `<div class="card"><h3>支線任務${q.n}</h3><textarea data-side="${q.n}" rows="4">${esc(q.text)}</textarea>
        <label class="field">答案（可不填；多個答案用「、」或逗號隔開）</label><input type="text" data-side-ans="${q.n}" value="${esc(q.answers || '')}" placeholder="例如：廟、寺廟">
        <label class="field">指定模板圖（可不放，最多 3 張，會跟任務一起發出）</label>
        <div>${(q.imgs || []).map((id) => `<span style="display:inline-block;width:30%;margin:2px;text-align:center"><img src="${sideImg(id)}" style="width:100%;border-radius:8px"><button class="btn small ghost" data-img-del="${q.n}|${id}">移除</button></span>`).join('')}</div>
        ${(q.imgs || []).length < 3 ? `<input type="file" accept="image/*" multiple data-img-add="${q.n}">` : ''}
        ${q.done ? `<p><b>🎉 已答對</b>：「${esc(q.doneBy || '')}」<span class="muted small">　${new Date(q.done).toLocaleString('zh-TW')}</span></p>` : ''}
        ${S.sideOpen === q.n ? '<p><b>🟢 進行中</b>：她在群組傳的照片會自動存到雲端「支線任務」資料夾。</p><button class="btn small" id="sideClose">結束這個支線（群組會收到「辛苦了」，用 1 則額度）</button>' : ''}
        ${(q.photos || []).length ? `<div class="thumbs">${q.photos.map((ph) => `<a href="https://drive.google.com/file/d/${ph.id}/view" target="_blank"><img src="https://drive.google.com/thumbnail?id=${ph.id}&sz=w300" style="width:30%;border-radius:8px;margin:2px"></a>`).join('')}</div><p class="muted small">收到 ${q.photos.length} 張照片</p>` : ''}
        <p class="muted small">${q.sent ? '已發出：' + new Date(q.sent).toLocaleString('zh-TW') + (q.how === 'push' ? '（用掉 1 則額度）' : '（回覆，免費）') : '還沒發出'}</p>
        <button class="btn small" data-side-save="${q.n}">存</button><button class="btn small ghost" data-side-push="${q.n}">現在直接發到群組（用 1 則額度）</button><button class="btn small ghost" data-side-del="${q.n}">刪除</button></div>`; });
      const next = L.reduce((m, q) => Math.max(m, q.n), 0) + 1;
      h += `<div class="card"><h3>新增 支線任務${next}</h3><textarea id="sideNew" rows="4" placeholder="例如：找到一間賣烤地瓜的店，兩個阿寶分一顆，拍照上傳到群組！"></textarea><label class="field">答案（可不填；多個答案用「、」或逗號隔開）</label><input type="text" id="sideNewAns" placeholder="例如：廟、寺廟"><label class="field">指定模板圖（可不放，最多 3 張）</label><input type="file" accept="image/*" multiple id="sideNewImg"><button class="btn" id="sideAdd">新增</button></div>`;
      if (S.lineMaster) h += `<div class="card"><p class="muted small">換人當師傅：按下後在群組重新打「師傅報到」。</p><button class="btn small ghost" id="clearMaster">重設師傅</button></div>`;
    }
    if (tab === 'settings') {
      h += `<div class="card"><h3>密令卡密碼</h3><p class="muted small">輸入卡片上的 6 位數。</p><label class="field">12/19「登機密令」</label><input type="text" data-code="2-1" value="${esc(S.codes['2-1'] || '')}" placeholder="還沒設定（6 位數）">
        <label class="field">12/25「最後密令」</label><input type="text" data-code="8-1" value="${esc(S.codes['8-1'] || '')}" placeholder="還沒設定（6 位數）"><button class="btn small" id="saveCodes">存密碼</button></div>
        <div class="card"><h3>4 週年影片連結</h3><p class="muted small">在 Google Drive 對影片按「共用」→「知道連結的人都能查看」，把連結貼在這裡。只有最終關解鎖後她才看得到。</p><input type="text" id="video" value="${esc(S.video || '')}"><button class="btn small" id="saveVideo">存連結</button></div>`;
      h += `<div class="card"><h3>測試完清空</h3><p class="muted small">把關卡進度、照片紀錄、真心話、求救紀錄、評分全部清掉，回到還沒開始的樣子。密令卡密碼和影片連結會保留。Drive 裡測試上傳的照片要自己去資料夾刪。</p><button class="btn small ghost" id="wipe">清空測試資料</button></div>`;
    }
    $.innerHTML = h;
    bind();
  }

  function bind() {
    $.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
    const r = document.getElementById('refresh'); if (r) r.onclick = load;
    $.querySelectorAll('[data-ok-ootd]').forEach((b) => b.onclick = async () => { await call('approveOotd', { day: b.dataset.okOotd }); toast('已開啟今天的第 1 關'); render(); });
    $.querySelectorAll('[data-no-ootd]').forEach((b) => b.onclick = () => reason(async (t) => { await call('rejectOotd', { day: b.dataset.noOotd, reason: t }); render(); }));
    $.querySelectorAll('[data-ok]').forEach((b) => b.onclick = async () => { await call('approve', { id: b.dataset.ok }); toast('已通過'); render(); });
    $.querySelectorAll('[data-no]').forEach((b) => b.onclick = () => reason(async (t) => { await call('reject', { id: b.dataset.no, reason: t }); render(); }));
    const w = document.getElementById('wipe'); if (w) w.onclick = () => confirmBox('確定要清空所有進度嗎？清掉就回不來了。', async () => {
      const codes = Object.assign({}, S.codes), video = S.video;
      await call('reset');
      for (const id of Object.keys(codes)) await call('setCode', { id, value: codes[id] });
      if (video) await call('setText', { key: 'video', value: video });
      toast('已清空，回到還沒開始的樣子'); render();
    });
    const f = document.getElementById('final'); if (f) f.onclick = () => confirmBox('確定要解鎖 12/25 最終關嗎？她馬上就能玩，影片也會出現。', async () => { await call('unlockFinal'); toast('最終關已解鎖'); render(); });
    $.querySelectorAll('[data-save]').forEach((b) => b.onclick = async () => {
      const q = b.dataset.save;
      await call('truth', { qid: q, who: 'tony', text: $.querySelector(`[data-tony="${q}"]`).value }); toast('存好了');
    });
    const sa = document.getElementById('sideAdd'); if (sa) sa.onclick = async () => { const t = document.getElementById('sideNew').value.trim(); if (!t) return toast('先寫內容'); const n = (S.side || []).reduce((m, q) => Math.max(m, q.n), 0) + 1; const fs = [...document.getElementById('sideNewImg').files].slice(0, 3);
      await call('setSide', { n, text: t, answers: document.getElementById('sideNewAns').value.trim() });
      for (const f of fs) { toast('上傳模板圖中…'); await call('sideImgAdd', { n, file: await API.readFile(f) }); }
      toast('新增好了'); render(); };
    $.querySelectorAll('[data-img-add]').forEach((el) => el.onchange = async () => { const n = el.dataset.imgAdd, q = (S.side || []).find((x) => x.n === Number(n)); const room = 3 - ((q && q.imgs) || []).length;
      for (const f of [...el.files].slice(0, room)) { toast('上傳模板圖中…'); await call('sideImgAdd', { n, file: await API.readFile(f) }); } toast('模板圖放好了'); render(); });
    $.querySelectorAll('[data-img-del]').forEach((b) => b.onclick = async () => { const [n, id] = b.dataset.imgDel.split('|'); await call('sideImgDel', { n, id }); render(); });
    $.querySelectorAll('[data-side-save]').forEach((b) => b.onclick = async () => { await call('setSide', { n: b.dataset.sideSave, text: $.querySelector(`[data-side="${b.dataset.sideSave}"]`).value.trim(), answers: $.querySelector(`[data-side-ans="${b.dataset.sideSave}"]`).value.trim() }); toast('存好了'); render(); });
    $.querySelectorAll('[data-side-del]').forEach((b) => b.onclick = () => confirmBox(`確定刪除支線任務${b.dataset.sideDel}？`, async () => { await call('delSide', { n: b.dataset.sideDel }); toast('刪掉了'); render(); }));
    $.querySelectorAll('[data-side-push]').forEach((b) => b.onclick = () => confirmBox(`現在就把支線任務${b.dataset.sidePush}發到群組嗎？會用掉 1 則免費額度。`, async () => { await call('pushSide', { n: b.dataset.sidePush }); toast('發出去了'); render(); }));
    const sx = document.getElementById('sideClose'); if (sx) sx.onclick = async () => { await call('closeSide'); toast('支線結束，已在群組說辛苦了'); render(); };
    const cm = document.getElementById('clearMaster'); if (cm) cm.onclick = () => confirmBox('確定重設師傅？之後要在群組重打「師傅報到」。', async () => { await call('clearMaster'); toast('已重設'); render(); });
    const sc = document.getElementById('saveCodes'); if (sc) sc.onclick = async () => { for (const el of $.querySelectorAll('[data-code]')) await call('setCode', { id: el.dataset.code, value: el.value.trim() }); toast('密碼存好了'); };
    const sl = document.getElementById('saveLetter'); if (sl) sl.onclick = async () => { await call('setText', { key: 'letter', value: document.getElementById('letter').value }); toast('生日信存好了'); };
    const sv = document.getElementById('saveVideo'); if (sv) sv.onclick = async () => { await call('setText', { key: 'video', value: document.getElementById('video').value.trim() }); toast('連結存好了'); };
  }
  function reason(cb) {
    const el = document.createElement('div'); el.className = 'overlay';
    el.innerHTML = `<div class="card"><h3>退回的理由（她會看到）</h3><input type="text" id="r" placeholder="例如：阿寶沒有入鏡喔"><button class="btn" id="ok">退回</button><button class="btn ghost" id="x">取消</button></div>`;
    document.body.appendChild(el);
    el.querySelector('#ok').onclick = () => { const t = el.querySelector('#r').value.trim() || '再拍一次'; el.remove(); cb(t); };
    el.querySelector('#x').onclick = () => el.remove();
  }
  function confirmBox(text, cb) {
    const el = document.createElement('div'); el.className = 'overlay';
    el.innerHTML = `<div class="card"><p>${esc(text)}</p><button class="btn" id="ok">確定</button><button class="btn ghost" id="x">取消</button></div>`;
    document.body.appendChild(el);
    el.querySelector('#ok').onclick = () => { el.remove(); cb(); };
    el.querySelector('#x').onclick = () => el.remove();
  }
  async function load() {
    if (!API.preview && !localStorage.getItem('canele-admin-key')) {
      $.innerHTML = `<div class="card"><h3>師傅後台</h3><label class="field">後台密碼</label><input type="text" id="k"><button class="btn" id="ok">進入</button></div>`;
      document.getElementById('ok').onclick = () => { localStorage.setItem('canele-admin-key', document.getElementById('k').value.trim()); load(); };
      return;
    }
    try { S = await API.call('state', { admin: true }); render(); }
    catch (e) { if (/密碼/.test(e.message)) localStorage.removeItem('canele-admin-key'); $.innerHTML = `<div class="card">連不上後台：${esc(e.message)}<button class="btn" onclick="location.reload()">再試一次</button></div>`; }
  }
  load();
  { const tb = document.createElement('button'); tb.className = 'totop'; tb.setAttribute('aria-label', '回到最上面'); tb.textContent = '⬆';
    tb.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(tb);
    const upd = () => tb.classList.toggle('on', window.scrollY > 300); window.addEventListener('scroll', upd, { passive: true }); upd(); }
  if (API.preview) document.body.classList.add('has-devbar');
  if (API.preview) { const bar = document.createElement('div'); bar.className = 'devbar'; bar.innerHTML = '<div class="in">預覽：這是師傅後台。<a href="index.html" style="color:#fff">← 回到 Ariel 的畫面</a></div>'; document.body.appendChild(bar); }
  if (!API.preview) setInterval(() => { if (!document.querySelector('.overlay') && tab === 'todo' && !document.activeElement.matches('input,textarea')) load(); }, 20000);
})();
