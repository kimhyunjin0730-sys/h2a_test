/* 황정선 FIT · 대안 2 게임형 FIT 퀘스트 — 눌러 보는 예시
   - 화면은 해시 주소로 바뀐다(#/home 등). 기록은 localStorage 'hwangsfit-game-261214'.
   - 레벨은 꾸준함의 기록(경험치)이고, 3A 능력치는 외모 점수가 아니라 준비와 태도의 눈금이다.
   - 뽑기 · 확률형 보상 없음. 모든 보상은 미리 정해져 있다. */
(function () {
  'use strict';

  var D = window.GAME_DATA;
  var IT = window.GAME_ITEMS;
  var OV = window.GAME_OVERRIDES || { item: [], bg: [] };
  var PROBE = /[?&]probe\b/.test(location.search);
  var KEY = 'hwangsfit-game-261214';
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var app = document.getElementById('app');
  var layer = document.getElementById('layer');
  var announcer = document.getElementById('announce');

  /* ── 저장(막혀도 메모리로 돈다) ─────────────────────── */
  var memory = null;
  function readStore() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* 저장소를 못 쓰는 환경 */ }
    try { return memory ? JSON.parse(memory) : null; } catch (e2) { return null; }
  }
  function writeStore(v) {
    memory = JSON.stringify(v);
    try { window.localStorage.setItem(KEY, memory); } catch (e) { /* 메모리에만 둔다 */ }
  }

  /* 레벨 경계(누적 경험치). 시작은 시즌 4일째 Lv 3 · 160 XP */
  var LV = [0, 60, 140, 260, 400, 560, 740, 940, 1160, 1400];
  function defaults() {
    return {
      v: 3,
      created: false,
      createStep: 0,
      answers: { vein: '초록빛', pace: '빨라지는 편', tobe: ['따뜻한', '믿음직한'] },
      tone: 'warm',
      base: { app: 67, att: 59, aff: 73 },
      stats: null,
      xp: 160,
      level: 3,
      streak: 4,
      checks: {},
      granted: {},
      done: {},
      retro: '',
      gear: { preset: 'meeting', focus: 'top', slots: { top: 'blouse', outer: 'blazer', bottom: 'slacks', shoes: 'loafer' } },
      train: { who: 'warm', intensity: 1, stage: 1, situation: 'interview', pick: 'e4' },
      boss: { round: 0, text: ['', '', ''], used: [[], [], []], submitted: [false, false, false], runDone: false, clears: 0, pending: 0, lastXP: 0, badge: false },
      badges: [],
      coach: 'outfit',
      book: 0,
      task: false,
      master: { program: 'bs', contact: 0, attach: true, consent: false, sent: false }
    };
  }
  function load() {
    var d = defaults();
    var s = readStore();
    if (!s || s.v !== d.v) return d;
    Object.keys(d).forEach(function (k) { if (s[k] === undefined || s[k] === null && d[k] !== null) s[k] = d[k]; });
    return s;
  }
  var S = load();
  function save() { writeStore(S); }

  function levelOf(xp) { var l = 1; for (var i = 1; i < LV.length; i++) { if (xp >= LV[i]) l = i + 1; } return l; }
  function span(l) { var a = LV[l - 1]; var b = LV[l] != null ? LV[l] : a + 260; return { from: a, to: b }; }
  function xpPct() { var sp = span(S.level); return Math.max(0, Math.min(100, Math.round((S.xp - sp.from) / (sp.to - sp.from) * 100))); }

  /* ── 작은 도구 ─────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; }
  function charImg(name, alt, cls) {
    return '<img class="char' + (cls ? ' ' + cls : '') + '" src="assets/char/' + name + '.png" alt="' + esc(alt || '') + '" draggable="false">';
  }
  function numJosa(n, a, b) { var d = String(n).slice(-1); return n + ('013678'.indexOf(d) > -1 ? a : b); }
  function noteAI(t) { return '<span class="note-ai">' + icon('spark') + (t || 'AI 예시 · 원장님 감수 전') + '</span>'; }
  function say(img, alt, who, text, opt) {
    opt = opt || {};
    var st = '--pw:' + (opt.w || 104) + 'px;--ph:' + Math.round((opt.w || 104) * 1.5) + 'px' + (opt.pt != null ? ';--pt:' + opt.pt + 'px' : '');
    return '<section class="say" style="' + st + '"' + (opt.label ? ' aria-label="' + opt.label + '"' : '') + '><div class="say-pic">' + charImg(img, alt) + '</div>' +
      '<div class="say-body"><div class="bubble"><span class="bubble-who">' + who + '</span>' + text + '</div><p class="say-notes">' + (opt.ai ? noteAI() : '') + noteSian() + '</p></div></section>';
  }
  function noteSian() { return '<span class="note-sian">' + icon('pencil') + '원장님 캐릭터 자리 · 확인 후 공개</span>'; }
  function xpChip(n, got) { return '<span class="xp-chip' + (got ? ' is-got' : '') + '">' + icon('gem') + (got ? '획득 ' : '') + '<b>+' + n + '</b> XP</span>'; }
  function ribbon(t, cls, tag) { tag = tag || 'h2'; return '<' + tag + ' class="ribbon' + (cls ? ' ' + cls : '') + '"><span>' + t + '</span></' + tag + '>'; }
  /* 그림 교체: overrides.js 목록(경로) → 없으면 ?probe 일 때만 원본을 불러 본다 */
  var ORIG = {
    item: function (n) { return '../assets/item/v2/item_' + n + '.png'; },
    bg: function (n) { return '../assets/bg/bg_' + n + '.png'; }
  };
  function ovPath(kind, name) {
    var m = OV[kind];
    if (m && !Array.isArray(m) && m[name]) return m[name];
    if (Array.isArray(m) && m.indexOf(name) > -1) return ORIG[kind](name);
    return PROBE ? ORIG[kind](name) : null;
  }
  window.__pngOk = function (img) {
    img.parentNode.classList.add('has-png');
    var box = img.closest('[data-pngbox]');
    if (box) box.classList.add('has-png');
  };
  window.__pngFail = function (img) {
    img.parentNode.classList.remove('has-png');
    var box = img.closest('[data-pngbox]');
    if (box) {
      box.classList.remove('has-png');
      var twins = box.querySelectorAll('img.twin');
      for (var i = 0; i < twins.length; i++) twins[i].parentNode.removeChild(twins[i]);
    }
    if (img.parentNode) img.parentNode.removeChild(img);
  };
  var ONLOAD = ' onload="__pngOk(this)" onerror="__pngFail(this)"';

  function tagLv(l, lg) {
    return '<span class="tag-lv' + (lg ? ' lg' : '') + '" role="img" aria-label="레벨 ' + l + '">' +
      '<svg viewBox="0 0 64 34" preserveAspectRatio="none" aria-hidden="true"><path d="M14 1.5H59a3.5 3.5 0 0 1 3.5 3.5v24a3.5 3.5 0 0 1-3.5 3.5H14L1.5 17z" fill="#EDB04A" stroke="#3A2419" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="11.5" cy="17" r="2.8" fill="#FFFAF2" stroke="#3A2419" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>' +
      '<small aria-hidden="true">Lv</small><b aria-hidden="true">' + l + '</b></span>';
  }
  /* 줄자 눈금: v = 값(0~100), base = 기준선(있으면 기준선 + 오른 만큼으로 나눠 그림) */
  function tape(v, opt) {
    opt = opt || {};
    var b = opt.base;
    var inner = (b != null && b < v) ? '<i class="tape-base"></i><i class="tape-gain"></i>' : '<i class="tape-fill"></i>';
    var mark = (b != null && b < v) ? '<i class="tape-mark"></i>' : '';
    return '<div class="tape' + (opt.slim ? ' slim' : '') + '" style="--v:' + v + (b != null ? ';--b:' + b : '') + '"' + (opt.key ? ' data-tape="' + opt.key + '"' : '') + ' aria-hidden="true">' +
      '<i class="tape-tab"></i><div class="tape-body">' + inner + '<i class="tape-ticks"></i>' + mark + '</div></div>';
  }
  function stamp(isNew) {
    return '<span class="stamp' + (isNew ? ' is-new' : '') + '" aria-hidden="true"><svg viewBox="0 0 80 80">' +
      '<circle cx="40" cy="40" r="35" fill="none" stroke="currentColor" stroke-width="4"/>' +
      '<circle cx="40" cy="40" r="28.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2.6"/>' +
      '<text x="40" y="44" text-anchor="middle" font-family="Jua, sans-serif" font-size="20" fill="currentColor">완료</text>' +
      '<text x="40" y="58" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="700" font-size="8.5" letter-spacing="1" fill="currentColor">FIT 12.10</text></svg></span>';
  }
  function patch() {
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="52" r="44" fill="#D63A22" stroke="#3A2419" stroke-width="3"/>' +
      '<circle cx="50" cy="52" r="38" fill="none" stroke="#F6D99A" stroke-width="2" stroke-dasharray="3.2 3"/>' +
      '<circle cx="50" cy="52" r="31" fill="#FFFAF2" stroke="#3A2419" stroke-width="2"/>' +
      '<path d="M35 40h30a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5H50l-8 7v-7h-7a5 5 0 0 1-5-5V45a5 5 0 0 1 5-5z" fill="#F6D99A" stroke="#3A2419" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M42 51l5.5 5L58 45.5" fill="none" stroke="#8C2318" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M50 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L50 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#EDB04A" stroke="#3A2419" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }
  function itemSrc(id) { var it = D.items[id]; return it.png || (it.v2 ? ovPath('item', it.v2) : null); }
  function itemArt(id) {
    var src = itemSrc(id);
    return '<span class="item-art' + (src ? ' has-png' : '') + '">' + IT.icon(id) + (src ? '<img class="ovr" src="' + src + '" alt=""' + ONLOAD + '>' : '') + '</span>';
  }
  function bgSrc(name) { return ovPath('bg', name); }
  function scene(name, svg) {
    var src = bgSrc(name);
    return '<div class="scene' + (src ? ' has-png' : '') + '">' + svg + (src ? '<img class="ovr" src="' + src + '" alt=""' + ONLOAD + '>' : '') + '</div>';
  }

  /* ── 배경 그림(PNG가 오기 전 SVG) ───────────────────── */
  function townSvg() {
    var w = '';
    [[8, 128], [28, 128], [8, 152], [28, 152], [64, 104], [82, 104], [64, 126], [82, 126], [270, 116], [288, 116], [270, 140], [288, 140], [318, 136], [338, 136]].forEach(function (p) {
      w += '<rect x="' + p[0] + '" y="' + p[1] + '" width="11" height="13" rx="2.5"/>';
    });
    return '<svg viewBox="0 0 358 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<circle cx="300" cy="54" r="36" fill="#F6D99A" opacity=".5"/>' +
      '<g stroke="#3A2419" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
      '<circle cx="300" cy="54" r="21" fill="#F2BE5C"/>' +
      '<path d="M26 66c0-8 7-13 14-11 3-8 15-10 20-2 8-2 15 4 13 13z" fill="#FFFAF2"/>' +
      '<path d="M226 88c0-6 5-10 11-8 2-6 11-7 15-1 6-1 11 3 10 9z" fill="#FFFAF2"/>' +
      '<path d="M-4 202V118a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v84z" fill="#E7D2B5"/>' +
      '<path d="M54 202V94a6 6 0 0 1 6-6h40a6 6 0 0 1 6 6v108z" fill="#EFDDC3"/>' +
      '<path d="M260 202V104a6 6 0 0 1 6-6h38a6 6 0 0 1 6 6v98z" fill="#EFDDC3"/>' +
      '<path d="M310 202V124a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v78z" fill="#E7D2B5"/>' +
      '<path d="M52 150h56v9c0 4-3.5 6.5-7 6.5s-7-2.5-7-6.5c0 4-3.5 6.5-7 6.5s-7-2.5-7-6.5c0 4-3.5 6.5-7 6.5s-7-2.5-7-6.5c0 4-3.5 6.5-7 6.5s-7-2.5-7-6.5z" fill="#D63A22"/>' +
      '<path d="M62 172h36v30H62z" fill="#FBF3E6"/>' +
      '<path d="M244 202v-24" stroke-width="3"/>' +
      '<circle cx="244" cy="164" r="19" fill="#C9934F"/>' +
      '<path d="M122 202v-62M116 140h12" stroke-width="2.4"/>' +
      '<circle cx="122" cy="134" r="6" fill="#F6D99A"/>' +
      '<path d="M-4 200H362V242H-4z" fill="#E4D0B3"/>' +
      '</g><g fill="#FBF3E6" stroke="#3A2419" stroke-width="1.5">' + w + '</g>' +
      '<path d="M0 220H358" stroke="rgba(58,36,25,.16)" stroke-width="2" stroke-dasharray="16 12"/></svg>';
  }
  function platSvg() {
    return '<svg class="stage-plat" viewBox="0 0 176 34" aria-hidden="true">' +
      '<ellipse cx="88" cy="20" rx="84" ry="12" fill="#E5A43D" stroke="#3A2419" stroke-width="2"/>' +
      '<ellipse cx="88" cy="15" rx="84" ry="12" fill="#FFF6E6" stroke="#3A2419" stroke-width="2"/>' +
      '<ellipse cx="88" cy="15" rx="70" ry="7.5" fill="none" stroke="rgba(58,36,25,.3)" stroke-width="1.4" stroke-dasharray="3 3"/></svg>';
  }
  function dressSvg() {
    return '<svg viewBox="0 0 358 338" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<g stroke="#3A2419" stroke-width="2" stroke-linejoin="round">' +
      '<path d="M104 304V128a75 75 0 0 1 150 0v176z" fill="#FFFAF2"/>' +
      '<path d="M116 304V130a63 63 0 0 1 126 0v174z" fill="#FBEBC6" stroke="rgba(58,36,25,.35)" stroke-width="1.5"/>' +
      '<path d="M-4 302H362V342H-4z" fill="#E5D6C0"/>' +
      '<ellipse cx="179" cy="318" rx="104" ry="13" fill="#F6D99A"/>' +
      '</g>' +
      '<ellipse cx="179" cy="318" rx="90" ry="8" fill="none" stroke="rgba(58,36,25,.3)" stroke-width="1.4" stroke-dasharray="3 3"/>' +
      '<path d="M150 92c.5 3.5 2 5 5.5 5.5-3.5.5-5 2-5.5 5.5-.5-3.5-2-5-5.5-5.5 3.5-.5 5-2 5.5-5.5z" fill="#EDB04A"/>' +
      '<path d="M214 112c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z" fill="#EDB04A"/></svg>';
  }
  function arenaSvg() {
    var sc = 'M-2 0H360V14';
    for (var i = 0; i < 10; i++) sc += 'a18 12 0 0 1-36 0';
    sc += 'z';
    return '<svg viewBox="0 0 358 262" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
      '<ellipse cx="179" cy="118" rx="118" ry="112" fill="#FBEBC6" opacity=".9"/>' +
      '<g fill="none" stroke="rgba(58,36,25,.16)" stroke-width="2"><rect x="16" y="54" width="66" height="118" rx="8"/><rect x="276" y="54" width="66" height="118" rx="8"/></g>' +
      '<path d="M299 148v-30M309 148v-36M319 148v-26" stroke="#3A2419" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M294 148h30l-4 22h-22z" fill="#C9934F" stroke="#3A2419" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="' + sc + '" fill="#D63A22" stroke="#3A2419" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M-2 5H360" stroke="#F6D99A" stroke-width="2" stroke-dasharray="4 4"/></svg>';
  }
  function deskSvg() {
    return '<svg viewBox="0 0 358 82" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M-2 10H360V28H-2z" fill="#C79A66" stroke="#3A2419" stroke-width="2"/>' +
      '<path d="M-2 28H360V84H-2z" fill="#A87A4B" stroke="#3A2419" stroke-width="2"/>' +
      '<path d="M8 15H350" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M20 38H338" stroke="rgba(58,36,25,.25)" stroke-width="1.5"/></svg>';
  }
  function raysSvg() {
    var r = '';
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      var x1 = 140 + Math.cos(a) * 40, y1 = 100 + Math.sin(a) * 40, x2 = 140 + Math.cos(a - .12) * 140, y2 = 100 + Math.sin(a - .12) * 140, x3 = 140 + Math.cos(a + .12) * 140, y3 = 100 + Math.sin(a + .12) * 140;
      r += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'L' + x3.toFixed(1) + ' ' + y3.toFixed(1) + 'z"/>';
    }
    return '<svg class="lvup-rays" viewBox="0 0 280 200" aria-hidden="true"><g fill="#F6D99A" opacity=".55">' + r + '</g></svg>';
  }

  /* ── 계산 ──────────────────────────────────────── */
  function computeBase(a) {
    var tone = a.vein === '초록빛' ? 'warm' : a.vein === '파란빛·보랏빛' ? 'cool' : 'neutral';
    var app = a.vein && a.vein !== '잘 모르겠어요' ? 67 : 64;
    var att = { '빨라지는 편': 59, '적당해요': 66, '느려지는 편': 61 }[a.pace] || 60;
    var aff = 70 + ((a.tobe || []).length >= 2 ? 3 : 0);
    return { tone: tone, base: { app: app, att: att, aff: aff } };
  }
  function curStats() { return S.stats || S.base; }
  function paceTip() { return { '빨라지는 편': '첫 문장 뒤 한 박자 쉬기', '적당해요': '중요한 숫자 앞에서만 살짝 늦추기', '느려지는 편': '결론을 먼저 말하기' }[S.answers.pace] || '첫 문장 뒤 한 박자 쉬기'; }
  function lowest() { var b = S.base; return b.att <= b.app && b.att <= b.aff ? 'Attitude' : b.app <= b.aff ? 'Appearance' : 'Affect'; }
  function setCount(setId) { var n = 0, s = D.sets[setId].items; D.slots.forEach(function (sl) { if (S.gear.slots[sl.id] === s[sl.id]) n++; }); return n; }
  function lookSet() {
    var best = S.gear.preset, bn = setCount(best);
    Object.keys(D.sets).forEach(function (k) { var n = setCount(k); if (n > bn) { best = k; bn = n; } });
    return best;
  }
  function sit() { var id = S.train.situation || 'interview'; return D.situations.filter(function (x) { return x.id === id; })[0] || D.situations[0]; }
  function sitById(id) { return D.situations.filter(function (x) { return x.id === id; })[0]; }
  function sitWho(st) { return D.cast[st.who || S.train.who]; }
  function doneCount() { return D.events.filter(function (e) { return S.done[e.id]; }).length; }

  /* ── 틀: 위 HUD · 위 띠 · 아래 탭 ──────────────────── */
  function hud() {
    return '<header class="hud">' +
      '<a class="hud-id" href="#/card" data-k="hud-card" aria-label="내 캐릭터 카드 보기, 레벨 ' + S.level + '">' + tagLv(S.level) +
      '<span><b>' + D.persona.name + '</b><small>시즌 1 · ' + D.today.seasonDay + '일째</small></span></a>' +
      '<div class="hud-r"><span class="streak" role="img" aria-label="연속 출석 ' + S.streak + '일">' + icon('flame') + '<b>' + S.streak + '</b>일</span>' +
      '<a class="me" href="#/my" data-k="hud-me" aria-label="마이">' + charImg('jisu_base', '') + '</a></div></header>';
  }
  function subbar(title, back, right) {
    return '<header class="subbar' + (back ? '' : ' no-back') + '">' +
      (back ? '<a class="back" href="' + back + '" data-act="back" data-k="back" aria-label="뒤로">' + icon('chev-l') + '</a>' : '') +
      '<h1 class="subbar-t" tabindex="-1">' + title + '</h1><div class="subbar-r">' + (right || '') + '</div></header>';
  }
  var TABS = [['home', '홈', 'home', '#/home'], ['quest', '퀘스트', 'flag', '#/quest'], ['gear', '장비실', 'hanger', '#/gear'], ['train', '훈련장', 'target', '#/train'], ['academy', '아카데미', 'book', '#/academy']];
  function tabs(active) {
    return '<nav class="tabs" aria-label="주요 메뉴">' + TABS.map(function (t) {
      return '<a class="tab" href="' + t[3] + '" data-k="tab-' + t[0] + '"' + (active === t[0] ? ' aria-current="page"' : '') + '><span class="tab-ic">' + icon(t[2]) + '</span>' + t[1] + '</a>';
    }).join('') + '</nav>';
  }
  function questCard(e) {
    var done = !!S.done[e.id];
    return '<li><a class="quest' + (e.main ? ' is-main' : '') + (done ? ' is-done' : '') + '" href="#/quest/' + e.id + '" data-k="q-' + e.id + '" aria-label="' + e.time + ' ' + e.title + (e.main ? ', 메인 퀘스트' : '') + (done ? ', 완료' : ', 경험치 ' + e.xp) + '">' +
      '<span class="quest-time"><b class="num">' + e.time + '</b><span>' + e.kind + '</span></span>' +
      '<span class="quest-main"><span class="quest-t">' + e.title + (e.main ? ' <span class="main-tag">메인</span>' : '') + '</span><span class="quest-meta">' + e.place + ' · ' + e.formality + '</span></span>' +
      '<span class="quest-side">' + (done ? '<span class="sr-only">경험치 ' + e.xp + ' 획득</span>' : xpChip(e.xp)) + icon('chev-r') + '</span>' + (done ? stamp(flash.stamp === e.id) : '') + '</a></li>';
  }
  function bossTeaser() {
    var u = D.upcoming;
    return '<a class="boss-teaser" href="#/train" data-k="boss-teaser"><div><p class="boss-k"><span class="boss-d num">D-' + u.dday + '</span>보스 스테이지 예고</p><p class="boss-t">' + u.title + '</p><p class="boss-s">' + u.date + ' ' + u.time + ' · 훈련장에서 미리 연습해요</p></div><span class="boss-go" aria-hidden="true">' + icon('arrow-r') + '</span></a>';
  }

  /* ── 화면: 캐릭터 만들기 ─────────────────────────── */
  function vCreate() {
    var step = Math.max(0, Math.min(S.createStep || 0, 2));
    var q = D.create[step];
    var a = S.answers;
    var calc = computeBase(a);
    var pal = D.palettes[calc.tone];
    var stepsHtml = '<ol class="steps" aria-label="3단계 중 ' + (step + 1) + '단계">' + [0, 1, 2].map(function (i) {
      return '<li class="' + (i === step ? 'on' : i < step ? 'done' : '') + '" aria-hidden="true">' + (i < step ? icon('check') : (i + 1)) + '</li>';
    }).join('') + '</ol>';
    var chips = '<div class="forge-stats" aria-hidden="true">' +
      '<span class="chip on">Appearance <b>' + calc.base.app + '</b></span>' +
      '<span class="chip on"><i class="sw"></i>속성 ' + pal.label + '</span>' +
      '<span class="chip' + (step >= 1 ? ' on' : '') + '">Attitude <b>' + (step >= 1 ? calc.base.att : '?') + '</b></span>' +
      '<span class="chip' + (step >= 2 ? ' on' : '') + '">Affect <b>' + (step >= 2 ? calc.base.aff : '?') + '</b></span></div>';
    var opts;
    if (q.type === 'multi') {
      var sel = a[q.id] || [];
      opts = '<div class="opts wrap" role="group" aria-label="' + esc(q.label) + '">' + q.options.map(function (o) {
        return '<button type="button" class="opt" data-act="ans" data-q="' + q.id + '" data-v="' + esc(o) + '" data-k="opt-' + esc(o) + '" aria-pressed="' + (sel.indexOf(o) > -1) + '">' + o + '</button>';
      }).join('') + '</div>';
    } else {
      opts = '<div class="opts" role="radiogroup" aria-label="' + esc(q.label) + '">' + q.options.map(function (o) {
        return '<button type="button" class="opt" role="radio" data-act="ans" data-q="' + q.id + '" data-v="' + esc(o) + '" data-k="opt-' + esc(o) + '" aria-checked="' + (a[q.id] === o) + '">' + o + '<span class="tick">' + icon('check') + '</span></button>';
      }).join('') + '</div>';
    }
    var answered = q.type === 'multi' ? (a[q.id] || []).length >= 1 : !!a[q.id];
    return {
      cls: 'is-create', tabs: false,
      top: '<header class="subbar no-back"><h1 class="subbar-t" tabindex="-1">캐릭터 만들기</h1><div class="subbar-r">' + stepsHtml + '</div></header>',
      body:
        say('mentor_base', '원장님 캐릭터 — 손가락으로 위를 가리키는 모습', '원장님', q.say, { w: 92, pt: 4 }) +
        '<section class="forge" aria-label="만들고 있는 캐릭터">' + chips + charImg('jisu_base', '김지수 캐릭터 — 기본 차림(원작 일러스트)') + '</section>' +
        '<section class="qcard panel"><p class="q-k">Q<span class="num">' + (step + 1) + '</span> · ' + q.a + ' · ' + q.title + '</p><h2 class="q-t">' + q.label + '</h2>' + opts +
        '<p class="q-help">' + (q.type === 'multi' ? '2개까지 골라요 · ' : '') + '김지수의 답이 미리 골라져 있어요. 바꿔 봐도 돼요.</p></section>' +
        '<div class="cta' + (step > 0 ? ' cta-2' : '') + '" style="' + (step > 0 ? 'margin-left:16px;margin-right:16px' : '') + '">' +
        (step > 0 ? '<button type="button" class="btn" data-act="prev" data-k="prev">' + icon('chev-l') + '이전</button>' : '') +
        '<button type="button" class="btn btn-primary' + (step === 2 ? ' btn-lg' : '') + (step > 0 ? '' : ' btn-block') + '" data-act="' + (step === 2 ? 'finish' : 'next') + '" data-k="next"' + (answered ? '' : ' disabled') + '>' + (step === 2 ? '캐릭터 완성!' : '다음' + icon('arrow-r')) + '</button></div>' +
        '<p class="foot-note">예시 화면 · 인물 · 회사는 가상 · 캐릭터는 원작 일러스트</p>'
    };
  }

  /* ── 화면: 캐릭터 카드 ───────────────────────────── */
  function vCard() {
    var st = curStats();
    var b = S.base;
    var grown = !!S.stats;
    var pal = D.palettes[S.tone];
    var rows = D.threeA.map(function (t) {
      var v = st[t.key];
      return '<div class="stat" role="img" aria-label="' + t.name + ' ' + v + (grown ? ', 처음보다 ' + (v - b[t.key]) + ' 올랐어요' : '') + '"><div class="stat-h" aria-hidden="true"><b class="stat-n">' + t.name + '</b><span class="stat-ko">' + t.note + '</span><strong class="stat-v num">' + v + (grown ? '<small>+' + (v - b[t.key]) + '</small>' : '') + '</strong></div>' + tape(v, grown ? { base: b[t.key] } : {}) + '</div>';
    }).join('');
    var sw = pal.best.map(function (c) { return '<i style="background:' + c[1] + '" title="' + c[0] + '"></i>'; }).join('');
    return {
      tabs: false,
      top: subbar('캐릭터 카드', S.created ? '#/home' : '#/create'),
      body:
        '<article class="ccard panel stitch" aria-label="김지수 캐릭터 카드">' +
        '<div class="ccard-top"><div class="ccard-pic">' + charImg('jisu_base', '김지수 캐릭터 — 기본 차림(원작 일러스트)') + '</div>' +
        '<div class="ccard-id"><div class="ccard-name"><h2>' + D.persona.name + '</h2>' + tagLv(S.level) + '</div><p class="ccard-job">' + D.persona.job + '</p>' +
        '<dl class="ccard-dl"><div><dt>속성 컬러</dt><dd><i class="sw-dot" style="background:' + pal.best[0][1] + '"></i>' + pal.label + ' · ' + pal.season + '</dd></div>' +
        '<div><dt>목표 인상</dt><dd>' + (S.answers.tobe || []).join(' · ') + '</dd></div>' +
        '<div><dt>캐릭터 탄생</dt><dd><span class="num">12.07</span> · 시즌 1 「첫인상」</dd></div></dl></div></div>' +
        '<section class="ccard-stats"><h3>3A 능력치' + (grown ? '<small>최근 스테이지 기준</small>' : '<small>기준선</small>') + '</h3><p class="small muted" style="margin-top:3px">외모 점수가 아니라 준비와 태도의 눈금이에요</p>' + rows +
        '<div class="tape-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div></section>' +
        '<section class="ccard-sub"><h3>베스트 컬러<small>' + pal.label + ' · ' + pal.season + '</small></h3><div class="swatches" role="img" aria-label="베스트 컬러 ' + pal.best.map(function (c) { return c[0]; }).join(', ') + '">' + sw + '</div></section>' +
        '<div class="train-note">' + icon('target') + '<p>첫 시즌 수련은 <b>' + lowest() + '</b>부터 — ' + paceTip() + '</p></div>' +
        '</article>' +
        '<div class="cta"><a class="btn btn-primary btn-lg btn-block" href="#/home" data-k="go-home">모험 시작하기' + icon('arrow-r') + '</a>' +
        '<a class="btn btn-block" href="#/master" data-k="go-master">' + icon('door') + '원장실에 카드 보내기</a></div>'
    };
  }

  /* ── 화면: 홈 ───────────────────────────────────── */
  function vHome() {
    var sp = span(S.level);
    var inLv = S.xp - sp.from, need = sp.to - sp.from;
    var set = D.sets[lookSet()];
    var full = setCount(lookSet()) === 4;
    var pal = D.palettes[S.tone];
    var days = ['월', '화', '수', '목', '금', '토', '일'];
    var week = days.map(function (d, i) {
      var on = i < S.streak, today = i === 3;
      return '<li class="' + (on ? 'on' : '') + (today ? ' today' : '') + '"><i>' + (on ? icon('flame') : '') + '</i>' + d + '</li>';
    }).join('');
    return {
      tab: 'home', top: hud(),
      body:
        '<h1 class="sr-only" tabindex="-1">홈 · 오늘의 퀘스트</h1>' +
        '<section class="stage" aria-label="내 캐릭터">' +
        '<div class="stage-scene' + (bgSrc('town') ? ' has-png' : '') + '" data-pngbox>' + scene('town', townSvg()) + platSvg() + charImg(set.img, '김지수 캐릭터 — ' + set.name + ' 차림(원작 일러스트)') +
        '<div class="stage-chips"><div class="buff"><i class="buff-sw" aria-hidden="true"></i><span><span class="buff-k">행운 색 버프</span><span class="buff-v">레드</span></span></div>' +
        '<div class="set-chip"><span class="chip chip-line">' + icon('spark') + (full ? set.effect : set.name) + '</span><span class="chip chip-line">속성 ' + pal.label + '</span></div></div></div>' +
        '<div class="stage-foot"><div class="xp-k"><span>Lv ' + S.level + ' → ' + (S.level + 1) + ' · 다음 레벨까지 <b data-xp-need>' + (need - inLv) + '</b> XP</span><span><b data-xp-in>' + inLv + '</b> / ' + need + '</span></div>' + tape(xpPct(), { key: 'xp', slim: true }) + '</div>' +
        '</section>' +
        '<p class="fortune">' + icon('star') + '<span><b>오늘의 운세</b> ' + D.fortune.line + '\u00a0— 행운 색 레드</span></p>' +
        '<section class="sec"><div class="sec-h">' + ribbon('오늘의 퀘스트') + '<span class="sec-meta"><b>' + doneCount() + '</b> / 3 완료</span></div>' +
        '<ul class="quests">' + D.events.map(questCard).join('') + '</ul></section>' +
        bossTeaser() +
        '<section class="week panel" aria-label="연속 출석"><div class="week-h"><h3>연속 출석 ' + S.streak + '일</h3><span>시즌 1 「첫인상」 1주 차</span></div><ol>' + week + '</ol>' +
        '<p class="week-note">빠진 날이 있어도 레벨은 내려가지 않아요. 레벨은 꾸준함의 기록이에요.</p></section>' +
        '<p class="foot-note">예시 데이터 · 인물 · 회사는 가상 · 캐릭터는 원작 일러스트</p>'
    };
  }

  /* ── 화면: 퀘스트 목록 · 브리핑 ───────────────────── */
  function vQuest(id) {
    if (!id || !D.prep[id]) return vQuestList();
    var e = D.events.filter(function (x) { return x.id === id; })[0];
    var p = D.prep[id];
    var done = !!S.done[id];
    var checks = S.checks[id] || [];
    var nChecked = checks.filter(Boolean).length;
    var g = p.guide[S.coach] || p.guide.outfit;
    var tabIcons = { outfit: 'shirt', makeup: 'brush', speech: 'chat', nonverbal: 'hand' };
    var seg = '<div class="seg" role="tablist" aria-label="코칭">' + D.coachTabs.map(function (t) {
      var on = S.coach === t.id;
      return '<button type="button" role="tab" id="ct-' + t.id + '" aria-controls="cp" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="coach" data-v="' + t.id + '" data-k="coach-' + t.id + '">' + icon(tabIcons[t.id]) + t.label + '</button>';
    }).join('') + '</div>';
    var board = p.route.map(function (r, i) {
      return '<li><p class="board-n"><em>' + (i + 1) + '</em>' + r.step + '</p><p class="board-q">' + r.q + '</p><p class="board-a">' + r.a + '</p></li>';
    }).join('');
    var list = p.checklist.map(function (c, i) {
      var on = !!checks[i];
      var got = !!S.granted[id + ':' + i];
      return '<button type="button" class="check" role="checkbox" aria-checked="' + on + '" data-act="check" data-q="' + id + '" data-i="' + i + '" data-k="check-' + i + '"><span class="box">' + icon('check') + '</span><span>' + esc(c) + '</span>' + xpChip(5, got) + '</button>';
    }).join('');
    return {
      tab: 'quest',
      top: subbar('퀘스트 브리핑', '#/home', done ? '<span class="chip chip-red">' + icon('check') + '완료</span>' : xpChip(e.xp)),
      body:
        '<section class="qhead"><div class="qhead-k">' + ribbon(e.main ? '메인 퀘스트' : '오늘의 퀘스트', 'sm', 'p') + '<span class="chip chip-line">' + icon('clock') + '<span class="num">' + e.time + '–' + e.end + '</span></span></div>' +
        '<h2>' + e.title + '</h2><p class="qhead-meta"><span>' + icon('pin') + e.place + '</span><span>' + icon('shirt') + e.formality + '</span><span>' + icon('calendar') + '12월 10일 목</span></p>' +
        (done ? stamp(flash.stamp === id) : '') + '</section>' +
        say('mentor_explain', '원장님 캐릭터 — 태블릿을 들고 설명하는 모습', '원장님 브리핑', p.say, { w: 100 }) +
        '<section class="board panel" aria-label="원장님의 4칸 브리핑"><div class="board-h"><h3>원장님의 4칸 브리핑</h3><span>강의 루트 4단계</span></div><ol>' + board + '</ol></section>' +
        '<section class="coach">' + seg + '<div class="coach-panel panel" role="tabpanel" id="cp" aria-labelledby="ct-' + S.coach + '"><p class="coach-light">' + esc(g.light) + '</p><ul>' + g.detail.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' + noteAI() + '</div></section>' +
        '<section class="sec"><div class="sec-h">' + ribbon('준비물 체크') + '<span class="sec-meta"><b>' + nChecked + '</b> / ' + p.checklist.length + ' · 하나에 +5 XP</span></div><div class="checks panel">' + list + '</div></section>' +
        '<section class="cheer"><span class="cheer-pic">' + charImg('mentor_cheer', '') + '</span><p><b>출발 전 응원 · 원장님</b>' + esc(p.cheer) + '</p></section>' +
        '<p style="margin:8px 16px 0">' + noteAI() + '</p>' +
        '<div class="depart">' + (done
          ? '<button type="button" class="btn btn-lg btn-block" disabled>' + icon('check') + '퀘스트 완료 · 도장 찍었어요</button><a class="btn btn-block" style="margin-top:12px" href="#/home" data-k="to-home">홈으로</a>'
          : '<button type="button" class="btn btn-primary btn-lg btn-block" data-act="depart" data-q="' + id + '" data-k="depart">출발!' + xpChip(e.xp) + '</button><p class="depart-note">출발하면 퀘스트에 완료 도장이 찍혀요</p>') + '</div>' +
        (function () { var pk = D.schedulePicks.filter(function (x) { return x.id === id; })[0]; var s2 = pk && sitById(pk.situation); return s2 ? '<a class="practice-link" href="#/train" data-act="practiceFor" data-v="' + id + '" data-k="practice-for">' + icon('target') + '<span>이 자리를 보스 스테이지로 미리 연습하기<b>' + s2.name + ' 보스 · 상대 ' + s2.role + '</b></span>' + icon('chev-r') + '</a>' : ''; })()
    };
  }
  function vQuestList() {
    var y = D.yesterday;
    var moods = [['good', '좋았어요'], ['soso', '보통이었어요'], ['hard', '아쉬웠어요']];
    return {
      tab: 'quest', top: hud(),
      body:
        '<h1 class="sr-only" tabindex="-1">퀘스트</h1>' +
        '<section class="sec" style="margin-top:4px"><div class="sec-h">' + ribbon('오늘의 퀘스트') + '<span class="sec-meta">' + D.today.label + '</span></div><ul class="quests">' + D.events.map(questCard).join('') + '</ul></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>보스 예고</h2><span class="sec-meta">그날의 중요한 자리 = 보스</span></div></section>' + bossTeaser().replace('class="boss-teaser"', 'class="boss-teaser" style="margin-top:0"') +
        '<section class="sec"><div class="sec-h plain"><h2>지난 퀘스트 회고</h2><span class="sec-meta">' + y.when + '</span></div>' +
        '<div class="task panel" style="grid-template-columns:1fr"><p>' + y.title + ' · ' + y.place + '<br><span class="small muted">어땠는지 하나만 골라 주세요. 다음 퀘스트 코칭에 쓰여요.</span></p>' +
        '<div class="seg3" role="radiogroup" aria-label="어제 소개팅 회고">' + moods.map(function (m) { return '<button type="button" role="radio" aria-checked="' + (S.retro === m[0]) + '" data-act="retro" data-v="' + m[0] + '" data-k="retro-' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        '<p class="small muted">' + (S.retro ? '회고를 남겨서 +10 XP를 받았어요.' : '회고를 남기면 +10 XP') + '</p></div></section>'
    };
  }

  /* ── 화면: 장비실 ───────────────────────────────── */
  function vGear() {
    var look = lookSet();
    var set = D.sets[look];
    var n = setCount(look);
    var focus = S.gear.focus;
    var slots = D.slots.map(function (sl) {
      var id = S.gear.slots[sl.id];
      var it = D.items[id];
      var match = D.sets[look].items[sl.id] === id;
      return '<button type="button" class="slot" data-act="slot" data-v="' + sl.id + '" data-k="slot-' + sl.id + '" aria-pressed="' + (focus === sl.id) + '" aria-label="' + sl.label + ' 칸, ' + it.name + '"><span class="slot-box' + (flash.pop ? ' is-pop' : '') + '">' + itemArt(id) + (match && n === 4 ? '<span class="slot-match">' + icon('check') + '</span>' : '') + '</span><span class="slot-label">' + sl.label + '</span></button>';
    }).join('');
    var presets = Object.keys(D.sets).map(function (k) {
      var s = D.sets[k];
      var sub = { meeting: '오늘 · 거래처', interview: 'D-4 · 면접', date: '첫 만남' }[k];
      return '<button type="button" class="preset" data-act="preset" data-v="' + k + '" data-k="preset-' + k + '" aria-pressed="' + (n === 4 && look === k) + '"><b>' + s.name + '</b><span>' + sub + '</span></button>';
    }).join('');
    var slotName = D.slots.filter(function (s) { return s.id === focus; })[0].label;
    var closet = Object.keys(D.items).filter(function (k) { return D.items[k].slot === focus; }).map(function (k) {
      var it = D.items[k];
      return '<li><button type="button" class="cl-item" data-act="wear" data-v="' + k + '" data-k="wear-' + k + '" aria-pressed="' + (S.gear.slots[focus] === k) + '"><span class="cl-art">' + itemArt(k) + '</span><b>' + it.short + '</b></button></li>';
    }).join('');
    return {
      tab: 'gear', top: hud(),
      body:
        '<h1 class="sr-only" tabindex="-1">장비실</h1>' +
        '<section class="dress" aria-label="장비 미리 보기"><div class="dress-bg">' + dressSvg() + '</div>' +
        '<div class="dress-av' + (flash.swap ? ' is-swap' : '') + '">' + charImg(set.img, '김지수 캐릭터 — ' + set.name + ' 차림(원작 일러스트)') + '</div>' +
        '<div class="slots">' + slots + '</div></section>' +
        '<section class="seteff panel' + (n === 4 ? '' : ' is-off') + '" aria-live="polite"><span class="seteff-seal"><span class="num">' + n + '/4</span><small>세트</small></span><div><p class="seteff-k">세트 효과</p>' +
        (n === 4
          ? '<p class="seteff-t">「' + set.effect + ': ' + set.effectLine + '」</p><p class="seteff-s">' + set.bonus + ' · ' + set.fit + '</p>'
          : '<p class="seteff-t">' + set.name + ' ' + n + '칸 맞춤</p><p class="seteff-s">네 칸을 다 맞추면 「' + set.effect + ': ' + set.effectLine + '」</p>') + '</div></section>' +
        '<div class="sec-h plain" style="margin-top:18px"><h2>세트 갈아입기</h2><span class="sec-meta">누르면 네 칸이 한 번에</span></div>' +
        '<div class="presets" role="group" aria-label="세트">' + presets + '</div>' +
        '<section class="closet"><div class="closet-h"><h3>내 옷장 · ' + slotName + '</h3><span>위 칸을 누르면 바뀌어요</span></div><ul>' + closet + '</ul></section>' +
        '<section class="stylist"><span class="stylist-ic" aria-hidden="true">' + icon('hanger') + '</span><div class="bubble"><span class="bubble-who">코디 AI 스타일리스트</span>' + esc(D.outfitTip) + '<p style="margin-top:8px">' + noteAI() + '</p></div></section>'
    };
  }

  /* ── 화면: 훈련장 — 보스 = 그날의 중요한 자리 ───────────── */
  function bossPreview(st) {
    var who = sitWho(st);
    var pick = D.schedulePicks.filter(function (p) { return p.id === S.train.pick && p.situation === st.id; })[0];
    return '<section class="bosscard panel" aria-label="보스 미리 보기" aria-live="polite">' +
      '<div class="bosscard-top"><span class="bosscard-pic">' + charImg(who.img, '') + '</span><div class="bosscard-txt">' +
      '<p class="bosscard-k">보스 · ' + st.name + (pick ? '<span>' + pick.time + ' ' + pick.title + '</span>' : '') + '</p>' +
      '<p class="bosscard-who"><b>' + (st.role || who.name) + '</b><span>' + (st.role ? 'AI 상대 캐릭터' : who.role) + '</span></p>' +
      '<p class="bosscard-q">“' + st.q + (st.full ? ' ' + who.lead : '') + '”</p></div></div>' +
      '<p class="points-h">평가 포인트 3</p><ol class="points">' + st.points.map(function (pt, i) {
        return '<li><em>' + (i + 1) + '</em><span><b>' + pt[0] + '</b>' + pt[1] + '</span></li>';
      }).join('') + '</ol>' +
      '<p class="bosscard-note">' + noteAI() + (st.full ? '' : '<span class="note-lock">' + icon('lock') + '예시에서는 면접 스테이지만 끝까지 열려 있어요</span>') + '</p></section>';
  }
  function vTrain() {
    var T = S.train;
    var st = sit();
    var who = D.cast[T.who];
    var picks = D.schedulePicks.map(function (p) {
      var s2 = sitById(p.situation);
      return '<button type="button" class="pick' + (p.main ? ' is-main' : '') + '" role="radio" aria-checked="' + (T.pick === p.id) + '" data-act="pick" data-v="' + p.id + '" data-k="pick-' + p.id + '">' +
        '<b class="num">' + p.time + '</b><span class="pick-t">' + p.title + '</span><span class="pick-s">' + icon('arrow-r') + s2.name + '</span></button>';
    }).join('');
    var sits = D.situations.map(function (x) {
      return '<button type="button" class="sit" role="radio" aria-checked="' + (st.id === x.id) + '" data-act="situation" data-v="' + x.id + '" data-k="sit-' + x.id + '">' + icon(x.icon) + '<span>' + x.name + '</span></button>';
    }).join('');
    var cast = Object.keys(D.cast).map(function (k) {
      var c = D.cast[k];
      return '<button type="button" class="cast-card" role="radio" aria-checked="' + (T.who === k) + '" data-act="who" data-v="' + k + '" data-k="who-' + k + '" aria-label="' + c.name + ', ' + c.role + '"><span class="cast-check" aria-hidden="true">' + icon('check') + '</span><span class="cast-pic">' + charImg(c.img, '') + '</span><span class="cast-txt"><b>' + c.name + '</b><span>' + c.role + '</span></span></button>';
    }).join('');
    var lv = D.intensity.map(function (t, i) { return '<button type="button" role="radio" aria-checked="' + (T.intensity === i) + '" data-act="intensity" data-v="' + i + '" data-k="int-' + i + '">' + t + '</button>'; }).join('');
    var nodes = D.stages.map(function (s2) {
      if (!s2.free) return '<li><a class="node is-lock" href="#/pass" data-k="stage-' + s2.n + '" aria-label="' + s2.n + '단계 ' + s2.name + ', 잠금, 시즌 패스에서 열려요"><span class="node-c">' + icon('lock') + '</span><b>' + s2.name + '</b><span class="free">시즌 패스</span></a></li>';
      return '<li><button type="button" class="node" role="radio" aria-checked="' + (T.stage === s2.n) + '" data-act="stage" data-v="' + s2.n + '" data-k="stage-' + s2.n + '" aria-label="' + s2.n + '단계 ' + s2.name + ', 무료"><span class="node-c">' + s2.n + '</span><b>' + s2.name + '</b><span class="free">무료</span></button></li>';
    }).join('');
    var interviewOnly = st.full
      ? '<div class="sec-h plain" style="margin-top:18px"><h2>면접관 고르기</h2><span class="sec-meta">AI 목소리로 질문해요</span></div>' +
        '<div class="cast" role="radiogroup" aria-label="면접관">' + cast + '</div>' +
        '<p class="cast-say"><b>' + who.name + '</b> · ' + who.desc + '</p>' +
        '<section class="field"><div class="field-h"><h3>난이도</h3><span>압박 강도</span></div><div class="seg3" role="radiogroup" aria-label="난이도">' + lv + '</div></section>' +
        '<section class="field"><div class="field-h"><h3>스테이지</h3><span>1 · 2 무료 · 3 · 4 시즌 패스</span></div>' +
        '<div class="map panel"><span class="map-path" aria-hidden="true"></span><ol role="radiogroup" aria-label="스테이지">' + nodes + '</ol>' +
        '<div class="map-foot"><span>3 · 4단계는 시즌 패스에서 열려요</span><a href="#/pass" data-k="to-pass">시즌 패스' + icon('chev-r') + '</a></div></div></section>'
      : '';
    return {
      tab: 'train', top: hud(),
      body:
        '<div class="sec-h" style="margin-top:2px">' + ribbon('훈련장', '', 'h1') + '<span class="chip chip-navy">보스 = 그날의 중요한 자리</span></div>' +
        '<p class="lead">사람마다 중요한 자리가 달라요. 상황을 고르면 <b>상대 캐릭터 · 첫 질문 · 평가 포인트</b>가 바뀌어요.</p>' +
        '<div class="sec-h plain" style="margin-top:16px"><h2>내 일정에서 고르기</h2><span class="sec-meta">오늘 3개 · D-4</span></div>' +
        '<div class="picks" role="radiogroup" aria-label="내 일정에서 고르기">' + picks + '</div>' +
        '<div class="sec-h plain" style="margin-top:16px"><h2>상황 고르기</h2><span class="sec-meta">6가지</span></div>' +
        '<div class="sits" role="radiogroup" aria-label="상황">' + sits + '</div>' +
        bossPreview(st) + interviewOnly +
        '<div class="cta"><a class="btn btn-primary btn-lg btn-block" href="#/boss" data-act="startBoss" data-k="start-boss">' + (st.full ? '보스 스테이지 도전' : st.name + ' 보스 미리 보기') + icon('arrow-r') + '</a>' +
        '<p class="calm" style="margin:0">질문 하나가 라운드 하나예요. 이기고 지는 싸움이 아니라 내 답을 완성하는 도전이에요.</p></div>'
    };
  }

  /* ── 화면: 보스 스테이지 ─────────────────────────── */
  function vBossIntro(st) {
    var who = D.cast[st.who];
    var stage = st.scene === 'stage';
    var arena = stage
      ? '<section class="arena' + (bgSrc('stage') ? ' has-png' : '') + '" data-pngbox aria-label="상대 캐릭터 ' + st.role + '">' + scene('stage', arenaSvg()) + charImg(who.img, st.role + ' 캐릭터(원작 일러스트)') +
        (bgSrc('stage') ? '<div class="arena-front" aria-hidden="true"><img class="twin" src="' + bgSrc('stage') + '" alt=""></div>' : '') + '<div class="desk">' + deskSvg() + '</div>'
      : '<section class="arena is-town' + (bgSrc('town') ? ' has-png' : '') + '" data-pngbox aria-label="상대 캐릭터 ' + st.role + '">' + scene('town', townSvg()) + platSvg() + charImg(who.img, st.role + ' 캐릭터(원작 일러스트)');
    return {
      tabs: false,
      top: '<header class="bossbar"><a class="back" href="#/train" data-act="back" data-k="back" aria-label="보스 스테이지 나가기">' + icon('close') + '</a>' +
        '<div class="bossbar-t"><small>보스 · 그날의 중요한 자리</small><h1 tabindex="-1">' + st.name + ' · 미리 보기</h1></div><span class="chip chip-navy">' + icon(st.icon) + '미리 보기</span></header>',
      body:
        arena + '<div class="plate"><b>' + st.role + '</b><span>AI 상대 캐릭터 · ' + st.where + '</span></div>' +
        '<span class="chip chip-line arena-chip">' + icon('target') + '내 답을 완성하는 도전</span></section>' +
        '<section class="qbox panel"><div class="qbox-k"><span>첫 질문 · ' + st.name + '</span>' + noteAI() + '</div><p>“' + st.q + '”</p></section>' +
        '<section class="bosscard panel" style="margin-top:14px"><p class="points-h" style="margin-top:0">평가 포인트 3</p><ol class="points">' + st.points.map(function (pt, i) {
          return '<li><em>' + (i + 1) + '</em><span><b>' + pt[0] + '</b>' + pt[1] + '</span></li>';
        }).join('') + '</ol></section>' +
        '<p class="locked-note">' + icon('lock') + '<span><b>예시에서는 면접 스테이지만 끝까지 열려 있어요.</b> 실제 서비스에서는 이 자리도 라운드마다 답을 완성하고 결과를 받아요.</span></p>' +
        '<div class="cta"><button type="button" class="btn btn-primary btn-block" data-act="toInterview" data-k="to-interview">' + icon('mic') + 'D-4 2차 면접 스테이지 해 보기</button>' +
        '<a class="btn btn-block" href="#/train" data-k="to-train">다른 자리 고르기</a></div>'
    };
  }
  function vBoss() {
    if (!sit().full) return vBossIntro(sit());
    var B = S.boss;
    var r = Math.max(0, Math.min(B.round, 2));
    var R = D.rounds[r];
    var who = D.cast[S.train.who];
    var q = R.q + (R.withLead ? ' ' + who.lead : '');
    var text = B.text[r] || '';
    var used = B.used[r] || [];
    var sub = !!B.submitted[r];
    var stage = D.stages.filter(function (s) { return s.n === S.train.stage; })[0] || D.stages[0];
    var dots = [0, 1, 2].map(function (i) { return '<i class="' + (B.submitted[i] ? 'on' : i === r ? 'now' : '') + '"></i>'; }).join('');
    var pieces = R.pieces.map(function (pc, i) {
      var on = used.indexOf(i) > -1;
      return '<button type="button" class="piece" data-act="piece" data-v="' + i + '" data-k="piece-' + i + '" aria-pressed="' + on + '" title="' + esc(pc[1]) + '">' + icon(on ? 'check' : 'arrow-r') + pc[0] + '</button>';
    }).join('');
    var last = r === 2;
    var cta = sub
      ? '<button type="button" class="btn btn-primary btn-lg btn-block" data-act="' + (last ? 'finishBoss' : 'nextRound') + '" data-k="boss-next">' + (last ? '스테이지 결과 보기' : '다음 라운드') + icon('arrow-r') + '</button>'
      : '<button type="button" class="btn btn-primary btn-lg btn-block" data-act="submit" data-k="boss-submit"' + (text.trim() ? '' : ' disabled') + '>이 답으로 완성</button>';
    return {
      tabs: false,
      top: '<header class="bossbar"><a class="back" href="#/train" data-act="back" data-k="back" aria-label="보스 스테이지 나가기">' + icon('close') + '</a>' +
        '<div class="bossbar-t"><small>보스 · 그날의 중요한 자리 · ' + stage.n + '단계</small><h1 tabindex="-1">2차 면접 · ○○커머스</h1></div>' +
        '<div class="rounds" role="img" aria-label="라운드 ' + (r + 1) + ' / 3">' + dots + '<b class="num">' + (r + 1) + '/3</b></div></header>',
      body:
        '<section class="arena' + (bgSrc('stage') ? ' has-png' : '') + '" data-pngbox aria-label="상대 캐릭터 ' + who.name + '">' + scene('stage', arenaSvg()) + charImg(who.img, who.name + ' 캐릭터 — ' + who.role + '(원작 일러스트)') +
        (bgSrc('stage') ? '<div class="arena-front" aria-hidden="true"><img class="twin" src="' + bgSrc('stage') + '" alt=""></div>' : '') +
        '<div class="desk">' + deskSvg() + '</div><div class="plate"><b>' + who.name + '</b><span>' + who.role + ' · ' + D.intensity[S.train.intensity] + '</span></div>' +
        '<span class="chip chip-line arena-chip">' + icon('target') + '내 답을 완성하는 도전</span></section>' +
        '<section class="qbox panel"><div class="qbox-k"><span>라운드 ' + (r + 1) + ' · ' + R.tag + '</span><span class="voice-note">AI 목소리 · 예시</span></div><p>“' + q + '”</p>' +
        '<p class="qbox-pts">평가 포인트 · ' + sit().points.map(function (pt) { return pt[0]; }).join(' · ') + '</p>' +
        '<div class="voice"><button type="button" class="btn" data-act="voice" data-k="voice">' + icon('volume') + '<span>AI 목소리로 듣기</span></button></div></section>' +
        '<section class="challenge"><div class="challenge-h"><h2 style="font:400 16px/1.25 var(--f-disp)">답 조각</h2><span>골라 붙이거나 직접 써요 · <b class="num">' + used.length + '</b>/' + R.pieces.length + '</span></div>' +
        '<div class="pieces" role="group" aria-label="답 조각">' + pieces + '</div>' +
        '<label class="sr-only" for="ans">내 답</label><textarea class="answer" id="ans" data-k="answer" placeholder="답 조각을 누르거나 여기에 직접 써도 돼요">' + esc(text) + '</textarea>' +
        '<div class="answer-row"><span><b class="num" data-count>' + text.length + '</b>자</span><button type="button" data-act="clearAns" data-k="clear">지우기</button></div></section>' +
        (sub ? '<section class="fb panel' + (flash.fb ? ' is-new' : '') + '" aria-live="polite"><div class="fb-row"><em>좋았어요</em><p>' + esc(R.good) + '</p></div><div class="fb-row"><em class="fix">다듬어요</em><p>' + esc(R.fix) + '</p></div>' + noteAI() + '</section>' : '') +
        '<div class="boss-cta">' + cta + '</div>' +
        '<p class="calm">체력이나 점수로 겨루지 않아요. 라운드마다 내 답을 한 문장씩 완성해요.</p>'
    };
  }

  /* ── 화면: 스테이지 결과 ─────────────────────────── */
  function vResult() {
    var R = D.resultStats;
    var b = S.base;
    var who = D.cast[S.train.who];
    var xp = S.boss.lastXP || 60;
    var rows = D.threeA.map(function (t) {
      var v = R[t.key], bv = b[t.key];
      return '<div class="stat" role="img" aria-label="' + t.name + ' ' + bv + '에서 ' + v + '으로, ' + (v - bv) + ' 올랐어요"><div class="stat-h" aria-hidden="true"><b class="stat-n">' + t.name + '</b><span class="stat-ko">' + t.note + '</span><strong class="stat-v num"><span class="muted" style="font-size:14px;font-weight:700">' + bv + ' → </span>' + v + '<small>+' + (v - bv) + '</small></strong></div>' + tape(v, { base: bv }) + '</div>';
    }).join('');
    var moments = D.moments.map(function (m) {
      return '<div class="moment"><b>' + m[0] + '</b><span>' + m[1] + '</span><em class="' + (m[2] ? '' : 'fix') + '">' + (m[2] ? '좋았어요' : '고쳐요') + '</em></div>';
    }).join('');
    var next = D.nextQuests.map(function (t, i) { return '<li><i>' + (i + 1) + '</i><span>' + t + '</span>' + xpChip(10) + '</li>'; }).join('');
    return {
      tab: 'train',
      top: subbar('스테이지 결과', '#/train'),
      body:
        '<div class="sec-h" style="margin-top:2px">' + ribbon('스테이지 클리어', 'honey') + '<span class="sec-meta">2차 면접 · 1단계 기본 질문</span></div>' +
        '<section class="res-hero"><div class="res-score" data-k="score"><b class="num">' + R.total + '</b><small>종합</small></div><div class="res-txt"><span class="res-tag">' + icon('check') + D.verdict.tag + '</span><h2>' + D.verdict.line + '</h2><p>' + who.name + ' · 라운드 3개 · ' + D.verdict.sub + '</p>' + xpChip(xp, true) + '</div></section>' +
        '<section class="gains panel"><h3>3A 획득<small>외모 점수가 아니라 준비와 태도의 눈금</small></h3>' + rows +
        '<div class="legend" aria-hidden="true"><span><i class="lg-b"></i>캐릭터 만들 때</span><span><i class="lg-g"></i>이번 스테이지에서 오른 만큼</span></div></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>다시 볼 순간</h2><span class="sec-meta">3개</span></div><div class="moments panel">' + moments + '</div></section>' +
        '<section class="sec"><div class="sec-h">' + ribbon('다음 퀘스트 3개') + '<span class="sec-meta">내일 오늘의 퀘스트에 붙어요</span></div><ol class="nextq">' + next + '</ol></section>' +
        say('mentor_cheer', '원장님 캐릭터 — 두 주먹을 쥐고 응원하는 모습', '원장님 한마디', esc(D.mentorWord), { w: 108, ai: true }) +
        '<div class="cta-2"><a class="btn" href="#/boss" data-act="retry" data-k="retry">' + icon('refresh') + '한 번 더 도전</a><a class="btn btn-navy" href="#/pass" data-k="to-pass">' + icon('lock') + '압박 면접</a></div>' +
        '<div class="cta"><a class="btn btn-primary btn-block" href="#/home" data-k="to-home">홈으로</a></div>'
    };
  }

  /* ── 화면: 아카데미 ─────────────────────────────── */
  function vAcademy() {
    var A = D.academy;
    var weeks = A.season.weeks.map(function (w, i) {
      return '<div class="wk' + (i === 0 ? ' on' : '') + '"><b>' + (i + 1) + '주</b><span>' + w + '</span>' + (i === 0 ? '<div class="wk-bar" aria-hidden="true"><i></i></div>' : '') + '</div>';
    }).join('');
    var route = A.route.map(function (r, i) {
      var done = i === 0;
      return '<li class="skill' + (done ? ' is-done' : '') + '"><span class="skill-ic num" aria-hidden="true">' + (done ? icon('check') : (i + 1)) + '</span><span><b>' + r.title + '</b><span>' + r.lesson + '</span></span><span class="skill-r">' + (done ? '배움 완료' : '<span class="num">' + r.min + '분</span>') + '</span></li>';
    }).join('');
    var three = A.threeA.map(function (t, i) {
      var icons = ['shirt', 'hand', 'chat', 'star'];
      var rec = i === 1;
      return '<li class="skill"><span class="skill-ic" aria-hidden="true">' + icon(icons[i]) + '</span><span><b>' + t.title + '</b><span>' + t.desc + '</span></span><span class="skill-r"><span class="skill-a">' + t.a + '</span>' + (rec ? '이번 주 추천' : '') + '</span></li>';
    }).join('');
    var c = A.review.cards[S.book] || A.review.cards[0];
    var dots = A.review.cards.map(function (x, i) { return '<i class="' + (i === S.book ? 'on' : '') + '"></i>'; }).join('');
    return {
      tab: 'academy', top: hud(),
      body:
        '<h1 class="sr-only" tabindex="-1">아카데미</h1>' +
        '<section class="season panel"><div class="season-banner' + (bgSrc('town') ? ' has-png' : '') + '" data-pngbox>' + scene('town', townSvg()) +
        charImg('mentor_base', '원장님 캐릭터 — 손가락으로 위를 가리키는 모습') + '<span class="chip chip-line season-chip">' + icon('door') + 'FIT 아카데미</span></div>' +
        '<div class="season-top"><div><p class="season-k">아카데미 · ' + A.season.name + '</p><h2>4주 시즌 · 1주 차</h2><p>원장님 강의 루트와 3A 레슨을 스킬로 배워요. 4주 뒤 시즌 결산에서 캐릭터 카드를 다시 재요.</p></div></div>' +
        '<div class="weeks">' + weeks + '</div><p class="season-note">' + noteSian() + '</p></section>' +
        '<section class="sec"><div class="sec-h">' + ribbon('스킬 · 강의 루트') + '<span class="sec-meta">4모듈</span></div><ul class="skills">' + route + '</ul></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>3A 레슨 스킬</h2><span class="sec-meta">원장님 프로그램</span></div><ul class="skills">' + three + '</ul></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>스킬북 · 복습 카드</h2><span class="sec-meta">' + A.review.title + '</span></div>' +
        '<div class="book"><article class="book-card panel" aria-live="polite"><p class="book-k">CARD ' + (S.book + 1) + ' / ' + A.review.cards.length + '</p><h3>' + c.h + '</h3><p>' + c.p + '</p></article>' +
        '<div class="book-nav"><button type="button" class="btn" data-act="book" data-v="-1" data-k="book-prev"' + (S.book === 0 ? ' disabled' : '') + '>' + icon('chev-l') + '이전</button><span class="book-dots" aria-hidden="true">' + dots + '</span><button type="button" class="btn" data-act="book" data-v="1" data-k="book-next"' + (S.book === A.review.cards.length - 1 ? ' disabled' : '') + '>다음' + icon('chev-r') + '</button></div></div></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>오늘의 수련</h2><span class="sec-meta">과제</span></div><div class="task panel"><p>' + A.task + '</p>' +
        (S.task ? '<span class="xp-chip is-got">' + icon('check') + '완료</span>' : '<button type="button" class="btn btn-honey" data-act="task" data-k="task">했어요 +10</button>') + '</div></section>' +
        '<div class="cta"><a class="btn btn-block" href="#/master" data-k="to-master">' + icon('door') + '원장실 면담 신청</a></div>'
    };
  }

  /* ── 화면: 원장실 면담 ───────────────────────────── */
  function vMaster() {
    var M = S.master;
    var st = curStats();
    var progs = D.consulting.map(function (c) {
      return '<button type="button" class="prog" role="radio" aria-checked="' + (M.program === c.id) + '" data-act="program" data-v="' + c.id + '" data-k="prog-' + c.id + '"><span class="radio" aria-hidden="true"></span><span class="prog-en">' + c.name + '</span><b>' + c.kr + '</b><p>' + c.desc + '</p><small><span>' + c.format + '</span><span>' + c.area + '</span></small></button>';
    }).join('');
    var contact = D.contacts.map(function (t, i) { return '<button type="button" role="radio" aria-checked="' + (M.contact === i) + '" data-act="contact" data-v="' + i + '" data-k="contact-' + i + '">' + t + '</button>'; }).join('');
    var prog = D.consulting.filter(function (c) { return c.id === M.program; })[0];
    return {
      tab: 'academy',
      top: subbar('원장실 면담', '#/academy'),
      body:
        say('mentor_explain', '원장님 캐릭터 — 태블릿을 들고 설명하는 모습', '원장님', '캐릭터 카드를 보고 지수 님께 맞는 프로그램을 같이 골라 볼게요.', { w: 96 }) +
        '<section class="attach panel"><span class="attach-pic">' + charImg('jisu_base', '') + '</span><span><b>캐릭터 카드 첨부</b><span>Lv ' + S.level + ' · 3A ' + st.app + ' · ' + st.att + ' · ' + st.aff + ' · ' + D.palettes[S.tone].label + '</span></span>' +
        '<button type="button" class="switch-hit" role="switch" aria-checked="' + M.attach + '" data-act="attach" data-k="attach" aria-label="캐릭터 카드 첨부"><span class="switch" aria-hidden="true"></span></button></section>' +
        (M.sent
          ? '<section class="sent panel" aria-live="polite"><h3>면담 신청을 남겼어요</h3><p>' + prog.kr + ' · ' + D.contacts[M.contact] + '로 연락 · 캐릭터 카드 ' + (M.attach ? '첨부' : '첨부 안 함') + '</p><p class="demo-note" style="margin-top:10px">' + icon('info') + '예시 화면이라 실제로 보내지지 않아요</p><button type="button" class="btn btn-block" style="margin-top:12px" data-act="unsend" data-k="unsend">다시 고르기</button></section>'
          : '<section class="sec"><div class="sec-h">' + ribbon('프로그램 고르기') + '<span class="sec-meta">원장님 제안서 문장 그대로</span></div><div class="progs" role="radiogroup" aria-label="컨설팅 프로그램">' + progs + '</div></section>' +
            '<section class="field"><div class="field-h"><h3>연락 방법</h3><span>편한 것 하나</span></div><div class="seg3" role="radiogroup" aria-label="연락 방법">' + contact + '</div></section>' +
            '<button type="button" class="consent" role="checkbox" aria-checked="' + M.consent + '" data-act="consent" data-k="consent"><span class="box">' + icon('check') + '</span><span><b>(필수)</b> 면담 안내를 위해 이름 · 연락처 · ' + (M.attach ? '캐릭터 카드를 ' : '신청 내용을 ') + '아카데미에 보내는 데 동의해요.</span></button>' +
            '<div class="cta"><button type="button" class="btn btn-primary btn-lg btn-block" data-act="send" data-k="send"' + (M.consent ? '' : ' disabled') + '>' + icon('send') + '면담 신청하기</button></div>' +
            '<p class="demo-note">' + icon('info') + '예시 화면이라 실제로 보내지지 않아요</p>')
    };
  }

  /* ── 화면: 시즌 패스 ────────────────────────────── */
  function vPass() {
    var P = D.pass;
    var rows = P.levels.map(function (l, i) {
      var got = S.level >= l;
      return '<div class="track-lv' + (S.level === l ? ' is-now' : '') + '">Lv ' + l + '</div>' +
        '<div class="rw' + (got ? ' is-got' : '') + '">' + icon(got ? 'check' : 'gem') + '<span>' + P.free[i] + '</span></div>' +
        '<div class="rw is-plus">' + icon('lock') + '<span>' + P.plus[i] + '</span></div>';
    }).join('');
    var plans = P.plans.map(function (p) {
      return '<article class="plan panel' + (p.id === 'plus' ? ' is-plus' : '') + '"><div class="plan-h"><b>' + p.name + '</b><span>' + p.price + '</span></div><ul>' + p.items.map(function (t) { return '<li>' + icon('check') + t + '</li>'; }).join('') + '</ul></article>';
    }).join('');
    return {
      tab: 'train',
      top: subbar('시즌 패스', '#/train'),
      body:
        '<section class="pass-hero"><small>시즌 1 「첫인상」 · 4주</small><h2>레벨마다 받을 보상이 미리 다 보여요</h2><p>뽑기 같은 확률형 보상은 없어요. 퀘스트로 쌓은 레벨만큼, 정해진 보상을 받아요.</p><span class="chip chip-wine">플러스 가격 · 협의 중</span></section>' +
        '<section class="track panel" aria-label="시즌 패스 보상"><div class="track-grid" style="grid-template-columns:44px 1fr 1fr">' +
        '<div></div><div class="track-row-h">무료<small>모두 받아요</small></div><div class="track-row-h">플러스<small>협의 중</small></div>' + rows + '</div>' +
        '<p class="track-note">' + icon('info') + '지금 Lv ' + S.level + ' · 받은 보상은 진하게, 플러스 보상은 점선으로 보여요</p></section>' +
        '<section class="sec"><div class="sec-h plain"><h2>이용 등급</h2><span class="sec-meta">가격은 협의 중</span></div><div class="plans">' + plans + '</div></section>' +
        '<div class="cta"><button type="button" class="btn btn-block" aria-disabled="true" data-act="soon" data-k="soon">플러스 알아보기 · 가격 협의 중</button></div>'
    };
  }

  /* ── 화면: 마이 ─────────────────────────────────── */
  function vMy() {
    var links = [
      ['#/card', 'cards', '캐릭터 카드', '3A 능력치 · 속성 컬러'],
      ['#/pass', 'ticket', '시즌 패스', '무료 · 플러스 보상'],
      ['#/master', 'door', '원장실 면담', '컨설팅 3종 · 카드 첨부'],
      ['#/create', 'refresh', '캐릭터 다시 만들기', '세 가지 질문 다시 답하기']
    ];
    return {
      tab: '',
      top: subbar('마이', '#/home'),
      body:
        '<section class="my-top panel"><span class="my-pic">' + charImg('jisu_base', '') + '</span><div><h2>' + D.persona.name + '</h2><p>' + D.persona.job + ' · ' + D.persona.goal + '</p><p class="num" style="font-weight:700;color:var(--cocoa)">Lv ' + S.level + ' · ' + S.xp + ' XP · 연속 ' + S.streak + '일</p></div></section>' +
        '<nav class="links panel" aria-label="마이 메뉴">' + links.map(function (l) {
          return '<a class="link" href="' + l[0] + '"' + (l[0] === '#/create' ? ' data-act="recreate"' : '') + ' data-k="my-' + l[1] + '"><span class="link-ic">' + icon(l[1]) + '</span><span><b>' + l[2] + '</b><small>' + l[3] + '</small></span>' + icon('chev-r') + '</a>';
        }).join('') +
        '<button type="button" class="link is-danger" data-act="reset" data-k="my-reset"><span class="link-ic">' + icon('close') + '</span><span><b>예시 기록 지우기</b><small>경험치 · 장비 · 퀘스트를 처음 상태로</small></span>' + icon('chev-r') + '</button></nav>' +
        '<p class="demo-note">' + icon('info') + '캘린더 연결 · 알림 설정은 실제 서비스에서 붙어요</p>' +
        '<p class="foot-note">예시 데이터 · 캐릭터는 원작 일러스트 · 원장님 캐릭터는 원장님 확인 후 공개(지금은 자리 표시) · 코칭 문장은 AI 예시(원장님 감수 전) · 면접관 목소리는 AI 목소리 · 가격은 협의 중</p>'
    };
  }

  /* ── 그리기 · 이동 ─────────────────────────────── */
  var VIEWS = { create: vCreate, card: vCard, home: vHome, quest: vQuest, gear: vGear, train: vTrain, boss: vBoss, result: vResult, academy: vAcademy, master: vMaster, pass: vPass, my: vMy };
  var flash = {};
  var navCount = 0;
  var lastRoute = '';
  var lastXp = null;

  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/');
    return { name: parts[0] || '', arg: parts[1] || '', key: h };
  }

  function render(opts) {
    opts = opts || {};
    var r = route();
    if (!VIEWS[r.name]) { location.replace('#/' + (S.created ? 'home' : 'create')); return; }
    var same = r.key === lastRoute;
    var viewEl = document.getElementById('view');
    var keepScroll = same && viewEl ? viewEl.scrollTop : 0;
    var active = document.activeElement;
    var focusKey = same && active && active.getAttribute ? active.getAttribute('data-k') : null;
    if (!same) stopVoice();
    var v = VIEWS[r.name](r.arg);
    app.className = 'app view-' + r.name + (v.cls ? ' ' + v.cls : '');
    app.innerHTML = (v.top || '') + '<main class="view" id="view">' + v.body + '</main>' + (v.tabs === false ? '' : tabs(v.tab));
    var view = document.getElementById('view');
    if (same) view.scrollTop = keepScroll;
    /* 경험치 줄자: 이전 값에서 새 값으로 차오르게 */
    var pct = xpPct();
    var xt = app.querySelector('[data-tape="xp"]');
    if (xt && lastXp !== null && lastXp !== pct && !RM) {
      xt.style.setProperty('--v', lastXp);
      requestAnimationFrame(function () { requestAnimationFrame(function () { xt.style.setProperty('--v', pct); }); });
    }
    lastXp = pct;
    /* 옆 안내 바로 가기 표시 */
    var links = document.querySelectorAll('.side-nav a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-r') === r.name) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    document.title = (titleOf(r.name) ? titleOf(r.name) + ' · ' : '') + '황정선 FIT · 대안 2 게임형 FIT 퀘스트';
    if (focusKey) {
      var f = app.querySelector('[data-k="' + focusKey.replace(/"/g, '\\"') + '"]');
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    } else if (!same && navCount > 0 && !opts.noFocus) {
      var h1 = app.querySelector('h1');
      if (h1) { if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1'); try { h1.focus({ preventScroll: true }); } catch (e2) { h1.focus(); } }
    }
    lastRoute = r.key;
    var fl = flash;
    flash = {};
    if (!same) after(r, fl);
  }
  function titleOf(n) {
    return { create: '캐릭터 만들기', card: '캐릭터 카드', home: '홈', quest: '퀘스트', gear: '장비실', train: '훈련장', boss: '보스 스테이지', result: '스테이지 결과', academy: '아카데미', master: '원장실 면담', pass: '시즌 패스', my: '마이' }[n];
  }
  function after(r) {
    if (r.name === 'result' && S.boss.pending > 0) {
      var n = S.boss.pending;
      S.boss.pending = 0;
      save();
      setTimeout(function () { gain(n, app.querySelector('.res-score'), '보스 스테이지 클리어', S.boss.badge); S.boss.badge = false; save(); }, RM ? 0 : 260);
    }
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

  /* ── 경험치 · 레벨 업 · 알림 ─────────────────────── */
  var DS = 1;
  function gain(n, el, reason, withBadge) {
    var before = S.level;
    S.xp += n;
    var after = levelOf(S.xp);
    if (after > S.level) S.level = after;
    save();
    floatXP(n, el);
    announce('경험치 ' + n + ' 획득' + (reason ? ' · ' + reason : ''));
    refreshXP();
    if (after > before) setTimeout(function () { levelUp(before, after, withBadge); }, RM ? 0 : 480);
  }
  function refreshXP() {
    var pct = xpPct();
    var xt = app.querySelector('[data-tape="xp"]');
    if (xt) xt.style.setProperty('--v', pct);
    lastXp = pct;
    var sp = span(S.level), inLv = S.xp - sp.from, need = sp.to - sp.from;
    var a = app.querySelector('[data-xp-in]'), b = app.querySelector('[data-xp-need]');
    if (a) a.textContent = inLv;
    if (b) b.textContent = need - inLv;
  }
  function floatXP(n, el) {
    var scr = document.getElementById('screen').getBoundingClientRect();
    var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    var w = scr.width / DS;
    var x = r ? (r.left + r.width / 2 - scr.left) / DS : w / 2;
    var y = r ? (r.top - scr.top) / DS : scr.height / DS / 2;
    var f = document.createElement('div');
    f.className = 'float';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = icon('gem') + '+' + n + ' XP';
    f.style.left = Math.max(64, Math.min(w - 64, x)) + 'px';
    f.style.top = Math.max(70, y) + 'px';
    layer.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1150);
  }
  function announce(t) { announcer.textContent = ''; setTimeout(function () { announcer.textContent = t; }, 30); }
  var toastTimer = null;
  function toast(t) {
    var old = layer.querySelector('.toast');
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = icon('info') + '<span>' + esc(t) + '</span>';
    layer.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2400);
  }
  var lastFocus = null;
  function levelUp(from, to, withBadge) {
    if (layer.querySelector('.modal')) return;
    var b = withBadge ? D.badge : { name: '꾸준함 Lv ' + to, sub: '레벨 ' + to + ' 와펜' };
    lastFocus = document.activeElement;
    var m = document.createElement('div');
    m.className = 'modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'lvup-t');
    m.innerHTML = '<div class="lvup">' + raysSvg() + '<h2 class="lvup-k" id="lvup-t">LEVEL UP</h2>' +
      '<div class="lvup-tags">' + tagLv(from, true) + icon('arrow-r') + tagLv(to, true) + '</div>' +
      '<div class="lvup-badge">' + patch() + '<div><small>새 와펜</small><b>' + b.name + '</b><span>' + b.sub + '</span></div></div>' +
      '<p>레벨은 외모 점수가 아니라 <b>꾸준함의 기록</b>이에요. ' + S.streak + '일 동안 쌓은 준비가 레벨 ' + numJosa(to, '이', '가') + ' 됐어요.</p>' +
      '<button type="button" class="btn btn-primary btn-block" data-act="closeModal">좋아요</button></div>';
    layer.appendChild(m);
    announce('레벨 업! 레벨 ' + to);
    var btn = m.querySelector('button');
    setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }, 30);
  }
  function closeModal() {
    var m = layer.querySelector('.modal');
    if (m) m.parentNode.removeChild(m);
    if (lastFocus && document.body.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); } }
  }

  /* ── AI 목소리 ──────────────────────────────────── */
  var audio = null;
  function setVoiceBtn(on) {
    var b = app.querySelector('[data-act="voice"]');
    if (!b) return;
    b.classList.toggle('is-playing', on);
    b.innerHTML = icon(on ? 'pause' : 'volume') + '<span>' + (on ? '멈추기' : (b.getAttribute('data-played') ? '다시 듣기' : 'AI 목소리로 듣기')) + '</span>';
  }
  function stopVoice() { if (audio) { try { audio.pause(); } catch (e) { /* 무시 */ } audio = null; } }
  function playVoice(btn) {
    if (audio && !audio.paused) { stopVoice(); setVoiceBtn(false); return; }
    var src = 'assets/voice/' + S.train.who + '-s' + (Math.min(S.boss.round, 2) + 1) + '.mp3';
    try {
      audio = new Audio(src);
      audio.addEventListener('ended', function () { setVoiceBtn(false); });
      audio.addEventListener('error', function () { setVoiceBtn(false); toast('목소리를 불러오지 못했어요.'); });
      btn.setAttribute('data-played', '1');
      setVoiceBtn(true);
      var p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(function () { setVoiceBtn(false); toast('소리를 켤 수 없어요. 기기 소리 설정을 확인해 주세요.'); });
    } catch (e) { setVoiceBtn(false); toast('이 브라우저에서는 소리를 켤 수 없어요.'); }
  }

  /* ── 동작 ──────────────────────────────────────── */
  function resetBoss() { S.boss.round = 0; S.boss.text = ['', '', '']; S.boss.used = [[], [], []]; S.boss.submitted = [false, false, false]; S.boss.runDone = false; }
  var ACTS = {
    ans: function (el) {
      var q = el.getAttribute('data-q'), v = el.getAttribute('data-v');
      var def = D.create.filter(function (x) { return x.id === q; })[0];
      if (def.type === 'multi') {
        var list = (S.answers[q] || []).slice();
        var at = list.indexOf(v);
        if (at > -1) list.splice(at, 1);
        else { list.push(v); if (list.length > (def.max || 2)) list.shift(); }
        S.answers[q] = list;
      } else S.answers[q] = v;
      save(); render();
    },
    next: function () { S.createStep = Math.min(2, (S.createStep || 0) + 1); save(); render(); focusTop(); },
    prev: function () { S.createStep = Math.max(0, (S.createStep || 0) - 1); save(); render(); focusTop(); },
    finish: function () {
      var c = computeBase(S.answers);
      S.tone = c.tone; S.base = c.base; S.stats = null; S.created = true; S.createStep = 0;
      save(); go('#/card');
      setTimeout(function () { toast('캐릭터가 태어났어요! 능력치는 지금의 기준선이에요.'); }, 60);
    },
    coach: function (el) { S.coach = el.getAttribute('data-v'); save(); render(); },
    check: function (el) {
      var q = el.getAttribute('data-q'), i = +el.getAttribute('data-i');
      var list = (S.checks[q] || []).slice();
      list[i] = !list[i];
      S.checks[q] = list;
      var key = q + ':' + i, grant = list[i] && !S.granted[key];
      if (grant) S.granted[key] = true;
      save(); render();
      if (grant) gain(5, app.querySelector('[data-k="check-' + i + '"] .xp-chip'), '준비물 체크');
    },
    depart: function (el) {
      var q = el.getAttribute('data-q');
      if (S.done[q]) return;
      var e = D.events.filter(function (x) { return x.id === q; })[0];
      S.done[q] = true;
      flash.stamp = q;
      save(); render();
      var head = app.querySelector('.qhead');
      var vw = document.getElementById('view');
      if (head && vw) { vw.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
      gain(e.xp, head ? head.querySelector('h2') : null, '퀘스트 완료');
    },
    retro: function (el) {
      var first = !S.retro;
      S.retro = el.getAttribute('data-v');
      save(); render();
      if (first) gain(10, app.querySelector('[data-k="retro-' + S.retro + '"]'), '회고');
    },
    slot: function (el) { S.gear.focus = el.getAttribute('data-v'); save(); render(); },
    preset: function (el) {
      var k = el.getAttribute('data-v');
      var before = lookSet();
      S.gear.preset = k;
      S.gear.slots = JSON.parse(JSON.stringify(D.sets[k].items));
      flash.swap = true;
      flash.pop = true;
      save(); render();
      announce(D.sets[k].name + '로 갈아입었어요');
    },
    wear: function (el) {
      var k = el.getAttribute('data-v');
      var before = lookSet();
      S.gear.slots[S.gear.focus] = k;
      flash.pop = true;
      if (lookSet() !== before) flash.swap = true;
      save(); render();
    },
    who: function (el) { S.train.who = el.getAttribute('data-v'); save(); render(); },
    pick: function (el) {
      var pk = D.schedulePicks.filter(function (x) { return x.id === el.getAttribute('data-v'); })[0];
      S.train.pick = pk.id; S.train.situation = pk.situation; save(); render();
      announce(pk.title + ' → ' + sitById(pk.situation).name + ' 보스');
    },
    situation: function (el) {
      var v = el.getAttribute('data-v');
      var pk = D.schedulePicks.filter(function (x) { return x.id === S.train.pick; })[0];
      S.train.situation = v;
      if (!pk || pk.situation !== v) { var m = D.schedulePicks.filter(function (x) { return x.situation === v; })[0]; S.train.pick = m ? m.id : ''; }
      save(); render();
    },
    practiceFor: function (el, e) {
      e.preventDefault();
      var pk = D.schedulePicks.filter(function (x) { return x.id === el.getAttribute('data-v'); })[0];
      if (pk) { S.train.pick = pk.id; S.train.situation = pk.situation; save(); }
      go('#/train');
    },
    toInterview: function () { S.train.situation = 'interview'; S.train.pick = 'e4'; if (S.boss.runDone) resetBoss(); save(); render(); var vw = document.getElementById('view'); if (vw) vw.scrollTop = 0; focusTop(); },
    intensity: function (el) { S.train.intensity = +el.getAttribute('data-v'); save(); render(); },
    stage: function (el) { S.train.stage = +el.getAttribute('data-v'); save(); render(); },
    startBoss: function (el, e) {
      e.preventDefault();
      if (S.boss.runDone && sit().full) resetBoss();
      save(); go('#/boss');
    },
    retry: function (el, e) { e.preventDefault(); resetBoss(); save(); go('#/boss'); },
    voice: function (el) { playVoice(el); },
    piece: function (el) {
      var r = Math.min(S.boss.round, 2), i = +el.getAttribute('data-v');
      var pc = D.rounds[r].pieces[i][1];
      var used = S.boss.used[r].slice();
      var text = S.boss.text[r] || '';
      var at = used.indexOf(i);
      if (at > -1) { used.splice(at, 1); text = text.replace(pc, '').replace(/\s{2,}/g, ' ').trim(); }
      else { used.push(i); text = (text.trim() ? text.trim() + ' ' : '') + pc; }
      S.boss.used[r] = used; S.boss.text[r] = text;
      save(); render();
    },
    clearAns: function () { var r = Math.min(S.boss.round, 2); S.boss.text[r] = ''; S.boss.used[r] = []; save(); render(); },
    submit: function () {
      var r = Math.min(S.boss.round, 2);
      if (!(S.boss.text[r] || '').trim()) return;
      S.boss.submitted[r] = true; flash.fb = true;
      stopVoice(); save(); render();
      var fb = app.querySelector('.fb');
      if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    },
    nextRound: function () { stopVoice(); S.boss.round = Math.min(2, S.boss.round + 1); save(); render(); var vw = document.getElementById('view'); if (vw) vw.scrollTop = 0; focusTop(); },
    finishBoss: function () {
      stopVoice();
      var first = S.boss.clears === 0;
      S.boss.clears += 1;
      S.boss.runDone = true;
      S.boss.pending = first ? 60 : 20;
      S.boss.lastXP = S.boss.pending;
      if (first && S.badges.indexOf('boss1') < 0) { S.badges.push('boss1'); S.boss.badge = true; }
      S.stats = { app: D.resultStats.app, att: D.resultStats.att, aff: D.resultStats.aff };
      save(); go('#/result');
    },
    book: function (el) { var n = D.academy.review.cards.length; S.book = Math.max(0, Math.min(n - 1, S.book + (+el.getAttribute('data-v')))); save(); render(); },
    task: function (el) { if (S.task) return; S.task = true; save(); render(); gain(10, app.querySelector('.task'), '오늘의 수련'); },
    program: function (el) { S.master.program = el.getAttribute('data-v'); save(); render(); },
    contact: function (el) { S.master.contact = +el.getAttribute('data-v'); save(); render(); },
    attach: function () { S.master.attach = !S.master.attach; save(); render(); },
    consent: function () { S.master.consent = !S.master.consent; save(); render(); },
    send: function () { if (!S.master.consent) return; S.master.sent = true; save(); render(); toast('예시 화면이라 실제로 보내지지 않아요.'); },
    unsend: function () { S.master.sent = false; save(); render(); },
    soon: function () { toast('플러스 가격은 협의 중이에요.'); },
    recreate: function (el, e) { e.preventDefault(); S.createStep = 0; save(); go('#/create'); },
    reset: function (el) {
      if (el.getAttribute('data-armed') !== '1') {
        el.setAttribute('data-armed', '1');
        var b = el.querySelector('b') || el;
        b.textContent = '한 번 더 누르면 지워져요';
        setTimeout(function () { el.removeAttribute('data-armed'); if (document.body.contains(el)) b.textContent = el.classList.contains('side-reset') ? '처음부터 다시 · 예시 기록 지우기' : '예시 기록 지우기'; }, 3000);
        return;
      }
      closeModal(); stopVoice();
      S = defaults(); save(); lastXp = null;
      el.removeAttribute('data-armed');
      if (el.classList.contains('side-reset')) el.textContent = '처음부터 다시 · 예시 기록 지우기';
      go('#/create');
      toast('예시 기록을 지웠어요. 캐릭터 만들기부터 다시 시작해요.');
    },
    closeModal: function () { closeModal(); },
    back: function (el, e) {
      if (navCount > 0 && window.history.length > 1) { e.preventDefault(); window.history.back(); }
    }
  };
  function focusTop() { var h = app.querySelector('h1'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } } }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true' && el.getAttribute('data-act') !== 'soon') return;
    var fn = ACTS[el.getAttribute('data-act')];
    if (fn) fn(el, e);
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'ans') {
      var r = Math.min(S.boss.round, 2);
      S.boss.text[r] = e.target.value;
      save();
      var c = app.querySelector('[data-count]');
      if (c) c.textContent = e.target.value.length;
      var sb = app.querySelector('[data-act="submit"]');
      if (sb) sb.disabled = !e.target.value.trim();
    }
  });
  document.addEventListener('keydown', function (e) {
    var m = layer.querySelector('.modal');
    if (m) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') { e.preventDefault(); var b = m.querySelector('button'); if (b) b.focus(); return; }
    }
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('role') === 'tab' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var list = Array.prototype.slice.call(t.parentNode.querySelectorAll('[role="tab"]'));
      var i = list.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
      var n = list[(i + list.length) % list.length];
      if (n) { e.preventDefault(); n.click(); var nn = app.querySelector('[data-k="' + n.getAttribute('data-k') + '"]'); if (nn) nn.focus(); }
    }
  });
  window.addEventListener('hashchange', function () { navCount++; closeModal(); render(); });

  /* 넓은 화면: 폰 틀을 창 높이에 맞게 줄인다 */
  function fit() {
    var wide = window.innerWidth >= 900;
    DS = wide ? Math.min(1, Math.max(.55, (window.innerHeight - 40) / 868)) : 1;
    document.documentElement.style.setProperty('--ds', DS.toFixed(4));
  }
  window.addEventListener('resize', fit);
  fit();
  render({ noFocus: true });

  /* 확인용(검증 스크립트가 읽는다) */
  window.__game = { state: function () { return JSON.parse(JSON.stringify(S)); }, levelOf: levelOf };
})();
