/* 황정선 FIT · 대안 4 「시뮬레이션형 FIT 스토리」 — 눌러 보는 예시
   - 화면 주소(#/…)로 움직이는 한 장짜리 앱. 빌드 없음, file:// 에서 그대로 열린다.
   - 기록: localStorage 'hwangsfit-sim-261214' — 저장이 막히면 메모리에만 둔다(새로 고치면 처음부터).
   - 장면: 글자가 한 자씩 나오는 대화창(동작 줄이기 · 「바로」 설정이면 한 번에), LOG · AUTO · SKIP, 선택지 · 직접 말하기,
     「상대의 마음」(신뢰 · 편안함 · 기억 = Appearance · Attitude · Affect), 원장님 팁, 엔딩 · 원장님 리뷰, 앨범.
   - 테스트용: window.__sim = { state, reset, go } */
(function () {
  'use strict';

  var D = window.SIM_DATA;
  var KEY = 'hwangsfit-sim-261214';
  var app = document.getElementById('app');
  var layer = document.getElementById('layer');
  var announceEl = document.getElementById('announce');
  var sideNow = document.getElementById('sideNow');

  /* ── 저장(막혀도 돈다) ─────────────────────────────── */
  var mem = null;
  var STORE_OK = (function () {
    try { var k = '__sim_probe'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function readStore() { if (!STORE_OK) return mem; try { return window.localStorage.getItem(KEY); } catch (e) { return mem; } }
  function writeStore(v) { mem = v; if (!STORE_OK) return; try { window.localStorage.setItem(KEY, v); } catch (e) { /* 메모리에만 */ } }
  function clearStore() { mem = null; if (!STORE_OK) return; try { window.localStorage.removeItem(KEY); } catch (e) { /* 없음 */ } }

  function fresh() {
    return {
      v: 1,
      profile: { name: D.persona.name, role: '직장인', often: ['면접', '거래처 미팅', '모임·네트워킹'], vein: '초록빛', pace: '빨라지는 편', tobe: ['따뜻한', '믿음직한'], done: false },
      pstep: 0,
      outfit: {},
      ward: 'client', wardSet: {},
      routeSel: 'client', pickSel: 'e2',
      prepTab: {}, checks: {},
      runs: {}, results: {}, endings: {}, moments: [], plays: 0,
      settings: { speed: 'normal', auto: false },
      coach: { program: 'pb', card: true, ending: true, contact: '카카오톡', memo: '' },
      book: 0
    };
  }
  function load() {
    var raw = readStore();
    if (raw) {
      try {
        var o = JSON.parse(raw);
        if (o && o.v === 1) { var b = fresh(); for (var k in o) { if (Object.prototype.hasOwnProperty.call(o, k)) b[k] = o[k]; } return b; }
      } catch (e) { /* 새로 시작 */ }
    }
    return fresh();
  }
  var S = load();
  function save() { try { writeStore(JSON.stringify(S)); } catch (e) { /* 무시 */ } }

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function RM() { return !!(mq && mq.matches); }
  function syncRM() { document.documentElement.classList.toggle('rm', RM()); }
  syncRM();
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', syncRM); else if (mq.addListener) mq.addListener(syncRM); }

  /* ── 작은 도구 ─────────────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(id, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function find(arr, fn) { for (var i = 0; i < arr.length; i++) { if (fn(arr[i], i)) return arr[i]; } return null; }
  function findIndex(arr, fn) { for (var i = 0; i < arr.length; i++) { if (fn(arr[i], i)) return i; } return -1; }
  function routeById(id) { return find(D.routes, function (r) { return r.id === id; }); }
  function clamp(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function mean(a) { return a ? Math.round((a.trust + a.ease + a.memory) / 3) : 0; }
  function addD(a, d) { d = d || {}; return { trust: clamp(a.trust + (d.trust || 0)), ease: clamp(a.ease + (d.ease || 0)), memory: clamp(a.memory + (d.memory || 0)) }; }
  function copyA(a) { return a ? { trust: a.trust, ease: a.ease, memory: a.memory } : null; }
  function short(name) { name = String(name || '').trim(); return name.length === 3 ? name.slice(1) : name || '지수'; }
  function me() { return S.profile.name || D.persona.name; }
  function personal(t) { return String(t).replace(/김지수/g, me()).replace(/지수 님/g, short(me()) + ' 님').replace(/지수는/g, short(me()) + '는').replace(/지수를/g, short(me()) + '를'); }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function announce(t) { announceEl.textContent = ''; setTimeout(function () { announceEl.textContent = t; }, 30); }
  function sign(n) { return n > 0 ? '+' + n : '−' + Math.abs(n); }

  function baseline() {
    var a = S.profile;
    var app3 = a.vein && a.vein !== '잘 모르겠어요' ? 67 : 64;
    var att = { '빨라지는 편': 59, '적당해요': 66, '느려지는 편': 61 }[a.pace] || 60;
    var aff = 70 + ((a.tobe || []).length >= 2 ? 3 : 0);
    return { trust: app3, ease: att, memory: aff };
  }
  function tone() { var v = S.profile.vein; return v === '초록빛' ? 'warm' : v === '파란빛·보랏빛' ? 'cool' : 'neutral'; }
  function outfitFor(rid) { var r = routeById(rid); return S.outfit[rid] || (r ? r.rec : 'meeting'); }
  function roleOf(rid, who) {
    if (rid === 'interview') return ({ warm: '인사 담당자', analytic: '팀 리더', direct: '부서장' }[who] || '면접관') + ' · 면접관';
    var r = routeById(rid); return r ? r.role : '';
  }
  function castName(who) { return D.cast[who] ? D.cast[who].name : ''; }
  function spriteSrc(who, mood) { return 'assets/char/' + who + '_' + (mood === 'smile' ? 'smile' : 'base') + '.png'; }
  function face(who, mood, cls) { return '<span class="face' + (cls ? ' ' + cls : '') + '"><img src="' + spriteSrc(who, mood) + '" alt=""></span>'; }
  function mentorFace(kind, cls) { return '<span class="face mentor' + (cls ? ' ' + cls : '') + '"><img src="assets/char/mentor_' + (kind || 'base') + '.png" alt="원장님 캐릭터 자리(원장님 확인 후 공개)"></span>'; }
  function sian() { return '<span class="sian">' + icon('i-pencil') + '원장님 캐릭터 자리 · 확인 후 공개</span>'; }
  function aiLabel(t) { return '<span class="ai-label">' + icon('i-info') + (t || 'AI 예시 · 원장님 감수 전') + '</span>'; }
  function gradeHTML(g) {
    var m = { best: ['m-best', '좋은 선택'], ok: ['m-ok', '괜찮아요'], miss: ['m-miss', '다음엔 이렇게'] }[g] || ['m-ok', ''];
    return '<span class="grade ' + g + '">' + icon(m[0]) + m[1] + '</span>';
  }
  function deltaChips(d, note) {
    var out = note ? '<span class="delta note">' + esc(note) + '</span>' : '';
    D.heart.forEach(function (f) { var v = (d || {})[f.key]; if (v) out += '<span class="delta' + (v < 0 ? ' down' : '') + '">' + sign(v) + ' ' + f.ko + '</span>'; });
    return out;
  }
  function endKind(picks) { var n = 0; Object.keys(picks || {}).forEach(function (k) { if (picks[k] && picks[k].grade === 'best') n++; }); return n >= 2 ? 'good' : 'normal'; }

  var toastT = null;
  function toast(msg) {
    var old = layer.querySelector('.toast'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    layer.appendChild(el); clearTimeout(toastT); toastT = setTimeout(function () { el.remove(); }, 2600);
  }

  /* ── 틀: 위 막대 · 아래 탭 ─────────────────────────── */
  var TABS = [['home', '#/home', 'i-dusk', '오늘'], ['routes', '#/routes', 'i-route', '루트'], ['wardrobe', '#/wardrobe', 'i-hanger', '의상실'], ['album', '#/album', 'i-album', '앨범'], ['guide', '#/guide', 'i-guide', '공략집']];
  function frame(o, body) {
    var bar = o.back
      ? '<header class="appbar sub"><a class="icon-btn" href="' + o.back + '" aria-label="뒤로">' + icon('i-chev-l') + '</a><h1>' + esc(o.title) + '</h1>' + meBtn() + '</header>'
      : '<header class="appbar"><div class="brand"><b>황정선 <em>FIT</em></b><span>Story</span></div>' + meBtn() + '</header>';
    var tabs = o.tab === false ? '' : '<nav class="tabbar" aria-label="아래 메뉴">' + TABS.map(function (t) {
      return '<a href="' + t[1] + '"' + (o.tab === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[2]) + '<span>' + t[3] + '</span></a>';
    }).join('') + '</nav>';
    return bar + '<main class="view" id="view" tabindex="-1">' + body + '</main>' + tabs;
  }
  function meBtn() { return '<a class="me" href="#/my" aria-label="마이 · 나의 첫인상 카드"><i>' + esc(short(me()).slice(0, 1)) + '</i></a>'; }

  /* ── 타이틀 ─────────────────────────────────────────── */
  function title() {
    var cont = S.profile.done;
    app.innerHTML = '<section class="title"><img src="assets/bg/bg_city.jpg" alt="">' +
      '<div class="title-in"><p class="kick">Hwangsfit · First impression story</p>' +
      '<h1>황정선 FIT<br><em>스토리</em></h1>' +
      '<p class="tag">오늘 만날 사람과의 첫 장면을, 미리 한 번.<br>대화를 고르면 상대의 마음이 움직여요.</p>' +
      '<div class="title-menu">' +
      (cont ? '<a class="btn gold" href="#/home"><span>이어하기</span><small>오늘의 에피소드</small></a>' : '') +
      '<a class="btn ' + (cont ? 'line' : 'gold') + '" href="#/profile" data-act="newProfile"><span>새로 시작</span><small>프로필 만들기 · 1분</small></a>' +
      '<div class="btn-row"><a class="btn line" href="#/album">앨범</a><a class="btn line" href="#/guide">원장님의 공략집</a></div></div>' +
      '<p class="title-note">연애 시뮬레이션 게임의 문법(장면 · 선택지 · 호감도 · 엔딩)만 빌린 첫인상 연습이에요. 예시 화면 · 인물은 모두 가상이에요.</p></div></section>';
  }

  /* ── 프로필 만들기 ─────────────────────────────────── */
  function profile() {
    var st = Math.max(0, Math.min(3, S.pstep || 0));
    var steps = '<span class="steps" aria-label="4단계 중 ' + (st + 1) + '단계">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</span>';
    var top = '<div class="prof-top"><a class="glass-btn" href="#/title" aria-label="타이틀로">' + icon('i-chev-l') + '</a><b class="t">프로필 만들기</b>' + steps + '</div>';
    var bottom;
    if (st === 0) {
      var p = S.profile;
      bottom = '<div class="name-entry"><p class="kick">Step 1 · 주인공 설정</p><h2>이 이야기의 주인공은 나예요</h2><p class="lead">이름과 지금의 나를 알려 주세요. 대사 속 호칭이 바뀌어요.</p>' +
        '<label class="field"><span>주인공 이름</span><input type="text" id="pname" data-input="name" value="' + esc(p.name) + '" maxlength="10" autocomplete="off"></label>' +
        '<div class="field"><span>지금 나는</span><div class="opts" role="radiogroup" aria-label="지금 나는">' + D.roles.map(function (o) {
          return '<button type="button" class="opt" role="radio" aria-checked="' + (p.role === o) + '" data-act="pRole" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div></div>' +
        '<div class="field"><span>자주 준비하는 자리 (여러 개 · 루트 추천에 쓰여요)</span><div class="opts">' + D.scenesOften.map(function (o) {
          return '<button type="button" class="opt" aria-pressed="' + (p.often.indexOf(o) > -1) + '" data-act="pOften" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div></div>' +
        '<button type="button" class="btn gold block" style="margin-top:14px" data-act="pNext">다음 · 3A 질문 세 가지' + icon('i-arrow-r') + '</button></div>';
    } else {
      var q = D.profileQ[st - 1];
      var val = S.profile[q.id];
      var opts;
      if (q.multi) {
        opts = '<div class="choices-h">' + esc(q.a) + ' · 두 개 골라 주세요<span>' + (val || []).length + ' / 2</span></div><div class="opts" style="margin-top:0">' + q.options.map(function (o) {
          return '<button type="button" class="opt" style="background:rgba(247,242,234,' + ((val || []).indexOf(o) > -1 ? '1' : '.9') + ');color:var(--ink)' + ((val || []).indexOf(o) > -1 ? ';box-shadow:inset 0 0 0 2px var(--gold-d)' : '') + '" aria-pressed="' + ((val || []).indexOf(o) > -1) + '" data-act="pMulti" data-v="' + esc(o) + '">' + ((val || []).indexOf(o) > -1 ? icon('i-check') : '') + esc(o) + '</button>'; }).join('') + '</div>' +
          '<button type="button" class="btn gold block" data-act="pDone"' + ((val || []).length === 2 ? '' : ' disabled style="opacity:.55"') + '>이 두 가지로 할게요' + icon('i-arrow-r') + '</button>';
      } else {
        opts = '<div class="choices-h">' + esc(q.a) + ' · 질문 ' + st + ' / 3<span>정답은 없어요</span></div>' + q.options.map(function (o, i) {
          return '<button type="button" class="choice" data-act="pPick" data-v="' + esc(o) + '"><span class="n">' + (i + 1) + '</span>' + esc(o) + (val === o ? ' <span class="dir" style="display:inline;color:var(--gold-d)">· 지금 고른 답</span>' : '') + '</button>'; }).join('');
      }
      bottom = '<div class="choices">' + opts + '</div>' +
        '<div class="dlg"><div class="plate"><b>원장님</b><small>3A 질문 ' + st + ' / 3</small></div>' +
        '<div class="dlg-text" style="padding-right:18px"><div class="face-win">' + mentorFace(st === 3 ? 'cheer' : 'explain') + '<div><span>' + esc(personal(q.say)) + '</span><br><b style="font-weight:700">' + esc(q.label) + '</b></div></div></div>' +
        '<div class="dlg-ctrl" style="justify-content:space-between;padding:6px 12px 8px;gap:6px;flex-wrap:wrap">' + sian() + aiLabel('문항: 통합 예시 퍼스널 진단') + '</div></div>';
    }
    app.innerHTML = '<section class="stage prof"><img class="stage-bg" src="assets/bg/bg_city.jpg" alt=""><div class="stage-shade"></div>' + top +
      '<div class="bottom">' + bottom + '</div></section>';
  }

  /* ── 나의 첫인상 카드 ──────────────────────────────── */
  function cardHTML(compact) {
    var b = baseline(), p = S.profile, pal = D.palettes[tone()];
    var bars = D.heart.map(function (f) { return '<div class="bar-row"><b>' + f.a + '<small>' + f.aKo + '</small></b><i><span style="--v:' + b[f.key] + '%"></span></i><em>' + b[f.key] + '</em></div>'; }).join('');
    var top = '<div class="pcard"><div class="pcard-top"><span class="crest" style="--lucky:' + D.fortune.hex + '">' + esc(short(me())) + '</span><div><p class="kick">Profile · 주인공</p><h2>' + esc(me()) + '</h2><p>' + esc(p.role === '직장인' ? D.persona.job : p.role) + ' · ' + esc(D.persona.goal) + '</p></div></div>' +
      '<div class="hair"></div><p class="kick" style="font-size:11.5px;color:var(--mist)">3A 기준선</p><div class="bars" style="margin-top:8px">' + bars + '</div>' +
      '<p class="note-line">외모 점수가 아니라 준비와 태도의 눈금이에요. 루트를 시작하면 이 눈금이 「상대의 마음」의 출발점이 돼요.</p></div>';
    if (compact) return top;
    var pace = D.paceTip[p.pace] || D.paceTip['빨라지는 편'];
    var habits = (p.tobe || []).map(function (t) { return '<li style="display:flex;gap:8px;font-size:14px;line-height:1.55"><span class="chip gold">' + esc(t) + '</span>' + esc(D.affectHabit[t] || '') + '</li>'; }).join('');
    var rec = D.routes.filter(function (r) { return (p.often || []).some(function (o) { return r.name.replace(/\s/g, '') === o.replace(/\s/g, '') || r.name.indexOf(o.split('·')[0]) > -1; }); });
    return top +
      '<div class="card pad-c" style="margin-top:12px"><p class="kick" style="font-size:11.5px">Personal color</p><h3 style="margin-top:6px;font:700 17px/1.35 var(--f-story)">' + pal.label + ' · ' + pal.season + '</h3><p class="lead" style="margin-top:4px">' + pal.desc + '</p>' +
      '<div class="swatches">' + pal.best.map(function (c) { return '<i style="background:' + c[1] + '" title="' + c[0] + '"></i>'; }).join('') + '</div></div>' +
      '<div class="card pad-c" style="margin-top:10px"><p class="kick" style="font-size:11.5px">Attitude · 연습 포인트</p><h3 style="margin-top:6px;font:700 17px/1.35 var(--f-story)">' + esc(pace[0]) + '</h3><p class="lead" style="margin-top:4px">' + esc(pace[1]) + '</p></div>' +
      '<div class="card pad-c" style="margin-top:10px"><p class="kick" style="font-size:11.5px">Affect · 남기고 싶은 인상</p><ul style="display:grid;gap:8px;margin-top:10px">' + habits + '</ul></div>' +
      '<div class="card pad-c" style="margin-top:10px"><p class="kick" style="font-size:11.5px">첫 문장 공식</p><h3 style="margin-top:6px;font:700 15.5px/1.45 var(--f-story)">' + esc(D.firstLine.formula) + '</h3><p style="margin-top:6px;font:400 14.5px/1.65 var(--f-story);color:var(--gold-2)">「' + esc(personal(D.firstLine.example)) + '」</p></div>' +
      (rec.length ? '<div class="card pad-c" style="margin-top:10px"><p class="kick" style="font-size:11.5px">자주 준비하는 자리 → 추천 루트</p><div class="opts">' + rec.map(function (r) { return '<a class="opt" href="#/routes" data-act="selRoute" data-v="' + r.id + '">' + esc(r.name) + icon('i-chev-r') + '</a>'; }).join('') + '</div></div>' : '') +
      '<p class="foot-note">3A(Appearance · Attitude · Affect)는 원장님 프로그램의 틀이에요. 코칭 문장은 AI 예시 · 원장님 감수 전이에요.</p>';
  }
  function card() {
    app.innerHTML = frame({ tab: false, back: '#/home', title: '나의 첫인상 카드' }, '<div class="pad" style="padding-top:12px">' + cardHTML(false) +
      '<div style="display:grid;gap:8px;margin-top:16px"><a class="btn gold block" href="#/home">오늘의 에피소드로' + icon('i-arrow-r') + '</a><a class="btn line block" href="#/coach">이 카드를 붙여 원장님과 1:1</a></div></div>');
  }

  /* ── 오늘의 에피소드 ───────────────────────────────── */
  function home() {
    var t = D.today, f = D.fortune;
    var chapters = D.events.map(function (e) {
      var r = routeById(e.route);
      return '<a class="chapter' + (e.main ? ' main' : '') + '" href="#/prep/' + e.id + '">' + face(r.who, 'base') +
        '<div><p class="k2">Chapter ' + e.ch + ' · <span class="num">' + e.time + '</span>' + (e.main ? '<em>메인</em>' : '') + '</p><h3>' + esc(e.title) + '</h3>' +
        '<p>' + esc(e.place) + ' · 배역 ' + esc(castName(r.who)) + '(' + esc(r.role) + ')</p></div>' +
        '<span class="go">' + esc(r.name) + icon('i-chev-r') + '</span></a>';
    }).join('');
    var u = D.upcoming;
    var nEnd = Object.keys(S.endings).length;
    app.innerHTML = frame({ tab: 'home' },
      '<section class="hero"><img src="assets/bg/bg_city.jpg" alt=""><div class="hero-in"><p class="date">' + t.label + ' · ' + t.city + ' ' + t.weather + ' ' + t.temp + '°</p><h1>오늘의 에피소드</h1><p>오늘 만나는 사람 세 명 · 세 개의 장(章)</p></div></section>' +
      '<div class="pad">' +
      '<div class="card fortune"><div><p class="k2">오늘의 운세 · 12.10 목</p><h3>' + esc(f.line) + '</h3></div><div class="lucky"><i style="--c:' + f.hex + '"></i>행운 색 ' + f.color + '</div>' +
      '<div class="fortune-b"><span>오늘의 한 벌 <b>' + esc(f.item) + '</b> · 네이비 재킷 · 아이보리 슬랙스</span><span class="chip gold">' + icon('i-spark') + '행운 색 보너스 · 첫 반응 기억 +3</span><a class="chip" href="#/wardrobe" style="min-height:44px;padding:0 12px">의상실에서 보기' + icon('i-chev-r') + '</a></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>오늘 만나는 사람</h2><p>장을 누르면 공략 노트</p></div><div class="chapters">' + chapters + '</div></section>' +
      '<section class="sec"><div class="d4"><p class="k2">' + icon('i-moon') + 'Main route · D-' + u.dday + '</p><h3>' + esc(u.title) + '</h3><p>' + esc(u.date) + ' ' + u.time + ' · 끝까지 플레이할 수 있는 루트</p>' +
      '<div class="faces">' + face('warm') + face('analytic') + face('direct') + '</div>' +
      '<a class="btn gold block" href="#/prep/e4">만남 전 준비 → 면접 루트' + icon('i-arrow-r') + '</a></div></section>' +
      '<section class="sec"><a class="row-link" href="#/prep/e0">' + face('first', 'base') + '<div><b>어제 19:30 소개팅 · 다시 해 보기</b><span>첫 만남·소개팅 루트 · 끝까지 플레이 · 상대 정우진(새 가상 인물)</span></div>' + icon('i-chev-r') + '</a></section>' +
      '<section class="sec"><a class="card streak" href="#/album">' + icon('i-cal') + '<p><b>' + D.today.streak + '일째</b> 이어서 만나고 있어요 · 모은 엔딩 <b>' + nEnd + '</b>개<br><span style="color:var(--mist);font-size:12.5px">외모가 아니라 꾸준함의 기록이에요</span></p>' + icon('i-chev-r') + '</a></section>' +
      '</div>');
  }

  /* ── 의상(공통 목록) ───────────────────────────────── */
  function glyphs(setId) {
    return '<span class="glyphs" aria-hidden="true">' + D.sets[setId].items.map(function (it) { return '<svg style="--g:' + it[2] + '"><use href="#g-' + it[3] + '"/></svg>'; }).join('') + '</span>';
  }
  function outfitList(rid, sel, act) {
    var r = routeById(rid);
    return '<div class="outfits" role="radiogroup" aria-label="의상 고르기">' + D.setOrder.map(function (k) {
      var s = D.sets[k], tags = '';
      if (r && r.rec === k) tags += '<span class="chip solid">원장님 추천</span>';
      if (s.lucky) tags += '<span class="chip gold">행운 색 레드</span>';
      return '<button type="button" class="outfit" role="radio" aria-checked="' + (sel === k) + '" data-act="' + act + '" data-v="' + k + '" data-r="' + rid + '">' + glyphs(k) +
        '<span><b>' + s.name + '</b><span>' + s.sub + ' · ' + s.line + '</span><span class="tags">' + tags + '</span></span><span class="radio">' + icon('i-check') + '</span></button>';
    }).join('') + '</div>';
  }
  function reactHTML(rid, setId) {
    var r = routeById(rid), fr = D.firstReact[rid][setId];
    return '<div class="react">' + face(r.who, fr.face) + '<div><b>첫 반응 미리 보기 · ' + esc(castName(r.who)) + '</b><p>「' + esc(personal(fr.text)) + '」</p><div class="deltas-in">' + deltaChips(fr.d) + '</div></div></div>';
  }

  /* ── 만남 전 준비 ──────────────────────────────────── */
  function prep(id) {
    var P = D.prep[id] || D.prep.e4; id = D.prep[id] ? id : 'e4';
    var r = routeById(P.route), sel = outfitFor(r.id);
    var tab = S.prepTab[id] || 'outfit';
    var checks = S.checks[id] || [];
    var lineup = r.lineup || [r.who];
    var ev = find(D.events, function (e) { return e.id === id; });
    var kick = id === 'e4' ? 'Main route · D-4' : id === 'e0' ? 'Replay · 어제의 장면' : 'Chapter ' + (ev ? ev.ch : '') + ' · 공략 노트';
    app.innerHTML = frame({ tab: false, back: '#/home', title: '만남 전 준비' },
      '<div class="prep-hero"><img class="' + (r.tint ? 'stage-bg ' + r.tint : '') + '" src="assets/bg/bg_' + r.bg + '.jpg" alt=""><div class="prep-hero-in"><div><p class="kick">' + kick + '</p><h2>' + esc(P.title) + '</h2><p>' + esc(P.when) + ' · ' + esc(r.name) + ' 루트</p></div><div class="faces" style="margin:0">' + lineup.map(function (w) { return face(w); }).join('') + '</div></div></div>' +
      '<div class="pad">' +
      '<div class="card coach-say" style="margin-top:14px">' + mentorFace('explain') + '<div><p>' + esc(personal(P.say)) + '</p><div class="lbl">' + sian() + aiLabel() + '</div></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>원장님의 공략 노트</h2><p>강의 루트 4단계</p></div><ol class="note4">' + P.note.map(function (n, i) { return '<li><span><em>' + (i + 1) + '</em>' + n.step + '</span><p>' + esc(n.a) + '</p></li>'; }).join('') + '</ol></section>' +
      '<section class="sec"><div class="sec-h"><h2>코칭 4탭</h2></div><div class="tabs4" role="tablist" aria-label="코칭">' + D.coachTabs.map(function (t) {
        return '<button type="button" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="prepTab" data-v="' + t[0] + '" data-id="' + id + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="tab-body" role="tabpanel">' + esc(personal(P.guide[tab])) + aiLabel() + '</div></section>' +
      '<section class="sec"><div class="sec-h"><h2>무엇을 입고 만날까요?</h2><p>의상이 첫 반응을 바꿔요</p></div>' + outfitList(r.id, sel, 'prepOutfit') + '<div id="reactBox">' + reactHTML(r.id, sel) + '</div></section>' +
      '<section class="sec"><div class="sec-h"><h2>체크리스트</h2><p class="num">' + checks.length + ' / ' + P.checklist.length + '</p></div><ul class="checklist">' + P.checklist.map(function (c, i) {
        return '<li><button type="button" role="checkbox" aria-checked="' + (checks.indexOf(i) > -1) + '" data-act="check" data-id="' + id + '" data-i="' + i + '"><span class="box">' + icon('i-check') + '</span><span>' + esc(c) + '</span></button></li>'; }).join('') + '</ul></section>' +
      '<div class="card coach-say" style="margin-top:16px">' + mentorFace('cheer') + '<div><p style="font-size:14px;color:var(--mist)">출발 전 한마디</p><p>' + esc(personal(P.cheer)) + '</p><div class="lbl">' + sian() + '</div></div></div>' +
      '</div>' +
      '<div class="sticky-cta"><a class="btn gold block" href="#/scene/' + r.id + '" data-act="startRoute" data-v="' + r.id + '">' + (r.playable ? '장면 시작 · ' + esc(r.name) + ' 루트' : '첫 장면 미리 보기 · ' + esc(r.name) + ' 루트') + icon('i-play') + '</a></div>');
  }

  /* ── 의상실 ───────────────────────────────────────── */
  var WHO = [['interview', '면접'], ['client', '거래처'], ['present', '발표'], ['first', '소개팅']];
  function wardrobe() {
    var rid = S.ward || 'client'; var r = routeById(rid);
    var sel = S.wardSet[rid] || outfitFor(rid);
    var fr = D.firstReact[rid][sel], s = D.sets[sel];
    app.innerHTML = frame({ tab: 'wardrobe' },
      '<section class="ward-stage"><img class="stage-bg ' + (r.tint || '') + '" src="assets/bg/bg_' + r.bg + '.jpg" alt="">' +
      '<div class="sprite" aria-hidden="true"><img class="on" src="' + spriteSrc(r.who, fr.face) + '" alt=""></div><div class="stage-shade"></div>' +
      '<div class="who-pick" role="group" aria-label="누구를 만나나요">' + WHO.map(function (w) {
        var rr = routeById(w[0]);
        return '<button type="button" class="who" aria-pressed="' + (rid === w[0]) + '" data-act="wardWho" data-v="' + w[0] + '" aria-label="' + esc(castName(rr.who)) + ' · ' + w[1] + '">' + face(rr.who) + w[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ward-dlg"><div class="dlg"><div class="plate"><b>' + esc(castName(r.who)) + '</b><small>' + esc(roleOf(rid, r.who)) + ' · 첫 반응</small></div>' +
      '<p class="dlg-text">' + esc(personal(fr.text)) + '</p><div class="deltas-in">' + deltaChips(fr.d, s.lucky ? '행운 색 보너스' : null) + '</div></div></div></section>' +
      '<div class="pad">' +
      '<section class="sec" style="margin-top:16px"><div class="sec-h"><p class="event-k">' + icon('i-spark') + 'Event · 의상 고르기</p><p>' + esc(r.name) + ' 루트에 바로 적용</p></div>' + outfitList(rid, sel, 'wardSet') + '</section>' +
      '<section class="sec"><div class="sec-h"><h2>' + s.name + '</h2><p>' + s.sub + '</p></div><ul class="set-items">' + s.items.map(function (it) {
        return '<li><svg aria-hidden="true" style="--g:' + it[2] + '"><use href="#g-' + it[3] + '"/></svg><b>' + it[0] + '</b><span>' + esc(it[1]) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="card coach-say" style="margin-top:12px">' + mentorFace('explain') + '<div><p>' + esc(fr.tip) + '</p><div class="lbl">' + sian() + aiLabel() + '</div></div></div>' +
      '<button type="button" class="btn gold block" style="margin-top:14px" data-act="wardApply">이 옷으로 만나기 · ' + esc(r.name) + ' 루트' + icon('i-check') + '</button>' +
      '<p class="foot-note">코디 AI(입어 보기 · 내 옷장)는 같은 기능이에요. 여기서는 옷이 「이벤트 선택」이 되어 상대의 첫 반응을 바꿔요. 옷 그림은 예시 아이콘이에요.</p></section>' +
      '</div>');
  }

  /* ── 루트 고르기 ──────────────────────────────────── */
  function routes() {
    var sel = routeById(S.routeSel) || D.routes[1];
    var picks = D.picks.map(function (p) {
      var r = routeById(p.route);
      return '<button type="button" class="pk" aria-pressed="' + (S.pickSel === p.id) + '" data-act="pick" data-v="' + p.id + '"><time>' + esc(p.time) + '</time><b>' + esc(p.title) + (r.playable ? '<em>끝까지</em>' : '') + '</b><span>' + icon('i-arrow-r') + esc(r.name) + '</span></button>';
    }).join('');
    var grid = D.routes.map(function (r) {
      return '<button type="button" class="rt" aria-pressed="' + (sel.id === r.id) + '" data-act="selRoute" data-v="' + r.id + '">' + face(r.who) + '<b>' + esc(r.name) + '</b>' + (r.playable ? '<small>끝까지 플레이</small>' : '<small class="pv">미리 보기</small>') + '</button>';
    }).join('');
    var lead = sel.lineup ? '면접관 세 명 · ' + sel.lineup.map(castName).join(' · ') : castName(sel.who) + ' · ' + sel.role;
    app.innerHTML = frame({ tab: 'routes' },
      '<div class="pad" style="padding-top:14px"><p class="kick">Route select</p><h1 style="margin-top:6px;font:700 24px/1.25 var(--f-story)">루트 고르기</h1><p class="lead" style="margin-top:2px">자리를 고르면 상대역 · 첫 대사 · 보는 것 세 가지가 바뀌어요.</p>' +
      '<div class="rdetail" style="margin-top:12px"><div class="rdetail-scene"><img class="stage-bg ' + (sel.tint || '') + '" src="assets/bg/bg_' + sel.bg + '.jpg" alt=""><div class="sprite" aria-hidden="true"><img class="on" src="' + spriteSrc(sel.who, 'base') + '" alt=""></div><div class="stage-shade"></div>' +
      '<span class="badge chip ' + (sel.playable ? 'play' : '') + '">' + (sel.playable ? icon('i-play') + '끝까지 플레이' : icon('i-eye') + '첫 장면 미리 보기') + '</span></div>' +
      '<div class="dlg"><div class="plate"><b>' + esc(castName(sel.who)) + '</b><small>' + esc(sel.role) + ' · AI 배역</small></div><p class="dlg-text">' + esc(personal(sel.first)) + '</p></div>' +
      '<div class="rdetail-b"><div class="meta"><b style="font:700 16px/1.3 var(--f-story)">' + esc(sel.name) + ' 루트</b>' + aiLabel() + '</div>' +
      '<p style="margin-top:3px;font-size:12.5px;line-height:1.5;color:var(--mist)">' + esc(sel.place) + ' · ' + esc(sel.when) + '<br>' + esc(lead) + '</p>' +
      '<ol class="points">' + sel.points.map(function (p, i) { return '<li><em>' + (i + 1) + '</em>' + esc(p) + '</li>'; }).join('') + '</ol>' +
      '<div class="btn-row"><a class="btn line sm" href="#/prep/' + (sel.from || 'e4') + '"' + (sel.from ? '' : ' data-act="noPrep"') + '>만남 전 준비</a><a class="btn gold sm" href="#/scene/' + sel.id + '" data-act="startRoute" data-v="' + sel.id + '">' + (sel.playable ? '루트 시작' : '첫 장면 보기') + icon('i-play') + '</a></div></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>내 일정에서 고르기</h2><p>캘린더 연결 · 예시</p></div><div class="picks">' + picks + '</div></section>' +
      '<section class="sec"><div class="sec-h"><h2>모든 루트</h2><p>6가지 자리</p></div><div class="route-grid">' + grid + '</div>' +
      '<p class="foot-note" style="margin-top:10px">상대역 그림 · 목소리는 같은 AI 가상 인물이 배역만 바꿔요(예: 강도현 → 거래처 팀장). 예시에서는 면접 · 소개팅 루트만 끝까지 열려 있어요.</p></section>' +
      '<section class="sec"><div class="sec-h"><h2>프리미엄 루트</h2><a class="more" href="#/premium">이용 등급' + icon('i-chev-r') + '</a></div><div style="display:grid;gap:8px">' + D.premium.routes.map(function (p) {
        return '<a class="locked" href="#/premium">' + face(p.who) + '<div><b>' + esc(p.name) + '</b><p>' + esc(p.desc) + '</p></div>' + icon('i-lock') + '</a>'; }).join('') + '</div></section>' +
      '</div>');
  }

  /* ── 장면 ────────────────────────────────────────── */
  var SC = null;
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function stopTimers() {
    timers.forEach(clearTimeout); timers = [];
    if (SC && SC.typing) { clearInterval(SC.typing.t); SC.typing = null; }
    clearAuto();
  }
  function clearAuto() { if (SC && SC.autoT) { clearTimeout(SC.autoT); SC.autoT = null; } }
  function newRun() { return { i: 0, phase: null, aff: null, picks: {}, log: [], logged: -1, vis: null, last: null, done: false }; }
  function heartHTML(gid) {
    return '<div class="heart" id="heart" role="group" aria-label="상대의 마음"><div class="ring"><svg viewBox="0 0 46 46" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2B095"/><stop offset="1" stop-color="#E5C68E"/></linearGradient></defs>' +
      '<circle class="bg" cx="23" cy="23" r="19"/><circle class="fg" cx="23" cy="23" r="19" stroke="url(#' + gid + ')" stroke-dasharray="119.38" stroke-dashoffset="119.38"/></svg><b id="ringN">0</b></div>' +
      '<div class="heart-c"><p>상대의 마음</p>' + D.heart.map(function (f) { return '<div class="facet" data-f="' + f.key + '"><span>' + f.ko + '</span><i><span></span></i><em>0</em></div>'; }).join('') + '</div></div>';
  }
  function setHeart(aff, prev) {
    var h = document.getElementById('heart'); if (!h) return;
    var t = mean(aff);
    h.querySelector('.fg').setAttribute('stroke-dashoffset', (119.38 * (1 - t / 100)).toFixed(2));
    h.querySelector('#ringN').textContent = aff ? t : '–';
    h.setAttribute('aria-label', '상대의 마음 ' + (aff ? t : 0) + ' — ' + D.heart.map(function (f) { return f.ko + ' ' + (aff ? aff[f.key] : 0); }).join(', '));
    D.heart.forEach(function (f) {
      var row = h.querySelector('[data-f="' + f.key + '"]'), v = aff ? aff[f.key] : 0;
      row.querySelector('i span').style.setProperty('--v', v + '%');
      row.querySelector('em').textContent = aff ? v : '–';
      row.classList.toggle('up', !!(prev && aff && v > prev[f.key]));
    });
  }
  function dlgHTML() {
    return '<div class="dlg" id="dlg"><div class="plate" id="plate" hidden><b></b><small></small></div>' +
      '<button type="button" class="dlg-text" id="dlgText" data-act="next" aria-describedby="dlgHint"><span class="dir" id="dlgDir" hidden></span><span id="dlgSay"></span><svg class="dlg-next i" id="dlgNext" aria-hidden="true"><use href="#i-next"/></svg></button><span class="sr-only" id="dlgHint">누르면 다음 대사</span>' +
      '<div class="dlg-ctrl"><button type="button" class="ctrl" data-act="log" aria-label="대사 기록 LOG">' + icon('i-log') + 'LOG</button>' +
      '<button type="button" class="ctrl" data-act="auto" id="autoBtn" aria-pressed="' + (!!S.settings.auto) + '" aria-label="자동 진행 AUTO">' + icon('i-auto') + 'AUTO</button>' +
      '<button type="button" class="ctrl" data-act="skip" id="skipBtn" aria-label="다음 선택지까지 건너뛰기 SKIP">' + icon('i-skip') + 'SKIP</button>' +
      '<span style="margin-left:auto;padding-right:8px">' + aiLabel() + '</span></div></div>';
  }
  function stageHTML(r, preview) {
    var lead = r.who;
    return '<section class="stage" id="stage"><img class="stage-bg ' + (r.tint || '') + '" src="assets/bg/bg_' + r.bg + '.jpg" alt="">' +
      '<div class="sprite" id="sprite" aria-hidden="true"><img class="off" src="' + spriteSrc(lead, 'base') + '" alt=""><img class="off" src="' + spriteSrc(lead, 'base') + '" alt=""></div><div class="stage-shade"></div>' +
      (preview ? '' : '<button type="button" class="tap-stage" data-act="next" tabindex="-1" aria-hidden="true"></button>') +
      '<div class="top-l"><a class="glass-btn" href="#/routes" aria-label="루트 고르기로 나가기">' + icon('i-close') + '</a><div class="route-chip"><b>' + esc(r.short || r.name) + ' 루트</b><span id="prog">' + (preview ? '미리 보기' : '') + '</span></div></div>' +
      heartHTML('hg-' + r.id) + '<div class="deltas" id="deltas"></div>' +
      '<div class="bottom" id="bottom"><div id="mid" style="display:grid;gap:8px"></div>' + dlgHTML() + '</div><div id="locWrap"></div></section>';
  }

  function scene(id) {
    var r = routeById(id);
    if (!r) { go('#/routes'); return; }
    if (!r.playable) { scenePreview(r); return; }
    var run = S.runs[id];
    if (!run || run.done) { run = S.runs[id] = newRun(); }
    SC = { id: id, r: r, script: D.scripts[id], run: run, typing: null, spr: 0, prev: null };
    app.innerHTML = stageHTML(r, false);
    if (run.phase === null) { enter(true); } else { paint(true); }
  }
  function node() { return SC.script[SC.run.i]; }
  function variant(n) { if (!n.good) return { face: n.face, text: n.text }; var k = endKind(SC.run.picks); var v = n[k]; return typeof v === 'string' ? { text: v } : v; }
  function log(who, text) { SC.run.log.push({ who: who, text: text }); if (SC.run.log.length > 80) SC.run.log.shift(); }
  function enter(first) {
    var run = SC.run, n = node();
    if (!n || n.t === 'end') { finish(); return; }
    SC.prev = copyA(run.aff);
    if (n.t === 'loc') { run.phase = 'loc'; run.vis = null; }
    else if (n.t === 'nar') { run.phase = 'line'; if (n.show) run.vis = { who: n.show, face: 'base' }; if (run.logged < run.i) { log('nar', variant(n).text); run.logged = run.i; } }
    else if (n.t === 'say') { var v = variant(n); run.phase = 'line'; run.vis = { who: n.who, face: v.face || 'base' }; if (run.logged < run.i) { log(n.who, v.text); run.logged = run.i; } }
    else if (n.t === 'first') { applyFirst(n); }
    else if (n.t === 'choice') { run.phase = 'choice'; run.vis = { who: n.who, face: 'base' }; }
    save(); paint(false);
    void first;
  }
  function applyFirst(n) {
    var run = SC.run, setId = outfitFor(SC.id), fr = D.firstReact[SC.id][setId], b = baseline();
    SC.prev = { trust: 0, ease: 0, memory: 0 };
    run.aff = addD(b, fr.d);
    run.vis = { who: n.who, face: fr.face };
    run.last = { kind: 'first', who: n.who, face: fr.face, text: fr.text, d: fr.d, grade: fr.grade, tip: fr.tip, setId: setId, base: b };
    run.phase = 'result';
    if (run.logged < run.i) { log(n.who, fr.text); run.logged = run.i; }
  }
  function advance() {
    if (!SC) return;
    if (SC.typing) { finishTyping(); return; }
    var run = SC.run;
    if (run.phase === 'choice') return;
    run.i++; run.last = null;
    enter(false);
  }
  function pick(k, custom) {
    var run = SC.run, n = node(); if (!n || n.t !== 'choice' || run.phase !== 'choice') return;
    var o = find(n.opts, function (x) { return x.k === k; }); if (!o) return;
    stopTimers();
    SC.prev = copyA(run.aff);
    run.aff = addD(run.aff, o.d);
    run.picks[n.id] = { k: o.k, grade: o.grade, custom: custom || null };
    run.last = { kind: 'choice', who: n.who, face: o.react.face, text: o.react.text, d: o.d, grade: o.grade, tip: o.tip, k: o.k, point: n.point };
    run.vis = { who: n.who, face: o.react.face };
    log('me', (o.dir && !custom ? '(' + o.dir + ') ' : '') + personal(custom || o.text));
    log(n.who, o.react.text);
    run.logged = run.i;
    if (o.grade === 'best' && !find(S.moments, function (m) { return m.route === SC.id && m.id === n.id; })) {
      S.moments.push({ route: SC.id, id: n.id, point: n.point, text: custom || o.text, react: o.react.text, who: n.who });
    }
    run.phase = 'result';
    save(); paint(false);
  }
  function skip() {
    if (!SC) return;
    finishTyping();
    var run = SC.run, guard = 0;
    if (run.phase === 'choice') return;
    while (guard++ < 60) {
      run.i++; run.last = null;
      var n = node();
      if (!n || n.t === 'end') { finish(); return; }
      if (n.t === 'choice') { run.phase = 'choice'; run.vis = { who: n.who, face: 'base' }; break; }
      if (n.t === 'first') { applyFirst(n); continue; }
      if (n.t === 'nar') { if (n.show) run.vis = { who: n.show, face: 'base' }; if (run.logged < run.i) { log('nar', variant(n).text); run.logged = run.i; } }
      if (n.t === 'say') { var v = variant(n); run.vis = { who: n.who, face: v.face || 'base' }; if (run.logged < run.i) { log(n.who, v.text); run.logged = run.i; } }
    }
    SC.prev = null;
    save(); paint(true);
  }
  function finish() {
    var run = SC.run, kind = endKind(run.picks);
    S.results[SC.id] = { kind: kind, aff: copyA(run.aff), picks: run.picks, setId: outfitFor(SC.id), at: D.today.label };
    S.endRes = S.endRes || {};
    S.endRes[SC.id + '-' + kind] = S.results[SC.id];
    S.endings[SC.id + '-' + kind] = true;
    S.plays = (S.plays || 0) + 1;
    run.done = true;
    save();
    go('#/ending/' + SC.id);
  }

  /* 글자 한 자씩 */
  function typeText(el, text, instant, done) {
    if (SC && SC.typing) { clearInterval(SC.typing.t); SC.typing = null; }
    if (instant || RM() || S.settings.speed === 'instant') { el.textContent = text; if (done) done(); return; }
    var i = 0, step = S.settings.speed === 'fast' ? 3 : 1;
    el.textContent = '';
    var t = setInterval(function () {
      i += step; el.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(t); if (SC) SC.typing = null; if (done) done(); }
    }, 26);
    SC.typing = { t: t, el: el, text: text, done: done };
  }
  function finishTyping() { if (!SC || !SC.typing) return; var ty = SC.typing; clearInterval(ty.t); SC.typing = null; ty.el.textContent = ty.text; if (ty.done) ty.done(); }

  function showSprite(vis, hop) {
    var box = document.getElementById('sprite'); if (!box) return;
    var imgs = box.querySelectorAll('img');
    if (!vis) { imgs[0].className = 'off'; imgs[1].className = 'off'; return; }
    var src = spriteSrc(vis.who, vis.face);
    var cur = imgs[SC.spr];
    if (cur.className === 'on' && cur.getAttribute('src') === src) { if (hop) doHop(box); return; }
    var nxt = cur.className === 'on' ? imgs[1 - SC.spr] : cur;
    var swap = function () { if (nxt !== cur) cur.className = 'off'; nxt.className = 'on'; SC.spr = nxt === imgs[0] ? 0 : 1; if (hop) doHop(box); };
    if (nxt.getAttribute('src') === src && nxt.complete) { swap(); return; }
    nxt.onload = function () { nxt.onload = null; swap(); };
    nxt.onerror = function () { nxt.onerror = null; swap(); };
    nxt.setAttribute('src', src);
    if (nxt.complete) { nxt.onload = null; swap(); }
  }
  function doHop(box) { if (RM()) return; box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop'); later(function () { box.classList.remove('hop'); }, 320); }

  function progText() {
    var run = SC.run, n = node(), done = Object.keys(run.picks).length;
    if (!n) return '';
    if (run.phase === 'loc') return '시작';
    if (n.t === 'first') return '첫인상';
    if (run.phase === 'choice') return '장면 ' + (done + 1) + ' / 3';
    if (run.phase === 'result' && run.last && run.last.kind === 'choice') return '장면 ' + done + ' / 3 · 반응';
    return done >= 3 ? '마무리' : '장면 ' + Math.min(3, done + 1) + ' / 3';
  }

  function paint(resume) {
    var run = SC.run, n = node(); if (!n) return;
    var ph = run.phase;
    clearAuto();
    document.getElementById('prog').textContent = progText();
    // 상대의 마음
    var prev = SC.prev;
    if (!resume && prev && run.aff && (ph === 'result')) {
      setHeart(prev, null);
      later(function () { setHeart(run.aff, prev); var h = document.getElementById('heart'); if (h && !RM()) { h.classList.remove('pulse'); void h.offsetWidth; h.classList.add('pulse'); } }, 40);
    } else { setHeart(run.aff, null); }
    // 그림
    showSprite(run.vis, ph === 'result' && run.last && run.last.grade === 'best' && !resume);
    // 변화 칩
    var dl = document.getElementById('deltas');
    if (ph === 'result' && run.last) {
      dl.innerHTML = deltaChips(run.last.d, run.last.kind === 'first' ? '첫인상 · ' + D.sets[run.last.setId].name : null);
    } else dl.innerHTML = '';
    // 가운데(선택지 · 원장님 팁)
    var mid = document.getElementById('mid');
    if (ph === 'choice') {
      mid.innerHTML = '<div class="choices" role="group" aria-label="선택지"><p class="choices-h">' + icon('i-spark') + '선택 · 보는 것 「' + esc(n.point) + '」<span>세 가지 중 하나</span></p>' +
        n.opts.map(function (o, i) {
          return '<button type="button" class="choice" data-act="choose" data-v="' + o.k + '"><span class="n">' + (i + 1) + '</span>' + (o.dir ? '<span class="dir">(' + esc(o.dir) + ')</span>' : '') + esc(personal(o.text)) + '</button>';
        }).join('') +
        '<button type="button" class="speak-btn" data-act="speak">' + icon('i-mic') + '직접 말하기 <small>AI가 판단 · 예시</small></button></div>';
    } else if (ph === 'result' && run.last) {
      var L = run.last;
      var extra = L.kind === 'first' ? '<p style="margin-top:6px;font:500 12px/1.5 var(--f-ui);color:var(--ink-2)">시작 눈금 = 나의 첫인상 카드(' + L.base.trust + ' · ' + L.base.ease + ' · ' + L.base.memory + ') + 오늘의 옷차림</p>' : '';
      mid.innerHTML = '<aside class="tip on-light" aria-label="원장님 팁">' + mentorFace(L.grade === 'best' ? 'cheer' : 'explain') +
        '<div><p class="tip-h">원장님 팁 ' + gradeHTML(L.grade) + '</p><p>' + esc(personal(L.tip)) + '</p>' + extra + '<div class="lbl">' + sian() + aiLabel() + '</div></div></aside>';
    } else mid.innerHTML = '';
    // 대화창
    var plate = document.getElementById('plate'), tx = document.getElementById('dlgText'), say = document.getElementById('dlgSay'), dir = document.getElementById('dlgDir'), nx = document.getElementById('dlgNext');
    var dlg = document.getElementById('dlg');
    dlg.style.visibility = ph === 'loc' ? 'hidden' : '';
    var who = null, text = '', nar = false;
    if (ph === 'line' && n.t === 'nar') { nar = true; text = variant(n).text; }
    else if (ph === 'line' && n.t === 'say') { who = n.who; text = variant(n).text; }
    else if (ph === 'choice') { who = n.who; text = (n.qAlt && !(run.picks[n.qAlt.unless[0]] && run.picks[n.qAlt.unless[0]].k === n.qAlt.unless[1])) ? n.qAlt.text : n.q; }
    else if (ph === 'result' && run.last) { who = run.last.who; text = run.last.text; }
    text = personal(text);
    if (who) { plate.hidden = false; plate.querySelector('b').textContent = castName(who); plate.querySelector('small').textContent = roleOf(SC.id, who) + ' · AI 배역'; } else plate.hidden = true;
    tx.classList.toggle('nar', nar);
    dir.hidden = true;
    tx.disabled = ph === 'choice';
    nx.style.display = 'none';
    var afterType = function () {
      nx.style.display = ph === 'choice' ? 'none' : '';
      if (S.settings.auto && ph !== 'choice' && ph !== 'loc' && SC) {
        var wait = ph === 'result' ? 2600 + (run.last && run.last.tip ? run.last.tip.length * 28 : 0) : 1300 + text.length * 32;
        clearAuto();
        SC.autoT = setTimeout(function () { if (SC) SC.autoT = null; if (SC && !document.querySelector('.sheet-wrap')) advance(); }, wait);
      }
    };
    if (ph !== 'loc') {
      announce((who ? castName(who) + ': ' : '') + text);
      typeText(say, text, resume, afterType);
    }
    // 장소 카드
    var lw = document.getElementById('locWrap');
    if (ph === 'loc') {
      lw.innerHTML = '<button type="button" class="loc" data-act="next"><span class="loc-in"><span class="kick">' + esc(n.kicker) + '</span><span class="rule"></span><h2>' + esc(n.title) + '</h2><p>' + esc(n.sub) + '</p><span class="rule"></span><small>눌러서 시작</small></span></button>';
      announce(n.title + ' — ' + n.sub);
    } else lw.innerHTML = '';
    var ab = document.getElementById('autoBtn'); if (ab) ab.setAttribute('aria-pressed', String(!!S.settings.auto));
    var sb = document.getElementById('skipBtn'); if (sb) sb.disabled = ph === 'choice';
  }

  /* 미리 보기 루트: 첫 장면 · 상대역 · 첫 대사 · 보는 것 3가지 */
  function scenePreview(r) {
    SC = { id: r.id, r: r, script: [], run: newRun(), typing: null, spr: 0, prev: null, preview: true };
    app.innerHTML = stageHTML(r, true);
    var setId = outfitFor(r.id), fr = D.firstReact[r.id][setId];
    setHeart(addD(baseline(), fr.d), null);
    showSprite({ who: r.who, face: 'base' }, false);
    document.getElementById('mid').innerHTML = '<div class="preview on-light"><h3>이 루트에서 보는 것</h3><ol>' + r.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' +
      '<p class="notice">' + icon('i-info') + '<span>예시에서는 면접 · 소개팅 루트만 끝까지 열려 있어요. 이 루트는 상대역 · 첫 대사 · 보는 것까지 보여 드려요.</span></p>' +
      '<div class="btn-row"><a class="btn gold sm" href="#/scene/interview" data-act="startRoute" data-v="interview">면접 루트</a><a class="btn gold sm" href="#/scene/first" data-act="startRoute" data-v="first">소개팅 루트</a><a class="btn line sm" href="#/routes">루트 고르기</a></div></div>';
    var plate = document.getElementById('plate'); plate.hidden = false;
    plate.querySelector('b').textContent = castName(r.who); plate.querySelector('small').textContent = r.role + ' · AI 배역';
    var tx = document.getElementById('dlgText'); tx.disabled = true;
    document.getElementById('dlgNext').style.display = 'none';
    document.getElementById('prog').textContent = '미리 보기 · ' + r.when;
    var sb = document.getElementById('skipBtn'); if (sb) sb.disabled = true;
    var ab = document.getElementById('autoBtn'); if (ab) ab.disabled = true;
    SC.run.log = [{ who: 'nar', text: r.place + ' · ' + r.when }, { who: r.who, text: r.first }];
    announce(castName(r.who) + ': ' + r.first);
    typeText(document.getElementById('dlgSay'), personal(r.first), false, null);
  }

  /* 대사 기록 · 직접 말하기 시트 */
  function openSheet(titleText, body, cls) {
    closeSheet();
    var w = document.createElement('div'); w.className = 'sheet-wrap'; w.setAttribute('data-act', 'sheetBg');
    w.innerHTML = '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(titleText) + '"><div class="sheet-h"><h2>' + esc(titleText) + '</h2><button type="button" class="icon-btn" data-act="closeSheet" aria-label="닫기">' + icon('i-close') + '</button></div><div class="sheet-b">' + body + '</div></div>';
    document.getElementById('screen').appendChild(w);
    var f = w.querySelector('textarea, .sheet-h .icon-btn'); if (f) f.focus();
  }
  function closeSheet() { var w = document.querySelector('.sheet-wrap'); if (w) w.remove(); }
  function openLog() {
    if (!SC) return;
    var items = SC.run.log.map(function (l) {
      var nm = l.who === 'me' ? me() : l.who === 'nar' ? '지문' : castName(l.who);
      return '<li class="' + (l.who === 'me' ? 'is-me' : l.who === 'nar' ? 'is-nar' : '') + '"><b>' + esc(nm) + '</b><p>' + esc(personal(l.text)) + '</p></li>';
    }).join('');
    openSheet('대사 기록 · LOG', '<ul class="log">' + (items || '<li><p>아직 대사가 없어요.</p></li>') + '</ul>');
    var b = document.querySelector('.sheet-b'); if (b) b.scrollTop = b.scrollHeight;
  }
  function openSpeak() {
    if (!SC || SC.run.phase !== 'choice') return;
    var n = node(), J = D.speakJudge[n.id];
    var q = (n.qAlt && !(SC.run.picks[n.qAlt.unless[0]] && SC.run.picks[n.qAlt.unless[0]].k === n.qAlt.unless[1])) ? n.qAlt.text : n.q;
    openSheet('직접 말하기',
      '<div class="speak-q"><b>' + esc(castName(n.who)) + ' · 보는 것 「' + esc(n.point) + '」</b>' + esc(personal(q)) + '</div>' +
      '<label class="field"><span>내 대답 (말하면 글자로 바뀌어요 · 예시)</span><textarea id="speakText" placeholder="여기에 적거나 마이크를 눌러 보세요"></textarea></label>' +
      '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn line sm" data-act="mic" id="micBtn">' + icon('i-mic') + '마이크(예시)</button><button type="button" class="btn gold sm" data-act="judge">AI에게 판단 맡기기</button></div>' +
      '<div id="judgeBox"></div>' +
      '<p class="foot-note" style="margin-top:12px">AI 판단은 예시예요. 실제 서비스에서는 말의 내용 · 속도 · 표정을 함께 보고, 기준은 원장님이 감수해요.</p>');
  }
  function judge() {
    var n = node(), J = D.speakJudge[n.id], ta = document.getElementById('speakText'); if (!ta) return;
    var text = ta.value.trim();
    var box = document.getElementById('judgeBox');
    if (!text) { box.innerHTML = '<div class="judge"><b>먼저 한 문장 적어 주세요</b><p>마이크(예시)를 누르면 예시 대답이 들어가요.</p></div>'; return; }
    var res = null;
    for (var i = 0; i < J.rules.length; i++) { if (J.rules[i][0].test(text)) { res = [J.rules[i][1], J.rules[i][2]]; break; } }
    if (!res && J.long && text.length > 60) res = J.long;
    if (!res) res = J.fallback;
    var o = find(n.opts, function (x) { return x.k === res[0]; }), idx = findIndex(n.opts, function (x) { return x.k === res[0]; });
    box.innerHTML = '<div class="judge"><b>AI 판단 · 예시 — 선택지 ' + (idx + 1) + '번과 가까워요</b><p>' + esc(res[1]) + '. 이 답으로 진행하면 ' + D.heart.map(function (f) { var v = o.d[f.key]; return v ? f.ko + ' ' + sign(v) : ''; }).filter(Boolean).join(' · ') + '</p>' +
      '<button type="button" class="btn gold block sm" style="margin-top:10px" data-act="useSpoken" data-v="' + o.k + '">이 답으로 진행</button></div>';
  }

  /* ── 엔딩 · 원장님 리뷰 ────────────────────────────── */
  function idealResult(id) {
    var r = routeById(id), aff = addD(baseline(), D.firstReact[id][r.rec].d), picks = {};
    D.scripts[id].forEach(function (n) { if (n.t === 'choice') { var o = n.opts[0]; aff = addD(aff, o.d); picks[n.id] = { k: o.k, grade: o.grade }; } });
    return { kind: endKind(picks), aff: aff, picks: picks, setId: r.rec, demo: true };
  }
  function ending(id, want) {
    var r = routeById(id);
    if (!r || !r.playable) { id = 'interview'; r = routeById(id); }
    var res = (want && S.endRes && S.endRes[id + '-' + want]) || S.results[id] || idealResult(id);
    var E = D.endings[id], k = res.kind, e = E[k];
    var lead = id === 'interview' ? 'warm' : r.who;
    var total = mean(res.aff);
    var choices = D.scripts[id].filter(function (n) { return n.t === 'choice'; });
    var replay = choices.map(function (n) {
      var p = res.picks[n.id] || { k: 'A', grade: 'best' }, o = find(n.opts, function (x) { return x.k === p.k; });
      var mk = { best: 'm-best', ok: 'm-ok', miss: 'm-miss' }[o.grade];
      return '<li><span class="mk ' + o.grade + '">' + icon(mk) + '</span><div><b>' + esc(n.point) + ' · ' + esc(castName(n.who)) + '</b><p>「' + esc(personal(p.custom || o.text)) + '」</p>' +
        '<p style="font-size:13px;color:var(--mist);margin-top:2px">→ ' + esc(o.react.text) + '</p>' +
        '<button type="button" class="re" data-act="replay" data-r="' + id + '" data-v="' + n.id + '">' + icon('i-replay') + '이 장면 다시 하기</button></div></li>';
    }).join('');
    var facets = D.heart.map(function (f) { return '<div class="facet"><span>' + f.ko + '</span><i><span style="--v:' + res.aff[f.key] + '%"></span></i><em>' + res.aff[f.key] + '</em></div>'; }).join('');
    var bars = D.heart.map(function (f) { return '<div class="bar-row"><b>' + f.a + '<small>' + f.ko + '</small></b><i><span style="--v:' + res.aff[f.key] + '%"></span></i><em>' + res.aff[f.key] + '</em></div>'; }).join('');
    var off = (238.76 * (1 - total / 100)).toFixed(2);
    app.innerHTML = frame({ tab: false, back: '#/routes', title: '엔딩 · 원장님 리뷰' },
      '<section class="end-cg"><img class="stage-bg ' + (r.tint || '') + '" src="assets/bg/bg_' + r.bg + '.jpg" alt=""><div class="sprite" aria-hidden="true"><img class="on" src="' + spriteSrc(lead, k === 'good' ? 'smile' : 'base') + '" alt=""></div><div class="stage-shade"></div><span class="frame"></span>' +
      '<div class="end-title"><p class="kick">' + (k === 'good' ? 'Good end' : 'Normal end') + '</p><h1>' + esc(e.title) + '</h1><p>' + esc(personal(e.line)) + '</p>' +
      '<span class="chip gold">' + (res.demo ? icon('i-eye') + '예시 엔딩 미리 보기 · 직접 하면 내 선택으로 바뀌어요' : icon('i-album') + esc(r.name) + ' 루트 · 앨범에 모았어요') + '</span></div></section>' +
      '<div class="pad">' +
      '<div class="card three-a" style="margin-top:6px;padding:16px"><div class="final" style="padding:0">' +
      '<div class="ring"><svg viewBox="0 0 92 92" aria-hidden="true"><defs><linearGradient id="hg-end" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2B095"/><stop offset="1" stop-color="#E5C68E"/></linearGradient></defs><circle class="bg" cx="46" cy="46" r="38"/><circle class="fg" cx="46" cy="46" r="38" stroke="url(#hg-end)" stroke-dasharray="238.76" stroke-dashoffset="' + off + '"/></svg><b>' + total + '<small>종합</small></b></div>' +
      '<div><h3>상대의 마음 → 3A 눈금</h3><p style="margin-top:3px;font-size:12.5px;line-height:1.5;color:var(--mist)">신뢰 · 편안함 · 기억이 그대로 Appearance · Attitude · Affect가 돼요</p></div></div>' +
      '<div class="bars" style="margin-top:14px">' + bars + '</div>' +
      '<p class="sentence">' + icon('i-info') + '<span>외모 점수가 아니라 준비와 태도의 눈금이에요. 옷차림의 격식 · 말의 내용 · 시선 · 마무리로만 오르내려요.</span></p>' + '<p class="map">' + D.heart.map(function (f) { return f.ko + ' = ' + f.a + '(' + f.note + ')'; }).join(' · ') + '</p></div>' +
      '<div class="card review on-light" style="margin-top:12px">' + mentorFace(k === 'good' ? 'cheer' : 'explain') + '<div><h3>원장님 리뷰</h3><p>' + esc(personal(E.review[k])) + '</p><div class="lbl">' + sian() + aiLabel() + '</div></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>다시 볼 장면</h2><p>눌러서 그 장면부터</p></div><div class="card pad-c" style="padding-top:4px;padding-bottom:4px"><ul class="replay">' + replay + '</ul></div></section>' +
      '<section class="sec"><div class="sec-h"><h2>다음 선택 팁</h2>' + aiLabel() + '</div><ol class="next-tips card pad-c">' + E.next.map(function (t, i) { return '<li><em>' + (i + 1) + '</em>' + esc(t) + '</li>'; }).join('') + '</ol></section>' +
      '<div style="display:grid;gap:8px;margin-top:18px"><button type="button" class="btn gold block" data-act="restart" data-v="' + id + '">' + icon('i-replay') + '처음부터 다시 · 다른 엔딩 보기</button>' +
      '<div class="btn-row"><a class="btn line" href="#/album">앨범</a><a class="btn line" href="#/routes">다른 루트</a></div>' +
      '<a class="btn line block" href="#/coach">이 리뷰를 붙여 원장님과 1:1</a></div>' +
      '</div>');
  }
  function replayFrom(rid, cid) {
    var script = D.scripts[rid], idx = findIndex(script, function (n) { return n.id === cid; }); if (idx < 0) return;
    var res = S.results[rid] || idealResult(rid);
    var run = newRun();
    var fi = findIndex(script, function (n) { return n.t === 'first'; });
    var fr = D.firstReact[rid][outfitFor(rid)];
    run.aff = addD(baseline(), fr.d);
    for (var i = fi + 1; i < idx; i++) {
      var n = script[i];
      if (n.t === 'choice') { var p = res.picks[n.id] || { k: 'A' }; var o = find(n.opts, function (x) { return x.k === p.k; }); run.aff = addD(run.aff, o.d); run.picks[n.id] = { k: o.k, grade: o.grade, custom: p.custom || null }; }
    }
    run.i = idx; run.phase = 'choice'; run.vis = { who: script[idx].who, face: 'base' }; run.logged = idx;
    run.log = [{ who: 'nar', text: '다시 보기 — 「' + script[idx].point + '」 장면부터' }];
    S.runs[rid] = run; save(); go('#/scene/' + rid);
  }

  /* ── 앨범 · 엔딩 수집 ──────────────────────────────── */
  function cgTile(rid, k) {
    var r = routeById(rid), got = S.endings[rid + '-' + k], E = D.endings[rid][k];
    var lead = rid === 'interview' ? 'warm' : r.who;
    if (!got) {
      return '<div class="cg lock" role="img" aria-label="' + esc(r.name) + ' ' + (k === 'good' ? '굿' : '노멀') + ' 엔딩 · 아직 모으지 않음"><span class="q">?</span><div class="cg-cap"><p class="kick">' + (k === 'good' ? 'Good end' : 'Normal end') + '</p><b>' + esc(r.name) + ' 루트</b><span>' + (k === 'good' ? '좋은 선택 두 번 이상이면' : '좋은 선택 한 번 이하면') + '</span></div></div>';
    }
    return '<a class="cg" href="#/ending/' + rid + '/' + k + '"><img class="stage-bg ' + (r.tint || '') + '" src="assets/bg/bg_' + r.bg + '.jpg" alt=""><span class="sprite" aria-hidden="true"><img class="on" src="' + spriteSrc(lead, k === 'good' ? 'smile' : 'base') + '" alt=""></span><span class="stage-shade"></span><span class="frame"></span>' +
      '<span class="cg-cap"><span class="kick">' + (k === 'good' ? 'Good end' : 'Normal end') + '</span><b>' + esc(E.title) + '</b><span>' + esc(r.name) + ' 루트</span></span></a>';
  }
  function album() {
    var n = Object.keys(S.endings).length;
    var days = [['월', 7], ['화', 8], ['수', 9], ['목', 10], ['금', 11], ['토', 12], ['일', 13]];
    var played = S.plays > 0;
    var week = days.map(function (d) { var on = d[1] < 10 || (d[1] === 10 && played); return '<li class="' + (on ? 'on' : '') + (d[1] === 10 ? ' today' : '') + '"><i>' + icon('i-check') + '</i>' + d[0] + ' ' + d[1] + '</li>'; }).join('');
    var locked = D.routes.filter(function (r) { return !r.playable; });
    var moments = S.moments.slice(-6).reverse().map(function (m) {
      var r = routeById(m.route);
      return '<li>' + icon('i-quote') + '<div><p>「' + esc(personal(m.text)) + '」</p><span>' + esc(r.name) + ' 루트 · ' + esc(m.point) + ' · ' + esc(castName(m.who)) + ': ' + esc(m.react) + '</span></div></li>';
    }).join('');
    app.innerHTML = frame({ tab: 'album' },
      '<div class="pad" style="padding-top:14px"><p class="kick">Album · Endings</p><h1 style="margin-top:6px;font:700 24px/1.25 var(--f-story)">앨범 · 엔딩 수집</h1><p class="lead" style="margin-top:4px">외모가 아니라 몇 번 만나고 연습했는지의 기록이에요.</p>' +
      '<div class="stats" style="margin-top:14px"><div class="stat"><b>' + n + '<small> / 12</small></b><span>모은 엔딩</span></div><div class="stat"><b>' + S.moments.length + '</b><span>명장면</span></div><div class="stat"><b>' + (played ? D.today.streak : D.today.streak - 1) + '<small>일</small></b><span>이어서 만남</span></div></div>' +
      '<div class="card pad-c" style="margin-top:10px"><div class="sec-h" style="margin:0"><h2 style="font-size:16px">이번 주 · 꾸준함의 기록</h2><p>12월 7일 – 13일</p></div><ol class="week">' + week + '</ol></div>' +
      '<section class="sec"><div class="sec-h"><h2>엔딩 갤러리</h2><p>끝까지 열린 루트 2개</p></div><div class="gallery">' + cgTile('interview', 'good') + cgTile('interview', 'normal') + cgTile('first', 'good') + cgTile('first', 'normal') + '</div>' +
      '<div class="card pad-c" style="margin-top:10px"><p style="display:flex;align-items:center;gap:8px;font:700 14px/1.4 var(--f-ui)">' + icon('i-lock') + '엔딩 8개 · 예시에서는 잠겨 있어요</p><div class="opts">' + locked.map(function (r) { return '<a class="opt" href="#/scene/' + r.id + '">' + face(r.who, 'base', 'sm') + esc(r.name) + '</a>'; }).join('') + '</div></div></section>' +
      '<section class="sec"><div class="sec-h"><h2>명장면</h2><p>좋은 선택을 한 순간</p></div><div class="card pad-c" style="padding-top:2px;padding-bottom:2px">' + (moments ? '<ul class="moments">' + moments + '</ul>' : '<p class="lead" style="padding:12px 0">루트에서 좋은 선택을 하면 그 대사가 여기에 모여요.</p>') + '</div></section>' +
      '<p class="foot-note">엔딩은 플레이로만 모여요 · 뽑기(확률형 아이템) 없음. FIT 레벨 대신 앨범이 꾸준함의 기록이 돼요.</p></div>');
  }

  /* ── 원장님의 공략집 ───────────────────────────────── */
  function guide() {
    var G = D.guide, c = G.review.cards[S.book] || G.review.cards[0];
    app.innerHTML = frame({ tab: 'guide' },
      '<div class="pad" style="padding-top:14px"><p class="kick">Strategy guide</p><h1 style="margin-top:6px;font:700 24px/1.25 var(--f-story)">원장님의 공략집</h1>' +
      '<div class="card coach-say" style="margin-top:12px">' + mentorFace('explain') + '<div><p>루트마다 막히는 장면이 있죠. 제 강의를 공략집으로 정리해 뒀어요. 네 모듈과 3A 레슨이에요.</p><div class="lbl">' + sian() + aiLabel() + '</div></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>강의 루트 4모듈</h2><p>누구를 → 하루 스케줄</p></div><ol class="mod card pad-c" style="padding-top:2px;padding-bottom:2px">' + G.route.map(function (m, i) {
        return '<li><em>' + (i + 1) + '</em><div><b>' + esc(m.title) + '</b><span>' + esc(m.lesson) + '</span></div><small class="num">' + m.min + '분</small></li>'; }).join('') + '</ol></section>' +
      '<section class="sec"><div class="sec-h"><h2>3A 레슨</h2><p>원장님 프로그램 원고</p></div><div class="lessons">' + G.threeA.map(function (l) {
        return '<div class="lesson"><p class="kick">' + esc(l.a) + '</p><b>' + esc(l.title) + '</b><span>' + esc(l.desc) + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="sec"><div class="sec-h"><h2>강의 복습 카드</h2><p>' + esc(G.review.title) + '</p></div><div class="card book" aria-live="polite"><p class="kick">Page ' + (S.book + 1) + ' / ' + G.review.cards.length + '</p><h3>' + esc(c.h) + '</h3><p>' + esc(c.p) + '</p>' +
      '<div class="book-nav"><button type="button" class="btn line sm" data-act="book" data-v="-1"' + (S.book === 0 ? ' disabled style="opacity:.45"' : '') + '>' + icon('i-chev-l') + '이전</button><span class="dots" aria-hidden="true">' + G.review.cards.map(function (x, i) { return '<i class="' + (i === S.book ? 'on' : '') + '"></i>'; }).join('') + '</span><button type="button" class="btn line sm" data-act="book" data-v="1"' + (S.book === G.review.cards.length - 1 ? ' disabled style="opacity:.45"' : '') + '>다음' + icon('i-chev-r') + '</button></div></div></section>' +
      '<section class="sec"><div class="sec-h"><h2>오늘의 과제</h2></div><div class="card pad-c" style="font:400 15px/1.65 var(--f-story)">' + esc(G.task) + '</div></section>' +
      '<section class="sec"><a class="row-link" href="#/coach">' + icon('i-chat') + '<div><b>원장님과 1:1</b><span>첫인상 카드 · 엔딩 리뷰를 붙여 신청</span></div>' + icon('i-chev-r') + '</a></section>' +
      '</div>');
  }

  /* ── 원장님과 1:1 ──────────────────────────────────── */
  function coach() {
    var C = S.coach, last = S.results.interview || S.results.first;
    app.innerHTML = frame({ tab: false, back: '#/guide', title: '원장님과 1:1' },
      '<div class="pad" style="padding-top:12px"><div class="card coach-say">' + mentorFace('base') + '<div><p>장면 속에서 막혔던 곳, 직접 만나서 같이 봐요. 첫인상 카드를 붙이면 처음부터 다시 설명하지 않아도 돼요.</p><div class="lbl">' + sian() + '</div></div></div>' +
      '<section class="sec"><div class="sec-h"><h2>프로그램</h2><p>원장님 제안서 문장 그대로</p></div><div role="radiogroup" aria-label="프로그램" style="display:grid;gap:8px">' + D.consulting.map(function (p) {
        return '<button type="button" class="card prog outfit" role="radio" aria-checked="' + (C.program === p.id) + '" data-act="program" data-v="' + p.id + '" style="display:block;min-height:0"><p class="kick">' + esc(p.name) + ' · ' + esc(p.area) + '</p><h3>' + esc(p.kr) + '</h3><p>' + esc(p.desc) + '</p><p class="fmt">' + esc(p.format) + '</p></button>'; }).join('') + '</div></section>' +
      '<section class="sec"><div class="sec-h"><h2>함께 보낼 것</h2></div><div class="card pad-c" style="padding-top:4px;padding-bottom:4px">' +
      '<button type="button" class="toggle" role="switch" aria-checked="' + C.card + '" data-act="coachT" data-v="card"><span><b>나의 첫인상 카드</b><small>3A 기준선 · 퍼스널 컬러 · 목표 인상</small></span><i class="sw"></i></button>' +
      '<button type="button" class="toggle" role="switch" aria-checked="' + C.ending + '" data-act="coachT" data-v="ending"><span><b>최근 엔딩 · 원장님 리뷰</b><small>' + (last ? esc(routeById(S.results.interview ? 'interview' : 'first').name) + ' 루트 · ' + (last.kind === 'good' ? '굿' : '노멀') + ' 엔딩' : '아직 엔딩이 없어요') + '</small></span><i class="sw"></i></button></div></section>' +
      '<section class="sec"><div class="sec-h"><h2>연락 방법</h2></div><div class="opts" role="radiogroup" aria-label="연락 방법">' + D.contacts.map(function (c) {
        return '<button type="button" class="opt" role="radio" aria-checked="' + (C.contact === c) + '" data-act="contact" data-v="' + c + '">' + icon(c === '전화' ? 'i-phone' : c === '이메일' ? 'i-mail' : 'i-chat') + c + '</button>'; }).join('') + '</div>' +
      '<label class="field"><span>남길 말 (선택)</span><textarea data-input="memo" placeholder="예: 면접 루트 첫 문장 장면을 같이 보고 싶어요">' + esc(C.memo) + '</textarea></label></section>' +
      '<button type="button" class="btn gold block" style="margin-top:18px" data-act="apply">' + icon('i-send') + '신청하기 · 예시</button><p class="foot-note">가격은 싣지 않았어요(협의 중). 예시 화면이라 실제로 보내지지 않아요.</p></div>');
  }

  /* ── 프리미엄 루트 ────────────────────────────────── */
  function premium() {
    var P = D.premium;
    app.innerHTML = frame({ tab: false, back: '#/routes', title: '프리미엄 루트' },
      '<div class="pad" style="padding-top:12px"><p class="kick">Premium route · 이용 등급</p><h1 style="margin-top:6px;font:700 22px/1.3 var(--f-story)">더 깊은 장면은 프리미엄 루트에서</h1><p class="lead" style="margin-top:4px">가격은 모두 협의 중이에요.</p>' +
      '<section class="sec" style="margin-top:14px"><div style="display:grid;gap:8px">' + P.routes.map(function (p) {
        return '<div class="locked">' + face(p.who) + '<div><b>' + esc(p.name) + '</b><p>「' + esc(personal(p.line)) + '」</p><p>' + esc(p.desc) + '</p></div>' + icon('i-lock') + '</div>'; }).join('') + '</div></section>' +
      '<section class="sec"><div style="display:grid;gap:10px">' + P.plans.map(function (p) {
        return '<div class="card plan' + (p.id === 'plus' ? ' hl' : '') + '"><div class="plan-h"><b>' + (p.id === 'plus' ? icon('i-crown') + ' ' : '') + esc(p.name) + '</b><span>' + esc(p.price) + '</span></div><ul>' + p.items.map(function (x) { return '<li>' + icon('i-check') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div>'; }).join('') + '</div></section>' +
      '<p class="no-gacha" style="margin-top:14px">' + icon('i-ban') + '뽑기(확률형 아이템) 없음 · 엔딩과 장면은 플레이로만 모여요</p>' +
      '<button type="button" class="btn gold block" style="margin-top:14px" data-act="premiumAsk">프리미엄 루트 알림 받기 · 예시</button></div>');
  }

  /* ── 마이 ────────────────────────────────────────── */
  function my() {
    var sp = S.settings.speed;
    app.innerHTML = frame({ tab: false, back: '#/home', title: '마이' },
      '<div class="pad" style="padding-top:12px"><a href="#/card" style="display:block">' + cardHTML(true) + '</a>' +
      '<section class="sec"><div class="sec-h"><h2>장면 설정</h2></div><div class="card pad-c" style="padding-top:2px;padding-bottom:2px">' +
      '<div class="setting"><span><b>글자 속도</b><small>대화창에 글자가 나오는 속도</small></span><span class="seg" role="radiogroup" aria-label="글자 속도">' + [['normal', '보통'], ['fast', '빠르게'], ['instant', '바로']].map(function (o) {
        return '<button type="button" role="radio" aria-checked="' + (sp === o[0]) + '" data-act="speed" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span></div>' +
      '<button type="button" class="toggle" role="switch" aria-checked="' + (!!S.settings.auto) + '" data-act="autoSet"><span><b>자동 진행 AUTO</b><small>선택지에서는 멈춰요</small></span><i class="sw"></i></button>' +
      '<div class="setting" style="border-bottom:0"><span><b>동작 줄이기</b><small>' + (RM() ? '켜짐 — 글자가 한 번에, 움직임 없이 나와요' : '기기 설정을 따라요(켜면 글자가 한 번에 나와요)') + '</small></span></div></div></section>' +
      '<section class="sec"><div style="display:grid;gap:8px"><a class="row-link" href="#/profile" data-act="newProfile">' + icon('i-pencil') + '<div><b>프로필 다시 만들기</b><span>주인공 설정 · 3A 질문 세 가지</span></div>' + icon('i-chev-r') + '</a>' +
      '<a class="row-link" href="#/coach">' + icon('i-chat') + '<div><b>원장님과 1:1</b><span>상담 신청</span></div>' + icon('i-chev-r') + '</a>' +
      '<a class="row-link" href="#/premium">' + icon('i-crown') + '<div><b>프리미엄 루트</b><span>이용 등급 · 협의 중</span></div>' + icon('i-chev-r') + '</a></div></section>' +
      '<button type="button" class="btn line block" style="margin-top:18px" data-act="reset">' + icon('i-refresh') + '예시 기록 지우기</button>' +
      '<p class="foot-note">' + (STORE_OK ? '기록은 이 브라우저에만 저장돼요.' : '이 브라우저는 저장이 막혀 있어 기록을 메모리에만 둬요(새로 고치면 처음부터).') + ' 예시 데이터 · 인물은 모두 가상이에요.</p></div>');
  }

  /* ── 라우터 ──────────────────────────────────────── */
  var SCREENS = { title: title, profile: profile, card: card, home: home, prep: prep, wardrobe: wardrobe, routes: routes, scene: scene, ending: ending, album: album, guide: guide, coach: coach, premium: premium, my: my };
  var NAMES = { title: '타이틀', profile: '프로필 만들기(퍼스널 진단)', card: '나의 첫인상 카드(진단 리포트)', home: '오늘의 에피소드(오늘)', prep: '만남 전 준비(준비하기)', wardrobe: '의상실(코디 AI · 옷장)', routes: '루트 고르기(상황별 실전 연습)', scene: '장면', ending: '엔딩 · 원장님 리뷰(디브리핑)', album: '앨범 · 엔딩 수집(FIT 레벨)', guide: '원장님의 공략집(클래스)', coach: '원장님과 1:1(상담 신청)', premium: '프리미엄 루트(이용 등급)', my: '마이' };
  var firstRender = true;
  function parse() { var h = (location.hash || '').replace(/^#\/?/, ''); var p = h.split('/'); return { name: p[0] || '', arg: decodeURIComponent(p[1] || ''), arg2: decodeURIComponent(p[2] || '') }; }
  function render() {
    stopTimers(); closeSheet();
    var t = layer.querySelector('.toast'); if (t) t.remove();
    var r = parse();
    if (!SCREENS[r.name]) { location.replace('#/' + (S.profile.done ? 'home' : 'title')); return; }
    if (r.name !== 'scene') SC = null;
    SCREENS[r.name](r.arg, r.arg2);
    var key = r.name === 'scene' ? (r.arg === 'interview' || r.arg === 'first' ? 'scene-' + r.arg : 'routes') : r.name;
    Array.prototype.forEach.call(document.querySelectorAll('.side-nav a'), function (a) { if (a.getAttribute('data-r') === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (sideNow) sideNow.textContent = r.name === 'scene' ? '장면 · ' + (routeById(r.arg) ? routeById(r.arg).name + ' 루트' : '') : NAMES[r.name];
    document.title = (NAMES[r.name] || '') + ' · 대안 4 시뮬레이션형 FIT 스토리';
    if (!firstRender) { var v = document.getElementById('view'); if (v) v.focus({ preventScroll: true }); }
    firstRender = false;
  }
  window.addEventListener('hashchange', render);

  /* ── 동작 ────────────────────────────────────────── */
  var ACT = {
    reset: function () { stopTimers(); clearStore(); S = fresh(); save(); toast('예시 기록을 지웠어요'); go('#/title'); },
    newProfile: function () { S.pstep = 0; save(); go('#/profile'); },
    pRole: function (el) { S.profile.role = el.getAttribute('data-v'); save(); profile(); },
    pOften: function (el) { var v = el.getAttribute('data-v'), a = S.profile.often, i = a.indexOf(v); if (i > -1) a.splice(i, 1); else a.push(v); save(); profile(); },
    pNext: function () { var nm = (document.getElementById('pname') || {}).value; nm = String(nm || '').trim(); if (!nm) { toast('주인공 이름을 적어 주세요'); return; } S.profile.name = nm; S.pstep = 1; save(); profile(); },
    pPick: function (el) { var q = D.profileQ[S.pstep - 1]; S.profile[q.id] = el.getAttribute('data-v'); S.pstep++; save(); profile(); },
    pMulti: function (el) { var v = el.getAttribute('data-v'), a = S.profile.tobe || (S.profile.tobe = []), i = a.indexOf(v); if (i > -1) a.splice(i, 1); else { if (a.length >= 2) a.shift(); a.push(v); } save(); profile(); },
    pDone: function () { if ((S.profile.tobe || []).length !== 2) return; S.profile.done = true; S.pstep = 0; save(); go('#/card'); },
    selRoute: function (el) { S.routeSel = el.getAttribute('data-v'); var p = find(D.picks, function (x) { return x.route === S.routeSel; }); S.pickSel = p ? p.id : null; save(); if (parse().name === 'routes') { routes(); } else go('#/routes'); },
    pick: function (el) { var p = find(D.picks, function (x) { return x.id === el.getAttribute('data-v'); }); S.pickSel = p.id; S.routeSel = p.route; save(); routes(); var v = document.getElementById('view'); if (v) v.scrollTop = 0; },
    noPrep: function () { toast('30초 자기소개는 일정 없이 언제든 — 바로 첫 장면으로 가요'); },
    startRoute: function (el) { var id = el.getAttribute('data-v'); var r = routeById(id); if (r && r.playable) { var run = S.runs[id]; if (run && run.done) S.runs[id] = newRun(); save(); } go('#/scene/' + id); },
    prepTab: function (el) { S.prepTab[el.getAttribute('data-id')] = el.getAttribute('data-v'); save(); var v = document.getElementById('view'), y = v ? v.scrollTop : 0; prep(el.getAttribute('data-id')); v = document.getElementById('view'); if (v) v.scrollTop = y; },
    prepOutfit: function (el) { var rid = el.getAttribute('data-r'), k = el.getAttribute('data-v'); S.outfit[rid] = k; save(); Array.prototype.forEach.call(document.querySelectorAll('[data-act="prepOutfit"]'), function (b) { b.setAttribute('aria-checked', String(b === el)); }); document.getElementById('reactBox').innerHTML = reactHTML(rid, k); },
    check: function (el) { var id = el.getAttribute('data-id'), i = +el.getAttribute('data-i'), a = S.checks[id] || (S.checks[id] = []), j = a.indexOf(i); if (j > -1) a.splice(j, 1); else a.push(i); save(); el.setAttribute('aria-checked', String(j < 0)); var h = el.closest('.sec').querySelector('.sec-h p'); if (h) h.textContent = a.length + ' / ' + D.prep[id].checklist.length; },
    wardWho: function (el) { S.ward = el.getAttribute('data-v'); save(); wardrobe(); },
    wardSet: function (el) { S.wardSet[el.getAttribute('data-r')] = el.getAttribute('data-v'); save(); var v = document.getElementById('view'), y = v ? v.scrollTop : 0; wardrobe(); v = document.getElementById('view'); if (v) v.scrollTop = y; announce(personal(D.firstReact[S.ward][el.getAttribute('data-v')].text)); },
    wardApply: function () { var rid = S.ward, k = S.wardSet[rid] || outfitFor(rid); S.outfit[rid] = k; save(); toast(routeById(rid).name + ' 루트의 첫 장면에 「' + D.sets[k].name + '」로 들어가요'); },
    next: function () { advance(); },
    choose: function (el) { pick(el.getAttribute('data-v')); },
    log: function () { openLog(); },
    auto: function () { S.settings.auto = !S.settings.auto; save(); var b = document.getElementById('autoBtn'); if (b) b.setAttribute('aria-pressed', String(S.settings.auto)); toast(S.settings.auto ? 'AUTO 켜짐 · 선택지에서는 멈춰요' : 'AUTO 꺼짐'); if (S.settings.auto && SC && !SC.typing && SC.run.phase !== 'choice' && SC.run.phase !== 'loc') later(advance, 1200); },
    skip: function () { skip(); },
    speak: function () { openSpeak(); },
    mic: function () {
      var b = document.getElementById('micBtn'), ta = document.getElementById('speakText'), J = D.speakJudge[node().id];
      if (!ta) return;
      var fill = function () { ta.value = personal(J.sample); if (b) b.innerHTML = icon('i-mic') + '마이크(예시)'; };
      if (RM()) { fill(); return; }
      if (b) b.innerHTML = '<span class="listening">' + icon('i-mic') + '듣는 중…</span>';
      later(fill, 900);
    },
    judge: function () { judge(); },
    useSpoken: function (el) { var ta = document.getElementById('speakText'), txt = ta ? ta.value.trim() : ''; closeSheet(); pick(el.getAttribute('data-v'), txt); },
    closeSheet: function () { closeSheet(); var t = document.getElementById('dlgText'); if (t && !t.disabled) t.focus(); },
    sheetBg: function (el, e) { if (e.target === el) closeSheet(); },
    replay: function (el) { replayFrom(el.getAttribute('data-r'), el.getAttribute('data-v')); },
    restart: function (el) { var id = el.getAttribute('data-v'); S.runs[id] = newRun(); save(); go('#/scene/' + id); },
    book: function (el) { var n = D.guide.review.cards.length; S.book = Math.max(0, Math.min(n - 1, S.book + (+el.getAttribute('data-v')))); save(); var v = document.getElementById('view'), y = v ? v.scrollTop : 0; guide(); v = document.getElementById('view'); if (v) v.scrollTop = y; },
    program: function (el) { S.coach.program = el.getAttribute('data-v'); save(); Array.prototype.forEach.call(document.querySelectorAll('[data-act="program"]'), function (b) { b.setAttribute('aria-checked', String(b === el)); }); },
    coachT: function (el) { var k = el.getAttribute('data-v'); S.coach[k] = !S.coach[k]; save(); el.setAttribute('aria-checked', String(S.coach[k])); },
    contact: function (el) { S.coach.contact = el.getAttribute('data-v'); save(); Array.prototype.forEach.call(document.querySelectorAll('[data-act="contact"]'), function (b) { b.setAttribute('aria-checked', String(b === el)); }); },
    apply: function () { var p = find(D.consulting, function (x) { return x.id === S.coach.program; }); toast(p.kr + ' 신청(예시) — ' + (S.coach.card ? '첫인상 카드를 붙였어요. ' : '') + '실제로 보내지지 않아요'); },
    premiumAsk: function () { toast('알림 받기(예시) — 가격은 협의 중이에요'); },
    speed: function (el) { S.settings.speed = el.getAttribute('data-v'); save(); my(); },
    autoSet: function (el) { S.settings.auto = !S.settings.auto; save(); el.setAttribute('aria-checked', String(S.settings.auto)); }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var fn = ACT[el.getAttribute('data-act')]; if (!fn) return;
    if (el.tagName === 'A') e.preventDefault();
    if (el.disabled) return;
    fn(el, e);
  });
  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-input'); if (!k) return;
    if (k === 'name') { S.profile.name = e.target.value; save(); }
    if (k === 'memo') { S.coach.memo = e.target.value; save(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.querySelector('.sheet-wrap')) { closeSheet(); return; }
    if (!SC || SC.preview || document.querySelector('.sheet-wrap')) return;
    var tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if ((e.key === ' ' || e.key === 'Enter') && !/BUTTON|A/.test(tag)) { e.preventDefault(); advance(); }
    if (SC.run.phase === 'choice' && /^[1-3]$/.test(e.key)) { var n = node(); if (n && n.opts[+e.key - 1]) pick(n.opts[+e.key - 1].k); }
  });

  window.__sim = { state: function () { return JSON.parse(JSON.stringify(S)); }, reset: function () { clearStore(); S = fresh(); save(); }, go: go, storage: function () { return STORE_OK; } };
  render();
})();
