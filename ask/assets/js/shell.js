window.SHELL = (function () {
  'use strict';
  var D = window.ASK_DATA;
  var groups = ['시작', 'ASK', '캘린더', '연습', '배우기', '리포트', 'MY'];
  function listHtml() {
    return groups.map(function (g) {
      return '<h2>' + g + '</h2>' + D.SCREENS.filter(function (s) { return s.g === g; }).map(function (s) {
        return '<button type="button" data-go="' + s.r + '" data-id="' + s.id + '"><span>' + s.id + '</span><span>' + s.n + '</span></button>';
      }).join('');
    }).join('');
  }
  function noteHtml(s) {
    if (!s) return '';
    var idx = D.SCREENS.indexOf(s), nx = D.SCREENS[idx + 1], pv = D.SCREENS[idx - 1];
    var cls = function (b) { return b === '회의' ? 'k-meet' : b === '제안' ? 'k-prop' : ''; };
    return '<p class="s-id">' + s.id + ' · ' + s.g + '</p><h2>' + s.n + '</h2>' +
      (s.see && s.see.length ? '<h3>이 화면에서 볼 것</h3><ul class="s-see">' + s.see.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') +
      (s.fn && s.fn.length ? '<h3>기능</h3><ul class="s-fn">' + s.fn.map(function (f) { return '<li><code>' + f + '</code><span>' + ((D.FN || {})[f] || '') + '</span></li>'; }).join('') + '</ul>' : '') +
      (s.b && s.b.length ? '<h3>근거</h3><div class="s-basis">' + s.b.map(function (b) { return '<span class="' + cls(b) + '">' + b + '</span>'; }).join('') + '</div>' : '') +
      '<div class="s-next">' + (pv ? '<button class="s-btn" data-go="' + pv.r + '">이전 ' + pv.id + '</button>' : '') + (nx ? '<button class="s-btn" data-go="' + nx.r + '">다음 ' + nx.id + ' ' + nx.n + '</button>' : '') + '</div>' +
      '<p class="s-legal">가상 인물과 예시 데이터로 만든 화면입니다. 실제 AI 답변은 들어 있지 않습니다. 코칭 문장은 예시이며 황정선 대표 감수 전입니다. 상대역 사진은 AI로 만든 가상 인물, 목소리는 AI 음성입니다.</p>';
  }
  var lists = [], note = null, screen = null;
  function init() {
    lists = Array.prototype.slice.call(document.querySelectorAll('[data-shell-list]'));
    lists.forEach(function (el) { el.innerHTML = listHtml(); });
    note = document.querySelector('[data-shell-note]');
    screen = document.querySelector('.s-screen');
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]'); if (b && !b.closest('#app')) { location.hash = b.getAttribute('data-go'); var sh = document.querySelector('.s-sheet'); if (sh) sh.removeAttribute('open'); }
      if (e.target.closest('[data-shell-reset]')) window.ASK_APP && window.ASK_APP.reset();
      if (e.target.closest('[data-shell-open]')) document.querySelector('.s-sheet').setAttribute('open', '');
      if (e.target.closest('[data-shell-close]')) document.querySelector('.s-sheet').removeAttribute('open');
    });
    fit(); window.addEventListener('resize', fit);
  }
  function fit() {
    var ph = document.querySelector('.s-phone'), wrap = document.querySelector('.s-phone-wrap');
    if (!ph || !wrap) return;
    if (window.innerWidth <= 820) { ph.style.transform = ''; wrap.style.width = ''; wrap.style.height = ''; return; }
    var sc = Math.min(1, (window.innerHeight - 56 - 48) / 868); sc = Math.max(.62, sc);
    ph.style.transformOrigin = 'top left'; ph.style.transform = sc < 1 ? 'scale(' + sc + ')' : '';
    wrap.style.width = (414 * sc) + 'px'; wrap.style.height = (868 * sc) + 'px';
  }
  function sync(id, dark) {
    var s = D.SCREENS.filter(function (x) { return x.id === id; })[0];
    lists.forEach(function (el) { el.querySelectorAll('button[data-id]').forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-id') === id ? 'true' : 'false'); }); });
    if (note) note.innerHTML = noteHtml(s);
    if (screen) screen.classList.toggle('dark', !!dark);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { sync: sync };
})();
