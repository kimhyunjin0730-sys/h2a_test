/* 황정선 FIT · 대안 3 「에듀 플랫폼형 FIT 클래스」 — 눌러 보는 예시 v0.1 · 2026-12-14
   - 해시 경로(#/test …), 상태는 localStorage 'hwangsfit-edu-261214'(저장이 막혀도 메모리로 계속 움직임)
   - 빌드 없음, file:// 더블클릭으로 열림. 외부 연결은 Google Fonts뿐. */
(function () {
  'use strict';
  var D = window.EDU_DATA;
  var KEY = 'hwangsfit-edu-261214';
  var IMG = 'assets/img/';

  /* ---------- 상태 ---------- */
  var memory = null;
  function load() {
    try { var raw = window.localStorage.getItem(KEY); return raw ? JSON.parse(raw) : memory; } catch (e) { return memory; }
  }
  function save() {
    memory = JSON.parse(JSON.stringify(S));
    try { window.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장이 막힌 브라우저: 메모리로 계속 */ }
  }
  function defaults() {
    return {
      v: 1,
      test: { step: 0, answers: [null, null, null], scenes: null, done: false, justDone: false },
      done: null,
      resume: D.progress.resume,
      playing: null,
      courseTab: 'chapters',
      taskDone: false,
      remind: true,
      lab: {},
      style: { tasks: [], picks: ['blouse', 'blazer', 'ivory', 'loafer'], done: false },
      exam: { stage: 1, who: 'warm', situation: null, fromEvent: null, q: 0, answers: ['', '', ''], submitted: false, lockedNote: false },
      sceneEdit: false,
      coach: { program: 'pb', contact: 'kakao', time: 'evening', consent: false, sent: false, error: false },
      pass: 'student'
    };
  }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function merge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(function (k) {
      if (isObj(a[k]) && isObj(b[k])) a[k] = merge(a[k], b[k]);
      else if (b[k] !== undefined && (a[k] === undefined || a[k] === null || typeof a[k] === typeof b[k] || b[k] === null)) a[k] = b[k];
    });
    return a;
  }
  var stored = load();
  var S = merge(defaults(), stored && stored.v === 1 ? stored : null);

  /* ---------- 도우미 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lesson(id) { for (var i = 0; i < D.lessons.length; i++) if (D.lessons[i].id === id) return D.lessons[i]; return D.lessons[0]; }
  function event(id) { for (var i = 0; i < D.events.length; i++) if (D.events[i].id === id) return D.events[i]; return null; }
  function cast(id) { for (var i = 0; i < D.interviewers.length; i++) if (D.interviewers[i].id === id) return D.interviewers[i]; return D.interviewers[0]; }
  function situation(id) { for (var i = 0; i < D.situations.length; i++) if (D.situations[i].id === id) return D.situations[i]; return D.situations[0]; }
  /* 「내가 자주 겪는 자리」 — 레벨 테스트 마지막 단계에서 고른다. 고르기 전에는 김지수 예시 */
  function scenes() { return Array.isArray(S.test.scenes) ? S.test.scenes : D.sampleScenes; }
  function sceneNames(list) { return list.map(function (id) { return situation(id).name; }).join(', '); }
  function examSituation() {
    if (S.exam.situation) return situation(S.exam.situation);
    var sc = scenes();
    return situation(sc.length ? sc[0] : 'interview');
  }
  function roleOf(sit, who) { return (sit.cast && sit.cast[who]) || sit.role; }
  function sayOf(sit, who) { return (sit.say && sit.say[who]) || cast(who).say; }
  var CASE_LABEL = { e1: '10:00 팀 주간 회의', e2: '12:30 거래처 점심', e3: '19:00 대학 동기 모임' };
  function answers() {
    return D.test.map(function (q, i) {
      var a = S.test.answers[i];
      return (typeof a === 'number' && q.options[a]) ? a : q.sample;
    });
  }
  function scores() {
    var ans = answers(), sc = {};
    D.test.forEach(function (q, i) { sc[q.area] = q.options[ans[i]].s; });
    return sc;
  }
  function areaOrder() {
    var sc = scores();
    return ['appearance', 'attitude', 'affect'].slice().sort(function (x, y) { return sc[x] - sc[y]; });
  }
  function lessonsOf(area) { return D.lessons.filter(function (l) { return l.area === area; }).map(function (l) { return l.id; }); }
  function titlesOf(ids) { return ids.map(function (id) { return lesson(id).title; }).join(' · '); }
  function weekPlan() {
    var ord = areaOrder();
    var w1 = lessonsOf(ord[0]);
    var w3 = lessonsOf(ord[1]).concat(lessonsOf(ord[2]));
    var styleWeek = ord[0] === 'appearance' ? 1 : 3;
    var sc = scenes();
    var cases = sc.map(function (id) { return CASE_LABEL[D.eventScene ? Object.keys(D.eventScene).filter(function (e) { return D.eventScene[e] === id; })[0] : ''] || ''; }).filter(Boolean);
    return [
      { n: 1, tag: '약한 영역부터 · ' + D.areas[ord[0]].a, title: titlesOf(w1), lessons: w1, sub: '레슨 ' + w1.length + ' · ' + (styleWeek === 1 ? '스타일 실습실: 행운 색 코디' : '과제: 거울 앞에서 인사 세 번') },
      { n: 2, tag: '강의 루트 · 내 자리로 실습', title: D.chapters[0].sub, lessons: ['1-1', '1-2', '1-3', '1-4'], sub: '레슨 4 · 상황 실습: ' + (cases.length ? cases.join(' · ') : '오늘 일정에서 골라요') },
      { n: 3, tag: '남은 영역 · ' + D.areas[ord[1]].a + ' · ' + D.areas[ord[2]].a, title: titlesOf(w3), lessons: w3, sub: '레슨 ' + w3.length + ' · ' + (styleWeek === 3 ? '스타일 실습실: 행운 색 코디' : '과제: 거울 앞에서 인사 세 번') },
      { n: 4, tag: '종합 평가', title: '실전 상황 시험 → 수료', lessons: [], sub: '시험 자리: ' + (sc.length ? sceneNames(sc) : '면접 · 거래처 미팅 · 발표 등에서 고르기') + ' · 학습 리포트 · 수료증' }
    ];
  }
  function order() { var p = weekPlan(); return p[0].lessons.concat(p[1].lessons, p[2].lessons); }
  function seedDone() { return weekPlan()[0].lessons.concat(['1-1']); }
  function doneList() { if (!Array.isArray(S.done)) S.done = seedDone(); return S.done; }
  function isDone(id) { return doneList().indexOf(id) > -1; }
  function pct() { return Math.round(doneList().length / D.lessons.length * 100); }
  function resumeId() {
    if (S.resume && !isDone(S.resume)) return S.resume;
    var o = order();
    for (var i = 0; i < o.length; i++) if (!isDone(o[i])) return o[i];
    return o[o.length - 1];
  }
  function resumeInfo(id) {
    var l = lesson(id);
    var total = l.min ? l.min + ':00' : '5:00';
    if (id === D.progress.resume) return { at: D.progress.resumeAt, total: total, pct: D.progress.resumePct };
    return { at: '0:00', total: total, pct: 0 };
  }
  function labState(id) {
    if (!isObj(S.lab[id])) S.lab[id] = { checks: [], tab: 'outfit', cheer: id === 'e2', done: false };
    return S.lab[id];
  }
  function practiceDone() { var n = 0; if (S.lab.e2 && S.lab.e2.done) n++; if (S.style.done) n++; return n; }
  function weekDays() {
    var done = D.progress.weekDone.slice();
    if (isDone(D.progress.todayLesson)) done.push(D.today.dow);
    return done;
  }

  /* ---------- 아이콘 (SVG) ---------- */
  var P = {
    home: '<path d="M4 10.4 12 4l8 6.4V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',
    course: '<path d="M3.5 5.8c2.9-1 5.7-.8 8.5.9 2.8-1.7 5.6-1.9 8.5-.9v13c-2.9-1-5.7-.8-8.5.9-2.8-1.7-5.6-1.9-8.5-.9z"/><path d="M12 6.7v13"/>',
    lab: '<path d="M14.6 4.6 19.4 9.4 9.3 19.5H4.5v-4.8z"/><path d="m12.4 6.8 4.8 4.8"/>',
    exam: '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3.5h6v2.6H9z"/><path d="m8.8 13.3 2.2 2.2 4.3-4.4"/>',
    report: '<path d="M4 20.5h16"/><path d="M7 17v-5"/><path d="M12 17V7"/><path d="M17 17v-7.5"/>',
    left: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    check: '<path d="m5 12.6 4.4 4.4L19 7.4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/>',
    play: '<path d="M8.5 5.8v12.4l10-6.2z" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l2.9 1.9"/>',
    pin: '<path d="M12 20.8s-6.2-5.4-6.2-10.6a6.2 6.2 0 0 1 12.4 0c0 5.2-6.2 10.6-6.2 10.6z"/><circle cx="12" cy="10.2" r="2.2"/>',
    users: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.7-3.1 2.8-4.8 5.5-4.8s4.8 1.7 5.5 4.8"/><path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.2 14.4c1.7.5 2.9 2 3.3 4.6"/>',
    bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    clip: '<path d="m15.6 8-6.9 6.9a1.9 1.9 0 0 0 2.7 2.7l7.2-7.2a3.9 3.9 0 0 0-5.5-5.5L5.9 12.1a5.9 5.9 0 0 0 8.3 8.3l5.3-5.3"/>',
    send: '<path d="M20.5 3.5 3.5 10.4l7 2.6 2.6 7z"/><path d="M10.5 13 20.5 3.5"/>',
    award: '<circle cx="12" cy="9.5" r="5.5"/><path d="m8.6 13.9-1.6 6.6 5-2.6 5 2.6-1.6-6.6"/>',
    hanger: '<path d="M10 6.2a2 2 0 1 1 2.6 1.9c-.4.1-.6.5-.6.9v.8"/><path d="M12 9.8 3.8 15.6a1.3 1.3 0 0 0 .8 2.4h14.8a1.3 1.3 0 0 0 .8-2.4z"/>',
    download: '<path d="M12 4.5v10.5"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/>',
    arrow: '<path d="M4.5 12h15"/><path d="m14 6.5 5.5 5.5-5.5 5.5"/>',
    reset: '<path d="M4.6 12a7.4 7.4 0 1 0 2.3-5.4"/><path d="M4.6 4.6v4.2h4.2"/>',
    msg: '<path d="M4.5 5.5h15v10.5h-8.5l-4.5 3.5V16h-2z"/>',
    cal: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    ticket: '<path d="M4 7.5h16v3a2 2 0 0 0 0 3v3H4v-3a2 2 0 0 0 0-3z"/><path d="M14.5 7.5v9" stroke-dasharray="1.6 2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8v.2"/>',
    cards: '<rect x="4" y="7" width="13" height="13" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v10"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (P[n] || '') + '</svg>'; }
  var RIBBON = '<span class="ribbon" aria-hidden="true"></span>';
  var AI = '<span class="ai-note">AI 예시 · 원장님 감수 전</span>';

  /* ---------- 공통 부품 ---------- */
  function ring(doneN, partial, size) {
    var n = D.lessons.length, r = 46, C = 2 * Math.PI * r, gap = 3.4, seg = C / n, len = seg - gap, out = '', i;
    function arc(k, l, cls) {
      var off = -(k * seg + gap / 2);
      return '<circle class="seg ' + cls + '" cx="56" cy="56" r="' + r + '" stroke-dasharray="' + l.toFixed(2) + ' ' + (C - l).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>';
    }
    for (i = 0; i < n; i++) out += arc(i, len, 'seg-bg');
    for (i = 0; i < doneN; i++) out += arc(i, len, 'seg-on');
    if (partial && doneN < n) out += arc(doneN, len * partial, 'seg-part');
    var p = Math.round(doneN / n * 100);
    return '<div class="ring"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + ' role="img" aria-label="진도율 ' + p + '%, 레슨 ' + doneN + '개 / ' + n + '개 완료">' +
      '<svg viewBox="0 0 112 112" aria-hidden="true">' + out + '</svg>' +
      '<div class="ring-c" aria-hidden="true"><b class="num">' + p + '<small>%</small></b><span>레슨 ' + doneN + ' / ' + n + '</span></div></div>';
  }
  function sbars(sc, weak, opts) {
    opts = opts || {};
    return '<ul class="sbars' + (opts.noMark ? ' no-mark' : '') + '">' + ['appearance', 'attitude', 'affect'].map(function (k) {
      var a = D.areas[k], v = sc[k], w = k === weak;
      var note = opts.notes ? opts.notes[k] : a.kr;
      return '<li class="sbar' + (w ? ' is-weak' : '') + '"><div class="sbar-head"><span class="sbar-a num">' + a.a + '</span><span class="sbar-kr">' + esc(note) + '</span>' +
        (w ? '<span class="tag-weak">' + esc(opts.weakLabel || '먼저 배워요') + '</span>' : '') + '<b class="sbar-v num">' + v + '</b></div>' +
        '<div class="sbar-track" role="img" aria-label="' + a.a + ' ' + v + '점 / 100점"><i style="width:' + v + '%"></i></div></li>';
    }).join('') + '</ul>';
  }
  function teacher(small) {
    return '<div class="teacher"><span class="mono' + (small ? ' mono-s' : '') + '" role="img" aria-label="강사 사진 자리">황</span><div><b>' + esc(D.course.instructor) + '</b>' +
      '<span>' + esc(D.course.role) + ' · 외면소통 3A</span><span>강사 사진 자리 · 원장님 확인 후</span></div></div>';
  }
  function faceImg(c, cls) { return '<span class="face' + (cls ? ' ' + cls : '') + '"><img src="' + IMG + c.img + '" alt="" loading="lazy"></span>'; }
  function check(id, label, checked, attrs) {
    return '<li><label class="check" for="' + id + '"><input type="checkbox" id="' + id + '" ' + (checked ? 'checked ' : '') + attrs + '><span class="check-box">' + ic('check') + '</span><span class="check-t">' + esc(label) + '</span></label></li>';
  }
  function sw(id, checked, label, attrs) {
    return '<label class="switch"><input type="checkbox" role="switch" id="' + id + '" aria-label="' + esc(label) + '" ' + (checked ? 'checked ' : '') + attrs + '><span></span></label>';
  }

  /* ---------- 화면 ---------- */
  function sceneGrid(sel, prefix, mine) {
    return '<div class="scene-grid" role="group" aria-label="자리">' + D.situations.map(function (x) {
      var on = sel.indexOf(x.id) > -1;
      return '<button type="button" class="scene" id="' + prefix + '-' + x.id + '" aria-pressed="' + on + '" data-act="scene" data-v="' + x.id + '">' + ic('check', 'ic-xs') + '<span>' + esc(x.name) + '</span></button>';
    }).join('') + '</div>';
  }
  function vTest() {
    var st = Math.max(0, Math.min(3, S.test.step | 0));
    var bars = [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < st ? 'is-done' : i === st ? 'is-now' : '') + '"></i>'; }).join('');
    var top = '<div class="test-top"><p class="eyebrow">Level test · <b>' + (st + 1) + '</b> / 4</p><div class="steps" aria-hidden="true">' + bars + '</div></div>';
    var html, ready;
    if (st === 3) {
      var sel = Array.isArray(S.test.scenes) ? S.test.scenes : [];
      ready = sel.length > 0;
      html = top +
        '<p class="test-area"><span class="num">My scenes</span>마지막 · 자주 겪는 자리</p>' +
        '<h2 class="h-display test-q" id="test-q" tabindex="-1">자주 겪는 자리를 골라 주세요</h2>' +
        '<p class="small muted" style="margin:-8px 0 16px">여러 개 골라도 돼요. 2주차 상황 실습과 4주차 실전 상황 시험이 이 자리에 맞춰져요.</p>' +
        sceneGrid(sel, 'tscene') +
        '<p class="tiny muted test-note">고른 자리 ' + sel.length + '개 · 나중에 커리큘럼에서 바꿀 수 있어요.</p>';
    } else {
      var q = D.test[st], ar = D.areas[q.area], pick = S.test.answers[st];
      ready = typeof pick === 'number';
      var opts = q.options.map(function (o, i) {
        var id = 'q' + st + '-o' + i;
        return '<label class="opt" for="' + id + '"><input type="radio" name="q' + st + '" id="' + id + '" value="' + i + '" data-change="answer"' + (pick === i ? ' checked' : '') + '><span class="opt-dot" aria-hidden="true"></span><span>' + esc(o.t) + '</span></label>';
      }).join('');
      html = top +
        (st === 0 ? '<div class="test-intro">' + '<span class="mono mono-s" role="img" aria-label="강사 사진 자리">황</span><p class="small">3A 3문항과 자주 겪는 자리로 <b>약한 영역부터, 내 자리에 맞춰</b> 4주 커리큘럼을 짜 드려요. 1분이면 끝나요.</p></div>' : '') +
        '<p class="test-area"><span class="num">' + ar.a + '</span>' + esc(ar.kr) + '</p>' +
        '<h2 class="h-display test-q" id="test-q" tabindex="-1">' + esc(q.q) + '</h2>' +
        '<div class="opts" role="radiogroup" aria-labelledby="test-q">' + opts + '</div>' +
        '<p class="tiny muted test-note">정답은 없어요. 평소 모습에 가까운 것을 골라 주세요.</p>';
    }
    html += '<div class="btn-row">' + (st > 0 ? '<button type="button" class="btn btn-line" id="test-prev" data-act="test-prev">이전</button>' : '') +
      '<button type="button" class="btn btn-primary" id="test-next" data-act="test-next"' + (ready ? '' : ' disabled') + '>' + (st === 3 ? '결과 보기' : '다음') + '</button></div>';
    return { tab: 'none', title: '레벨 테스트', back: S.test.done ? '#/curriculum' : null, backLabel: '맞춤 커리큘럼', html: html };
  }

  function scenesBox() {
    var sc = scenes();
    var inner = S.sceneEdit
      ? sceneGrid(sc, 'cscene') + '<button type="button" class="btn btn-line btn-block scenes-done" id="scene-edit" data-act="scene-edit" aria-expanded="true">다 골랐어요</button>'
      : '<div class="scenes"><span class="scenes-chips">' + (sc.length ? sc.map(function (id) { return '<span class="tag">' + esc(situation(id).name) + '</span>'; }).join('') : '<span class="tiny muted">아직 고르지 않았어요</span>') + '</span>' +
        '<button type="button" class="chip chip-edit" id="scene-edit" data-act="scene-edit" aria-expanded="false">바꾸기</button></div>';
    return '<section class="scenes-box" aria-labelledby="sc-h"><p class="scenes-k" id="sc-h">내가 자주 겪는 자리 <span>· 2주차 실습 · 4주차 시험에 반영</span></p>' + inner + '</section>';
  }
  function vCurriculum() {
    var sc = scores(), ord = areaOrder(), weak = ord[0], ans = answers();
    var qi = 0; D.test.forEach(function (q, i) { if (q.area === weak) qi = i; });
    var tip = D.test[qi].options[ans[qi]];
    var start = !!S.test.justDone || !S.test.done;
    var plan = weekPlan().map(function (w, i) {
      var mark = start ? i === 0 : i === 1;
      var done = !start && i === 0;
      var end = done ? '<span class="tick" role="img" aria-label="완료">' + ic('check') + '</span>' : '';
      return '<li class="nb-row' + (mark ? ' is-mark' : '') + '">' + (mark ? RIBBON : '') +
        '<span class="nb-code"><b class="num">' + w.n + '</b><small>주</small></span>' +
        '<div class="nb-body"><p class="nb-tag">' + esc(w.tag) + (mark ? ' <span class="badge" style="height:20px;margin-left:4px">' + (start ? '여기서 시작' : '진행 중') + '</span>' : '') + '</p><p class="h-lesson">' + esc(w.title) + '</p><p class="nb-sub">' + esc(w.sub) + '</p></div>' +
        '<div class="nb-end">' + end + '</div></li>';
    }).join('');
    var html =
      '<div class="result-head"><p class="eyebrow">Level test · 결과</p>' +
      '<h2 class="h-display">' + esc(D.persona.short) + ' 님은<br>' + D.areas[weak].a + '부터 배워요</h2>' +
      '<p class="sub">' + esc(D.areas[weak].kr) + '가 가장 낮아요. 약한 영역부터, 내 자리에 맞춰 짰어요.</p></div>' +
      scenesBox() +
      '<section class="card pad compact-bars" style="margin-top:12px" aria-label="3A 결과">' + sbars(sc, weak) +
      '<p class="scale-note">외모 점수가 아니라 출발점 눈금 · 세로선은 통과 기준 70</p></section>' +
      '<section class="sec"><div class="sec-head"><h3>맞춤 커리큘럼 · 4주</h3><span class="meta">레슨 8 · 실습 2 · 시험 1</span></div>' +
      '<ol class="nb">' + plan + '</ol></section>' +
      '<div class="tip"><span class="tip-k">TIP</span><div><b>첫 연습 · ' + esc(tip.tip) + '</b><p>' + esc(tip.how) + '</p><div style="margin-top:8px">' + AI + '</div></div></div>' +
      '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/home">내 강의실에서 시작하기 ' + ic('arrow', 'ic-s') + '</a>' +
      '<button type="button" class="btn btn-text" data-act="test-restart">' + ic('reset', 'ic-s') + ' 레벨 테스트 다시 하기</button></div>';
    return { tab: 'course', title: '맞춤 커리큘럼', back: S.test.justDone ? '#/test' : '#/course/route', backLabel: S.test.justDone ? '레벨 테스트' : '강의 상세', html: html };
  }

  function vHome() {
    var rid = resumeId(), rl = lesson(rid), ri = resumeInfo(rid);
    var tl = lesson(D.progress.todayLesson), tDone = isDone(tl.id);
    var days = weekDays();
    var dayHtml = D.progress.days.map(function (d) {
      var dn = days.indexOf(d) > -1, today = d === D.today.dow;
      return '<span class="day' + (dn ? ' is-done' : '') + (today ? ' is-today' : '') + '"><i>' + (dn ? ic('check') : '') + '</i>' + (today ? '오늘' : d) + '</span>';
    }).join('');
    var e2 = event('e2');
    var html =
      '<div class="page-head"><h1 class="h1" tabindex="-1">내 강의실</h1>' +
      '<p class="sub">' + esc(D.today.label) + ' · ' + esc(D.course.level) + ' ' + D.progress.week + '주차 · 예시 진도</p></div>' +
      '<a class="resume on-dark" href="#/course/route" data-play="' + rid + '">' + RIBBON +
      '<span class="resume-k">이어 보기 <span class="num">' + rl.id + '</span></span>' +
      '<p class="resume-t">' + esc(rl.title) + '</p><p class="resume-s">' + esc(rl.ch === 1 ? '강의 루트 · ' + rl.sub : rl.a + ' · ' + rl.sub) + '</p>' +
      '<span class="resume-foot"><span class="resume-bar" aria-hidden="true"><i style="width:' + ri.pct + '%"></i></span><span class="resume-time">' + ri.at + ' / ' + ri.total + '</span><span class="resume-play" aria-hidden="true">' + ic('play') + '</span></span></a>' +
      '<section class="sec"><div class="sec-head"><h2>오늘의 수업</h2><span class="meta">하루 5분</span></div>' +
      '<div class="card today">' +
      '<a class="today-row" href="#/course/route" data-play="' + tl.id + '"><div class="body"><span class="k">5분 레슨 <span class="num">' + tl.id + ' · ' + tl.min + '분</span>' + (tDone ? ' · 완료' : '') + '</span>' +
      '<p class="t h-lesson">' + esc(tl.title) + '</p><p class="s">' + esc(tl.sub) + '</p></div>' +
      '<span class="playdot" aria-hidden="true">' + ic('play') + '</span></a>' +
      '<a class="today-row" href="#/style"><div class="body"><span class="k">오늘의 실습 <span class="swatch" style="background:' + D.fortune.hex + '"></span> 행운 색 ' + esc(D.fortune.color) + '</span>' +
      '<p class="t h-lesson">행운 색 코디 따라 입기</p><p class="s">' + esc(D.outfit.items[0].item) + ' · ' + esc(D.fortune.tone) + (S.style.done ? ' · 완료' : '') + '</p></div>' +
      '<span class="ph" aria-hidden="true"><img src="' + IMG + 'look-lunch.jpg" alt=""><span class="photo-note">AI</span></span></a>' +
      '</div></section>' +
      '<section class="sec"><div class="sec-head"><h2>진도율 · 주간 학습 목표</h2><a class="meta" href="#/report">리포트 ' + ic('right', 'ic-xs') + '</a></div>' +
      '<div class="card prog">' + ring(doneList().length, 0) +
      '<div class="prog-r"><h3>이번 주 목표</h3><p>하루 5분 · 주 5일</p><div class="days" role="img" aria-label="이번 주 ' + days.length + '일 / 5일 공부함">' + dayHtml + '</div>' +
      '<p class="goal-n"><b>' + days.length + '</b> / 5일 · 실습 ' + practiceDone() + ' / 2</p></div></div></section>' +
      '<section class="sec"><div class="card">' +
      '<a class="rowlink" href="#/lab/e2"><span class="lead-ic">' + ic('lab', 'ic-s') + '</span><span class="body"><b>' + e2.time + ' ' + esc(e2.title) + '</b><span>상황 실습 · 강의 루트 4단계로 준비해요</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '<a class="rowlink" href="#/exam" data-situation="interview" data-from="e4"><span class="dday">D-' + D.upcoming.dday + '</span><span class="body"><b>' + esc(D.upcoming.title) + '</b><span>실전 상황 시험 · 면접 1단계로 미리 연습해요</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '</div></section>' +
      '<section class="sec"><div class="card pad"><div class="switch-row"><div><b style="font-size:14.5px">복습 알림</b><p class="tiny muted">' + esc(D.review.title) + ' 카드 5장 · 오늘 밤 9시</p></div>' +
      sw('remind', S.remind, '복습 알림', 'data-change="remind"') + '</div></div></section>';
    return { tab: 'home', title: '내 강의실', logo: true, html: html };
  }

  function vCourse() {
    var rid = resumeId();
    var pid = S.playing || rid, pl = lesson(pid), pi = resumeInfo(pid);
    var doneN = doneList().length;
    var tabs = [['chapters', '챕터'], ['review', '복습 카드'], ['task', '과제']];
    var tabHtml = '<div class="tabs" role="tablist" aria-label="강의 내용">' + tabs.map(function (t) {
      var on = S.courseTab === t[0];
      return '<button type="button" role="tab" id="ctab-' + t[0] + '" aria-controls="cpanel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="course-tab" data-v="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    var panel = '';
    if (S.courseTab === 'review') {
      panel = '<div class="rv" style="margin-top:14px">' + D.review.cards.map(function (c, i) {
        return '<article class="card rv-card"><span class="n">' + (i + 1) + ' / ' + D.review.cards.length + '</span><h4>' + esc(c.h) + '</h4><p>' + esc(c.p) + '</p></article>';
      }).join('') + '</div><p class="tiny muted" style="margin-top:10px">' + esc(D.review.title) + ' · 예시 문장</p>';
    } else if (S.courseTab === 'task') {
      panel = '<div class="card pad" style="margin-top:14px"><p class="eyebrow">이번 주 과제</p><p class="h-lesson" style="margin-top:6px">' + esc(D.task) + '</p>' +
        '<ul class="checks" style="margin-top:8px">' + check('task-done', '했어요', S.taskDone, 'data-change="task"') + '</ul></div>';
    } else {
      panel = D.chapters.map(function (ch) {
        var ls = D.lessons.filter(function (l) { return l.ch === ch.n; });
        var dn = ls.filter(function (l) { return isDone(l.id); }).length;
        return '<div class="ch-head"><h3><span class="num">' + ch.n + '장</span>' + esc(ch.title) + '</h3><span>' + dn + ' / ' + ls.length + ' 완료</span></div><p class="ch-sub">' + esc(ch.sub) + '</p>' +
          '<ul class="nb">' + ls.map(function (l) {
            var done = isDone(l.id), mark = l.id === rid && !done, playing = l.id === pid, today = l.id === D.progress.todayLesson && !done;
            var badges = (mark ? '<span class="badge">이어 보기 ' + resumeInfo(l.id).at + '</span>' : '') + (today ? '<span class="badge badge-line">오늘의 레슨</span>' : '') +
              (playing && !mark ? '<span class="badge badge-line">영상 자리에 띄움</span>' : '');
            var end = done ? '<span class="tick" role="img" aria-label="완료">' + ic('check') + '</span>' : '<span class="playdot" aria-hidden="true">' + ic('play') + '</span>';
            return '<li><button type="button" class="nb-row' + (mark ? ' is-mark' : '') + '" id="les-' + l.id + '" data-act="play" data-v="' + l.id + '"' + (playing ? ' aria-current="true"' : '') +
              ' aria-label="' + l.id + ' ' + esc(l.title) + (done ? ', 완료' : '') + (mark ? ', 이어 보기' : '') + ' — 영상 자리에 띄우기">' + (mark ? RIBBON : '') +
              '<span class="nb-code">' + l.id + '</span><span class="nb-body"><span class="les-top"><span class="h-lesson">' + esc(l.title) + '</span><span class="les-min">' + (l.min ? l.min + '분' : '5분 이내') + '</span></span>' +
              '<span class="nb-sub">' + (l.a ? '<span class="les-a">' + l.a + '</span> ' : '') + esc(l.sub) + '</span>' + (badges ? '<span class="les-meta">' + badges + '</span>' : '') + '</span>' +
              '<span class="nb-end">' + end + '</span></button></li>';
          }).join('') + '</ul>';
      }).join('');
    }
    var pdone = isDone(pid);
    var html =
      '<div class="video">' +
      '<div class="video-top"><span class="video-chip"><span class="num">' + pid + '</span>' + esc(pl.title) + '</span>' +
      '<button type="button" class="donebtn" id="done-toggle" data-act="toggle-done" data-v="' + pid + '" aria-pressed="' + pdone + '">' + (pdone ? ic('check', 'ic-xs') + ' 완료함' : '완료로 표시') + '</button></div>' +
      '<span class="video-play" aria-hidden="true">' + ic('play') + '</span><span class="video-label">영상 자리</span><span class="video-sub">강의 촬영 후 들어가요</span>' +
      '<span class="video-bar" aria-hidden="true"><span>' + (pdone ? pi.total : pi.at) + '</span><i><b style="width:' + (pdone ? 100 : pi.pct) + '%"></b></i><span>' + pi.total + '</span></span></div>' +
      '<div class="course-head"><p class="eyebrow">' + esc(D.course.level) + ' · ' + D.course.weeks + '주 · 레슨 8 · 진도 ' + pct() + '%</p><h2 class="h-course">' + esc(D.course.title) + '</h2><p class="sub">' + esc(D.course.sub) + '</p>' +
      '<div class="teacher-row">' + teacher(true) + '</div></div>' +
      '<section class="sec" style="margin-top:14px">' + tabHtml + '<div id="cpanel" role="tabpanel" aria-labelledby="ctab-' + S.courseTab + '" class="tabpanel" style="padding-top:2px">' + panel + '</div></section>' +
      '<p class="tiny muted" style="margin-top:14px">진도 ' + doneN + ' / 8 · 레슨 제목은 원장님 원고(3A)와 강의 루트 4모듈에서 가져왔어요. 영상은 강의 촬영 후 들어가요(지금은 「강의 체험으로 대신」 협의 중).</p>' +
      '<a class="link" href="#/curriculum">내 맞춤 커리큘럼 보기 ' + ic('right', 'ic-xs') + '</a>';
    return { tab: 'course', title: '강의 상세', back: '#/home', backLabel: '내 강의실', html: html, cls: 'flush' };
  }

  function labSeg(active) {
    return '<nav class="seg lab-seg" aria-label="실습 종류"><a href="#/lab/e2"' + (active === 'lab' ? ' aria-current="page"' : '') + '>' + ic('lab', 'ic-s') + ' 상황 실습</a><a href="#/style"' + (active === 'style' ? ' aria-current="page"' : '') + '>' + ic('hanger', 'ic-s') + ' 스타일 실습실</a></nav>';
  }
  function vLab(id) {
    var ev = event(id), p = D.prep[id], st = labState(id);
    var chips = D.events.map(function (e) {
      return '<a href="#/lab/' + e.id + '"' + (e.id === id ? ' aria-current="page"' : '') + '><b>' + e.time + '</b><span>' + esc(e.title) + '</span></a>';
    }).join('');
    var ws = p.route.map(function (r, i) {
      return '<li><span class="nb-code"><b class="num">' + (i + 1) + '</b></span><div class="ws-body"><p class="ws-q"><b>' + esc(r.step) + '</b>' + esc(r.q) + '</p><p class="ws-a">' + esc(r.a) + '</p></div></li>';
    }).join('');
    var tabs = '<div class="tabs" role="tablist" aria-label="코칭 분야">' + D.coachTabs.map(function (t) {
      var on = st.tab === t.id;
      return '<button type="button" role="tab" id="lt-' + t.id + '" aria-controls="lpanel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="lab-tab" data-v="' + t.id + '">' + t.name + '<small>' + t.a + '</small></button>';
    }).join('') + '</div>';
    var g = p.guide[st.tab] || p.guide.outfit;
    var light = st.tab === 'outfit'
      ? '<div class="coach-look"><span class="ph"><img src="' + IMG + (id === 'e1' ? 'look-meeting.jpg' : id === 'e3' ? 'look-evening.jpg' : 'look-lunch.jpg') + '" alt="' + esc(ev.title) + '에 맞춘 오늘의 코디 — AI 가상 인물"><span class="photo-note">AI</span></span><div><p class="coach-light">' + esc(g.light) + '</p><a class="link" href="#/style">오늘의 실습 코디 보기 ' + ic('right', 'ic-xs') + '</a></div></div>'
      : '<p class="coach-light">' + esc(g.light) + '</p>';
    var checks = p.checklist.map(function (c, i) { return check('ck-' + id + '-' + i, c, st.checks.indexOf(i) > -1, 'data-change="lab-check" data-ev="' + id + '" data-i="' + i + '"'); }).join('');
    var cheerAt = (function (t) { var h = +t.split(':')[0], m = +t.split(':')[1] - 30; if (m < 0) { m += 60; h -= 1; } return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; })(ev.time);
    var html =
      '<h1 class="sr" tabindex="-1">실습 · 상황 실습</h1>' + labSeg('lab') +
      '<nav class="sched" aria-label="오늘 일정 케이스">' + chips + '</nav>' +
      '<div class="case-head"><p class="eyebrow">Case · 오늘 ' + ev.time + '–' + ev.end + '</p><h2 class="h-course">' + esc(ev.title) + '</h2>' +
      '<p class="facts"><span>' + ic('pin') + esc(ev.place) + '</span><span>' + ic('users') + esc(ev.formality) + '</span><span>' + ic('cal') + '캘린더에서 읽음</span></p></div>' +
      '<section class="card" style="margin-top:16px;overflow:hidden" aria-labelledby="ws-h"><div class="ws-head"><h3 id="ws-h">강의 루트 4단계 워크시트</h3><span class="badge badge-line">1장 강의 루트</span></div>' +
      '<ol class="ws">' + ws + '</ol><p class="ws-foot">레슨 1-1 ~ 1-4에서 배운 순서로 이 자리를 정리했어요.</p></section>' +
      '<section class="sec card pad" aria-label="코칭"><div class="sec-head" style="margin-bottom:6px"><h3>코칭</h3>' + AI + '</div>' + tabs +
      '<div class="tabpanel" id="lpanel" role="tabpanel" aria-labelledby="lt-' + st.tab + '">' + light + '<ul class="bullets" style="margin-top:12px">' + g.detail.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></div></section>' +
      '<section class="sec card pad" aria-labelledby="ck-h"><div class="sec-head" style="margin-bottom:4px"><h3 id="ck-h">준비 체크리스트</h3><span class="meta num" data-count="lab">' + st.checks.length + ' / ' + p.checklist.length + '</span></div><ul class="checks">' + checks + '</ul></section>' +
      '<section class="sec card pad"><div class="switch-row"><div><b style="font-size:14.5px">' + cheerAt + '에 응원 받기</b><p class="tiny muted">일정 30분 전 알림</p></div>' + sw('cheer-' + id, st.cheer, cheerAt + '에 응원 받기', 'data-change="cheer" data-ev="' + id + '"') + '</div>' +
      '<p class="quote" style="margin-top:8px">' + esc(p.cheer) + '</p><div style="margin-top:8px">' + AI + '</div></section>' +
      '<div class="btn-col"><button type="button" class="btn ' + (st.done ? 'btn-line' : 'btn-primary') + ' btn-block" id="lab-done" data-act="lab-done" data-ev="' + id + '" aria-pressed="' + st.done + '">' + (st.done ? ic('check', 'ic-s') + ' 실습 완료함' : '실습 완료로 표시') + '</button>' +
      '<a class="btn btn-line btn-block" href="#/exam" data-situation="' + D.eventScene[id] + '" data-from="' + id + '">이 자리로 실전 상황 시험 · ' + esc(situation(D.eventScene[id]).name) + '</a>' +
      '<a class="btn btn-text" href="#/course/route" data-play="1-3">레슨 1-3 어떤 공간인가 다시 보기</a></div>';
    return { tab: 'lab', title: '상황 실습 · ' + ev.title, logo: true, html: html };
  }

  function vStyle() {
    var f = D.fortune;
    var looks = D.outfit.looks.map(function (l) {
      return '<figure class="look"><span class="ph"><img src="' + IMG + l.img + '" alt="' + l.time + ' ' + l.spot + ' 코디 — ' + esc(l.say) + ' (AI 가상 인물)"></span><figcaption><b>' + l.time + ' ' + l.spot + '</b>' + esc(l.say) + '</figcaption></figure>';
    }).join('');
    var items = D.outfit.items.map(function (it) {
      return '<li><div class="item"><span class="th">' + (it.img ? '<img src="' + IMG + it.img + '" alt="">' : '<span class="swatch" style="background:' + it.hex + '"></span>') + '</span><div class="body"><span>' + esc(it.part) + '</span><b>' + esc(it.item) + '</b></div><span class="swatch" style="background:' + it.hex + '" aria-hidden="true"></span></div></li>';
    }).join('');
    var tasks = D.outfit.tasks.map(function (t, i) { return check('st-' + i, t, S.style.tasks.indexOf(i) > -1, 'data-change="style-task" data-i="' + i + '"'); }).join('');
    var closet = D.wardrobe.map(function (w) {
      var on = S.style.picks.indexOf(w.id) > -1;
      return '<button type="button" id="cl-' + w.id + '" aria-pressed="' + on + '" data-act="pick" data-v="' + w.id + '"><span class="th"><img src="' + IMG + 'item-' + w.id + '.jpg" alt="">' + (w.best ? '<i class="best" aria-hidden="true"></i>' : '') + '</span><span class="nm">' + esc(w.name) + (w.best ? '<span class="sr">, 내 톤에 잘 받는 옷</span>' : '') + '</span></button>';
    }).join('');
    var html =
      '<h1 class="sr" tabindex="-1">실습 · 스타일 실습실</h1>' + labSeg('style') +
      '<div class="case-head"><p class="eyebrow">오늘의 실습 · ' + esc(D.today.label) + '</p><h2 class="h-course">행운 색 ' + esc(f.color) + ' 코디 따라 입기</h2></div>' +
      '<div class="fortune"><span class="sw" style="background:' + f.hex + '" aria-hidden="true"></span><div><b>오늘의 행운 색 ' + esc(f.color) + '</b><span>' + esc(f.line) + '</span></div></div>' +
      '<p class="small" style="margin-top:12px"><b>' + esc(f.tone) + ' · ' + esc(f.season) + '</b>이라 <b>' + esc(f.item) + '</b>로. ' + esc(f.why) + '</p>' +
      '<div class="looks">' + looks + '</div><p class="tiny muted" style="margin-top:8px">사람과 옷 사진은 AI로 만든 가상 인물이에요.</p>' +
      '<p class="quote" style="margin-top:14px">' + esc(D.outfit.tip) + '</p><div style="margin-top:8px">' + AI + '</div>' +
      '<section class="sec card pad" aria-labelledby="it-h"><div class="sec-head"><h3 id="it-h">오늘의 한 벌</h3><span class="meta">아이템 4</span></div><ul class="items">' + items + '</ul></section>' +
      '<section class="sec card pad" aria-labelledby="ta-h"><div class="sec-head" style="margin-bottom:4px"><h3 id="ta-h">코디 과제</h3><span class="meta num" data-count="style">' + S.style.tasks.length + ' / ' + D.outfit.tasks.length + '</span></div><ul class="checks">' + tasks + '</ul></section>' +
      '<section class="sec"><div class="sec-head"><h3>내 옷장 = 실습 재료</h3><span class="legend"><i></i>내 톤에 잘 받는 옷</span></div><div class="closet">' + closet + '</div>' +
      '<p class="tiny muted" style="margin-top:8px">눌러서 오늘 실습에 쓸 옷을 고르세요. 옷 사진은 AI로 만든 가상 이미지예요.</p></section>' +
      '<div class="btn-col"><button type="button" class="btn ' + (S.style.done ? 'btn-line' : 'btn-primary') + ' btn-block" id="style-done" data-act="style-done" aria-pressed="' + S.style.done + '">' + (S.style.done ? ic('check', 'ic-s') + ' 실습 완료함' : '실습 완료로 표시') + '</button></div>';
    return { tab: 'lab', title: '스타일 실습실', logo: true, html: html };
  }

  function vExam() {
    var sit = examSituation(), sc = scenes(), who = S.exam.who, c = cast(who);
    var chips = D.situations.map(function (x) {
      return '<button type="button" class="scene' + (sc.indexOf(x.id) > -1 ? ' is-mine' : '') + '" id="sit-' + x.id + '" aria-pressed="' + (x.id === sit.id) + '" data-act="situation" data-v="' + x.id + '">' + ic('check', 'ic-xs') + '<span>' + esc(x.name) + '</span>' + (sc.indexOf(x.id) > -1 ? '<span class="sr">, 내가 자주 겪는 자리</span>' : '') + '</button>';
    }).join('');
    var evs = ['e2', 'e1', 'e3', 'e4'].map(function (id) {
      var e = id === 'e4' ? D.upcoming : event(id), to = situation(D.eventScene[id]);
      var on = S.exam.fromEvent === id && sit.id === to.id;
      return '<button type="button" class="from-ev" id="ev-' + id + '" aria-pressed="' + on + '" data-act="from-event" data-v="' + id + '"><b><span class="num">' + (id === 'e4' ? 'D-' + e.dday : e.time) + '</span> ' + esc(e.title) + '</b><span>→ ' + esc(to.name) + '</span></button>';
    }).join('');
    var stages = D.stages.map(function (s) {
      var inner = '<span class="nb-code"><b class="num">' + s.n + '</b><small>단계</small></span><span class="nb-body"><span class="nm">' + s.name + '</span><span class="nb-sub">' + esc(s.desc) + '</span></span>';
      if (s.free) {
        return '<li><label class="stage-row" for="stg-' + s.n + '"><input type="radio" name="stage" id="stg-' + s.n + '" value="' + s.n + '" data-change="stage"' + (S.exam.stage === s.n ? ' checked' : '') + '>' + inner + '<span class="nb-end" style="gap:10px"><span class="badge">무료</span><span class="radio" aria-hidden="true"></span></span></label></li>';
      }
      return '<li><button type="button" class="stage-row is-locked" id="stg-' + s.n + '" data-act="locked" aria-label="' + s.n + '단계 ' + s.name + ' — 잠김, 전체 수강권에서 열려요">' + inner + '<span class="nb-end" style="gap:6px;color:var(--ink-2);font-size:12px;font-weight:700">' + ic('lock', 'ic-s') + '수강권</span></button></li>';
    }).join('');
    var casts = D.interviewers.map(function (p) {
      return '<label class="cast3" for="who-' + p.id + '"><input type="radio" name="who" id="who-' + p.id + '" value="' + p.id + '" data-change="who"' + (who === p.id ? ' checked' : '') + '>' + faceImg(p) +
        '<b>' + p.name + '</b><span>' + esc(roleOf(sit, p.id)) + '</span></label>';
    }).join('');
    var st = D.stages[(S.exam.stage || 1) - 1];
    var recent = S.exam.submitted
      ? '<a class="card rowlink recent" href="#/exam/result"><span class="lead-ic">' + ic('exam', 'ic-s') + '</span><span class="body"><b>최근 결과 · 면접 ' + D.stages[(S.exam.stage || 1) - 1].n + '단계 ' + D.result.total + '점 통과</b><span>채점 결과 · 강사 피드백 보기</span></span>' + ic('right', 'ic-s chev') + '</a>' : '';
    var preview =
      '<section class="card sit-card" aria-labelledby="sit-h"><div class="sit-top"><div><p class="eyebrow">선택한 자리</p><h2 class="h-lesson sit-name" id="sit-h">' + esc(sit.name) + '</h2><p class="nb-sub">' + esc(sit.desc) + '</p></div></div>' +
      '<div class="sit-q">' + faceImg(c, 'face-s') + '<div><p class="sit-role">AI 상대역 · ' + c.name + ' ' + esc(roleOf(sit, who)) + '</p><p class="sit-first">「' + esc(sit.first) + '」</p></div></div>' +
      '<div class="sit-k"><span>채점 3가지</span>' + AI + '</div><ol class="points">' + sit.points.map(function (pt, i) { return '<li><span class="num">' + (i + 1) + '</span>' + esc(pt) + '</li>'; }).join('') + '</ol></section>';
    var bottom = sit.ready
      ? '<section class="sec"><div class="sec-head"><h2>시험 안내</h2></div><dl class="card rules"><dt>자리</dt><dd>' + esc(sit.name) + ' · ' + st.n + '단계 ' + st.name + '</dd><dt>문항</dt><dd>3개 · 문항당 1분 권장</dd><dt>답하는 법</dt><dd>직접 쓰거나 예시 답안 넣기</dd><dt>채점</dt><dd>채점 3가지 + 3A · 통과 기준 70점(예시)</dd></dl></section>' +
        '<div class="btn-col"><button type="button" class="btn btn-primary btn-block" id="exam-start" data-act="exam-start">' + esc(sit.name) + ' ' + st.n + '단계 ' + st.name + ' 시험 시작</button></div>'
      : '<div class="demo-note" role="status">' + ic('info') + '<span>예시에서는 면접 시험만 끝까지 열려 있어요. ' + esc(sit.name) + '은 설정 미리보기까지예요.</span></div>' +
        '<div class="btn-col"><button type="button" class="btn btn-primary btn-block" id="to-interview" data-act="situation" data-v="interview">면접으로 바꿔 시험 보기</button></div>';
    var html =
      '<div class="page-head"><h1 class="h1" tabindex="-1">실전 상황 시험</h1><p class="sub">자리마다 AI 상대역 · 첫 질문 · 채점 기준이 달라져요.</p></div>' +
      '<section class="sec" style="margin-top:16px" aria-labelledby="sit-q-h"><div class="sec-head"><h2 id="sit-q-h">어떤 자리를 준비하나요?</h2><span class="legend"><i></i>자주 겪는 자리</span></div>' +
      '<div class="scene-grid">' + chips + '</div>' +
      '<p class="from-k">내 일정에서 고르기</p><div class="from">' + evs + '</div></section>' +
      preview +
      '<section class="sec" aria-labelledby="who-h"><div class="sec-head"><h2 id="who-h">AI 상대역 · ' + esc(sit.role) + '</h2><span class="meta">AI 가상 인물</span></div>' +
      '<div class="casts3" role="radiogroup" aria-labelledby="who-h">' + casts + '</div><p class="tiny muted" style="margin-top:8px">' + c.name + ' · ' + esc(sayOf(sit, who)) + '</p></section>' +
      '<section class="sec" aria-labelledby="stg-h"><div class="sec-head"><h2 id="stg-h">단계</h2><span class="meta">1 · 2단계 무료</span></div><ul class="nb stages">' + stages + '</ul>' +
      (S.exam.lockedNote ? '<div class="lock-note" role="status"><span>3 · 4단계는 전체 수강권에서 열려요.</span><a class="link" href="#/pass">수강권 보기</a></div>' : '') + '</section>' +
      bottom + recent;
    return { tab: 'exam', title: '실전 상황 시험', logo: true, html: html };
  }

  function questionText(i) {
    var s = D.script[i];
    if (i === 1 && s.qGeneric && (S.exam.answers[0] || '').indexOf('30%') < 0) return s.qGeneric;
    return s.q;
  }
  function vRun() {
    var q = Math.max(0, Math.min(2, S.exam.q | 0)), s = D.script[q], c = cast(S.exam.who), st = D.stages[(S.exam.stage || 1) - 1];
    var val = S.exam.answers[q] || '';
    var bars = D.script.map(function (_, i) { return '<i class="' + (i < q ? 'is-done' : i === q ? 'is-now' : '') + '"></i>'; }).join('');
    var html =
      '<div class="run-top"><p class="eyebrow">문항 <b>' + (q + 1) + '</b> / 3</p><div class="steps" aria-hidden="true">' + bars + '</div></div>' +
      '<div class="asker">' + faceImg(c) + '<div><b>' + c.name + ' · ' + esc(c.role) + '</b><span>“' + esc(c.lead) + '”</span></div></div>' +
      '<p class="q-tag"><span class="badge">' + esc(s.tag) + '</span><span class="badge badge-line">' + ic('clock', 'ic-xs') + '1분 권장</span></p>' +
      '<h2 class="q-text" id="q-text" tabindex="-1">' + esc(questionText(q)) + '</h2>' +
      '<div class="answer"><label for="ans">내 답</label><textarea id="ans" data-input="answer" rows="6" placeholder="소리 내어 말해 본 뒤 적어 보세요." aria-describedby="ans-count">' + esc(val) + '</textarea>' +
      '<div class="answer-tools"><button type="button" class="chip" id="sample" data-act="sample">' + ic('cards', 'ic-xs') + ' 예시 답안 넣기</button><span class="count" id="ans-count">' + val.length + '자</span></div></div>' +
      '<div class="btn-row">' + (q > 0 ? '<button type="button" class="btn btn-line" id="run-prev" data-act="run-prev">이전</button>' : '') +
      '<button type="button" class="btn btn-primary" id="run-next" data-act="run-next"' + (val.trim() ? '' : ' disabled') + '>' + (q === 2 ? '제출하고 채점 받기' : '다음 문항') + '</button></div>' +
      '<p class="tiny muted" style="margin-top:14px">면접관 사진은 AI로 만든 가상 인물이에요. 지금은 글로 답하고, 말하기 녹음은 개발 때 정해요.</p>';
    return { tab: 'exam', title: '면접 · ' + st.n + '단계 ' + st.name + ' · 시험 중', back: '#/exam', backLabel: '실전 상황 시험', html: html };
  }

  function scoreRing(v) {
    var r = 46, C = 2 * Math.PI * r, l = C * v / 100;
    return '<div class="score-ring" role="img" aria-label="종합 ' + v + '점 / 100점"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="' + r + '" fill="none" stroke="rgba(242,245,243,.16)" stroke-width="8"/>' +
      '<circle cx="56" cy="56" r="' + r + '" fill="none" stroke="#F2F5F3" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + l.toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>' +
      '<div class="c" aria-hidden="true"><b>' + v + '</b><span>/ 100</span></div></div>';
  }
  function vResult() {
    var R = D.result, c = cast(S.exam.who), st = D.stages[(S.exam.stage || 1) - 1];
    var sc = {}, notes = {};
    R.areas.forEach(function (a) { sc[a.key] = a.value; notes[a.key] = a.note; });
    var low = R.areas.slice().sort(function (x, y) { return x.value - y.value; })[0].key;
    var qa = D.script.map(function (s, i) {
      var mine = (S.exam.answers[i] || '').trim();
      return '<div class="qa"><p class="k"><span class="num">Q' + (i + 1) + '</span>' + esc(s.tag) + '</p><p class="q">' + esc(questionText(i)) + '</p>' +
        (mine ? '<p class="mine">내 답 · ' + esc(mine) + '</p>' : '') +
        '<div class="gf"><p>' + ic('check') + '<span>' + esc(s.good) + '</span></p><p>' + ic('arrow') + '<span>' + esc(s.fix) + '</span></p></div></div>';
    }).join('');
    var html =
      '<p class="eyebrow">실전 상황 시험 · 면접 · ' + st.n + '단계 ' + st.name + ' · ' + D.today.md + '</p>' +
      '<section class="score-hero on-dark">' + scoreRing(R.total) + '<div class="body"><span class="pass">' + ic('check', 'ic-xs') + '통과 · 기준 ' + R.pass + '점</span><h2>' + esc(R.verdict) + '</h2><p>' + c.name + ' ' + esc(c.role) + ' · 3문항 · 예시 점수</p></div></section>' +
      '<section class="sec card pad" aria-labelledby="sa-h"><div class="sec-head"><h3 id="sa-h">3A 채점</h3><span class="meta">외모 점수가 아니에요</span></div>' +
      sbars(sc, low, { notes: notes, weakLabel: '다음 연습' }) + '<p class="scale-note">준비와 태도를 재는 눈금이에요 · 세로선은 통과 기준 70</p></section>' +
      (function () {
        var iv = situation('interview');
        return '<section class="sec card pad" aria-labelledby="pt-h"><div class="sec-head"><h3 id="pt-h">면접 채점 3가지</h3>' + AI + '</div><ul class="sbars no-mark">' + iv.points.map(function (pt, i) {
          var v = iv.pointScores[i];
          return '<li class="sbar"><div class="sbar-head"><span class="sbar-a" style="font-family:var(--f-sans);font-size:14.5px;font-weight:700">' + esc(pt) + '</span><span class="sbar-kr"></span><b class="sbar-v num">' + v + '</b></div><div class="sbar-track" role="img" aria-label="' + esc(pt) + ' ' + v + '점"><i style="width:' + v + '%"></i></div></li>';
        }).join('') + '</ul><p class="scale-note">자리마다 채점 3가지가 달라요 · 거래처 미팅은 결론 먼저 · 숫자 근거 · 관계 마무리</p></section>';
      })() +
      '<section class="sec card pad" aria-labelledby="fb-h"><div class="fb-head"><span class="mono mono-s" role="img" aria-label="강사 사진 자리">황</span><div class="body"><b id="fb-h">강사 피드백</b><span>' + esc(D.course.instructor) + ' 기준으로 쓴 예시 · 강사 사진 자리</span></div></div>' +
      '<div style="margin-top:12px">' + AI + '</div><p class="quote" style="margin-top:10px">' + esc(R.feedback) + '</p>' +
      '<div class="fb-lists"><div><h4>좋았어요</h4><ul class="bullets">' + R.strengths.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h4>고쳐요</h4><ul class="bullets">' + R.improve.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div></section>' +
      '<section class="sec"><div class="sec-head"><h3>문항별 채점</h3>' + AI + '</div><div class="card">' + qa + '</div></section>' +
      '<section class="sec card better"><p class="k">이렇게 말해 보세요 · ' + esc(R.better.q) + '</p><p>' + esc(R.better.a) + '</p></section>' +
      '<section class="sec card pad"><div class="sec-head"><h3>다음에 이 세 가지만</h3></div><ul class="bullets">' + R.fixes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' +
      '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/report">학습 리포트 보기 ' + ic('arrow', 'ic-s') + '</a><button type="button" class="btn btn-line btn-block" data-act="exam-retry">다시 응시하기</button></div>';
    return { tab: 'exam', title: '채점 결과', back: '#/exam', backLabel: '실전 상황 시험', html: html };
  }

  function vReport() {
    var sc = scores(), ord = areaOrder(), weak = ord[0], R = D.result, taken = !!S.exam.submitted;
    var doneN = doneList().length, plan = weekPlan();
    var weeks = plan.map(function (w, i) {
      var cls = i === 0 ? 'is-done' : i === 1 ? 'is-now' : '';
      return '<div class="wk ' + cls + '"><b>' + w.n + '주</b>' + (i === 0 ? '완료' : i === 1 ? '진행 중' : i === 3 ? '종합 평가' : '예정') + '</div>';
    }).join('');
    var exam;
    if (taken) {
      var rows = R.areas.map(function (a) {
        var from = sc[a.key], to = a.value;
        function x(v) { return Math.max(0, Math.min(100, (v - 40) / 60 * 100)); }
        var l = Math.min(x(from), x(to)), w = Math.abs(x(to) - x(from));
        return '<li><div class="dumb-head"><b>' + a.a + '</b><span>' + from + ' → <strong>' + to + '</strong> (' + (to - from >= 0 ? '+' : '') + (to - from) + ')</span></div>' +
          '<div class="dumb-track" role="img" aria-label="' + a.a + ' 레벨 테스트 ' + from + '점, 시험 ' + to + '점"><span class="seg-l" style="left:' + l.toFixed(1) + '%;width:' + w.toFixed(1) + '%"></span><span class="p p-a" style="left:' + x(from).toFixed(1) + '%"></span><span class="p p-b" style="left:' + x(to).toFixed(1) + '%"></span></div></li>';
      }).join('');
      exam = '<div class="card pad"><div class="row" style="justify-content:space-between;gap:10px"><div><p class="tiny muted">실전 상황 시험 · 면접 ' + D.stages[(S.exam.stage || 1) - 1].n + '단계 · ' + D.today.md + '</p><p style="font:600 30px/1.1 var(--f-num);margin-top:4px">' + R.total + '<small style="font-size:14px;color:var(--ink-2)"> / 100</small></p></div><span class="badge">' + ic('check', 'ic-xs') + '통과</span></div>' +
        '<ul class="dumb" style="margin-top:16px">' + rows + '</ul>' +
        '<p class="dumb-legend"><span><i style="box-shadow:inset 0 0 0 2px var(--board-2);background:#fff"></i>레벨 테스트</span><span><i style="background:var(--board)"></i>실전 상황 시험</span><span class="num">눈금 40–100</span></p></div>';
    } else {
      exam = '<div class="card pad"><p class="small">아직 실전 상황 시험 전이에요. 시험을 보면 3A 점수가 레벨 테스트와 나란히 쌓여요.</p><a class="link" href="#/exam">실전 상황 시험 보기 ' + ic('right', 'ic-xs') + '</a></div>';
    }
    var lv = D.levels.map(function (n, i) {
      return '<div class="lv' + (i === 0 ? ' is-now' : '') + '"><i>' + (i === 0 ? ic('award') : ic('lock')) + '</i>' + n + '<small>' + (i === 0 ? '진행 중' : '다음 과정') + '</small></div>';
    }).join('');
    var html =
      '<div class="page-head"><p class="eyebrow">' + D.today.md + ' 기준 · 예시 데이터</p><h1 class="h1" tabindex="-1">학습 리포트</h1><p class="sub">진단 + 진도 + 시험 점수를 한 장에 모았어요.</p></div>' +
      '<dl class="card trio"><div><dt>진도</dt><dd>' + pct() + '<small>%</small></dd></div><div><dt>시험</dt><dd>' + (taken ? R.total + '<small>점</small>' : '<small>시험 전</small>') + '</dd></div><div><dt>수료 단계</dt><dd class="kr">입문</dd></div></dl>' +
      '<section class="sec" aria-labelledby="r1"><div class="sec-head"><h2 id="r1">진단 · 레벨 테스트</h2><a class="meta" href="#/curriculum">커리큘럼 ' + ic('right', 'ic-xs') + '</a></div><div class="card pad">' + sbars(sc, weak, { weakLabel: '약한 영역' }) +
      '<p class="scale-note">자주 겪는 자리 ' + esc(sceneNames(scenes()) || '없음') + ' · 퍼스널 컬러 ' + esc(D.fortune.tone) + ' · ' + esc(D.fortune.season) + ' (예시) · 세로선은 통과 기준 70</p></div></section>' +
      '<section class="sec" aria-labelledby="r2"><div class="sec-head"><h2 id="r2">진도</h2><span class="meta">입문 과정 ' + D.progress.week + '주차</span></div><div class="card pad"><div class="row gap12" style="gap:18px">' + ring(doneN, 0) +
      '<dl class="rules" style="padding:0;flex:1"><dt>레슨</dt><dd class="num">' + doneN + ' / 8</dd><dt>실습</dt><dd class="num">' + practiceDone() + ' / 2</dd><dt>시험</dt><dd class="num">' + (taken ? '1 / 1' : '0 / 1') + '</dd><dt>이번 주</dt><dd class="num">' + weekDays().length + ' / 5일</dd></dl></div>' +
      '<div class="weeks">' + weeks + '</div></div></section>' +
      '<section class="sec" aria-labelledby="r3"><div class="sec-head"><h2 id="r3">시험 점수</h2><span class="meta">레벨 테스트 → 시험</span></div>' + exam + '</section>' +
      '<section class="sec" aria-labelledby="r4"><div class="sec-head"><h2 id="r4">수료 단계</h2><a class="meta" href="#/cert">수료증 ' + ic('right', 'ic-xs') + '</a></div><div class="levels">' + lv + '</div></section>' +
      '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/coach">' + ic('clip', 'ic-s') + ' 리포트를 첨부해 1:1 코칭 신청</a>' +
      '<div class="btn-row" style="margin-top:0"><a class="btn btn-line" href="#/cert">' + ic('award', 'ic-s') + ' 수료증</a><button type="button" class="btn btn-line" data-act="toast" data-msg="예시 화면이라 PDF는 만들지 않아요">' + ic('download', 'ic-s') + ' PDF 저장</button></div></div>';
    return { tab: 'report', title: '학습 리포트', logo: true, html: html };
  }

  function vCert() {
    var C = D.cert, R = D.result;
    var lv = D.levels.map(function (n, i) {
      return '<div class="lv' + (i === 0 ? ' is-done' : '') + '"><i>' + (i === 0 ? ic('check') : ic('lock')) + '</i>' + n + '<small>' + (i === 0 ? '수료' : i === 1 ? '다음 과정' : '준비 중') + '</small></div>';
    }).join('');
    var html =
      '<article class="cert" aria-label="수료증 예시">' + RIBBON +
      '<p class="cert-en">CERTIFICATE OF COMPLETION</p><h2 class="cert-t">수료증</h2><p class="cert-no">제 ' + C.no + ' 호</p><div class="cert-rule"></div>' +
      '<p class="cert-name">' + esc(D.persona.name) + '</p>' +
      '<dl class="cert-dl"><dt>과정</dt><dd>' + esc(C.course) + ' · ' + D.course.weeks + '주</dd><dt>수료 단계</dt><dd>입문</dd><dt>종합 평가</dt><dd>' + R.total + '점</dd></dl>' +
      '<p class="cert-text">' + esc(C.text) + '</p><p class="cert-date">' + esc(C.date) + '</p>' +
      '<div class="cert-sign"><div class="who"><span>황정선 FIT 클래스 대표 강사</span><b>' + esc(D.course.instructor) + '</b></div><span class="seal" aria-hidden="true"><span><b>FIT</b><small>CLASS</small></span></span></div></article>' +
      '<div class="demo-note">' + ic('info') + '<span>예시 화면 · 문구 · 번호 · 발급 주체는 원장님 확인 후 정해요.</span></div>' +
      '<section class="sec" aria-labelledby="lv-h"><div class="sec-head"><h2 id="lv-h">수료 단계</h2><span class="meta">입문 → 마스터</span></div><div class="levels">' + lv + '</div></section>' +
      '<div class="btn-row"><button type="button" class="btn btn-line" data-act="toast" data-msg="예시 화면이라 이미지로 저장하지 않아요">' + ic('download', 'ic-s') + ' 이미지로 저장</button><a class="btn btn-primary" href="#/report">학습 리포트</a></div>';
    return { tab: 'report', title: '수료증', back: '#/report', backLabel: '학습 리포트', html: html };
  }

  function vCoach() {
    var co = S.coach, sc = scores();
    var progs = D.consulting.map(function (p) {
      return '<label class="program" for="pg-' + p.id + '"><input type="radio" name="program" id="pg-' + p.id + '" value="' + p.id + '" data-change="program"' + (co.program === p.id ? ' checked' : '') + '><span class="radio" aria-hidden="true"></span>' +
        '<span><span class="en">' + p.name + '<em>' + esc(p.area) + '</em></span><b>' + esc(p.kr) + '</b><p>' + esc(p.desc) + '</p><small>' + esc(p.format) + '</small></span></label>';
    }).join('');
    function seg(name, list, cur) {
      return '<div class="seg seg3">' + list.map(function (o) {
        return '<label for="' + name + '-' + o[0] + '"><input type="radio" name="' + name + '" id="' + name + '-' + o[0] + '" value="' + o[0] + '" data-change="' + name + '"' + (cur === o[0] ? ' checked' : '') + '>' + o[1] + '</label>';
      }).join('') + '</div>';
    }
    var contacts = [['kakao', '카카오톡'], ['phone', '전화'], ['email', '이메일']];
    var times = [['day', '평일 낮'], ['evening', '평일 저녁'], ['weekend', '주말']];
    var attach = '<div class="attach">' + '<span class="lead-ic">' + ic('clip', 'ic-s') + '</span><span class="body"><b>학습 리포트 · ' + D.today.md + '</b><span>진도 ' + pct() + '% · 3A ' + sc.appearance + ' · ' + sc.attitude + ' · ' + sc.affect + (S.exam.submitted ? ' · 시험 ' + D.result.total + '점' : '') + '</span></span><span class="badge">' + ic('check', 'ic-xs') + '자동 첨부</span></div>';
    var html;
    if (co.sent) {
      var pg = D.consulting.filter(function (p) { return p.id === co.program; })[0];
      var cname = contacts.filter(function (c) { return c[0] === co.contact; })[0][1], tname = times.filter(function (c) { return c[0] === co.time; })[0][1];
      html = '<div class="done-box" role="status"><span class="tick">' + ic('check') + '</span><h2>신청 내용을 확인했어요</h2><p>예시 화면이라 실제로 보내지지 않아요.</p>' +
        '<dl><dt>프로그램</dt><dd>' + esc(pg.kr) + '</dd><dt>연락 방법</dt><dd>' + cname + ' · ' + tname + '</dd><dt>첨부</dt><dd>학습 리포트 · ' + D.today.md + '</dd></dl></div>' +
        '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/report">학습 리포트로 돌아가기</a><button type="button" class="btn btn-text" data-act="coach-again">다시 써 보기</button></div>';
    } else {
      html =
        '<p class="lead" style="margin-top:6px">원장님 팀이 학습 리포트를 먼저 읽고 연락드려요.</p>' + attach +
        '<section class="sec" aria-labelledby="pg-h"><div class="sec-head"><h2 id="pg-h">관심 프로그램</h2><span class="meta">제안서 문장 그대로</span></div><div class="programs" role="radiogroup" aria-labelledby="pg-h">' + progs + '</div></section>' +
        '<fieldset class="field"><legend>연락 방법</legend>' + seg('contact', contacts, co.contact) + '</fieldset>' +
        '<fieldset class="field"><legend>연락 받기 좋은 때</legend>' + seg('time', times, co.time) + '</fieldset>' +
        '<label class="consent" for="consent"><input type="checkbox" id="consent" data-change="consent"' + (co.consent ? ' checked' : '') + (co.error ? ' aria-invalid="true" aria-describedby="consent-err"' : '') + '><span class="check-box">' + ic('check') + '</span><span>상담을 위해 학습 리포트와 연락처를 황정선 아카데미에 보내는 데 동의해요.</span></label>' +
        (co.error ? '<p class="err" id="consent-err" role="alert">동의해야 신청을 보낼 수 있어요.</p>' : '') +
        '<div class="demo-note">' + ic('info') + '<span>예시 화면이라 실제로 보내지지 않아요.</span></div>' +
        '<div class="btn-col"><button type="button" class="btn btn-primary btn-block" id="coach-send" data-act="coach-send">' + ic('send', 'ic-s') + ' 상담 신청 보내기</button></div>';
    }
    return { tab: 'report', title: '1:1 코칭 · 컨설팅 신청', back: '#/report', backLabel: '학습 리포트', html: html };
  }

  function vPass() {
    var cards = D.passes.map(function (p) {
      return '<label class="card passcard" for="ps-' + p.id + '"><input type="radio" name="pass" id="ps-' + p.id + '" value="' + p.id + '" data-change="pass"' + (S.pass === p.id ? ' checked' : '') + '>' +
        '<span class="top"><h3>' + esc(p.name) + '</h3><span class="price">' + esc(p.price) + '</span></span>' +
        '<ul class="bullets">' + p.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        (p.id === 'student' ? '<span class="badge">' + ic('ticket', 'ic-xs') + ' 지금 이용 중 · ' + D.qr.code + ' · ' + D.qr.trialDays + '일</span>' : '') +
        (p.note ? '<p class="tiny muted" style="margin-top:6px">' + esc(p.note) + ' · ' + esc(D.qr.lecture) + '</p>' : '') + '</label>';
    }).join('');
    var html =
      '<p class="lead" style="margin-top:6px">수강권 네 가지예요. <b>가격은 모두 협의 중</b>이에요.</p>' +
      '<div class="passes" role="radiogroup" aria-label="수강권" style="margin-top:14px">' + cards + '</div>' +
      '<div class="btn-col"><a class="btn btn-primary btn-block" href="#/coach">' + ic('msg', 'ic-s') + ' 1:1 코칭으로 문의하기</a></div>';
    return { tab: 'none', title: '수강권', back: '#/my', backLabel: '마이', html: html };
  }

  function vMy() {
    var p = D.persona;
    var html =
      '<div class="profile"><span class="av" aria-hidden="true">' + p.initial + '</span><div><b>' + esc(p.name) + '</b><span>' + esc(p.job) + ' · ' + esc(p.goal) + '</span></div></div>' +
      '<div class="card pad" style="margin-top:16px"><p class="tiny muted">지금 수강권</p><p style="margin-top:2px;font-weight:700">수강생 체험 · ' + esc(D.qr.lecture) + '</p><p class="small muted">강의장 QR ' + D.qr.code + ' · 전체 수강권 ' + D.qr.trialDays + '일 체험</p></div>' +
      '<section class="sec card menu">' +
      '<a class="rowlink" href="#/report"><span class="lead-ic">' + ic('report', 'ic-s') + '</span><span class="body"><b>학습 리포트</b><span>진단 + 진도 + 시험 점수</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '<a class="rowlink" href="#/cert"><span class="lead-ic">' + ic('award', 'ic-s') + '</span><span class="body"><b>수료증</b><span>입문 과정</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '<a class="rowlink" href="#/pass"><span class="lead-ic">' + ic('ticket', 'ic-s') + '</span><span class="body"><b>수강권</b><span>가격 협의 중</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '<a class="rowlink" href="#/coach"><span class="lead-ic">' + ic('msg', 'ic-s') + '</span><span class="body"><b>1:1 코칭 · 컨설팅 신청</b><span>학습 리포트 첨부</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '<a class="rowlink" href="#/test" data-act="test-again"><span class="lead-ic">' + ic('exam', 'ic-s') + '</span><span class="body"><b>레벨 테스트 다시 하기</b><span>3문항</span></span>' + ic('right', 'ic-s chev') + '</a>' +
      '</section>' +
      '<section class="sec card pad"><div class="switch-row"><div><b style="font-size:14.5px">복습 알림</b><p class="tiny muted">매일 밤 9시 · 복습 카드</p></div>' + sw('remind-my', S.remind, '복습 알림', 'data-change="remind"') + '</div></section>' +
      '<div class="btn-col"><button type="button" class="btn btn-line btn-block" data-act="reset">' + ic('reset', 'ic-s') + ' 예시 처음부터 다시 보기</button></div>';
    return { tab: 'none', title: '마이', back: '#/home', backLabel: '내 강의실', html: html, me: true };
  }

  var ROUTES = {
    '/test': vTest, '/curriculum': vCurriculum, '/home': vHome, '/course/route': vCourse,
    '/lab/e1': function () { return vLab('e1'); }, '/lab/e2': function () { return vLab('e2'); }, '/lab/e3': function () { return vLab('e3'); },
    '/style': vStyle, '/exam': vExam, '/exam/run': vRun, '/exam/result': vResult, '/report': vReport, '/cert': vCert,
    '/coach': vCoach, '/pass': vPass, '/my': vMy
  };
  var NOTES = {
    '/test': '3A 3문항(Appearance · Attitude · Affect) + 마지막에 자주 겪는 자리(여러 개). 한 단계씩 골라요.',
    '/curriculum': '약한 영역부터, 자주 겪는 자리에 맞춘 4주 커리큘럼. 「바꾸기」로 자리를 바꾸면 2주차 실습 · 4주차 시험이 바뀌어요.',
    '/home': '첫 화면. 이어 보기 · 오늘의 수업(5분 레슨 + 오늘의 실습) · 진도율 고리 · 주간 목표.',
    '/course/route': '영상 자리 + 챕터(강의 루트 4모듈 · 3A 레슨 4개). 레슨을 누르면 영상 자리에 떠요.',
    '/lab/e1': '10:00 팀 주간 회의 케이스 — 강의 루트 4단계 워크시트 · 코칭 · 체크리스트.',
    '/lab/e2': '12:30 거래처 점심 미팅 — 강의 루트 4단계 워크시트 · 코칭 4탭 · 체크리스트.',
    '/lab/e3': '19:00 대학 동기 모임 케이스 — 강의 루트 4단계 워크시트 · 코칭 · 체크리스트.',
    '/style': '오늘의 실습: 행운 색 레드 코디 따라 입기 · 오늘의 한 벌 · 코디 과제 · 내 옷장.',
    '/exam': '실전 상황 시험 — 면접 · 거래처 미팅 · 발표 · 보고 · 첫 만남 · 소개팅 · 모임 · 네트워킹 · 30초 자기소개, 내 일정에서 고르기. 자리마다 AI 상대역 · 첫 질문 · 채점 3가지가 바뀌어요(면접만 끝까지).',
    '/exam/run': '면접 시험 3문항. 직접 쓰거나 「예시 답안 넣기」를 눌러요.',
    '/exam/result': '면접 채점 결과(종합 84 · Appearance 86 · Attitude 79 · Affect 88 · 채점 3가지)와 강사 피드백(AI 예시).',
    '/report': '학습 리포트 — 진단(레벨 테스트) + 진도 + 시험 점수 + 수료 단계.',
    '/cert': '입문 과정 수료증 예시(김지수). 문구 · 발급 주체는 원장님 확인 필요.',
    '/coach': '학습 리포트를 붙여 1:1 코칭 · 컨설팅 신청. 예시라 실제로 보내지지 않아요.',
    '/pass': '수강권 4종 — 무료 강의 · 전체 수강권 · 면접 집중반 · 수강생 체험. 가격은 협의 중.',
    '/my': '프로필 · 수강권 · 복습 알림 · 예시 처음부터 다시 보기.'
  };

  /* ---------- 그리기 ---------- */
  var root = document.getElementById('app');
  var TABS = [
    { id: 'home', name: '홈', href: '#/home', icon: 'home' },
    { id: 'course', name: '강의', href: '#/course/route', icon: 'course' },
    { id: 'lab', name: '실습', href: '#/lab/e2', icon: 'lab' },
    { id: 'exam', name: '시험', href: '#/exam', icon: 'exam' },
    { id: 'report', name: '리포트', href: '#/report', icon: 'report' }
  ];
  var FOOT = '<p class="foot">예시 데이터 · 사람과 옷 사진은 AI로 만든 가상 인물 · 코칭 문장은 AI 예시(원장님 감수 전) · 가격은 협의 중 · 강사 사진 자리는 원장님 확인 후</p>';
  function appbar(v) {
    var left;
    if (v.back) left = '<a class="ab-back" href="' + v.back + '" aria-label="' + esc(v.backLabel || '뒤로') + '로 돌아가기">' + ic('left') + '</a><h1 class="ab-title" tabindex="-1">' + esc(v.title) + '</h1>';
    else if (v.logo) left = '<p class="ab-logo"><span>황정선</span><span class="lg-fit">FIT</span><span class="lg-cls">클래스</span></p>';
    else left = '<h1 class="ab-title ab-solo" tabindex="-1">' + esc(v.title) + '</h1>';
    return '<header class="appbar" id="appbar">' + left + '<a class="ab-me" href="#/my" aria-label="마이"' + (v.me ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + esc(D.persona.initial) + '</span></a></header>';
  }
  function tabbar(active) {
    return '<nav class="tabbar" aria-label="주요 메뉴">' + TABS.map(function (t) {
      return '<a class="tab" href="' + t.href + '"' + (t.id === active ? ' aria-current="page"' : '') + '>' + ic(t.icon) + '<span>' + t.name + '</span></a>';
    }).join('') + '</nav>';
  }
  var current = null;
  function path() { return (location.hash || '').replace(/^#/, ''); }
  function render(opts) {
    opts = opts || {};
    var p = path();
    if (!p || p === '/') { location.replace('#' + (S.test.done ? '/home' : '/test')); return; }
    var fn = ROUTES[p];
    if (!fn) { location.replace('#/home'); return; }
    if (p === '/exam/result' && !S.exam.submitted) { S.exam.submitted = true; save(); }
    var same = current === p;
    var sc = document.getElementById('scroller');
    var keep = (same && sc) ? sc.scrollTop : 0;
    var focusId = opts.focusId || (same && document.activeElement && document.activeElement.id && root.contains(document.activeElement) ? document.activeElement.id : null);
    var v = fn();
    root.innerHTML = appbar(v) + '<main class="scroller" id="scroller" tabindex="-1"><div class="view' + (v.cls ? ' ' + v.cls : '') + '">' + v.html + '</div>' + FOOT + '</main>' + (v.tab === 'none' ? '' : tabbar(v.tab));
    sc = document.getElementById('scroller');
    sc.style.scrollBehavior = 'auto';
    sc.scrollTop = keep;
    sc.style.scrollBehavior = '';
    current = p;
    document.title = v.title + ' · 황정선 FIT 클래스 (대안 3 예시)';
    if (focusId) { var el = document.getElementById(focusId); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
    else if (!same && !opts.initial) { var h = root.querySelector('h1'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } } }
    var bar = document.getElementById('appbar');
    sc.addEventListener('scroll', function () { bar.classList.toggle('is-scrolled', sc.scrollTop > 4); }, { passive: true });
    bar.classList.toggle('is-scrolled', sc.scrollTop > 4);
    if (p === '/home' && S.test.justDone) { S.test.justDone = false; save(); }
    syncPanel(p);
  }
  function syncPanel(p) {
    var links = document.querySelectorAll('[data-shortcut]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href').replace(/^#/, '');
      var on = href === p || (href === '/lab/e2' && /^\/lab\//.test(p));
      if (on) links[i].setAttribute('aria-current', 'page'); else links[i].removeAttribute('aria-current');
    }
    var now = document.getElementById('panel-now-t');
    if (now) now.textContent = NOTES[p] || '';
  }
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function rerender(focusId) { save(); render({ focusId: focusId }); }
  function scrollTop() {
    var sc = document.getElementById('scroller');
    if (!sc) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { sc.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = 0; }
  }

  /* ---------- 동작 ---------- */
  document.addEventListener('click', function (e) {
    var play = e.target.closest('[data-play]');
    if (play) { S.playing = play.getAttribute('data-play'); save(); }
    var sitLink = e.target.closest('a[data-situation]');
    if (sitLink) { S.exam.situation = sitLink.getAttribute('data-situation'); S.exam.fromEvent = sitLink.getAttribute('data-from') || null; S.exam.lockedNote = false; save(); }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'), v = el.getAttribute('data-v');
    switch (act) {
      case 'test-next': {
        var stp = S.test.step | 0;
        if (stp < 3) {
          if (typeof S.test.answers[stp] !== 'number') return;
          S.test.step = stp + 1;
          if (S.test.step === 3 && !Array.isArray(S.test.scenes)) S.test.scenes = [];
          rerender('test-q');
        } else {
          if (!scenes().length) return;
          S.test.done = true; S.test.justDone = true; S.done = seedDone(); S.resume = D.progress.resume; S.playing = null; S.exam.situation = null; S.exam.fromEvent = null; S.sceneEdit = false; save(); go('#/curriculum');
        }
        break;
      }
      case 'scene': {
        if (!Array.isArray(S.test.scenes)) S.test.scenes = current === '/test' ? [] : D.sampleScenes.slice();
        var si = S.test.scenes.indexOf(v);
        if (si > -1) S.test.scenes.splice(si, 1); else S.test.scenes.push(v);
        S.test.scenes = D.situations.map(function (x) { return x.id; }).filter(function (id) { return S.test.scenes.indexOf(id) > -1; });
        if (current !== '/test') { S.exam.situation = null; S.exam.fromEvent = null; }
        rerender(el.id);
        break;
      }
      case 'scene-edit': S.sceneEdit = !S.sceneEdit; rerender('scene-edit'); break;
      case 'situation': S.exam.situation = v; S.exam.fromEvent = null; S.exam.lockedNote = false; rerender(el.id === 'to-interview' ? 'sit-interview' : el.id); break;
      case 'from-event': S.exam.fromEvent = v; S.exam.situation = D.eventScene[v]; S.exam.lockedNote = false; rerender(el.id); break;
      case 'test-prev': S.test.step = Math.max(0, S.test.step - 1); rerender('test-q'); break;
      case 'test-restart': S.test = { step: 0, answers: [null, null, null], scenes: null, done: false, justDone: false }; save(); go('#/test'); break;
      case 'test-again': S.test.step = 0; save(); break;
      case 'play':
        S.playing = v; save(); render({ focusId: 'les-' + v }); scrollTop(); break;
      case 'toggle-done': {
        var list = doneList(), i = list.indexOf(v);
        if (i > -1) list.splice(i, 1); else list.push(v);
        rerender('done-toggle');
        toast(i > -1 ? v + ' 완료 표시를 지웠어요' : v + ' ' + lesson(v).title + ' 완료! 진도 ' + pct() + '%');
        break;
      }
      case 'course-tab': S.courseTab = v; rerender('ctab-' + v); break;
      case 'lab-tab': labState(current.split('/')[2]).tab = v; rerender('lt-' + v); break;
      case 'lab-done': {
        var st = labState(el.getAttribute('data-ev'));
        st.done = !st.done; rerender('lab-done');
        if (st.done) toast('상황 실습 완료! 실습 ' + practiceDone() + ' / 2');
        break;
      }
      case 'style-done': S.style.done = !S.style.done; rerender('style-done'); if (S.style.done) toast('오늘의 실습 완료! 실습 ' + practiceDone() + ' / 2'); break;
      case 'pick': {
        var k = S.style.picks.indexOf(v);
        if (k > -1) S.style.picks.splice(k, 1); else S.style.picks.push(v);
        el.setAttribute('aria-pressed', String(k < 0)); save(); break;
      }
      case 'locked': S.exam.lockedNote = true; rerender(el.id); break;
      case 'exam-start': if (!examSituation().ready) return; S.exam.q = 0; S.exam.answers = ['', '', '']; S.exam.submitted = false; save(); go('#/exam/run'); break;
      case 'sample': {
        var ta = document.getElementById('ans');
        var s = D.script[S.exam.q | 0].sample;
        if (ta) ta.value = s;
        S.exam.answers[S.exam.q | 0] = s; save(); updateAnswerUi(); break;
      }
      case 'run-prev': S.exam.q = Math.max(0, (S.exam.q | 0) - 1); rerender('q-text'); scrollTop(); break;
      case 'run-next':
        if (!(S.exam.answers[S.exam.q | 0] || '').trim()) return;
        if ((S.exam.q | 0) < 2) { S.exam.q = (S.exam.q | 0) + 1; rerender('q-text'); scrollTop(); }
        else { S.exam.submitted = true; save(); go('#/exam/result'); }
        break;
      case 'exam-retry': S.exam.q = 0; S.exam.answers = ['', '', '']; S.exam.submitted = false; save(); go('#/exam/run'); break;
      case 'coach-send':
        if (!S.coach.consent) { S.coach.error = true; rerender('consent'); return; }
        S.coach.sent = true; S.coach.error = false; rerender(); scrollTop(); break;
      case 'coach-again': S.coach.sent = false; rerender(); break;
      case 'toast': toast(el.getAttribute('data-msg')); break;
      case 'reset':
        S = defaults(); save(); toast('예시를 처음 상태로 돌렸어요'); go('#/test'); break;
    }
  });
  function updateAnswerUi() {
    var ta = document.getElementById('ans'), cnt = document.getElementById('ans-count'), nx = document.getElementById('run-next');
    if (!ta) return;
    if (cnt) cnt.textContent = ta.value.length + '자';
    if (nx) nx.disabled = !ta.value.trim();
  }
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-input') === 'answer') { S.exam.answers[S.exam.q | 0] = el.value; save(); updateAnswerUi(); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, ch = el.getAttribute && el.getAttribute('data-change');
    if (!ch) return;
    switch (ch) {
      case 'answer': S.test.answers[S.test.step] = +el.value; rerender(el.id); break;
      case 'remind': S.remind = el.checked; save(); toast(el.checked ? '복습 알림을 켰어요 · 오늘 밤 9시' : '복습 알림을 껐어요'); break;
      case 'task': S.taskDone = el.checked; save(); break;
      case 'lab-check': {
        var st = labState(el.getAttribute('data-ev')), i = +el.getAttribute('data-i'), k = st.checks.indexOf(i);
        if (el.checked && k < 0) st.checks.push(i); if (!el.checked && k > -1) st.checks.splice(k, 1);
        save();
        var c = document.querySelector('[data-count="lab"]'); if (c) c.textContent = st.checks.length + ' / ' + D.prep[el.getAttribute('data-ev')].checklist.length;
        break;
      }
      case 'cheer': labState(el.getAttribute('data-ev')).cheer = el.checked; save(); break;
      case 'style-task': {
        var j = +el.getAttribute('data-i'), q = S.style.tasks.indexOf(j);
        if (el.checked && q < 0) S.style.tasks.push(j); if (!el.checked && q > -1) S.style.tasks.splice(q, 1);
        save();
        var c2 = document.querySelector('[data-count="style"]'); if (c2) c2.textContent = S.style.tasks.length + ' / ' + D.outfit.tasks.length;
        break;
      }
      case 'stage': S.exam.stage = +el.value; S.exam.lockedNote = false; rerender(el.id); break;
      case 'who': S.exam.who = el.value; rerender(el.id); break;
      case 'program': S.coach.program = el.value; save(); break;
      case 'contact': S.coach.contact = el.value; save(); break;
      case 'time': S.coach.time = el.value; save(); break;
      case 'consent': S.coach.consent = el.checked; if (el.checked && S.coach.error) { S.coach.error = false; rerender('consent'); } else save(); break;
      case 'pass': S.pass = el.value; save(); break;
    }
  });
  /* 탭 목록: 화살표 키로 옮기기 */
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (!t.getAttribute || t.getAttribute('role') !== 'tab') return;
    var keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
    if (!(e.key in keys)) return;
    var tabs = Array.prototype.slice.call(t.parentNode.querySelectorAll('[role="tab"]'));
    var i = tabs.indexOf(t), n;
    if (keys[e.key] === 'first') n = 0; else if (keys[e.key] === 'last') n = tabs.length - 1; else n = (i + keys[e.key] + tabs.length) % tabs.length;
    e.preventDefault();
    tabs[n].click();
  });

  window.addEventListener('hashchange', function () { render(); });
  render({ initial: true });
})();
