// 資料存取：有設定 API_URL 就連 Google Apps Script，沒有就用手機本機（預覽模式）
(function () {
  const CFG = window.CONFIG || {};
  const KEY = 'canele-preview-state-v1';

  const blank = () => ({
    days: {},        // { '1': { ootd: 'pending|ok|back', reason, photo } }
    levels: {},      // { '1-1': { status: 'pending|done|back', reason, data } }
    helps: [],       // [{ day, level, coupon, at }]
    finalUnlocked: false,
    birthdaySeen: false,
    truth: { answers: {}, extra: [] }, // answers[qid] = { ariel, tony, tonyReply }
    rating: null,
    letter: '',
    codes: {},       // 密令卡密碼，Tony 在後台設定
    video: ''
  });

  // ---------- 預覽模式（本機）----------
  const local = {
    load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank(); } },
    save(s) { localStorage.setItem(KEY, JSON.stringify(s)); },
    async call(action, p = {}) {
      const s = local.load();
      const now = new Date().toISOString();
      switch (action) {
        case 'state': break;
        case 'ootd': s.days[p.day] = { ootd: 'pending', photo: p.files && p.files[0], at: now }; break;
        case 'submit':
          s.levels[p.id] = { status: p.confirm ? 'pending' : 'done', data: p.data, at: now };
          break;
        case 'help': s.helps.push({ day: p.day, level: p.id, coupon: p.coupon || null, at: now }); break;
        case 'birthdaySeen': s.birthdaySeen = true; break;
        case 'videoDone': s.videoDone = s.videoDone || now; break;
        case 'truth': s.truth.answers[p.qid] = Object.assign(s.truth.answers[p.qid] || {}, { [p.who || 'ariel']: p.text }); break;
        case 'addQuestion': s.truth.extra.push(p.text); break;
        case 'rating': s.rating = { score: p.score, msg: p.msg, at: now }; break;
        // ---- 師傅後台 ----
        case 'approveOotd': (s.days[p.day] = s.days[p.day] || {}).ootd = 'ok'; break;
        case 'rejectOotd': Object.assign(s.days[p.day] = s.days[p.day] || {}, { ootd: 'back', reason: p.reason }); break;
        case 'approve': (s.levels[p.id] = s.levels[p.id] || {}).status = 'done'; break;
        case 'reject': Object.assign(s.levels[p.id] = s.levels[p.id] || {}, { status: 'back', reason: p.reason }); break;
        case 'unlockFinal': s.finalUnlocked = true; break;
        case 'reply': (s.truth.answers[p.qid] = s.truth.answers[p.qid] || {}).tonyReply = p.text; break;
        case 'setText': s[p.key] = p.value; break;
        case 'setCode': s.codes[p.id] = p.value; break;
        case 'reset': localStorage.removeItem(KEY); return blank();
        case 'setSide': { const L = JSON.parse(localStorage.getItem('canele-side') || '[]'); const n = Number(p.n) || (L.reduce((m, q) => Math.max(m, q.n), 0) + 1); const q = L.find((x) => x.n === n); if (q) { q.text = p.text; q.answers = p.answers || ''; } else L.push({ n, text: p.text, answers: p.answers || '' }); L.sort((a, b) => a.n - b.n); localStorage.setItem('canele-side', JSON.stringify(L)); break; }
        case 'delSide': localStorage.setItem('canele-side', JSON.stringify(JSON.parse(localStorage.getItem('canele-side') || '[]').filter((x) => x.n !== Number(p.n)))); break;
        case 'pushSide': { const L = JSON.parse(localStorage.getItem('canele-side') || '[]'); const q = L.find((x) => x.n === Number(p.n)); if (q) { q.sent = now; q.how = 'push'; localStorage.setItem('canele-side-open', q.n); } localStorage.setItem('canele-side', JSON.stringify(L)); break; }
        case 'clearMaster': break;
        case 'sideImgAdd': { const L = JSON.parse(localStorage.getItem('canele-side') || '[]'); const q = L.find((x) => x.n === Number(p.n)); if (q && (q.imgs || []).length < 3) (q.imgs = q.imgs || []).push(p.file.data); localStorage.setItem('canele-side', JSON.stringify(L)); break; }
        case 'sideImgDel': { const L = JSON.parse(localStorage.getItem('canele-side') || '[]'); const q = L.find((x) => x.n === Number(p.n)); if (q) q.imgs = (q.imgs || []).filter((i) => i !== p.id); localStorage.setItem('canele-side', JSON.stringify(L)); break; }
        case 'closeSide': localStorage.removeItem('canele-side-open'); break;
      }
      local.save(s);
      if (p.admin) return Object.assign(JSON.parse(JSON.stringify(s)), { side: JSON.parse(localStorage.getItem('canele-side') || '[]'), lineMaster: true, sideOpen: Number(localStorage.getItem('canele-side-open')) || 0 });
      { const L = JSON.parse(localStorage.getItem('canele-side') || '[]'), open = Number(localStorage.getItem('canele-side-open')) || 0;
        s.sideList = L.filter((q) => q.sent).map((q) => ({ n: q.n, text: q.text, imgs: q.imgs || [], sent: q.sent, done: q.n !== open, at: q.sent, answer: q.n !== open ? (q.answers || '') : '', said: '', media: [] })); }
      return s;
    }
  };

  // ---------- 正式模式（Google Apps Script）----------
  const remote = {
    async call(action, p = {}) {
      const body = JSON.stringify(Object.assign({ action, key: localStorage.getItem('canele-key') || CFG.KEY || '', adminKey: p.admin ? (localStorage.getItem('canele-admin-key') || '') : '' }, p));
      const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      if (j.state && Array.isArray(j.state.coupons)) window.COUPONS = j.state.coupons; // 正式版：求救券內容由後端給
      if (j.state && Array.isArray(j.state.gifts)) j.state.gifts.forEach((g, d) => { if (g && window.DAYS[d]) Object.assign(window.DAYS[d], g); }); // 正式版：禮物資訊由後端給
      return Object.assign(blank(), j.state);
    }
  };

  // 照片縮小後再上傳（長邊 1600px），影片原檔上傳
  async function readFile(file) {
    if (file.type.startsWith('image/')) {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
      const max = CFG.API_URL ? 1600 : 360; // 預覽模式只存小圖
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { name: file.name, type: 'image/jpeg', data: c.toDataURL('image/jpeg', .85) };
    }
    if (!CFG.API_URL) return { name: file.name, type: file.type, data: '' }; // 預覽模式不存影片
    const data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(file); });
    return { name: file.name, type: file.type, data };
  }

  // 一次上傳一個檔案（影片很大，分開送比較不會失敗）。後台還沒支援時回傳 null，改成整關一起送
  async function upload(id, day, n, file) {
    if (!CFG.API_URL) return file;
    const body = JSON.stringify({ action: 'upload', key: localStorage.getItem('canele-key') || CFG.KEY || '', id, day, n, file });
    const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
    const j = await r.json();
    if (j.error === '沒有這個動作') return null;
    if (j.error || !j.file) throw new Error(j.error || 'upload failed');
    return j.file;
  }
  window.API = { call: (a, p) => (CFG.API_URL ? remote : local).call(a, p), readFile, upload, preview: !CFG.API_URL };
})();
