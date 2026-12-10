// 正式版：遊戲文字放在後端，要有通關密語才拿得到
(function () {
  var CFG = window.CONFIG || {}, admin = /admin\.html/.test(location.pathname);
  var name = admin ? 'canele-admin-key' : 'canele-key';
  var k = localStorage.getItem(name);
  window.__showGate = function (bad) {
    var app = document.getElementById('app');
    app.innerHTML = '<div class="card center" style="margin-top:40px"><h2>' + (admin ? '師傅後台' : '可麗露之國') + '</h2>' +
      '<p>' + (bad ? '密語不對喔，再試一次。' : (admin ? '請輸入後台密碼' : '請輸入通關密語')) + '</p>' +
      '<input type="' + (admin ? 'password' : 'text') + '" id="gk" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin:10px 0"><button class="btn" id="gok">進入</button></div>';
    document.getElementById('gok').onclick = function () {
      var v = document.getElementById('gk').value.trim(); if (!v) return;
      localStorage.setItem(name, v); location.reload();
    };
  };
  if (!k || !CFG.API_URL) return;
  document.write('<script src="' + CFG.API_URL + '?k=' + encodeURIComponent(k) + '&t=' + Date.now() + '"><\/script>');
})();
