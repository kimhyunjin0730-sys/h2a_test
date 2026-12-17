(function () {
  'use strict';
  var D = window.ASK_DATA, I = window.ICONS.icon;
  var app = document.getElementById('app');
  var KEY = 'askhjs.v1';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fresh() {
    return { saved: false, checks: {}, todayDone: false, scene: 'interview', partner: 'direct', level: 'normal', mode: 'voice',
      practiced: false, quizDone: false, consult: false, reviews: {}, important: {}, calView: 'month', selDay: 11,
      filter: 'all', moment: null, rated: null, quiz: [], priv: {}, onb: { role: '팀장', places: D.me.places.slice(), impress: D.me.impress.slice(0, 2) },
      agree: [true, true, false], imported: false, consultPick: [true, true, false, false], consultSvc: 'bs' };
  }
  var S = (function () { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return fresh(); } })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  var T = { timers: [] };
  function later(fn, ms) { var t = setTimeout(fn, ms); T.timers.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); T.timers.push(t); return t; }
  function clearTimers() { T.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); T.timers = []; if (T.audio) { T.audio.pause(); T.audio = null; } }

  function status() { return '<div class="status" aria-hidden="true"><span>9:41</span><span class="status-ic">' + window.ICONS.status + '</span></div>'; }
  function hdrRoot(title) {
    var left = title ? '<h1 class="h-m" style="font-size:20px;font-weight:750">' + title + '</h1>' : '<span class="mark"><b>Ask</b><span>황정선</span></span>';
    return '<header class="hdr">' + left + '<a class="icon-btn" href="#/my" aria-label="MY"><span class="avatar">' + D.me.initial + '</span></a></header>';
  }
  function hdrSub(title, back, right) {
    return '<header class="hdr sub"><span class="hdr-side"><a class="icon-btn" href="' + back + '" aria-label="뒤로">' + I('back') + '</a></span>' +
      '<h1 class="hdr-title">' + title + '</h1><span class="hdr-side">' + (right || '') + '</span></header>';
  }
  function tabs(cur) {
    var t = [['ask', '#/ask', 'ASK', 'ask'], ['cal', '#/cal', '캘린더', 'cal'], ['practice', '#/practice', '연습', 'mic'], ['learn', '#/learn', '배우기', 'book'], ['report', '#/report', '리포트', 'report']];
    return '<nav class="tabs" aria-label="아래 탭">' + t.map(function (x) {
      return '<a class="tab" href="' + x[1] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '>' + I(x[3]) + '<span>' + x[2] + '</span></a>';
    }).join('') + '</nav>';
  }
  function note(txt) { return '<p class="demo-note">' + (txt || '예시 문장 · 황정선 대표 감수 전') + '</p>'; }
  function ev(id) { return D.events.filter(function (e) { return e.id === id; })[0]; }
  function isKey(e) { return e.key || !!S.important[e.id]; }
  function cardOf(e) { if (e.id === 'e0119') return S.saved ? 'c0119' : null; return e.card || null; }
  function checksOf(id) { return S.checks[id] || []; }
  function checkDone(e) { var c = cardOf(e); if (!c) return false; return checksOf(e.id).length >= D.cards[c].checks.length || (e.past && e.checked >= 5); }
  function practicedOf(e) { return e.practiced || (e.id === 'e0121' && S.practiced); }
  function prepHtml(e) {
    var s = [['준비 카드', !!cardOf(e)], ['연습', practicedOf(e)], ['출발 전 점검', checkDone(e)]];
    return '<div class="prep" aria-label="준비 상태">' + s.map(function (x) { return '<span class="prep-step' + (x[1] ? ' done' : '') + '"><i></i>' + x[0] + '</span>'; }).join('') + '</div>';
  }
  function dday(e) { var n = e.d - D.today.d; return n === 0 ? '오늘' : n > 0 ? 'D-' + n : ''; }
  function toast(msg, ic) {
    var old = app.querySelector('.toast'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = I(ic || 'check', 'ico-s') + '<span>' + msg + '</span>'; app.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }
  function sheet(html) {
    closeSheet();
    var s = document.createElement('div'); s.className = 'scrim'; s.setAttribute('data-act', 'close');
    var b = document.createElement('div'); b.className = 'sheet'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
    b.innerHTML = '<div class="grab"></div>' + html; app.appendChild(s); app.appendChild(b);
    var f = b.querySelector('button, a'); if (f) f.focus();
  }
  function closeSheet() { app.querySelectorAll('.scrim, .sheet').forEach(function (n) { n.remove(); }); }

  function vStart() {
    return { id: 'APP-01', html: '<main class="body"><div class="splash rise">' +
      '<div class="splash-mark"><b>Ask</b><span>황정선</span><div class="rule"></div>' +
      '<p class="h-m">중요한 순간, 황정선에게 물어보세요</p><p class="t-2" style="margin-top:6px">외면소통가 황정선의 전문가 AI</p></div>' +
      '<div class="splash-art" aria-hidden="true"><div class="qa"><span class="label deep">황정선의 답</span><p>이번 자리에서는 화려함보다 정돈된 전문성이 먼저 보여야 합니다.</p></div>' +
      '<div class="pocket mini"><span class="p-lab">준비 카드</span><span class="p-title">대기업 임원 첫 미팅</span><span class="p-meta">1월 19일 화 15:00</span><span class="p-line">재킷 깃, 휴대전화 무음, 명함 방향</span></div></div>' +
      '<div class="stack-s"><div class="disclose"><span class="ai-badge">AI</span><p>이 앱의 답은 황정선의 연구, 저서, 강의를 바탕으로 AI가 만듭니다. 황정선 대표가 직접 답하는 것은 아닙니다.</p></div>' +
      '<a class="btn primary block" href="#/login">시작하기</a><a class="btn ghost block" href="#/ask">둘러보기</a></div></div></main>' };
  }
  function vLogin() {
    var ag = ['(필수) 만 14세 이상입니다', '(필수) 이용약관에 동의합니다', '(선택) 새 콘텐츠와 혜택 알림'];
    return { id: 'APP-02', html: hdrSub('시작하기', '#/start') + '<main class="body"><div class="pad stack">' +
      '<div><h2 class="h-l">계정을 만들고<br>질문을 이어 가세요</h2><p class="t-s" style="margin-top:6px">저장한 준비 카드와 일정은 앱과 웹에서 같이 보여요.</p></div>' +
      '<div class="sso"><a class="btn kakao block" href="#/onboard/1">카카오로 시작하기</a><a class="btn apple block" href="#/onboard/1">Apple로 계속하기</a>' +
      '<a class="btn google block" href="#/onboard/1">Google로 계속하기</a><a class="btn ghost block" href="#/onboard/1">이메일로 시작하기</a></div>' +
      '<div class="card flat"><div class="agree">' + ag.map(function (t, i) {
        return '<button type="button" role="checkbox" aria-checked="' + !!S.agree[i] + '" data-act="agree" data-i="' + i + '"><span class="box">' + (S.agree[i] ? I('check', 'ico-s') : '') + '</span>' + t + '</button>';
      }).join('') + '</div><p class="t-s" style="margin-top:8px">서비스에 꼭 필요한 개인정보 처리는 개인정보 처리 안내로 알려 드려요. 마이크, 카메라, 캘린더는 그 기능을 처음 쓸 때 따로 여쭤봐요.</p></div>' +
      '</div></main>' };
  }
  function vOnboard(step) {
    step = Math.min(3, Math.max(1, +step || 1));
    var roles = ['실무자', '팀장', '임원', '대표', '전문직', '취업과 이직 준비'];
    var places = ['거래처 첫 미팅', '임원 보고', '강연과 세미나', '면접', '비즈니스 식사', '네트워킹', '언론 인터뷰', '공식 행사'];
    var imp = ['정돈된 전문성', '신뢰', '편안함', '품격', '따뜻함', '활력', '결단력'];
    var q, body;
    if (step === 1) {
      q = '어떤 일을 하고 계세요?';
      body = '<div class="form-row"><label for="job">하는 일</label><input id="job" class="field" value="' + D.me.job + '"></div>' +
        '<div class="form-row"><span class="lab">역할</span><div class="chips">' + roles.map(function (r) { return '<button class="chip" aria-pressed="' + (S.onb.role === r) + '" data-act="onbRole" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div></div>';
    } else if (step === 2) {
      q = '자주 마주하는 자리를 골라 주세요';
      body = '<div class="chips">' + places.map(function (r) { return '<button class="chip" aria-pressed="' + (S.onb.places.indexOf(r) > -1) + '" data-act="onbMulti" data-k="places" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div>' +
        '<p class="t-s">고른 자리는 빠른 질문과 연습 상황에 먼저 보여요.</p>';
    } else {
      q = '남기고 싶은 인상은 무엇인가요?';
      body = '<div class="chips">' + imp.map(function (r) { return '<button class="chip" aria-pressed="' + (S.onb.impress.indexOf(r) > -1) + '" data-act="onbMulti" data-k="impress" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div>' +
        '<p class="t-s">답을 받을 때마다 이 인상을 기준으로 맞춰 드려요. MY에서 언제든 바꿀 수 있어요.</p>';
    }
    var next = step < 3 ? '#/onboard/' + (step + 1) : '#/ask';
    return { id: 'APP-03', html: hdrSub('처음 문답', step > 1 ? '#/onboard/' + (step - 1) : '#/login', '<a class="text-btn" href="#/ask" style="padding:0 4px">건너뛰기</a>') +
      '<main class="body"><div class="pad stack"><div class="progress" aria-label="' + step + '/3 단계">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="stack-s"><p class="label">' + step + ' / 3</p><h2 class="h-l">' + q + '</h2></div><div class="stack-s">' + body + '</div></div></main>' +
      '<div class="dock"><a class="btn navy block" href="' + next + '">' + (step < 3 ? '다음' : '시작하기') + '</a></div>' };
  }

  function vAsk() {
    var keyEvents = D.events.filter(function (e) { return isKey(e) && !e.past && e.d >= D.today.d; }).sort(function (a, b) { return a.d - b.d; });
    var nx = keyEvents[0];
    var saved = Object.keys(D.cards).filter(function (k) { return k !== 'c0119' || S.saved; });
    var days = ['화', '수', '목', '금', '토', '일', '월'];
    var doneDays = [1, 1, 0, 1, 1, 0, S.todayDone ? 1 : 0];
    var left = S.rated ? 2 : 3;
    var html = hdrRoot() + '<main class="body"><div class="pad stack rise">' +
      '<section class="ask-hero"><h2 class="h-xl">오늘 어떤 순간을<br>준비하고 계세요?</h2>' +
      '<a class="askbox" href="#/ask/q"><span class="askbox-ph"><span class="caret"></span>예) 내일 첫 임원회의에서 신뢰감 있게 보이려면 무엇을 입어야 하나요?</span>' +
      '<span class="askbox-ft"><span class="t-s">이번 달 남은 질문 ' + left + '회 · FREE</span><span class="askbox-go">' + I('send', 'ico-s') + '</span></span></a>' +
      '<div class="chips scroll" style="margin-top:12px">' + D.quick.map(function (q) { return '<a class="chip" href="#/ask/q">' + q + '</a>'; }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>다가오는 중요한 자리</h2><a href="#/cal">캘린더</a></div>' +
      '<a class="card card-link" href="#/cal/e/' + nx.id + '"><div class="moment"><div class="datebox"><span class="d">' + nx.d + '</span><span class="m">1월 ' + nx.dow + '</span></div>' +
      '<div class="grow"><div class="row" style="justify-content:space-between"><h3 class="h-m">' + nx.title + '</h3><span class="tag deep">' + dday(nx) + '</span></div>' +
      '<div class="meta"><span>' + I('clock', 'ico-s') + nx.time + '</span><span>' + I('pin', 'ico-s') + nx.place + '</span></div>' + prepHtml(nx) + '</div></div></a></section>' +
      '<section><div class="sec-hd"><h2>최근 준비 카드</h2><a href="#/my">전체</a></div><div class="pockets">' + saved.map(function (k) {
        var c = D.cards[k]; return '<a class="pocket mini" href="#/card/' + k + '"><span class="p-lab">준비 카드</span><span class="p-title">' + c.title + '</span><span class="p-meta">' + c.when + '</span><span class="p-line">' + c.first + '</span></a>';
      }).join('') + '</div></section>' +
      '<section class="card"><div class="today1"><div class="grow"><p class="label deep">오늘의 한 가지</p><p class="h-m" style="margin-top:4px">오늘 첫 회의에서 먼저 인사하고 상대 이름을 한 번 불러 보세요.</p></div>' +
      '<button class="check-btn' + (S.todayDone ? ' on' : '') + '" data-act="todayDone" aria-pressed="' + S.todayDone + '">' + I('check', 'ico-s') + (S.todayDone ? '했어요' : '했어요?') + '</button></div>' +
      '<div class="week7" aria-label="7일 실천 기록">' + days.map(function (d, i) { return '<span class="' + (doneDays[i] ? 'done' : '') + '"><i></i>' + d + '</span>'; }).join('') + '</div>' + note() + '</section>' +
      '<section><p class="label" style="margin-bottom:10px">오늘의 한 문장</p><div class="quote"><p>옷차림은 내가 상대에게 건네는 첫 문장입니다.</p></div>' + note('예시 문장 · 실제는 황정선 원문에서 고름') + '</section>' +
      '</div></main>' + tabs('ask');
    return { id: 'APP-04', html: html };
  }

  var A = { step: 0, picks: [] };
  function vAskQ() {
    var msgs = '';
    if (A.step === 0) {
      msgs = '<div class="msg ai"><div class="who"><span class="ai-badge">AI</span>황정선 AI</div><div class="bubble">어떤 자리를 앞두고 계세요? 상대, 장소, 남기고 싶은 인상을 같이 적어 주시면 더 정확해요.</div></div>' +
        '<div class="suggest" aria-label="대표 질문">' + D.suggest.map(function (s, i) {
          return '<button class="' + (s.lead ? 'lead' : '') + '" data-act="suggest" data-i="' + i + '">' + I('ask', 'ico-s') + '<span>' + s.q + (s.lead ? '<br><small class="t-s">시안에서 끝까지 이어지는 예시</small>' : '') + '</span></button>';
        }).join('') + '</div>';
    } else {
      msgs = '<div class="msg me">' + D.ask.question + '</div>';
      var n = Math.min(A.step, D.ask.context.length);
      for (var i = 0; i < n; i++) {
        var c = D.ask.context[i];
        msgs += '<div class="msg ai"><div class="who"><span class="ai-badge">AI</span>황정선 AI</div><div class="bubble"><p class="ctx-step">맥락 확인 ' + (i + 1) + '/' + D.ask.context.length + '</p>' + c.q +
          (A.picks[i] === undefined ? '<div class="ctx-opts">' + c.opts.map(function (o, j) { return '<button class="chip" data-act="ctx" data-i="' + i + '" data-j="' + j + '">' + o + '</button>'; }).join('') + '</div>' : '') + '</div></div>';
        if (A.picks[i] !== undefined) msgs += '<div class="msg me">' + c.opts[A.picks[i]] + '</div>';
      }
      if (A.step > D.ask.context.length) {
        msgs += '<div class="msg ai"><div class="who"><span class="ai-badge">AI</span>황정선 AI</div><div class="bubble"><ul class="thinking" id="think">' +
          '<li class="done">' + I('check', 'ico-s') + '맥락 세 가지를 확인했어요</li><li><span class="dot-run"></span>황정선의 기준을 찾고 있어요</li><li style="opacity:.5">답을 정리하고 있어요</li></ul></div></div>';
      }
    }
    return { id: 'APP-05', html: hdrSub('새 질문', '#/ask') + '<main class="body" id="chat-body"><div class="chat">' + msgs + '</div></main>' +
      '<div class="composer"><button class="icon-btn" aria-label="음성으로 묻기" data-act="soon" data-msg="음성 입력은 앱에서 동작해요">' + I('mic') + '</button><input placeholder="직접 적어도 돼요" aria-label="질문 입력" data-act="typing"><button class="askbox-go" aria-label="보내기" data-act="soon" data-msg="시안에서는 위 예시 질문으로 이어져요">' + I('send', 'ico-s') + '</button></div>',
      after: function () {
        var b = document.getElementById('chat-body'); if (b) b.scrollTop = b.scrollHeight;
        if (A.step > D.ask.context.length) {
          later(function () { var t = document.getElementById('think'); if (!t) return; t.children[1].className = 'done'; t.children[1].innerHTML = I('check', 'ico-s') + '황정선의 기준을 찾았어요'; t.children[2].style.opacity = 1; t.children[2].innerHTML = '<span class="dot-run"></span>답을 정리하고 있어요'; }, reduce ? 100 : 900);
          later(function () { location.hash = '#/ask/answer'; }, reduce ? 300 : 1800);
        }
      } };
  }

  function vAnswer() {
    var a = D.ask;
    var html = hdrSub('황정선의 답', '#/ask', '<button class="icon-btn" aria-label="공유" data-act="soon" data-msg="준비 카드로 저장하면 이미지와 PDF로 공유할 수 있어요">' + I('share') + '</button>') +
      '<main class="body" id="ans"><div class="pad stack rise">' +
      '<section><p class="ans-top"><span class="ai-badge">AI</span>황정선의 콘텐츠와 기준으로 만든 답</p>' +
      '<div class="ans-q"><b>질문</b> ' + a.question + '<br><b>확인한 맥락</b> ' + a.context.map(function (c) { return c.opts[c.pick]; }).join(', ') + '</div></section>' +
      '<section class="ans-concl"><span class="label deep">한 줄 결론</span><p class="h-l">' + a.concl + '</p></section>' +
      '<section class="judge"><span class="label deep">황정선의 판단</span><p>' + a.judge + '</p></section>' +
      '<section><div class="sec-hd"><h2>이렇게 하세요</h2></div><div class="do-list">' + a.dos.map(function (d) {
        return '<div class="do-item"><span class="do-ic">' + I(d.ic, 'ico-s') + '</span><div><h3>' + d.h + '</h3><p>' + d.p + '</p></div></div>';
      }).join('') + '</div><div class="criteria"><span class="t-s">적용한 비즈니스 스타일 기준</span>' + a.criteria.map(function (c) { return '<span class="tag line">' + c + '</span>'; }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>피할 것</h2></div><ul class="avoid">' + a.avoid.map(function (x) { return '<li>' + I('minus', 'ico-s') + x + '</li>'; }).join('') + '</ul></section>' +
      '<section><div class="sec-hd"><h2>출발 전 점검</h2><span class="t-s">30초</span></div><ul class="check-list">' + a.checks.map(function (x) { return '<li>' + I('circle', 'ico-s') + x + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card flat"><p class="label">참고한 황정선 콘텐츠</p><ul class="refs" style="margin-top:6px">' + a.refs.map(function (r) { return '<li>' + I('book', 'ico-s') + r + '</li>'; }).join('') + '</ul>' + note(a.source) + '</section>' +
      '<section><div class="sec-hd"><h2>다음 행동</h2></div><div class="next-grid">' +
      '<a class="next-tile" href="#/practice/setup/client">' + I('mic') + '<b>이 자리 3분 연습</b><span>거래처 첫 미팅, 상대역과 미리 해 보기</span></a>' +
      '<a class="next-tile" href="#/learn/lesson/l-wear">' + I('book') + '<b>3분 배우기</b><span>첫 만남에서 신뢰를 만드는 옷차림</span></a>' +
      '<a class="next-tile wide" href="#/report/more">' + I('brief') + '<span class="grow"><b style="display:block;color:var(--ink);font-size:14px">더 깊은 코칭이 필요하면</b>비즈니스 스타일 컨설팅 알아보기</span>' + I('right', 'ico-s') + '</a></div></section>' +
      '<section class="row" style="justify-content:space-between"><span class="t-s">이 답이 도움이 됐나요?</span><span class="rate">' +
      '<button class="chip' + (S.rated === 'up' ? ' on' : '') + '" data-act="rate" data-v="up">도움이 됐어요</button><button class="chip' + (S.rated === 'down' ? ' on' : '') + '" data-act="rate" data-v="down">아쉬워요</button></span></section>' +
      '<div class="scope">' + I('info', 'ico-s') + '<span>의료, 법률, 정신건강, 투자 질문은 답하지 않고 맞는 전문가를 안내해요. 근거가 부족하면 더 묻거나 답할 수 있는 범위를 먼저 말씀드려요.</span></div>' +
      '</div></main>' +
      '<div class="dock white"><button class="btn primary block" data-act="saveCard">' + I('card', 'ico-s') + (S.saved ? '준비 카드 보기' : '준비 카드로 저장') + '</button></div>';
    return { id: 'APP-06', html: html };
  }

  function pocketHtml(k, interactive, evId) {
    var c = D.cards[k], done = checksOf(evId || c.event);
    return '<article class="pocket" aria-label="준비 카드"><p class="p-lab">준비 카드</p><h2 class="p-title">' + c.title + '</h2><p class="p-meta">' + c.when + ' · ' + c.place + '</p>' +
      '<dl class="p-sec"><dt>옷차림</dt><dd>' + c.wear + '</dd></dl><dl class="p-sec"><dt>태도</dt><dd>' + c.attitude + '</dd></dl>' +
      '<dl class="p-sec"><dt>첫 문장</dt><dd>' + c.first + '</dd></dl><dl class="p-sec"><dt>피할 것</dt><dd>' + c.avoid + '</dd></dl>' +
      '<div class="stitch" role="presentation"></div><p class="p-lab" style="margin-bottom:4px">출발 전 점검</p><ul class="p-check">' + c.checks.map(function (x, i) {
        var on = done.indexOf(i) > -1;
        return interactive ? '<li><button class="' + (on ? 'on' : '') + '" role="checkbox" aria-checked="' + on + '" data-act="check" data-e="' + (evId || c.event) + '" data-i="' + i + '"><span class="ring">' + (on ? I('check', 'ico-s') : '') + '</span><span>' + x + '</span></button></li>'
          : '<li class="' + (on ? 'on' : '') + '"><span class="ring">' + (on ? I('check', 'ico-s') : '') + '</span><span>' + x + '</span></li>';
      }).join('') + '</ul><p class="p-foot"><span>Ask 황정선</span><span>' + done.length + ' / ' + c.checks.length + '</span></p></article>';
  }
  function vCard(k) {
    k = D.cards[k] ? k : 'c0119';
    var c = D.cards[k], e = ev(c.event), notSaved = (k === 'c0119' && !S.saved);
    var html = hdrSub('준비 카드', k === 'c0119' ? '#/ask/answer' : '#/cal/e/' + c.event) +
      '<main class="body"><div class="pad stack"><div class="fold-in">' + pocketHtml(k, true) + '</div>' +
      (notSaved ? '<div class="scope">' + I('info', 'ico-s') + '<span>아직 저장하지 않은 카드예요. 저장하면 1월 19일 일정에 붙어요.</span></div>' : '') +
      '<section class="card"><div class="row"><div class="datebox light"><span class="d">' + e.d + '</span><span class="m">1월 ' + e.dow + '</span></div><div class="grow"><p class="label">붙인 일정</p><h3 class="h-m">' + e.title + '</h3>' +
      '<div class="meta"><span>' + I('clock', 'ico-s') + e.time + '</span><span>' + I('bell', 'ico-s') + '전날 21:00, 당일 출발 1시간 전 알림</span></div></div></div></section>' +
      '<section class="next-grid"><button class="next-tile" data-act="soon" data-msg="이미지로 저장해 공유해요 (시안에서는 만들지 않음)">' + I('share') + '<b>이미지로 공유</b><span>메신저로 보내기</span></button>' +
      '<button class="next-tile" data-act="soon" data-msg="PDF로 저장해요 (시안에서는 만들지 않음)">' + I('download') + '<b>PDF 저장</b><span>인쇄해서 들고 가기</span></button></section>' +
      '</div></main>' + (notSaved ? '<div class="dock white"><button class="btn primary block" data-act="saveCard">준비 카드 저장</button></div>' : tabs('ask'));
    return { id: 'APP-07', html: html };
  }

  function vCal() {
    var first = 5, days = 31, cells = '';
    var dows = ['일', '월', '화', '수', '목', '금', '토'];
    var byDay = {}; D.events.forEach(function (e) { (byDay[e.d] = byDay[e.d] || []).push(e); });
    function cell(d, out, lab) {
      var es = out ? [] : (byDay[d] || []);
      var dots = es.slice(0, 3).map(function (e) { return '<i class="' + (isKey(e) ? 'key' : '') + '"></i>'; }).join('');
      if (out) return '<span class="day out" aria-hidden="true"><span class="n">' + lab + '</span><span class="dots"></span></span>';
      return '<button class="day' + (d === D.today.d ? ' today' : '') + '" aria-pressed="' + (S.selDay === d) + '" data-act="selDay" data-d="' + d + '" aria-label="1월 ' + d + '일' + (es.length ? ', 일정 ' + es.length + '개' : '') + '"><span class="n">' + d + '</span><span class="dots">' + dots + '</span></button>';
    }
    var grid = '';
    if (S.calView === 'month') {
      for (var p = 0; p < first; p++) grid += cell(0, true, 27 + p);
      for (var d = 1; d <= days; d++) grid += cell(d);
      var tail = (7 - ((first + days) % 7)) % 7; for (var q = 1; q <= tail; q++) grid += cell(0, true, q);
    } else {
      var start = S.selDay - ((S.selDay + first - 1) % 7);
      for (var w = 0; w < 7; w++) { var dd = start + w; grid += (dd >= 1 && dd <= days) ? cell(dd) : cell(0, true, dd < 1 ? 31 + dd : dd - days); }
    }
    var list = (byDay[S.selDay] || []).slice().sort(function (a, b) { return a.time < b.time ? -1 : 1; });
    var listHtml = list.length ? list.map(evRow).join('') : '<p class="t-s" style="padding:14px 0">이날은 일정이 없어요.</p>';
    var keys = D.events.filter(function (e) { return isKey(e) && !e.past && e.d >= D.today.d; });
    var html = hdrRoot('캘린더') + '<main class="body"><div class="pad stack">' +
      '<section><div class="cal-hd"><h2>2027<small>년</small> 1<small>월</small></h2><span class="seg" role="group" aria-label="보기">' +
      '<button aria-pressed="' + (S.calView === 'month') + '" data-act="calView" data-v="month">월</button><button aria-pressed="' + (S.calView === 'week') + '" data-act="calView" data-v="week">주</button></span></div>' +
      '<div class="month">' + dows.map(function (x) { return '<span class="dow">' + x + '</span>'; }).join('') + grid + '</div>' +
      '<div class="legend"><span><i class="key"></i>중요한 자리</span><span><i></i>일반 일정</span></div></section>' +
      '<section><div class="sec-hd"><h2>1월 ' + S.selDay + '일' + (S.selDay === D.today.d ? ' 오늘' : '') + '</h2><a href="#/cal/add">' + '+ 일정 추가</a></div><div>' + listHtml + '</div></section>' +
      '<section><div class="sec-hd"><h2>다가오는 중요한 자리</h2></div><div class="stack-s">' + keys.map(function (e) {
        return '<a class="card card-link" href="#/cal/e/' + e.id + '"><div class="row"><div class="grow"><div class="row" style="justify-content:space-between"><h3 class="h-m" style="font-size:15px">' + e.title + '</h3><span class="tag deep">' + dday(e) + '</span></div>' +
          '<div class="meta"><span>1월 ' + e.d + '일 ' + e.dow + ' ' + e.time + '</span></div>' + prepHtml(e) + '</div></div></a>';
      }).join('') + '</div></section>' +
      '<section class="sync">' + I('check', 'ico-s') + '<span class="grow">구글 캘린더 연결됨 · 1월 일정 4개를 가져왔어요</span><a class="text-btn" href="#/cal/add">관리</a></section>' +
      (S.reviews.e0108 ? '' : '<a class="card card-link" href="#/cal/review/e0108"><div class="row"><span class="do-ic">' + I('edit', 'ico-s') + '</span><div class="grow"><p class="label">회고 대기</p><h3 class="h-m" style="font-size:15px">1월 8일 고객사 워크숍 강연, 어땠나요?</h3></div>' + I('right', 'ico-s') + '</div></a>') +
      '</div></main>' + tabs('cal');
    return { id: 'APP-08', html: html };
  }
  function evRow(e) {
    var key = isKey(e);
    return '<a class="ev" href="#/cal/e/' + e.id + '"><span class="ev-time">' + e.time + '<small>' + (e.src ? '가져옴' : '') + '</small></span><span class="ev-bar' + (key ? ' key' : '') + '"></span>' +
      '<span class="grow"><h3>' + e.title + '</h3><span class="meta"><span>' + I('pin', 'ico-s') + e.place + '</span>' + (key ? '<span class="tag deep" style="height:20px">중요한 자리</span>' : '') + '</span>' + (key && !e.past ? prepHtml(e) : '') + '</span></a>';
  }
  function vEvent(id) {
    var e = ev(id) || ev('e0113'), key = isKey(e), c = cardOf(e), pr = practicedOf(e), dn = checkDone(e);
    var scene = { '발표와 임원 보고': 'present', '거래처 첫 미팅': 'client', '면접과 승진 인터뷰': 'interview', '발표와 강연': 'present' }[e.kind] || 'interview';
    var steps = '<div class="steps3">' +
      '<div class="step3' + (c ? ' done' : '') + '"><span class="ring">' + (c ? I('check', 'ico-s') : '1') + '</span><div><h3>준비 카드</h3><p class="t-s">' + (c ? '옷차림, 태도, 첫 문장을 정리했어요' : '황정선에게 물어보고 카드로 저장해요') + '</p></div>' +
      (c ? '<a class="text-btn" href="#/card/' + c + '">보기</a>' : '<a class="btn small navy" href="#/ask/q">물어보기</a>') + '</div>' +
      '<div class="step3' + (pr ? ' done' : '') + '"><span class="ring">' + (pr ? I('check', 'ico-s') : '2') + '</span><div><h3>연습</h3><p class="t-s">' + (pr ? '연습 1회 했어요' : '상대역과 3분 연습해요') + '</p></div><a class="' + (pr ? 'text-btn' : 'btn small ghost') + '" href="#/practice/setup/' + scene + '">' + (pr ? '다시' : '연습하기') + '</a></div>' +
      '<div class="step3' + (dn ? ' done' : '') + '"><span class="ring">' + (dn ? I('check', 'ico-s') : '3') + '</span><div><h3>출발 전 점검</h3><p class="t-s">' + (dn ? '준비 완료로 기록했어요' : '당일 카드의 점검 항목을 체크해요') + '</p></div><span></span></div></div>';
    var html = hdrSub('일정', '#/cal', '<button class="icon-btn" aria-label="캘린더 파일로 내보내기" data-act="soon" data-msg="캘린더 파일(.ics)로 내보내요 (시안에서는 만들지 않음)">' + I('download') + '</button>') +
      '<main class="body"><div class="pad stack">' +
      '<section><p class="label">1월 ' + e.d + '일 ' + e.dow + '요일 ' + e.time + (dday(e) ? ' · ' + dday(e) : '') + '</p><h2 class="h-l" style="margin-top:4px">' + e.title + '</h2>' +
      '<div class="meta" style="margin-top:8px"><span>' + I('pin', 'ico-s') + e.place + '</span><span>' + I('users', 'ico-s') + e.who + '</span>' + (e.src ? '<span>' + I('link', 'ico-s') + e.src + '</span>' : '') + '</div>' +
      (e.goal ? '<div class="row" style="margin-top:12px;gap:8px"><span class="tag">' + e.kind + '</span><span class="tag line">남기고 싶은 인상: ' + e.goal + '</span></div>' : '') + '</section>' +
      (key ? '<section class="card"><div class="sec-hd"><h2>준비 상태</h2><span class="t-s">' + [!!c, pr, dn].filter(Boolean).length + ' / 3</span></div>' + steps + '</section>' :
        '<section class="card"><button class="row" style="width:100%;text-align:left" role="switch" aria-checked="false" data-act="important" data-e="' + e.id + '"><span class="grow"><b style="font-size:15px">중요한 자리로 표시</b><br><span class="t-s">준비 카드, 연습, 출발 전 점검이 붙어요</span></span><span class="toggle"></span></button></section>') +
      (c && !e.past ? '<section><div class="sec-hd"><h2>출발 전 점검</h2><span class="t-s">' + (e.d === D.today.d + 2 ? '수요일 09:00 알림' : '당일 알림') + '</span></div>' + pocketHtml(c, true, e.id) + '</section>' : '') +
      (key ? '<section class="card flat"><div class="sec-hd" style="margin-bottom:4px"><h2 style="font-size:15px">알림</h2><button data-act="soon" data-msg="알림 시간을 바꿀 수 있어요">바꾸기</button></div><p class="t-s">전날 21:00 · 당일 출발 1시간 전 · 다음 날 회고</p></section>' : '') +
      '</div></main>' + tabs('cal');
    return { id: 'APP-09', html: html };
  }
  function vCalAdd() {
    var kinds = ['면접과 승진 인터뷰', '발표와 임원 보고', '거래처 첫 미팅', '비즈니스 식사', '네트워킹', '일반'];
    var found = [['1월 15일 19:00', '업계 신년 네트워킹', true], ['1월 26일 11:00', '프로젝트 착수 회의', true], ['1월 28일 18:30', '대학 동기 모임', false], ['1월 29일 10:00', '분기 성과 리뷰', false]];
    var html = hdrSub('일정 추가', '#/cal') + '<main class="body"><div class="pad stack">' +
      '<section class="stack-s"><div class="form-row"><label for="et">제목</label><input id="et" class="field" placeholder="예) 투자자 첫 미팅"></div>' +
      '<div class="row" style="gap:8px"><div class="form-row grow"><label for="ed">날짜</label><input id="ed" class="field" value="2027-01-27"></div><div class="form-row" style="width:120px"><label for="eh">시간</label><input id="eh" class="field" value="15:00"></div></div>' +
      '<div class="form-row"><label for="ep">장소와 상대</label><input id="ep" class="field" placeholder="예) 여의도 사무실, 투자사 파트너 2명"></div>' +
      '<div class="form-row"><span class="lab">자리 종류</span><div class="chips">' + kinds.map(function (k, i) { return '<button class="chip" aria-pressed="' + (i === 2) + '" data-act="pickOne">' + k + '</button>'; }).join('') + '</div></div>' +
      '<button class="row card" style="text-align:left;width:100%" role="switch" aria-checked="true" data-act="sw"><span class="grow"><b style="font-size:15px">중요한 자리로 표시</b><br><span class="t-s">준비 상태와 알림이 붙어요</span></span><span class="toggle"></span></button></section>' +
      '<section><div class="sec-hd"><h2>기기 캘린더에서 가져오기</h2></div>' +
      '<div class="card"><div class="row" style="margin-bottom:6px"><span class="tag ok">구글 연결됨</span><span class="tag">애플 권한 없음</span></div>' +
      '<p class="t-s">제목, 시각, 장소만 읽어요. 원래 캘린더는 바꾸지 않아요. 연결을 끊으면 가져온 일정도 지워져요.</p><div class="divider"></div>' +
      found.map(function (f, i) { var on = f[2] || S.imported; return '<button class="imp' + (on ? ' on' : '') + '" style="width:100%;text-align:left" role="checkbox" aria-checked="' + on + '" data-act="impRow"><span class="box">' + (on ? I('check', 'ico-s') : '') + '</span><span class="grow"><b style="font-weight:600">' + f[1] + '</b><br><span class="t-s">' + f[0] + '</span></span></button>'; }).join('') +
      '</div></section></div></main><div class="dock white"><a class="btn ghost" href="#/cal">취소</a><button class="btn navy block" data-act="calSave">저장</button></div>';
    return { id: 'APP-10', html: html };
  }
  function vReview(id) {
    var e = ev(id) || ev('e0108');
    var html = hdrSub('회고', '#/cal') + '<main class="body"><div class="pad stack">' +
      '<section><p class="label">1월 ' + e.d + '일 ' + e.dow + ' ' + e.time + '</p><h2 class="h-l" style="margin-top:4px">' + e.title + ',<br>어땠나요?</h2><p class="t-s" style="margin-top:6px">한 줄이면 충분해요. 다음 답을 맞추는 데 써요.</p></section>' +
      '<div class="form-row"><label for="r1">잘된 것</label><textarea id="r1" class="field">첫 30초에 청중 가운데를 보며 시작했더니 분위기가 금방 풀렸다.</textarea></div>' +
      '<div class="form-row"><label for="r2">아쉬운 것</label><textarea id="r2" class="field" placeholder="예) 질문을 받을 때 말이 빨라졌다"></textarea></div>' +
      '<div class="form-row"><span class="lab">상대 반응</span><div class="chips">' + ['집중해서 들었어요', '질문이 많았어요', '반응이 적었어요', '잘 모르겠어요'].map(function (x, i) { return '<button class="chip" aria-pressed="' + (i === 0) + '" data-act="pickOne">' + x + '</button>'; }).join('') + '</div></div>' +
      '</div></main><div class="dock white"><button class="btn navy block" data-act="reviewSave" data-e="' + e.id + '">회고 저장</button></div>';
    return { id: 'APP-11', html: html };
  }

  function vPractice() {
    var mine = D.events.filter(function (e) { return isKey(e) && !e.past && e.d >= D.today.d; });
    var map = { '발표와 임원 보고': 'present', '거래처 첫 미팅': 'client', '면접과 승진 인터뷰': 'interview' };
    var html = hdrRoot('연습') + '<main class="body"><div class="pad stack rise">' +
      '<section><h2 class="h-l">어떤 자리를 연습할까요?</h2><p class="t-s" style="margin-top:4px">상황을 고르면 상대역과 첫 질문, 볼 점이 바뀌어요.</p></section>' +
      '<section class="stack-s">' + D.scenes.map(function (s) {
        return '<a class="card card-link scene" href="#/practice/setup/' + s.id + '"><span class="scene-ic">' + I(s.ic) + '</span><span class="grow"><h3>' + s.name + '</h3><span class="t-s">' + s.desc + '</span></span>' +
          (s.ready ? '<span class="tag navy">시안에서 끝까지</span>' : I('right', 'ico-s')) + '</a>';
      }).join('') + '<div><p class="label" style="margin:14px 0 8px">출시 후 더할 상황</p><div class="chips">' + D.scenesSoon.map(function (x) { return '<span class="chip soon">' + x + '</span>'; }).join('') + '</div></div></section>' +
      '<section><div class="sec-hd"><h2>내 일정에서 고르기</h2></div><div class="from-cal">' + mine.map(function (e) {
        return '<a class="card card-link" href="#/practice/setup/' + (map[e.kind] || 'interview') + '"><div class="row"><div class="datebox light"><span class="d">' + e.d + '</span><span class="m">1월 ' + e.dow + '</span></div><div class="grow"><h3 class="h-m" style="font-size:15px">' + e.title + '</h3><span class="t-s">' + e.kind + '</span></div>' + (practicedOf(e) ? '<span class="tag ok">연습함</span>' : '') + '</div></a>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>최근 연습</h2><a href="#/report">기록</a></div><a class="card card-link" href="#/practice/result"><div class="row"><span class="do-ic">' + I('mic', 'ico-s') + '</span><div class="grow"><h3 class="h-m" style="font-size:15px">이직 면접 연습 (보통)</h3><span class="t-s">1월 10일 · 황정선 피드백</span></div>' + I('right', 'ico-s') + '</div></a></section>' +
      '</div></main>' + tabs('practice');
    return { id: 'APP-12', html: html };
  }
  function vSetup(sid) {
    var s = D.scenes.filter(function (x) { return x.id === sid; })[0] || D.scenes[0];
    if (s.partners.indexOf(S.partner) < 0) S.partner = s.partners[0];
    S.scene = s.id;
    var html = hdrSub(s.name, '#/practice') + '<main class="body"><div class="pad stack">' +
      '<section><div class="sec-hd"><h2>상대역</h2><span class="t-s">AI 가상 인물</span></div><div class="stack-s">' + s.partners.map(function (k) {
        var p = D.partners[k], role = (D.partnerRole[s.id] || {})[k];
        return '<button class="partner" aria-pressed="' + (S.partner === k) + '" data-act="partner" data-v="' + k + '"><img src="assets/img/' + p.img + '.jpg" alt=""><span><h3>' + p.name + ' · ' + (role || p.role) + '</h3><span class="t-s">' + p.desc + '</span></span></button>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>난이도</h2><span class="t-s">3분</span></div><div class="opt-row">' + D.levels.map(function (l) {
        return '<button class="opt" aria-pressed="' + (S.level === l.id) + '" data-act="level" data-v="' + l.id + '">' + l.name + '<small>' + l.note + '</small></button>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>방식</h2></div><div class="opt-row" style="grid-template-columns:1fr 1fr">' +
      '<button class="opt" aria-pressed="' + (S.mode === 'voice') + '" data-act="mode" data-v="voice">음성<small>말하기와 내용</small></button>' +
      '<button class="opt" aria-pressed="' + (S.mode === 'video') + '" data-act="mode" data-v="video">영상<small>자세와 시선까지</small></button></div>' +
      (S.mode === 'video' ? '<div class="scope" style="margin-top:10px">' + I('info', 'ico-s') + '<span>영상은 고를 때만 카메라 동의를 받아요. 첫 출시에 넣을지는 정하는 중이에요.</span></div>' : '') + '</section>' +
      '<section class="card flat"><p class="label">이번 연습에서 볼 것</p><ul class="check-list" style="margin-top:4px">' + s.look.map(function (x) { return '<li>' + I('target', 'ico-s') + x + '</li>'; }).join('') + '</ul>' +
      (s.first ? '<div class="divider"></div><p class="label">첫 질문</p><p style="margin-top:4px">“' + s.first + '”</p>' : '') + note() + '</section>' +
      '</div></main><div class="dock white">' + (s.ready ? '<a class="btn primary block" href="#/practice/live" data-act="startLive">' + I('mic', 'ico-s') + '연습 시작</a>' : '<button class="btn primary block" data-act="soon" data-msg="시안에서는 면접과 승진 인터뷰만 끝까지 이어져요" data-ic="info">연습 시작</button>') + '</div>';
    return { id: 'APP-13', html: html };
  }

  var P = { i: 0, phase: 'ask', left: 180 };
  function roundsNow() { var l = D.levels.filter(function (x) { return x.id === S.level; })[0] || D.levels[1]; return D.rounds.slice(0, l.n); }
  function vLive() {
    var rs = roundsNow(), r = rs[Math.min(P.i, rs.length - 1)], p = D.partners[S.partner] || D.partners.direct;
    var q = r.q + (r.lead ? ' ' + p.lead : '');
    var mm = Math.floor(P.left / 60), ss = ('0' + (P.left % 60)).slice(-2);
    var html = '<header class="hdr sub"><span class="hdr-side"><a class="icon-btn" href="#/practice/setup/interview" aria-label="연습 그만하기">' + I('x') + '</a></span>' +
      '<h1 class="hdr-title">면접 연습 ' + (P.i + 1) + ' / ' + rs.length + '</h1><span class="hdr-side"><span class="timer num" id="timer">' + mm + ':' + ss + '</span></span></header>' +
      '<main class="body"><div class="stage">' +
      '<div class="stage-photo" id="photo"><img src="assets/img/' + p.img + '.jpg" alt="상대역 ' + p.name + ' (AI 가상 인물)"><span class="speaking"></span>' +
      '<div class="who"><span><b>' + p.name + '</b><small>' + p.role + ' · AI 상대역</small></span><span class="ai-voice">AI 음성</span></div></div>' +
      '<div class="stage-q"><div class="row" style="justify-content:space-between"><span class="tag">' + r.tag + '</span><button class="icon-btn" style="color:var(--navy-ink)" aria-label="질문 다시 듣기" data-act="replay">' + I('replay', 'ico-s') + '</button></div><p>' + q + '</p></div>' +
      '<div class="stage-me"><div class="row" style="justify-content:space-between"><span class="label" style="color:var(--navy-ink-2)">내 답</span><span class="wave" id="wave">' + new Array(22).join('<i></i>') + '</span></div>' +
      '<p class="caption" id="cap" aria-live="polite">질문을 듣고 있어요</p></div>' +
      '</div></main><div class="dark-dock"><button class="btn dark-ghost" data-act="soon" data-msg="시안에서는 녹음하지 않고 예시 답을 보여 줘요" data-ic="info">' + I('mic', 'ico-s') + '</button>' +
      '<button class="btn ivory block" data-act="nextRound">' + (P.i + 1 < rs.length ? '답변 끝내기' : '연습 끝내기') + '</button></div>';
    return { id: 'APP-14', html: html, dark: true, after: function () { liveStart(r, p); } };
  }
  function liveStart(r, p) {
    var photo = document.getElementById('photo'), cap = document.getElementById('cap'), wave = document.getElementById('wave');
    every(function () { if (P.left > 0) { P.left--; var t = document.getElementById('timer'); if (t) t.textContent = Math.floor(P.left / 60) + ':' + ('0' + (P.left % 60)).slice(-2); } }, 1000);
    function answer() {
      if (!cap) return; photo.classList.remove('talking'); wave.classList.add('live');
      var txt = r.sample, n = 0; cap.innerHTML = '<b></b>';
      if (reduce) { cap.innerHTML = '<b>' + txt + '</b>'; wave.classList.remove('live'); return; }
      var t = every(function () { n += 2; cap.innerHTML = '<b>' + txt.slice(0, n) + '</b>'; if (n >= txt.length) { clearInterval(t); wave.classList.remove('live'); } }, 70);
    }
    var a = new Audio('assets/voice/' + S.partner + '-' + r.key + '.mp3'); T.audio = a;
    photo.classList.add('talking');
    var started = false;
    a.addEventListener('ended', function () { answer(); });
    a.play().then(function () { started = true; }).catch(function () { later(answer, 1600); });
    later(function () { if (!started) return; }, 0);
  }

  function vResult() {
    var f = D.feedback;
    if (!S.practiced) { S.practiced = true; save(); }
    var html = hdrSub('황정선 피드백', '#/practice') + '<main class="body"><div class="pad stack rise">' +
      '<section><p class="label">이직 면접 연습 · ' + (D.levels.filter(function (x) { return x.id === S.level; })[0] || D.levels[1]).name + ' · ' + (D.partners[S.partner] || D.partners.direct).name + '</p><h2 class="h-l" style="margin-top:4px">연습 코칭 리포트</h2><p class="t-s" style="margin-top:4px">점수 대신 다음에 할 행동으로 정리했어요.</p></section>' +
      '<section class="fb">' +
      '<div class="fb-item"><span class="fb-ic ok">' + I('check', 'ico-s') + '</span><div><h3>잘한 점</h3><p>' + f.good + '</p></div></div>' +
      '<div class="fb-item"><span class="fb-ic warn">' + I('info', 'ico-s') + '</span><div><h3>놓친 점</h3><p>' + f.miss + '</p></div></div>' +
      '<div class="fb-item"><span class="fb-ic deep">' + I('speech', 'ico-s') + '</span><div class="judge" style="border:0;padding:0"><h3 class="t-deep">황정선의 판단</h3><p>' + f.judge + '</p></div></div></section>' +
      '<section class="card"><div class="sec-hd" style="margin-bottom:4px"><h2 style="font-size:15px">장면 다시 보기</h2><span class="t-s num">3:00</span></div>' +
      '<div class="timeline"><span class="track"></span>' + f.marks.map(function (m) { return '<button class="mk ' + m.kind + '" style="left:' + (m.t / 180 * 100) + '%" aria-label="' + m.label + '" data-act="soon" data-msg="' + m.label + ' 구간을 재생해요">' + I('play', 'ico-s') + '</button>'; }).join('') + '</div>' +
      '<div class="timeline-lab"><span>0:00</span><span>1:30</span><span>3:00</span></div>' +
      '<div class="divider"></div><p class="label">다시 할 한 장면</p><div class="row" style="margin-top:6px"><div class="grow"><b>' + f.redo.at + ' ' + f.redo.title + '</b><p class="t-s">' + f.redo.why + '</p></div>' +
      '<a class="btn small navy" href="#/practice/live" data-act="redoScene">이 장면부터</a></div></section>' +
      '<section class="remember"><p class="label">내일 기억할 한 가지</p><p>' + f.remember + '</p></section>' +
      '<section><p class="label" style="margin-bottom:8px">말하기 기록</p><div class="facts">' + f.facts.map(function (x) { return '<div class="fact"><b>' + x.b + '</b><span>' + x.s + '</span></div>'; }).join('') + '</div>' +
      '<p class="t-s" style="margin-top:8px">영상 연습을 켜면 자세와 시선도 짚어 드려요 (정하는 중).</p>' + note() + '</section>' +
      '<section class="next-grid"><a class="next-tile" href="#/report">' + I('report') + '<b>리포트에 저장됨</b><span>매력 컨설팅 자료로도 써요</span></a><a class="next-tile" href="#/cal/e/e0121">' + I('cal') + '<b>1월 21일 일정</b><span>준비 상태에 연습 1회 기록</span></a></section>' +
      '</div></main>' + tabs('practice');
    return { id: 'APP-15', html: html };
  }

  function vLearn() {
    var L = D.learn, c = L.course;
    var html = hdrRoot('배우기') + '<main class="body"><div class="pad stack rise">' +
      '<section><div class="sec-hd"><h2>내 질문과 이어지는 3분 배우기</h2></div><div class="stack-s">' + L.linked.map(function (l) {
        return '<a class="card card-link lesson" href="#/learn/lesson/' + l.id + '"><span class="lesson-thumb">' + I(l.ic) + '<small>' + l.min + '분</small></span><span class="grow"><span class="t-s">' + l.area + '</span><h3>' + l.title + '</h3></span></a>';
      }).join('') + '</div></section>' +
      '<section class="course"><div class="course-hd"><p class="label">맞춤 코스</p><h3 class="h-m" style="margin-top:2px">' + c.title + '</h3><p class="t-s">자주 묻는 자리에 맞춰 묶었어요 · ' + c.done + ' / ' + c.steps.length + '</p><div class="bar"><i style="width:' + (c.done / c.steps.length * 100) + '%"></i></div></div>' +
      c.steps.map(function (s, i) { return '<a class="course-step' + (i < c.done ? ' done' : '') + '" href="#/learn/lesson/l-wear"><span class="ring">' + (i < c.done ? I('check', 'ico-s') : i + 1) + '</span><span class="grow">' + s + '</span>' + I('right', 'ico-s') + '</a>'; }).join('') + '</section>' +
      '<a class="card card-link" href="#/learn/moment" style="background:var(--navy);border-color:var(--navy);color:var(--navy-ink)"><p class="label" style="color:var(--navy-ink-2)">황정선이라면? 1분 상황</p><h3 class="h-m" style="margin-top:4px">' + D.learn.moment.scene + ' 어떻게 할까요?</h3><span class="text-btn" style="color:var(--navy-ink)">선택해 보기' + I('right', 'ico-s') + '</span></a>' +
      '<a class="card card-link" href="#/learn/class"><div class="row"><span class="do-ic">' + I('ticket', 'ico-s') + '</span><div class="grow"><p class="label">강의 복습 · 수강생 코드</p><h3 class="h-m" style="font-size:15px">' + D.learn.klass.title + '</h3><span class="t-s">' + D.learn.klass.left + '일 남음</span></div>' + I('right', 'ico-s') + '</div></a>' +
      '<section><div class="sec-hd"><h2>영역별로 보기</h2></div><div class="chips">' + L.areas.map(function (a) { return '<button class="chip" data-act="soon" data-msg="' + a + ' 콘텐츠 카드를 모아 보여 줘요">' + a + '</button>'; }).join('') + '</div></section>' +
      '</div></main>' + tabs('learn');
    return { id: 'APP-16', html: html };
  }
  function vLesson() {
    var l = D.learn.lesson;
    var html = hdrSub('3분 배우기', '#/learn', '<button class="icon-btn" aria-label="저장" data-act="soon" data-msg="저장했어요" data-ic="bookmark">' + I('bookmark') + '</button>') +
      '<main class="body"><div class="pad stack">' +
      '<section><span class="tag">' + l.min + '분 · 옷차림</span><h2 class="h-l" style="margin-top:8px">' + l.title + '</h2></section>' +
      l.parts.map(function (p, i) {
        return '<section class="lesson-body"><p class="label deep">' + (i + 1) + '</p><h2>' + p.h + '</h2><p>' + p.p + '</p>' +
          (p.swatch ? '<div class="swatch" style="margin-top:12px" aria-label="재킷 네이비, 이너 아이보리, 작은 면적 하나"><i style="flex:6;background:#1F2B44"></i><i style="flex:3.4;background:#F3EDE2"></i><i style="flex:.6;background:#C8372D"></i></div><p class="t-s" style="margin-top:6px">재킷 6 · 이너 3.4 · 작은 면적 0.6</p>' : '') + '</section>';
      }).join('') +
      '<section class="practice-card"><p class="label">실습 카드</p><p style="margin-top:4px;font-weight:600">' + l.task + '</p><button class="btn small ghost" style="margin-top:12px" data-act="soon" data-msg="1월 19일 준비 카드의 점검 항목에 붙였어요">준비 카드에 붙이기</button></section>' +
      note() + '</div></main>' + tabs('learn');
    return { id: 'APP-17', html: html };
  }
  function vMoment() {
    var m = D.learn.moment, pick = S.moment;
    var html = hdrSub('황정선이라면?', '#/learn') + '<main class="body"><div class="pad stack">' +
      '<section class="moment-scene"><p class="label">1분 상황</p><p>' + m.scene + '</p></section>' +
      '<section class="stack-s">' + m.opts.map(function (o, i) {
        var cls = pick !== null && o.best ? ' best' : '';
        return '<button class="choice' + cls + '" aria-pressed="' + (pick === i) + '" data-act="moment" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span>' + o.t + '</span></button>';
      }).join('') + '</section>' +
      (pick !== null ? '<section class="card rise"><p class="label">상대에게 남긴 인상</p><p class="h-m" style="margin-top:4px">' + m.opts[pick].impress + '</p><div class="divider"></div>' +
        '<div class="verdict"><p class="label deep">황정선의 판단</p><p style="margin-top:4px">' + m.judge + '</p></div><div class="divider"></div><p class="label">실제 행동</p><p style="margin-top:4px">' + m.act + '</p>' + note('예시 문장 · 황정선 대표 감수 전') + '</section>' : '<p class="t-s">하나를 고르면 황정선의 판단과 이유를 보여 드려요.</p>') +
      '</div></main>' + tabs('learn');
    return { id: 'APP-18', html: html };
  }
  function vClass() {
    var k = D.learn.klass;
    var html = hdrSub('강의 복습', '#/learn') + '<main class="body"><div class="pad stack">' +
      '<section class="card"><div class="row"><span class="tag navy">ACADEMY ACCESS</span><span class="t-s">' + k.left + '일 남음</span></div><h2 class="h-m" style="margin-top:10px">' + k.title + '</h2><p class="t-s">' + k.where + ' · ' + k.date + ' · 수강생 코드로 열림</p></section>' +
      '<section><div class="sec-hd"><h2>복습 카드</h2><span class="t-s">' + k.cards.length + '장</span></div><div class="stack-s">' + k.cards.map(function (c, i) {
        return '<button class="card lesson" style="width:100%;text-align:left" data-act="soon" data-msg="강의 내용을 한 장으로 다시 보여 줘요"><span class="lesson-thumb">' + I('card') + '<small>' + (i + 1) + '</small></span><span class="grow"><h3>' + c + '</h3><span class="t-s">강의 핵심 다시 보기</span></span></button>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>강의 질문 공간</h2></div><div class="card flat"><p class="t-s">강의에서 들은 내용을 바탕으로 답해요. 다른 수강생에게는 보이지 않아요.</p>' +
      '<a class="btn ghost block" style="margin-top:12px" href="#/ask/q">' + I('ask', 'ico-s') + '이 강의에 대해 묻기</a></div></section>' +
      '<section class="form-row"><label for="code">다른 수강생 코드 넣기</label><div class="row" style="gap:8px"><input id="code" class="field" placeholder="예) H2A-2027-0106"><button class="btn navy" data-act="soon" data-msg="코드를 확인했어요 (시안)">확인</button></div></section>' +
      note('강의와 카드 제목은 가상 예시') + '</div></main>' + tabs('learn');
    return { id: 'APP-19', html: html };
  }

  function vReport() {
    var c = D.charm, list = D.reports.filter(function (r) { return S.filter === 'all' || (S.filter === 'sit' && r.kind === '상황') || (S.filter === 'pra' && r.kind === '연습'); });
    var done = (S.todayDone ? 1 : 0) + 4;
    var html = hdrRoot('리포트') + '<main class="body"><div class="pad stack rise">' +
      '<a class="charm-sum" href="#/report/charm"><p class="label">나의 매력자산 리포트 · ' + c.made + '</p><p>' + c.sum + '</p><div class="area-chips">' + c.areas.map(function (a) { return '<span>' + a.h + '</span>'; }).join('') + '</div>' +
      '<span class="text-btn" style="color:var(--navy-ink);margin-top:6px">리포트 보기' + I('right', 'ico-s') + '</span></a>' +
      '<section><div class="sec-hd"><h2>나의 변화 기록</h2><span class="t-s">이번 주</span></div><div class="stats">' +
      '<div class="stat"><b class="num">' + (2 + (checkDone(ev('e0113')) ? 1 : 0)) + '<small>회</small></b><span>준비 완료</span></div>' +
      '<div class="stat"><b class="num">' + (S.practiced ? 3 : 2) + '<small>회</small></b><span>연습</span></div>' +
      '<div class="stat"><b class="num">' + done + '<small>/7</small></b><span>오늘의 한 가지</span></div></div>' +
      '<div class="card flat" style="margin-top:8px"><p class="label">지난번보다 좋아진 점</p><p style="margin-top:4px">면접 연습에서 답의 첫 문장이 짧고 분명해졌어요.</p>' + note() + '</div></section>' +
      '<section><div class="sec-hd"><h2>코칭 리포트 기록</h2></div><div class="chips" style="margin-bottom:6px">' +
      [['all', '전체'], ['sit', '상황'], ['pra', '연습']].map(function (x) { return '<button class="chip" aria-pressed="' + (S.filter === x[0]) + '" data-act="filter" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div>' +
      list.map(function (r) { return '<a class="rep-item" href="' + r.to + '"><span class="do-ic">' + I(r.kind === '연습' ? 'mic' : 'card', 'ico-s') + '</span><span class="grow"><span class="t-s">' + r.kind + ' 코칭 리포트 · ' + r.date + '</span><h3>' + r.title + '</h3></span>' + I('right', 'ico-s') + '</a>'; }).join('') + '</div></section>' +
      '<a class="card card-link" href="#/report/more"><div class="row"><span class="do-ic">' + I('brief', 'ico-s') + '</span><div class="grow"><p class="label">황정선과 더 깊이</p><h3 class="h-m" style="font-size:15px">책과 컨설팅, 링크</h3></div>' + I('right', 'ico-s') + '</div></a>' +
      '<a class="btn ghost block" href="#/report/quiz">' + I('edit', 'ico-s') + '매력 컨설팅 문답 다시 하기</a>' +
      '</div></main>' + tabs('report');
    return { id: 'APP-20', html: html };
  }
  var Q = { i: 0 };
  function vQuiz() {
    var qs = D.quiz, i = Math.min(Q.i, qs.length - 1), q = qs[i];
    var html = hdrSub('매력 컨설팅 문답', '#/report') + '<main class="body"><div class="pad stack">' +
      '<div class="progress">' + qs.map(function (x, n) { return '<i class="' + (n <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<section class="stack-s"><p class="label">' + q.area + ' · ' + (i + 1) + ' / ' + qs.length + '</p><h2 class="quiz-q">' + q.q + '</h2></section>' +
      '<section class="quiz-opts">' + q.opts.map(function (o, j) { return '<button class="choice" aria-pressed="' + (S.quiz[i] === j) + '" data-act="quiz" data-i="' + i + '" data-j="' + j + '"><span class="n">' + (j + 1) + '</span><span>' + o + '</span></button>'; }).join('') + '</section>' +
      '<p class="t-s">실제 문답은 12문항 안팎이고 5분이면 끝나요. 시안에는 영역마다 1문항씩 넣었어요.</p>' +
      '</div></main><div class="dock white">' + (i > 0 ? '<button class="btn ghost" data-act="quizBack">이전</button>' : '') +
      '<button class="btn navy block" data-act="quizNext"' + (S.quiz[i] === undefined || S.quiz[i] === null ? ' disabled' : '') + '>' + (i < qs.length - 1 ? '다음' : '리포트 만들기') + '</button></div>';
    return { id: 'APP-21', html: html };
  }
  function vCharm() {
    var c = D.charm;
    var st = { ok: ['ok', '잘 지키고 있어요'], fix: ['warn', '손보면 좋아요'], none: ['', '기록 부족'] };
    var html = hdrSub('나의 매력자산 리포트', '#/report', '<button class="icon-btn" aria-label="PDF 저장" data-act="soon" data-msg="PDF로 저장해요 (시안에서는 만들지 않음)">' + I('download') + '</button>') +
      '<main class="body"><div class="pad stack rise">' +
      '<section class="charm-sum"><p class="label">' + c.made + ' 작성 · 다음 다시 보기 ' + c.next + '</p><p>' + c.sum + '</p></section>' +
      c.areas.map(function (a) {
        return '<section class="area"><div class="area-hd"><span class="do-ic">' + I(a.ic, 'ico-s') + '</span><h3>' + a.h + '</h3></div><dl>' +
          '<div><dt>강점</dt><dd>' + a.good + '</dd></div><div><dt>보완점</dt><dd>' + a.fix + '</dd></div><div><dt class="act">실천 포인트</dt><dd><b>' + a.act + '</b></dd></div></dl></section>';
      }).join('') +
      '<section class="card"><div class="sec-hd"><h2>비즈니스 스타일 8기준</h2></div><div>' + c.crit.map(function (x) {
        return '<div class="crit"><h4>' + x.n + '</h4><div><span class="tag ' + st[x.st][0] + '">' + st[x.st][1] + '</span><p>' + x.p + '</p></div></div>';
      }).join('') + '</div>' + note('기준 풀이와 판단 문장은 예시 · 황정선 대표 감수 전') + '</section>' +
      '<section class="card flat"><p class="label">이 리포트의 근거</p><div class="chips" style="margin-top:8px">' + c.basis.map(function (b) { return '<span class="tag">' + b + '</span>'; }).join('') + '</div><p class="t-s" style="margin-top:8px">점수와 순위는 매기지 않아요. 외모가 아니라 전달되는 인상과 행동을 봐요.</p></section>' +
      '<section><div class="sec-hd"><h2>다음 단계</h2></div><div class="next-grid">' +
      '<a class="next-tile" href="#/learn/lesson/l-wear">' + I('book') + '<b>3분 배우기</b><span>액세서리 한 가지 원칙</span></a>' +
      '<a class="next-tile" href="#/practice/setup/client">' + I('mic') + '<b>앉은 자세 연습</b><span>거래처 첫 미팅 3분</span></a>' +
      '<a class="next-tile wide" href="#/report/more">' + I('brief') + '<span class="grow"><b style="display:block;color:var(--ink);font-size:14px">비즈니스 스타일 컨설팅</b>옷차림 질문이 반복될 때 맞는 프로그램</span>' + I('right', 'ico-s') + '</a></div></section>' +
      '</div></main>' + tabs('report');
    return { id: 'APP-22', html: html };
  }
  function vMore() {
    var html = hdrSub('책과 컨설팅', '#/report') + '<main class="body"><div class="pad stack">' +
      '<section><h2 class="h-l">황정선과 더 깊이</h2><p class="t-s" style="margin-top:4px">앱에서 자주 묻는 것을 보고 맞는 프로그램과 책을 골라 드려요.</p></section>' +
      '<section><div class="sec-hd"><h2>H2A 컨설팅</h2></div><div class="stack-s">' + D.consulting.map(function (c) {
        return '<article class="card consult"><span class="en">' + c.en + '</span><h3>' + c.kr + '</h3><p style="font-size:14px">' + c.desc + '</p>' +
          '<p class="t-s">' + I('target', 'ico-s').replace('ico-s', 'ico-s" style="display:inline;vertical-align:-3px;margin-right:4px') + c.when + '</p><a class="btn small ghost" style="align-self:flex-start;margin-top:4px" href="#/report/consult" data-act="svc" data-v="' + c.id + '">상담 신청</a></article>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>책</h2></div><div class="stack-s">' + D.books.map(function (b) {
        return '<div class="card book"><span class="book-cover ' + b.c + '">' + b.t + '</span><span class="grow"><h3>『' + b.t + '』</h3><span class="t-s">' + b.note + '</span></span><button class="btn small ghost" data-act="soon" data-msg="구매 링크로 연결해요 (링크는 H2A가 정함)">구매</button></div>';
      }).join('') + '</div></section>' +
      '<section><div class="sec-hd"><h2>링크</h2></div><div class="card" style="padding:4px 16px">' + D.links.map(function (l) {
        return '<button class="list-item" data-act="soon" data-msg="외부 링크로 열어요 (시안)">' + I('link', 'ico-s') + '<span class="grow">' + l.t + '<br><span class="t-s">' + l.s + '</span></span>' + I('out', 'ico-s') + '</button>';
      }).join('') + '</div></section>' +
      '<section class="mall">' + I('store') + '<span>몰은 출시 후에 열어요. 추천 아이템과 황정선 상품을 이 자리에서 이어 갈 예정이에요.</span></section>' +
      '</div></main>' + tabs('report');
    return { id: 'APP-23', html: html };
  }
  function vConsult() {
    var svc = D.consulting.filter(function (c) { return c.id === S.consultSvc; })[0] || D.consulting[0];
    var items = [['대화 요약', '1월 19일 대기업 임원 첫 미팅 질문과 답'], ['준비 카드', '대기업 임원 첫 미팅'], ['연습 코칭 리포트', '이직 면접 연습 (1월 10일)'], ['나의 매력자산 리포트', '1월 4일 작성']];
    var html = hdrSub('상담 신청', '#/report/more') + '<main class="body"><div class="pad stack">' +
      (S.consult ? '<section class="card rise" style="text-align:center;padding:28px 18px"><span class="fb-ic ok" style="margin:0 auto;width:44px;height:44px">' + I('check') + '</span><h2 class="h-m" style="margin-top:12px">신청을 받았어요</h2><p class="t-s" style="margin-top:6px">H2A가 고른 자료를 읽고 연락드려요.<br>시안이라 실제로 보내지지는 않았어요.</p><a class="btn ghost" style="margin-top:16px" href="#/report">리포트로 돌아가기</a></section>' :
        '<section><p class="label">관심 프로그램</p><div class="chips" style="margin-top:8px">' + D.consulting.map(function (c) { return '<button class="chip" aria-pressed="' + (S.consultSvc === c.id) + '" data-act="svcPick" data-v="' + c.id + '">' + c.kr + '</button>'; }).join('') + '</div></section>' +
        '<section class="form-row"><span class="lab">연락 방법</span><div class="chips">' + ['전화', '카카오톡', '이메일'].map(function (x, i) { return '<button class="chip" aria-pressed="' + (i === 1) + '" data-act="pickOne">' + x + '</button>'; }).join('') + '</div></section>' +
        '<section class="form-row"><label for="ct">연락 가능한 시간</label><input id="ct" class="field" value="평일 오후 2시 이후"></section>' +
        '<section class="card"><p class="label">H2A에 보낼 자료</p><p class="t-s" style="margin-top:2px">고른 것만 보내요. 나머지 기록은 보내지 않아요.</p><div style="margin-top:8px">' + items.map(function (it, i) {
          var on = !!S.consultPick[i]; return '<button class="imp' + (on ? ' on' : '') + '" style="width:100%;text-align:left" role="checkbox" aria-checked="' + on + '" data-act="cpick" data-i="' + i + '"><span class="box">' + (on ? I('check', 'ico-s') : '') + '</span><span class="grow"><b style="font-weight:600">' + it[0] + '</b><br><span class="t-s">' + it[1] + '</span></span></button>';
        }).join('') + '</div></section>' +
        '<p class="t-s">신청하면 고른 자료를 H2A에 전달하는 데 동의하게 돼요. 받는 곳: H2A ' + svc.kr + ' 담당</p>') +
      '</div></main>' + (S.consult ? tabs('report') : '<div class="dock white"><button class="btn primary block" data-act="consultSend">동의하고 신청하기</button></div>');
    return { id: 'APP-24', html: html };
  }

  function vMy() {
    var html = hdrSub('MY', '#/ask') + '<main class="body"><div class="pad stack">' +
      '<section class="profile"><span class="avatar">' + D.me.initial + '</span><div class="grow"><h2 class="h-m">' + D.me.name + '</h2><p class="t-s">' + D.me.job + ' · ' + S.onb.role + '</p></div><a class="text-btn" href="#/onboard/1">고치기</a></section>' +
      '<section class="card"><p class="label">자주 가는 자리</p><div class="chips" style="margin-top:8px">' + S.onb.places.map(function (p) { return '<span class="tag">' + p + '</span>'; }).join('') + '</div>' +
      '<p class="label" style="margin-top:14px">남기고 싶은 인상</p><div class="chips" style="margin-top:8px">' + S.onb.impress.map(function (p) { return '<span class="tag line">' + p + '</span>'; }).join('') + '</div></section>' +
      '<section class="card"><div class="row"><div class="grow"><p class="label">이용권</p><h3 class="h-m" style="font-family:var(--num)">FREE</h3><p class="t-s">이번 달 남은 질문 ' + (S.rated ? 2 : 3) + ' / 5회</p></div><a class="btn small navy" href="#/my/plan">이용권 보기</a></div></section>' +
      '<section class="card" style="padding:4px 16px">' +
      '<a class="list-item" href="#/card/c0113">' + I('card', 'ico-s') + '<span class="grow">저장한 준비 카드</span><span class="t-s">' + (S.saved ? 3 : 2) + '</span>' + I('right', 'ico-s') + '</a>' +
      '<a class="list-item" href="#/learn/class">' + I('ticket', 'ico-s') + '<span class="grow">수강생 코드</span><span class="t-s">1개 사용 중</span>' + I('right', 'ico-s') + '</a>' +
      '<button class="list-item" data-act="soon" data-msg="일정, 회고, 오늘의 한 가지 알림을 켜고 꺼요">' + I('bell', 'ico-s') + '<span class="grow">알림</span>' + I('right', 'ico-s') + '</button>' +
      '<a class="list-item" href="#/my/privacy">' + I('lock', 'ico-s') + '<span class="grow">개인정보와 동의 관리</span>' + I('right', 'ico-s') + '</a>' +
      '<button class="list-item" data-act="soon" data-msg="자주 묻는 질문과 문의하기">' + I('help', 'ico-s') + '<span class="grow">고객센터</span>' + I('right', 'ico-s') + '</button>' +
      '<button class="list-item" data-act="reset">' + I('logout', 'ico-s') + '<span class="grow">시안 처음부터 다시 보기</span></button></section>' +
      '</div></main>' + tabs('');
    return { id: 'APP-25', html: html };
  }
  function vPlan() {
    var html = hdrSub('이용권', '#/my') + '<main class="body"><div class="pad stack">' +
      '<section><h2 class="h-l">중요한 순간에 맞춰 고르세요</h2><p class="t-s" style="margin-top:4px">가격은 베타 기간에 정해요.</p></section>' +
      '<section class="stack-s">' + D.plans.map(function (p) {
        return '<article class="card plan' + (p.id === 'FREE' ? ' now' : '') + '"><div class="row" style="justify-content:space-between"><h3>' + p.id + '</h3>' + (p.id === 'FREE' ? '<span class="tag navy">이용 중</span>' : '') + '</div><p class="t-s">' + p.who + '</p>' +
          '<ul>' + p.items.map(function (i) { return '<li>' + I('check', 'ico-s') + i + '</li>'; }).join('') + '</ul><p class="t-s" style="margin-top:10px">' + p.price + '</p></article>';
      }).join('') + '</section>' +
      '<section class="row" style="justify-content:space-between"><button class="text-btn" data-act="soon" data-msg="스토어에서 산 이용권을 다시 불러와요">구매 복원</button><button class="text-btn" data-act="soon" data-msg="구독 해지는 앱스토어나 구글 플레이 설정에서 해요">해지 방법</button></section>' +
      '<p class="t-s">이용권별로 열리는 기능은 정하는 중이에요.</p>' +
      '</div></main>' + tabs('');
    return { id: 'APP-26', html: html };
  }
  function vPrivacy() {
    var html = hdrSub('개인정보와 동의', '#/my') + '<main class="body"><div class="pad stack">' +
      '<section class="card" style="padding:4px 16px">' + D.privacy.map(function (p) {
        var on = S.priv[p.k] === undefined ? p.on : S.priv[p.k];
        return '<button class="list-item" role="switch" aria-checked="' + on + '" data-act="priv" data-k="' + p.k + '"><span class="grow">' + p.t + '<br><span class="t-s">' + p.s + '</span></span><span class="toggle"></span></button>';
      }).join('') + '</section>' +
      '<section><div class="sec-hd"><h2>기록 지우기</h2></div><div class="card" style="padding:4px 16px">' + [['질문 기록', '질문, 맥락 답, 받은 답'], ['연습 녹음', '녹음은 30일 뒤 자동으로 지워져요 (제안)'], ['개인화 정보', '프로필, 회고, 매력 컨설팅 문답']].map(function (x) {
        return '<div class="list-item"><span class="grow">' + x[0] + '<br><span class="t-s">' + x[1] + '</span></span><button class="btn small ghost" data-act="soon" data-msg="' + x[0] + '를 지웠어요 (시안)">' + I('trash', 'ico-s') + '지우기</button></div>';
      }).join('') + '</div></section>' +
      '<section class="card flat"><p class="label">AI 안내</p><p class="t-s" style="margin-top:4px">답과 상대역 음성은 AI가 만듭니다. 상담을 신청할 때만 고른 자료를 H2A에 보내요.</p></section>' +
      '<button class="text-btn" style="color:var(--deep)" data-act="soon" data-msg="지워지는 데이터와 구독 해지 방법을 먼저 안내해요">탈퇴하기</button>' +
      '</div></main>' + tabs('');
    return { id: 'APP-27', html: html };
  }

  var ROUTES = [
    [/^#\/start$/, vStart], [/^#\/login$/, vLogin], [/^#\/onboard\/(\d)$/, vOnboard],
    [/^#\/ask$/, vAsk], [/^#\/ask\/q$/, vAskQ], [/^#\/ask\/answer$/, vAnswer], [/^#\/card\/(\w+)$/, vCard],
    [/^#\/cal$/, vCal], [/^#\/cal\/e\/(\w+)$/, vEvent], [/^#\/cal\/add$/, vCalAdd], [/^#\/cal\/review\/(\w+)$/, vReview],
    [/^#\/practice$/, vPractice], [/^#\/practice\/setup\/(\w+)$/, vSetup], [/^#\/practice\/live$/, vLive], [/^#\/practice\/result$/, vResult],
    [/^#\/learn$/, vLearn], [/^#\/learn\/lesson\/([\w-]+)$/, vLesson], [/^#\/learn\/moment$/, vMoment], [/^#\/learn\/class$/, vClass],
    [/^#\/report$/, vReport], [/^#\/report\/quiz$/, vQuiz], [/^#\/report\/charm$/, vCharm], [/^#\/report\/more$/, vMore], [/^#\/report\/consult$/, vConsult],
    [/^#\/my$/, vMy], [/^#\/my\/plan$/, vPlan], [/^#\/my\/privacy$/, vPrivacy]
  ];
  var lastHash = '';
  function render(keepScroll) {
    var h = location.hash || '#/start', out = null;
    for (var i = 0; i < ROUTES.length; i++) { var m = h.match(ROUTES[i][0]); if (m) { out = ROUTES[i][1](m[1]); break; } }
    if (!out) { location.replace('#/start'); return; }
    var body = app.querySelector('.body'), y = keepScroll && body ? body.scrollTop : 0;
    if (h !== lastHash) clearTimers();
    lastHash = h;
    app.className = 'app' + (out.dark ? ' is-dark' : '');
    app.innerHTML = status() + out.html;
    var nb = app.querySelector('.body'); if (nb && y) nb.scrollTop = y;
    document.title = (D.SCREENS.filter(function (s) { return s.id === out.id; })[0] || {}).n + ' · Ask 황정선 시안';
    if (out.after) out.after();
    if (window.SHELL) window.SHELL.sync(out.id, !!out.dark);
  }

  app.addEventListener('click', function (evt) {
    var t = evt.target.closest('[data-act]'); if (!t || !app.contains(t)) return;
    var a = t.getAttribute('data-act'), d = t.dataset;
    switch (a) {
      case 'close': closeSheet(); break;
      case 'soon': evt.preventDefault(); toast(d.msg || '시안에서는 동작하지 않아요', d.ic || 'info'); break;
      case 'agree': S.agree[+d.i] = !S.agree[+d.i]; save(); render(true); break;
      case 'onbRole': S.onb.role = d.v; save(); render(true); break;
      case 'onbMulti': var arr = S.onb[d.k], k = arr.indexOf(d.v); if (k > -1) arr.splice(k, 1); else arr.push(d.v); save(); render(true); break;
      case 'todayDone': S.todayDone = !S.todayDone; save(); render(true); if (S.todayDone) toast('7일 실천 기록에 남겼어요'); break;
      case 'suggest': if (D.suggest[+d.i].lead) { A.step = 1; A.picks = []; render(); } else toast('시안에서는 첫 번째 예시 질문만 끝까지 이어져요', 'info'); break;
      case 'ctx': A.picks[+d.i] = +d.j; A.step = +d.i + 2; render(); break;
      case 'rate': S.rated = d.v; save(); render(true); toast(d.v === 'up' ? '고마워요. 다음 답에 반영할게요' : '아쉬운 점을 골라 주시면 감수에 써요'); break;
      case 'saveCard':
        if (S.saved) { location.hash = '#/card/c0119'; break; }
        sheet('<h2 class="h-m">어느 일정에 붙일까요?</h2><p class="t-s" style="margin:4px 0 14px">질문에 있던 다음 주, 호텔 라운지, 임원을 보고 골랐어요.</p><div class="stack-s">' +
          [['e0119', true], ['e0121', false], ['e0113', false]].map(function (x) { var e2 = ev(x[0]); return '<button class="pick" aria-pressed="' + x[1] + '" data-act="pickEv" data-e="' + x[0] + '"><span class="datebox light" style="width:48px"><span class="d" style="font-size:19px">' + e2.d + '</span><span class="m">' + e2.dow + '</span></span><span class="grow"><b style="font-size:15px">' + e2.title + '</b><br><span class="t-s">' + e2.time + ' · ' + e2.place + '</span></span></button>'; }).join('') +
          '<button class="pick" aria-pressed="false" data-act="pickEv" data-e=""><span class="grow"><b style="font-size:15px">일정 없이 저장</b><br><span class="t-s">나중에 붙일 수 있어요</span></span></button></div>' +
          '<button class="btn primary block" style="margin-top:16px" data-act="confirmSave">저장하고 일정에 붙이기</button>');
        break;
      case 'pickEv': app.querySelectorAll('.sheet .pick').forEach(function (n) { n.setAttribute('aria-pressed', n === t); }); break;
      case 'confirmSave':
        closeSheet(); S.saved = true; save();
        var body = document.getElementById('ans');
        if (body && !reduce) { body.classList.add('fold-out'); setTimeout(function () { location.hash = '#/card/c0119'; setTimeout(function () { toast('1월 19일 일정에 붙였어요'); }, 120); }, 400); }
        else { location.hash = '#/card/c0119'; setTimeout(function () { toast('1월 19일 일정에 붙였어요'); }, 120); }
        break;
      case 'check':
        var list = S.checks[d.e] = S.checks[d.e] || [], ix = list.indexOf(+d.i);
        if (ix > -1) list.splice(ix, 1); else list.push(+d.i);
        save(); render(true);
        var e3 = ev(d.e), cc = cardOf(e3);
        if (cc && ix < 0 && list.length === D.cards[cc].checks.length) toast('준비 완료로 기록했어요. 잘 다녀오세요');
        break;
      case 'calView': S.calView = d.v; save(); render(true); break;
      case 'selDay': S.selDay = +d.d; save(); render(true); break;
      case 'important': S.important[d.e] = true; save(); render(true); toast('중요한 자리로 표시했어요'); break;
      case 'pickOne': t.parentElement.querySelectorAll('.chip').forEach(function (n) { n.setAttribute('aria-pressed', n === t); }); break;
      case 'sw': t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true'); break;
      case 'impRow': var on2 = t.getAttribute('aria-checked') !== 'true'; t.setAttribute('aria-checked', on2); t.classList.toggle('on', on2); t.querySelector('.box').innerHTML = on2 ? I('check', 'ico-s') : ''; break;
      case 'calSave': toast('일정을 저장했어요 (시안)'); setTimeout(function () { location.hash = '#/cal'; }, 500); break;
      case 'reviewSave': S.reviews[d.e] = true; save(); toast('회고를 저장했어요. 다음 답에 반영할게요'); setTimeout(function () { location.hash = '#/cal'; }, 600); break;
      case 'partner': S.partner = d.v; save(); render(true); break;
      case 'level': S.level = d.v; save(); render(true); break;
      case 'mode': S.mode = d.v; save(); render(true); break;
      case 'startLive': P.i = 0; P.left = 180; break;
      case 'redoScene': P.i = 1; P.left = 120; break;
      case 'replay': if (T.audio) { T.audio.currentTime = 0; T.audio.play().catch(function () { }); } break;
      case 'nextRound': var rs = roundsNow(); if (P.i + 1 < rs.length) { P.i++; clearTimers(); render(); } else { location.hash = '#/practice/result'; } break;
      case 'moment': S.moment = +d.i; save(); render(true); break;
      case 'filter': S.filter = d.v; save(); render(true); break;
      case 'quiz': S.quiz[+d.i] = +d.j; save(); render(true); break;
      case 'quizNext': if (Q.i < D.quiz.length - 1) { Q.i++; render(); } else { S.quizDone = true; Q.i = 0; save(); location.hash = '#/report/charm'; setTimeout(function () { toast('나의 매력자산 리포트를 새로 만들었어요'); }, 150); } break;
      case 'quizBack': Q.i = Math.max(0, Q.i - 1); render(); break;
      case 'svc': S.consultSvc = d.v; S.consult = false; save(); break;
      case 'svcPick': S.consultSvc = d.v; save(); render(true); break;
      case 'cpick': S.consultPick[+d.i] = !S.consultPick[+d.i]; save(); render(true); break;
      case 'consultSend': S.consult = true; save(); render(); break;
      case 'priv': var pk = d.k, cur = S.priv[pk] === undefined ? D.privacy.filter(function (x) { return x.k === pk; })[0].on : S.priv[pk]; S.priv[pk] = !cur; save(); render(true); toast(!cur ? '허용했어요' : '동의를 철회했어요'); break;
      case 'reset': localStorage.removeItem(KEY); S = fresh(); A = { step: 0, picks: [] }; Q.i = 0; location.hash = '#/start'; render(); break;
    }
  });
  app.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('hashchange', function () {
    if (location.hash === '#/ask/q' && lastHash !== '#/ask/q' && A.step > D.ask.context.length) { A = { step: 0, picks: [] }; }
    if (location.hash === '#/report/quiz' && lastHash !== '#/report/quiz') Q.i = 0;
    render();
  });
  window.ASK_APP = { render: render, reset: function () { localStorage.removeItem(KEY); S = fresh(); A = { step: 0, picks: [] }; Q.i = 0; location.hash = '#/start'; render(); } };
  render();
})();
