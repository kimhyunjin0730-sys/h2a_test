
(function () {
  'use strict';

  const D = window.FIT_DATA;
  const U = window.FIT_UI;
  const esc = U.esc;
  const icon = U.icon;
  const KEY = 'hwangsfit-demo-261211';
  const NAME = D.persona.short;
  const PLAN_LABEL = { free: '무료', plus: 'FIT 플러스', student: '수강생 체험' };

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function defaults() {
    return {
      v: 3,
      plan: 'free',
      onboarded: true,
      answers: clone(D.diagnosis.sample),
      draft: null,
      diagDate: '2026.12.10',
      qrPending: false,
      prepared: { e1: true },
      coachSeen: { e1: true },
      checks: { e2: [0, 1] },
      cheer: { e2: true },
      retro: null,
      practice: { who: 'warm', intensity: 1, minutes: 10, mode: 'video', done: 0, result: null },
      spot: 0, look: 0, worn: null,
      task: false,
      alarms: { morning: true, cheer: true, retro: true },
      consult: null,
      consultPick: null
    };
  }
  let S = U.store.get(KEY, null);
  if (!S || S.v !== 3) S = defaults();
  const save = () => U.store.set(KEY, S);
  const isPaid = () => S.plan === 'plus' || S.plan === 'student';

  const ASIS_LAST = { '차분하다': '차분한', '성실하다': '성실한', '똑똑하다': '똑똑한', '어려워 보인다': '어려워 보이는', '수줍다': '수줍은', '밝다': '밝은' };
  const ASIS_AND = { '차분하다': '차분하고', '성실하다': '성실하고', '똑똑하다': '똑똑하고', '어려워 보인다': '어려워 보이고', '수줍다': '수줍고', '밝다': '밝고' };
  const TOBE_AND = { '따뜻한': '따뜻하고', '믿음직한': '믿음직하고', '세련된': '세련되고', '유쾌한': '유쾌하고', '편안한': '편안하고', '당당한': '당당하고' };
  const TIP_SHORT = {
    '첫 문장 뒤 한 박자 쉬기': '첫 문장 뒤 한 박자', '결론을 먼저 말하기': '결론 먼저',
    '먼저 이름 불러 주기': '이름 먼저 부르기', '첫 질문 하나 준비하기': '첫 질문 준비',
    '3초 눈맞춤': '3초 눈맞춤', '영상으로 확인하기': '영상으로 확인',
    '귀·어깨·골반 한 줄': '귀·어깨·골반 한 줄', '옆모습 사진 한 장': '옆모습 확인'
  };
  function phrase(list, andMap, lastMap) {
    if (!list || !list.length) return '';
    return list.map((w, i) => (i < list.length - 1 ? (andMap[w] || w) : (lastMap ? (lastMap[w] || w) : w))).join(' ');
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function result(ans) {
    ans = ans || S.answers;
    const dg = D.diagnosis;
    let warm = 0, cool = 0;
    if (ans.vein === '초록빛') warm++; else if (ans.vein === '파란빛·보랏빛') cool++;
    if (ans.metal === '골드') warm++; else if (ans.metal === '실버') cool++;
    if (ans.sun === '노릇하게 잘 타요') warm++; else if (ans.sun === '붉어졌다가 돌아와요') cool++;
    const tone = warm > cool ? 'warm' : cool > warm ? 'cool' : 'neutral';
    const pal = dg.palettes[tone];
    const worry = ans.worry || [];
    const appS = clamp(70 - 4 * Math.min(worry.length, 3) + (ans.vein && ans.vein !== '잘 모르겠어요' ? 3 : 0) + (ans.style ? 2 : 0), 50, 90);
    const adj = {
      pace: { '빨라지는 편': -5, '적당해요': 2, '느려지는 편': -3 },
      open: { '먼저 말을 건네요': 3, '상대가 걸어 주면 잘 받아요': -3, '어색해서 피하게 돼요': -7 },
      gaze: { '상대 눈을 편하게 봐요': 3, '자주 아래나 옆을 봐요': -5, '잘 모르겠어요': -2 },
      posture: { '곧은 편': 0, '어깨가 앞으로 말린 편': -5, '잘 모르겠어요': -2 }
    };
    let attS = 72;
    Object.keys(adj).forEach((k) => { attS += adj[k][ans[k]] || 0; });
    attS = clamp(attS, 50, 90);
    const asis = ans.asis || [];
    const tobe = ans.tobe || [];
    const affS = clamp(70 + (tobe.length >= 2 ? 3 : 0) + (asis.includes('어려워 보인다') ? -5 : 0) + (asis.includes('수줍다') ? -3 : 0) + (asis.includes('밝다') ? 3 : 0), 50, 90);
    const strengths = [], tips = [];
    ['pace', 'open', 'gaze', 'posture'].forEach((k) => {
      const it = dg.attitude[k][ans[k]];
      if (!it) return;
      if (it.strength) strengths.push({ title: it.strength, how: it.how });
      else tips.push({ title: it.tip, how: it.how });
    });
    const habits = tobe.map((w) => ({ word: w, list: dg.affect[w].habits, short: dg.affect[w].short }));
    const colorWord = { warm: '레드', cool: '버건디', neutral: '로즈우드' }[tone];
    const code = [
      pal.label + ' ' + colorWord + ' 포인트',
      tips[0] ? (TIP_SHORT[tips[0].title] || tips[0].title) : '지금 말 속도 유지',
      habits.length ? habits[habits.length - 1].short : '이름 먼저 부르기'
    ];
    const scenes = (ans.scenes || []).filter((s) => dg.formulas[s]);
    const order = ans.role === '리더·전문직' ? ['pb', 'ep', 'bs'] : ['bs', 'pb', 'ep'];
    const scores = { app: appS, att: attS, aff: affS };
    const lowest = attS <= appS && attS <= affS ? 'Attitude' : appS <= affS ? 'Appearance' : 'Affect';
    return { tone, pal, scores, lowest, strengths, tips, habits, code, scenes, order, asis, tobe };
  }

  function lockable(inner, title, sub, top) {
    if (isPaid()) return `<div class="lockable"><div class="lock-content">${inner}</div></div>`;
    return `<div class="lockable is-locked${top ? ' lock-top' : ''}">
      <div class="lock-content" aria-hidden="true" inert>${inner}</div>
      <div class="lock-card"><div>
        <span class="lock-ic">${icon('lock')}</span>
        <strong>${esc(title)}</strong>
        <span class="small muted">${esc(sub || '수강생은 강의장 QR 체험으로 바로 열려요.')}</span>
        <a class="btn btn-primary btn-sm" href="#/plus">FIT 플러스 보기</a>
      </div></div>
    </div>`;
  }
  const exampleNote = (t) => `<span class="example-note">${esc(t || 'AI 예시 문장 · 원장님 감수 전')}</span>`;
  function findEvent(id) {
    return D.events.find((e) => e.id === id) || (D.upcoming.id === id ? D.upcoming : null);
  }
  function minus30(t) {
    const p = t.split(':').map(Number);
    let m = p[0] * 60 + p[1] - 30;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function vWelcome() {
    const looks = ['look-lunch', 'look-coat', 'look-evening'].map((n) => `<img src="${IMG}${n}.jpg" alt="">`).join('');
    const qr = S.qrPending ? `<div class="qr-banner">${icon('qr')}<div><strong>${esc(D.qr.lecture)} 수강생</strong>수강생 코드 ${esc(D.qr.code)} · FIT 플러스 ${D.qr.trialDays}일 체험이 적용돼요</div></div>` : '';
    return {
      flow: true, title: '시작하기',
      html: `<section class="welcome">
        <div>
          <div class="row-between welcome-mark"><span class="wordmark">황정선 <b>FIT</b></span><span class="proto-mark">예시 화면 · 가상 데이터</span></div>
          <div class="welcome-looks" aria-hidden="true">${looks}</div>
          <h1>오늘의 자리에<br>꼭 맞는 나</h1>
          <p>내 일정을 읽고, 만날 사람과 장소에 맞춰 옷차림·메이크업·화법을 미리 코칭해요. 황정선 아카데미의 외면소통 기준으로요.</p>
        </div>
        <div class="stack">
          ${qr}
          <div class="signin">
            <button class="btn btn-kakao btn-block" type="button" data-act="signin">카카오로 시작하기</button>
            <button class="btn btn-apple btn-block" type="button" data-act="signin">Apple로 계속하기</button>
            <button class="btn btn-block" type="button" data-act="signin">Google로 계속하기</button>
          </div>
          ${S.qrPending ? '' : `<a class="link" style="justify-self:center" href="#/qr">${icon('qr')} 강의장 QR로 오셨나요?</a>`}
        </div>
      </section>`
    };
  }

  function vQR() {
    const benefits = ['FIT 플러스 30일 체험 (자세한 코칭 · 연습 전 단계 · 리포트 전체)', '오늘 강의 복습 카드 5장', '설치 없이 바로 — 홈 화면에 추가하면 앱처럼 열려요'];
    return {
      flow: true, title: 'QR로 시작하기',
      html: `<section class="welcome">
        <div>
          <div class="row-between welcome-mark"><span class="wordmark">황정선 <b>FIT</b></span><span class="proto-mark">예시 화면</span></div>
          <div class="qr-banner" style="margin:34px 0 22px">${icon('qr')}<div><strong>${esc(D.qr.lecture)} 수강생이시군요</strong>수강생 코드 ${esc(D.qr.code)}를 확인했어요</div></div>
          <h1>강의에서 배운 것을<br>내일 아침부터</h1>
          <p>강의 뒤에도 내 일정에 맞춰 이어서 코칭받을 수 있어요.</p>
          <ul class="tag-list" style="margin-top:20px">${benefits.map((b) => `<li><span class="badge badge-ok">${icon('check')}</span><span style="color:var(--ink)">${esc(b)}</span></li>`).join('')}</ul>
        </div>
        <div class="stack">
          <button class="btn btn-primary btn-block" type="button" data-act="qr-start">수강생 체험으로 시작하기</button>
          <button class="btn btn-ghost" type="button" data-act="pwa-help">홈 화면에 추가하는 법</button>
        </div>
      </section>`
    };
  }

  function vDiagIntro() {
    return {
      flow: true, title: '퍼스널 진단',
      html: `<div class="flow-head"><div class="flow-top">
          <button class="icon-btn" type="button" data-act="diag-exit" aria-label="진단 나가기">${icon('close')}</button>
          <span class="proto-mark">예시 화면</span>
        </div></div>
        <div class="flow-title"><span class="eyebrow">READ ME · 퍼스널 진단</span><h1>나는 어떻게 읽히는가</h1>
          <p>질문 다섯 묶음, 3분이면 끝나요. 답을 바탕으로 퍼스널 진단 리포트를 만들어 드려요.</p></div>
        <div class="card pad" style="margin-top:12px"><ul class="three-a">
          <li><b>Appearance</b><div><strong>신뢰가 보이는 외적 표현</strong><div class="small muted">역할과 상황에 맞는 복장과 그루밍</div></div></li>
          <li><b>Attitude</b><div><strong>품격이 드러나는 태도</strong><div class="small muted">자세·시선·표정·행동·매너·화법</div></div></li>
          <li><b>Affect</b><div><strong>다시 만나고 싶은 감정</strong><div class="small muted">여유·따뜻함·안정감·적절한 거리감</div></div></li>
        </ul></div>
        <p class="small muted" style="margin-top:14px">외모를 평가하지 않아요. 지금의 나를 기준선으로 남기고, 4주 뒤 같은 질문으로 다시 재서 달라진 점을 보여 드려요.</p>
        <div class="flow-foot" style="grid-template-columns:1fr">
          <button class="btn btn-primary btn-block" type="button" data-act="diag-start">진단 시작하기</button>
          <button class="btn btn-ghost" type="button" data-act="diag-sample">예시 답으로 채우고 리포트 보기</button>
        </div>`
    };
  }

  const REQUIRED = { 1: ['role', 'scenes'], 2: ['vein', 'metal', 'sun'], 3: ['pace', 'open', 'gaze', 'posture'], 4: ['asis', 'tobe'], 5: [] };
  function calNote(v) {
    if (v === 'Google 캘린더') return 'Google 계정으로 일정 읽기를 허락하면 오늘 일정이 자동으로 들어와요.';
    if (v === 'Apple 캘린더') return 'Apple 캘린더는 iOS 앱에서 바로 연결돼요. 웹에서는 캘린더 구독 주소(iCal)로 연결해요.';
    if (v === '나중에 할게요') return '일정을 직접 입력해도 똑같이 코칭받을 수 있어요.';
    return '';
  }
  function renderQ(q) {
    const v = S.draft[q.id];
    if (q.type === 'single' || q.type === 'multi') {
      const chips = q.options.map((o) => {
        const on = q.type === 'multi' ? (v || []).includes(o) : v === o;
        return `<button type="button" class="chip" aria-pressed="${on}" data-act="pick" data-q="${q.id}" data-type="${q.type}" data-max="${q.max || ''}" data-v="${esc(o)}">${esc(o)}</button>`;
      }).join('');
      const note = q.id === 'calendar' ? `<p class="q-note" data-cal-note>${esc(calNote(v))}</p>` : '';
      return `<div class="q" role="group" aria-labelledby="ql-${q.id}"><div class="q-label" id="ql-${q.id}">${esc(q.label)}</div><div class="chips">${chips}</div>${note}</div>`;
    }
    if (q.type === 'photo') {
      return `<div class="q"><div class="photo-q">${icon('camera')}<div><strong style="color:var(--ink)">${esc(q.label)}</strong><div class="small">사진으로 더 정확하게 보는 기능은 2차에 검토해요. 지금은 질문 답으로 추정해요.</div></div></div></div>`;
    }
    if (q.type === 'date') {
      return `<div class="q"><label class="q-label" for="q-birth">${esc(q.label)}</label><input class="input" type="date" id="q-birth" data-change="birth" value="${esc(v || '')}"><p class="q-note">오늘의 운세에만 쓰고 다른 곳에는 쓰지 않아요.</p></div>`;
    }
    return '';
  }
  function vDiagStep(nStr) {
    const n = Number(nStr);
    const step = D.diagnosis.steps[n - 1];
    if (!step) return null;
    if (!S.draft) S.draft = S.onboarded ? clone(S.answers) : {};
    const bar = [1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}"></span>`).join('');
    return {
      flow: true, title: `진단 ${n}/5`,
      html: `<div class="flow-head">
          <div class="flow-top">
            <button class="icon-btn" type="button" data-act="diag-back" data-n="${n}" aria-label="이전 단계">${icon('back')}</button>
            <span class="small muted num" aria-live="polite">${n} / 5</span>
            <button class="icon-btn" type="button" data-act="diag-exit" aria-label="진단 나가기">${icon('close')}</button>
          </div>
          <div class="flow-bar" aria-hidden="true">${bar}</div>
        </div>
        <div class="flow-title"><span class="eyebrow">${esc(step.a || 'READ ME')}</span><h1>${esc(step.title)}</h1><p>${esc(step.sub)}</p></div>
        <div>${step.questions.map(renderQ).join('')}</div>
        <div class="flow-foot">
          <button class="btn" type="button" data-act="diag-back" data-n="${n}">이전</button>
          <button class="btn btn-primary" type="button" data-act="diag-next" data-n="${n}">${n === 5 ? '리포트 만들기' : '다음'}</button>
        </div>`
    };
  }

  function vAnalyzing() {
    const r = result(S.draft || S.answers);
    const sw = r.pal.best.map((c, i) => `<span class="an-sw" style="animation-delay:${i * 70}ms">${U.swatch(c[1], { h: '54px', zz: '8px' })}</span>`).join('');
    return {
      flow: true, title: '리포트 만드는 중',
      html: `<section class="analyzing" aria-live="polite">
          <span class="eyebrow">READ ME</span>
          <h1>${esc(NAME)} 님의 리포트를 만들고 있어요</h1>
          <div class="an-swatches">${sw}</div>
          <ul class="an-steps">
            <li>${icon('check')}<span>Appearance — 퍼스널 컬러와 코디 공식 정리</span></li>
            <li>${icon('check')}<span>Attitude — 강점과 연습 포인트 찾기</span></li>
            <li>${icon('check')}<span>Affect — 남기고 싶은 인상에 맞는 습관 고르기</span></li>
            <li>${icon('check')}<span>황정선 코칭 기준과 맞춰 보기</span></li>
          </ul>
        </section>`,
      after(el) {
        const lis = el.querySelectorAll('.an-steps li');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const gap = reduce ? 120 : 560;
        const timers = [];
        lis.forEach((li, i) => timers.push(setTimeout(() => li.classList.add('on'), gap * (i + 1))));
        timers.push(setTimeout(finishDiag, gap * (lis.length + 1) + 250));
        cleanup.push(() => timers.forEach(clearTimeout));
      }
    };
  }
  function finishDiag() {
    if (S.draft) S.answers = S.draft;
    S.draft = null;
    S.onboarded = true;
    S.diagDate = '2026.12.10';
    S.qrPending = false;
    save();
    location.hash = '#/report';
  }

  function vReport() {
    const r = result();
    const paid = isPaid();
    const asisPh = phrase(r.asis, ASIS_AND, ASIS_LAST) || '아직 고르지 않은';
    const tobePh = phrase(r.tobe, TOBE_AND) || '—';
    const coverSw = r.pal.best.map((c) => U.swatch(c[1], { h: '34px', zz: '8px' })).join('');

    const cover = `<section class="r-cover" id="r-sum">
        <div class="row-between"><span class="eyebrow">READ ME · 퍼스널 진단 리포트</span><span class="small num" style="color:rgba(247,234,230,.8)">${esc(S.diagDate)}</span></div>
        <div class="r-cover-top"><h1>${esc(NAME)} 님은 지금<br><em>${esc(asisPh)}</em> 사람으로 읽혀요</h1><img src="${ME}" alt=""></div>
        <div class="asis-tobe">
          <div><small>지금 (As-Is)</small><strong>${esc(r.asis.map((w) => ASIS_LAST[w] || w).join(' · ') || '—')}</strong></div>
          ${icon('arrow')}
          <div><small>목표 (To-Be)</small><strong>${esc(r.tobe.join(' · ') || '—')}</strong></div>
        </div>
        <div class="r-cover-sw" aria-hidden="true">${coverSw}</div>
        <p class="r-meta">${esc(r.pal.label)} · ${esc(r.pal.season)} · 4주 뒤 1월 7일에 같은 질문으로 다시 재요</p>
      </section>`;

    const actions = `<div class="r-actions no-print">
        <button class="btn btn-sm" type="button" data-act="print">${icon('download')} PDF로 저장</button>
        <button class="btn btn-sm" type="button" data-act="share">${icon('share')} 공유</button>
        <a class="btn btn-sm btn-ghost" href="#/diagnosis">${icon('refresh')} 다시 진단하기</a>
        <a class="btn btn-sm" href="#/photo">${icon('camera')} 사진 한 장 인상 리포트</a>
      </div>`;

    const sec3a = `<section class="card r-sec" id="r-3a">
        <header><span class="a-word">3A Baseline</span><h2>3A 기준선</h2>
          <p class="small muted">지금의 준비 정도를 100 기준 눈금으로 남겨요. 외모 점수가 아니라, 4주 뒤 달라진 점을 비교하기 위한 출발점이에요.</p></header>
        ${U.ruler([
          { name: 'Appearance', note: '신뢰가 보이는 외적 표현', value: r.scores.app },
          { name: 'Attitude', note: '품격이 드러나는 태도', value: r.scores.att },
          { name: 'Affect', note: '다시 만나고 싶은 감정', value: r.scores.aff }
        ], { sub: '기준선 ' + S.diagDate })}
        <p class="small">먼저 키울 곳은 <b>${r.lowest}</b>예요. 4주 실천 플랜에서 함께 연습해요.</p>
      </section>`;

    const palette = r.pal.best.map((c) => `<div class="chip-sw">${U.swatch(c[1], { h: '64px', zz: '10px', label: c[0] })}<span class="nm">${esc(c[0])}</span></div>`).join('');
    const avoid = r.pal.avoid.map((c) => `<div class="chip-sw">${U.swatch(c[1], { h: '38px', zz: '8px', label: c[0] })}<span class="nm">${esc(c[0])}</span></div>`).join('');
    const red = r.pal.red;
    const appVisible = `<div class="stack" style="gap:6px">
          <span class="r-sub">퍼스널 컬러 — ${esc(r.pal.label)} · ${esc(r.pal.season)}</span>
          <p class="small muted">${esc(r.pal.desc)} 질문 답으로 본 추정이라, 사진 진단(2차)이나 대면 진단으로 더 정확해져요.</p>
        </div>
        <div class="palette">${palette}</div>
        <div class="stack" style="gap:10px"><span class="r-sub">얼굴 가까이엔 피하면 좋은 색</span><div class="avoid">${avoid}</div></div>
        <div class="stack" style="gap:10px"><span class="r-sub">같은 레드라도</span>
          <div class="red-vs">
            <div class="chip-sw">${U.swatch(red.good[1], { h: '52px', zz: '8px' })}<span class="verdict good">잘 받아요</span><span class="nm">${esc(red.good[0])}</span><span class="tiny muted">${esc(red.good[2])}</span></div>
            <div class="chip-sw">${U.swatch(red.soso[1], { h: '52px', zz: '8px' })}<span class="verdict soso">한 톤 아쉬워요</span><span class="nm">${esc(red.soso[0])}</span><span class="tiny muted">${esc(red.soso[2])}</span></div>
          </div>
        </div>`;
    const appMore = `<div class="stack" style="gap:6px"><span class="r-sub">Beauty Code — 메이크업과 액세서리</span>
          <div class="code-table">${r.pal.makeup.map((m) => `<div><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join('')}<div><b>액세서리</b><span>${esc(r.pal.metal)}</span></div></div></div>
        <div class="stack" style="gap:10px"><span class="r-sub">자주 준비하는 자리의 코디 공식</span>
          ${(r.scenes.length ? r.scenes : ['면접']).map((s) => `<div class="formula has-photo"><img src="${lookOf(s, r.tone)}" alt=""><div><small>${esc(s)}</small><strong>${esc(D.diagnosis.formulas[s].f)}</strong><span>${esc(D.diagnosis.formulas[s].note)}</span></div></div>`).join('')}
        </div>`;
    const secApp = (inner) => `<section class="card r-sec" id="r-app">
        <header><span class="a-word">Appearance</span><h2>신뢰가 보이는 외적 표현</h2></header>${inner}</section>`;

    const secAtt = `<section class="card r-sec" id="r-att">
        <header><span class="a-word">Attitude</span><h2>품격이 드러나는 태도</h2></header>
        <div class="two-lists">
          <div class="stack" style="gap:10px"><span class="r-sub">지금의 강점</span>
            <ul class="tag-list">${(r.strengths.length ? r.strengths : [{ title: '답을 골라 주면 강점을 찾아 드려요', how: '' }]).map((s) => `<li><span class="badge badge-ok">강점</span><div><strong>${esc(s.title)}</strong><span>${esc(s.how)}</span></div></li>`).join('')}</ul></div>
          <div class="stack" style="gap:10px"><span class="r-sub">연습 포인트</span>
            <ul class="tag-list">${r.tips.map((s) => `<li><span class="badge badge-warn">연습</span><div><strong>${esc(s.title)}</strong><span>${esc(s.how)}</span></div></li>`).join('') || '<li><span class="badge">—</span><div><strong>지금 습관을 그대로 이어 가요</strong></div></li>'}</ul></div>
        </div>
        <div class="formula"><small>첫 문장 공식</small><strong>${esc(D.diagnosis.firstLine.formula)}</strong><span>${esc(D.diagnosis.firstLine.example)}</span></div>
        <div class="stack" style="gap:8px"><div class="row-between"><span class="r-sub">30초 소개 초안</span>${exampleNote('AI 예시 초안')}</div>
          <p class="script">${esc(D.diagnosis.intro30)}</p>
          <a class="link no-print" href="#/practice/interview">연습하기에서 소리 내어 해 보기 ${icon('chevron')}</a></div>
      </section>`;

    const secAff = `<section class="card r-sec" id="r-aff">
        <header><span class="a-word">Affect</span><h2>다시 만나고 싶은 감정</h2>
          <p class="small muted">"${esc(tobePh)}" 사람으로 기억되기 위한 작은 습관이에요.</p></header>
        <ul class="tag-list">${r.habits.map((h) => h.list.map((x) => `<li><span class="badge badge-deep">${esc(h.word)}</span><div><strong>${esc(x)}</strong></div></li>`).join('')).join('')}</ul>
      </section>`;

    const secCode = `<section class="presence" id="r-code">
        <span class="eyebrow">Presence Code</span>
        <span class="label-tag">${r.code.map(esc).join('<br>')}</span>
        <p class="small muted">오늘의 코디·준비하기·연습하기가 이 세 줄을 기준으로 맞춰져요.</p>
      </section>`;

    const coach = `<section class="coach-note">
        <div class="row-between"><span class="eyebrow">황정선 코칭 포인트</span>${exampleNote()}</div>
        <p>${esc(NAME)} 님은 이미 ${esc(ASIS_LAST[r.asis[0]] || '좋은')} 바탕을 가지고 있어요. 여기에 얼굴 가까이 ${esc(r.pal.best[0][0])} 한 곳과, "${esc(r.habits[0] ? r.habits[0].short : '이름 먼저 부르기')}" 습관을 더하면 "${esc(tobePh)}" 사람으로 기억될 거예요.</p>
      </section>`;

    const weeks = [
      ['1주차', 'Appearance', '오늘의 코디 따라 입기 5회', '오늘 화면의 한 벌을 그대로 입어 봐요 · 2/5', '#/today', '오늘'],
      ['2주차', 'Attitude', r.tips[0] ? r.tips[0].title : '첫 문장 공식 연습', '면접 연습 1·2단계에서 함께 봐 드려요', '#/practice/interview', '연습'],
      ['3주차', 'Affect', r.habits[0] ? r.habits[0].list[0] : '헤어질 때 좋았던 점 말하기', '모임 전 준비하기 + 회고 3회', '#/prep', '준비'],
      ['4주차', 'Re-check', '다시 진단하고 비교하기', '1월 7일, 같은 질문으로 다시 재요', '', '1/7']
    ];
    const secPlan = `<section class="card r-sec" id="r-plan">
        <header><span class="a-word">4 Weeks</span><h2>4주 실천 플랜</h2><p class="small muted">한 주에 하나씩, 앱의 기능과 바로 이어져요.</p></header>
        <ol class="weeks">${weeks.map((w) => `<li class="week"><span class="week-n">${w[0]}<small>${w[1]}</small></span><div><strong>${esc(w[2])}</strong><span>${esc(w[3])}</span></div>${w[4] ? `<a class="btn btn-sm no-print" href="${w[4]}">${w[5]}</a>` : `<span class="badge">${w[5]}</span>`}</li>`).join('')}</ol>
      </section>`;

    const programs = r.order.map((id, i) => {
      const p = D.consulting.find((c) => c.id === id);
      return `<article class="card program${i === 0 ? ' is-pick' : ''}">
          <div class="row-between wrap"><h3>${esc(p.name)}</h3>${i === 0 ? `<span class="badge badge-deep">${esc(NAME)} 님께 먼저</span>` : ''}</div>
          <span class="kr">${esc(p.kr)} · 이어지는 영역 ${esc(p.area)}</span>
          <p>${esc(p.desc)}</p>
          <span class="tiny muted">${esc(p.format)}</span>
          ${i === 0 ? `<button class="btn btn-primary btn-sm no-print" type="button" data-act="consult" data-id="${p.id}" style="justify-self:start;margin-top:4px">리포트를 첨부해 상담 신청</button>` : `<button class="btn btn-sm no-print" type="button" data-act="consult" data-id="${p.id}" style="justify-self:start;margin-top:4px">이 프로그램으로 상담 신청</button>`}
        </article>`;
    }).join('');
    const secNext = `<section class="r-sec" id="r-next" style="padding-left:0;padding-right:0">
        <header><span class="a-word">Next</span><h2>원장님과 더 깊게</h2>
          <p class="small muted">진단 리포트는 황정선 아카데미 컨설팅의 사전 진단으로 이어져요.</p></header>
        <div class="stack">${programs}</div>
      </section>`;

    let body;
    if (paid) {
      body = cover + actions + sec3a + secApp(appVisible + appMore) + secAtt + secAff + secCode + coach + secPlan + secNext;
    } else {
      body = cover + actions + sec3a + secApp(appVisible) + coach +
        lockable(`<section class="card r-sec">${appMore}</section>` + secAtt + secAff + secCode + secPlan,
          '전체 리포트는 FIT 플러스에서 열려요', 'Beauty Code · 코디 공식 · 태도와 화법 · Presence Code · 4주 플랜 · PDF 저장. 수강생은 QR 체험으로 바로 열려요.', true) +
        secNext;
    }
    const toc = [['r-sum', '요약'], ['r-3a', '3A 기준선'], ['r-app', 'Appearance'], ['r-att', 'Attitude'], ['r-aff', 'Affect'], ['r-code', 'Presence Code'], ['r-plan', '4주 실천 플랜'], ['r-next', '다음 단계']];
    return {
      tab: 'report', title: '퍼스널 진단 리포트',
      html: `<div class="report-layout">
          <nav class="report-toc" aria-label="리포트 목차"><span class="eyebrow">READ ME</span>${toc.map((t) => `<a href="#${t[0]}" data-anchor="${t[0]}">${t[1]}</a>`).join('')}</nav>
          <div class="report">${body}
            <p class="print-foot">황정선 FIT 퍼스널 진단 리포트 · 예시 화면 · 가상 인물 ${esc(D.persona.name)} · AI 예시 문장 포함(원장님 감수 전)</p>
          </div>
        </div>`
    };
  }

  function vToday() {
    const r = result();
    const y = D.yesterday;
    const up = D.upcoming;
    const moods = D.retro.moods.map((m) => `<button class="mood" type="button" data-act="retro" data-mood="${m.id}">${icon({ good: 'faceGood', soso: 'faceSoso', hard: 'faceHard' }[m.id])}${esc(m.label)}</button>`).join('');

    const look = lookCard(r);

    const timeline = `<article class="card pad" style="order:2">
        <div class="section-head"><h2>오늘의 자리</h2><span class="badge badge-line">${icon('calendar')} Google 캘린더</span></div>
        <div class="timeline">${D.events.map((ev) => `<a class="tl-row" href="#/prep/${ev.id}">
            <span class="tl-time">${ev.time}</span>
            <span><span class="tl-title">${esc(ev.title)}</span><span class="tl-meta">${esc(ev.place)} · ${esc(ev.formality)}</span></span>
            ${S.prepared[ev.id] ? `<span class="badge badge-ok">${icon('check')} 준비 완료</span>` : '<span class="badge badge-deep">준비하기</span>'}
          </a>`).join('')}</div>
      </article>`;

    const dday = `<article class="dday" style="order:3">
        <span class="eyebrow">D-${up.dday} · ${esc(up.date)} ${up.time}</span>
        <h3>${esc(up.title)}</h3>
        <p>${S.practice.done >= 2 ? '면접 연습 1·2단계는 끝냈어요. 3단계 압박 면접으로 이어서 해 볼까요?' : '면접 연습 1·2단계로 첫 답을 다듬어 볼까요? 앞 두 단계는 무료예요.'}</p>
        <div class="btn-row"><a class="btn btn-primary btn-sm" href="#/practice/interview">연습하기</a><a class="btn btn-sm" href="#/prep/e4">준비하기</a></div>
      </article>`;

    const retro = S.retro
      ? `<article class="card pad" style="order:5"><div class="row-between"><span class="eyebrow">회고 완료</span>${exampleNote('AI 예시 코칭')}</div><p class="lead" style="margin-top:8px">${esc(D.retro.coach[S.retro.mood])}</p><p class="tiny muted" style="margin-top:6px">${esc(y.when)} ${esc(y.title)} 회고에서 나온 한 줄 코칭</p></article>`
      : `<article class="card pad" style="order:5"><span class="eyebrow">회고</span><h3 style="font-size:17px;margin:6px 0 14px">${esc(y.when)} ${esc(y.title)}, 어땠나요?</h3><div class="mood-row">${moods}</div></article>`;

    const cheer = `<article class="quote card" style="order:6"><span class="eyebrow" style="display:block;margin-bottom:8px">응원 한마디</span><p>첫 문장은 천천히, 어깨는 편하게. 오늘도 충분히 멋져요.</p></article>`;

    const report = isPaid()
      ? `<a class="card mini-link" href="#/report" style="order:7"><div class="stack" style="gap:8px"><span class="eyebrow">4주 플랜 · 1주차</span><h3>오늘의 코디 따라 입기 2 / 5</h3><div class="meter" role="img" aria-label="5회 중 2회"><span style="width:40%"></span></div></div>${icon('chevron')}</a>`
      : `<a class="card mini-link" href="#/report" style="order:7"><div class="stack" style="gap:4px"><span class="eyebrow">퍼스널 진단 리포트</span><h3>${esc(r.pal.label)} · 3A 기준선 ${r.scores.app} · ${r.scores.att} · ${r.scores.aff}</h3></div>${icon('chevron')}</a>`;

    const klass = `<a class="card mini-link" href="#/class" style="order:8"><div class="stack" style="gap:4px"><span class="eyebrow">3분 복습</span><h3>첫 문장은 천천히 — 이름 뒤에 숨 한 번</h3></div>${icon('chevron')}</a>`;

    return {
      tab: 'today', title: '오늘',
      html: `<div class="today-head"><div class="date-big num">${D.today.md}</div><div class="date-meta"><b>${D.today.dow}요일</b><br>${D.today.city} ${D.today.weather} ${D.today.temp}°</div></div>
        <p class="greet">${esc(NAME)} 님, 오늘 자리는 세 곳이에요.</p>
        <div class="cols-today">
          <div class="col-a">${look}${cheer}</div>
          <div class="col-b">${timeline}${dday}${retro}${report}${klass}</div>
        </div>`
    };
  }

  function vPrepList() {
    const used = Object.keys(S.coachSeen).length;
    const usage = S.plan === 'free'
      ? `<div class="card pad" style="margin-top:14px"><div class="row-between"><strong>오늘 무료 코칭</strong><span class="num"><b>${Math.min(used, 3)}</b> / 3회</span></div>
          <div class="meter" style="margin:10px 0 8px" role="img" aria-label="3회 중 ${Math.min(used, 3)}회 사용"><span style="width:${Math.min(used, 3) / 3 * 100}%"></span></div>
          <p class="small muted">가벼운 코칭은 하루 3번까지 무료예요. <a class="link" href="#/plus" style="min-height:auto">자세한 코칭은 FIT 플러스</a></p></div>`
      : '';
    const evCard = (ev, when, status) => `<a class="card ev" href="#/prep/${ev.id}">
        <span class="ev-when">${when}</span>
        <span><span class="ev-title">${esc(ev.title)}</span><span class="tl-meta">${esc(ev.place)}${ev.formality ? ' · ' + esc(ev.formality) : ''}</span></span>
        ${status}</a>`;
    const today = D.events.map((ev) => evCard(ev, `${ev.time}<small>${ev.end}까지</small>`,
      S.prepared[ev.id] ? `<span class="badge badge-ok">${icon('check')} 완료</span>` : icon('chevron'))).join('');
    const up = D.upcoming;
    return {
      tab: 'prep', title: '준비하기',
      html: `<div class="page-head"><h1>준비하기</h1><p>일정을 고르면 강의 루트 네 단계 — 누구를 → 무슨 이야기 → 공간 → 하루 스케줄 — 로 준비해요.</p></div>
        ${usage}
        <section class="section"><div class="section-head"><h2>오늘</h2><span class="badge badge-line">${icon('calendar')} Google 캘린더</span></div><div class="ev-list">${today}</div></section>
        <section class="section"><div class="section-head"><h2>다가오는 중요한 자리</h2></div><div class="ev-list">${evCard(up, `D-${up.dday}<small>${up.date.replace(' 월요일', '')}</small>`, '<span class="badge badge-deep">면접</span>')}</div></section>
        <section class="section"><button class="btn btn-block" type="button" data-act="custom">${icon('plus')} 캘린더에 없는 자리 직접 입력</button></section>`
    };
  }

  function vPrepDetail(id) {
    const ev = findEvent(id);
    const p = D.prep[id];
    if (!ev || !p) return null;
    const r = result();
    if (S.plan === 'free' && !S.coachSeen[id]) {
      if (Object.keys(S.coachSeen).length >= 3) {
        return {
          tab: 'prep', back: '#/prep', backLabel: '준비하기', title: '오늘 한도',
          html: `<div class="page-head"><span class="eyebrow">${esc(ev.time)} · ${esc(ev.title)}</span><h1>오늘 무료 코칭을 모두 썼어요</h1>
              <p>가벼운 코칭은 하루 3번까지 무료예요. 내일 아침 다시 열리거나, FIT 플러스로 한도 없이 받을 수 있어요.</p></div>
            <div class="btn-row" style="margin-top:18px"><a class="btn btn-primary" href="#/plus">FIT 플러스 보기</a><a class="btn" href="#/prep">돌아가기</a></div>`
        };
      }
      S.coachSeen[id] = true;
      save();
    }
    const checks = S.checks[id] || [];
    const tabs = [['outfit', '옷차림', 'Appearance'], ['makeup', '메이크업', 'Appearance'], ['speech', '화법', 'Attitude'], ['nonverbal', '비언어', 'Attitude']];
    const panels = tabs.map((t, i) => {
      const g = p.guide[t[0]];
      return `<div class="tabpanel" role="tabpanel" id="tp-${t[0]}" aria-labelledby="tb-${t[0]}" ${i ? 'hidden' : ''}>
          ${t[0] === 'outfit'
            ? `<div class="prep-look"><a href="#/look" aria-label="이 코디 크게 보기"><img src="${lookOf(ev.kind, r.tone)}" alt="${esc(ev.title)}에 어울리는 코디"></a><div><p class="lead">${esc(g.light)}</p><a class="link" href="#/look">다른 코디 보기 ${icon('chevron')}</a></div></div>`
            : `<p class="lead">${esc(g.light)}</p>`}
          ${lockable(`<ul class="bullets">${g.detail.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`, '자세한 코칭은 FIT 플러스', '무료는 한 줄 코칭까지 볼 수 있어요.')}
        </div>`;
    }).join('');
    const isInterview = id === 'e4';
    const when = ev.date ? `${ev.date} ${ev.time}` : `오늘 ${ev.time}–${ev.end}`;
    return {
      tab: 'prep', back: '#/prep', backLabel: '준비하기', title: ev.title,
      html: `<header class="ev-head"><span class="eyebrow">${esc(ev.kind)} 준비</span><h1>${esc(ev.title)}</h1>
          <div class="ev-facts"><span>${icon('clock')} ${esc(when)}</span><span>${icon('pin')} ${esc(ev.place)}</span>${ev.formality ? `<span>${icon('users')} ${esc(ev.formality)}</span>` : ''}</div>
          <div class="row wrap" style="gap:6px;margin-top:4px"><a class="badge badge-deep" href="#/report" style="text-decoration:none">${icon('doc')} 진단 반영 · ${esc(r.pal.label)} · ${esc(r.tobe.join('·'))}</a>${exampleNote('AI 예시 코칭')}</div>
        </header>
        <div class="cols" style="margin-top:18px">
          <div class="stack" style="gap:16px">
            <section class="card pad"><div class="section-head"><h2>강의 루트로 정리했어요</h2><span class="tiny muted">캘린더 일정에서 읽음</span></div>
              <ol class="route">${p.route.map((s, i) => `<li><span class="route-n">${i + 1}</span><div><div class="route-q">${esc(s.q)}</div><div class="route-a">${esc(s.a)}</div></div></li>`).join('')}</ol>
            </section>
            <section class="card pad"><div class="section-head"><h2>준비 체크리스트</h2><span class="small muted num" data-check-count>${checks.length} / ${p.checklist.length}</span></div>
              <ul class="checklist">${p.checklist.map((c, i) => `<li><label class="check-row"><input type="checkbox" data-change="check" data-ev="${id}" data-i="${i}" ${checks.includes(i) ? 'checked' : ''}><span class="check-box">${icon('check')}</span><span class="check-text">${esc(c)}</span></label></li>`).join('')}</ul>
            </section>
          </div>
          <div class="stack" style="gap:16px">
            <section class="card pad">
              <div class="tabs" role="tablist" aria-label="코칭 분야">${tabs.map((t, i) => `<button type="button" role="tab" id="tb-${t[0]}" aria-controls="tp-${t[0]}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-act="tab" data-tab="${t[0]}">${t[1]}<small>${t[2]}</small></button>`).join('')}</div>
              ${panels}
            </section>
            <section class="card pad">
              <div class="setting-row"><div><strong>${minus30(ev.time)}에 응원 받기</strong><div class="small muted">일정 30분 전 알림</div></div>
                <label class="switch"><input type="checkbox" data-change="cheer" data-ev="${id}" aria-label="응원 알림" ${S.cheer[id] ? 'checked' : ''}><span></span></label></div>
              <div class="quote" style="margin-top:10px;padding:14px 16px;background:var(--paper)"><p style="font-size:15px">${esc(p.cheer)}</p></div>
            </section>
            <div class="btn-row">
              <button class="btn btn-primary" type="button" data-act="prep-done" data-ev="${id}">${S.prepared[id] ? '준비 완료됨' : '준비 완료로 표시'}</button>
              <a class="btn" href="#/practice/interview" data-act="sit" data-v="${({ e1: 'present', e2: 'client', e3: 'network', e4: 'interview' })[id] || 'interview'}">${icon('chat')} 이 자리 연습하기</a>
            </div>
          </div>
        </div>`
    };
  }

  const ME = 'assets/img/me.jpg';
  const CAST = {
    warm: { name: '한서윤', role: '인사 담당자', say: '편하게 묻고 끝까지 들어 줘요', img: 'assets/img/face-warm.jpg', talk: 'assets/img/face-warm.jpg', hear: 'assets/img/face-warm-hear.jpg', shut: 'assets/img/face-warm-shut.webp', blink: 'assets/img/face-warm-blink.webp', color: '#C9341D' },
    direct: { name: '강도현', role: '부서장', say: '짧게 끊고 핵심을 다시 물어요', img: 'assets/img/face-direct.jpg', talk: 'assets/img/face-direct.jpg', hear: 'assets/img/face-direct-hear.jpg', shut: 'assets/img/face-direct-shut.webp', blink: 'assets/img/face-direct-blink.webp', color: '#22304A' },
    analytic: { name: '윤재이', role: '팀 리더', say: '숫자와 근거를 하나씩 확인해요', img: 'assets/img/face-analytic.jpg', talk: 'assets/img/face-analytic-talk.jpg', hear: 'assets/img/face-analytic.jpg', shut: 'assets/img/face-analytic-shut.webp', blink: 'assets/img/face-analytic-blink.webp', color: '#1F5C5B' }
  };
  const PINK = (() => {
    const p = [];
    for (let k = 0; k < 72; k++) {
      const a = k * Math.PI / 36, r = k % 2 ? 50 : 46.5;
      p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  })();
  const face = (id, cls) => `<span class="face ${cls || ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${PINK}" fill="${CAST[id].color}"></polygon></svg><img src="${CAST[id].img}" alt=""></span>`;
  function ring(score, size, dark) {
    const len = 289;
    return `<span class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 120 120" role="img" aria-label="종합 ${score}점"><circle cx="60" cy="60" r="56" fill="none" stroke="${dark ? '#A8695C' : '#C9B8AB'}" stroke-width="6" stroke-dasharray="1.3 5.74"></circle><circle cx="60" cy="60" r="46" fill="none" stroke="${dark ? '#6E2C21' : '#EADFD6'}" stroke-width="9"></circle><circle cx="60" cy="60" r="46" fill="none" stroke="${dark ? '#FF8A73' : '#C9341D'}" stroke-width="9" stroke-dasharray="${(len * score / 100).toFixed(1)} ${len}" transform="rotate(-90 60 60)"></circle></svg><b style="font-size:${Math.round(size * 0.35)}px">${score}</b></span>`;
  }

  function vPractice() {
    const r = result();
    const tip = r.tips[0] ? r.tips[0].title : '첫 문장 공식';
    const c = CAST[S.practice.who];
    const sits = D.practice.situations.filter((s) => !s.ready).map((s) => `<button class="sit" type="button" data-act="sit" data-v="${s.id}"><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p></button>`).join('');
    return {
      tab: 'practice', title: '연습하기',
      html: `<div class="page-head"><h1>연습하기</h1><p>면접 · 거래처 미팅 · 발표처럼 사람마다 다른 자리를 AI 상대역과 미리 말해 봐요.</p></div>
        <a class="live-card" href="#/practice/interview">${face(S.practice.who, 'face-m')}<span class="live-card-t"><small>${D.upcoming.dday}일 뒤 ${esc(D.upcoming.title)}</small><strong>${c.name} 님과 실전 면접</strong><em>이번엔 "${esc(tip)}"${josa(tip, '을', '를').slice(tip.length)} 같이 봐요</em></span><span class="btn btn-primary btn-sm">시작</span></a>
        <div class="duo">
          <a class="card mini-link" href="#/practice/record"><div class="stack" style="gap:2px"><h3>질문 하나씩 녹화</h3><span class="small muted">떨릴 땐 한 문제씩, 답마다 점수를 봐요</span></div>${icon('chevron')}</a>
          <a class="card mini-link" href="#/photo"><div class="stack" style="gap:2px"><h3>사진 한 장 인상 리포트</h3><span class="small muted">정면 사진으로 표정 · 시선 · 자세 · 옷 색 보기</span></div>${icon('chevron')}</a>
          <a class="card mini-link" href="#/level"><div class="stack" style="gap:2px"><h3>나의 FIT 레벨 6</h3><span class="small muted">또렷한 인상 · 레벨 7까지 5점</span></div>${icon('chevron')}</a>
        </div>
        <section class="section"><div class="section-head"><h2>내 상황 고르기</h2><span class="small muted">자리마다 상대역 · 질문 · 평가 기준이 바뀌어요</span></div><div class="sit-grid">${sits}</div></section>`
    };
  }

  function stageState(n) {
    const st = D.practice.stages[n - 1];
    if (S.practice.done >= n) return 'done';
    if (!st.free && !isPaid()) return 'locked';
    return 'open';
  }
  function vInterview() {
    const P = D.practice;
    const pr = S.practice;
    const who = Object.keys(CAST).map((id) => {
      const c = CAST[id];
      return `<button class="cast" type="button" role="radio" aria-checked="${pr.who === id}" data-act="who" data-v="${id}">${face(id, 'face-m')}<span><strong>${c.name} <em>${c.role}</em></strong><span>${c.say}</span></span><i class="tick">${icon('check')}</i></button>`;
    }).join('');
    const seg = (key, list, fmt) => `<div class="seg" role="group">${list.map((v, i) => `<button type="button" aria-pressed="${pr[key] === (key === 'minutes' ? v : i)}" data-act="opt" data-k="${key}" data-v="${key === 'minutes' ? v : i}">${esc(fmt ? fmt(v) : v)}</button>`).join('')}</div>`;
    const voice = pr.mode === 'voice';
    const mode = (v, name, say) => `<button class="mode" type="button" role="radio" aria-checked="${(v === 'voice') === voice}" data-act="mode" data-v="${v}"><strong>${name}</strong><span>${say}</span></button>`;
    const stages = P.stages.map((s) => {
      const state = stageState(s.n);
      const right = state === 'done' ? '<span class="badge badge-ok">완료</span>' : state === 'locked' ? `<span class="badge">${icon('lock')} FIT 플러스</span>` : s.free ? '<span class="badge badge-deep">무료</span>' : '<span class="badge badge-ink">열림</span>';
      return `<li><button class="stage${state === 'done' ? ' is-done' : ''}${state === 'locked' ? ' is-locked' : ''}" type="button" data-act="stage" data-n="${s.n}">
          <span class="stage-n">${state === 'done' ? icon('check') : s.n}</span><span><strong>${esc(s.name)}</strong><span>${esc(s.desc)}</span></span>${right}</button></li>`;
    }).join('');
    const next = pr.done >= 2 ? 3 : 1;
    const sit = pr.sit || 'interview';
    const sitChips = `<div class="sit-chips" role="group" aria-label="연습할 자리">${P.situations.map((x) => `<button class="chip" type="button" aria-pressed="${x.id === sit}" data-act="sit" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
    const head = `<div class="page-head"><h1>어떤 자리를 연습할까요?</h1><p>사람마다 준비할 자리가 달라요. 자리를 고르면 AI 상대역 · 첫 질문 · 평가 기준이 바뀌어요.</p></div>${sitChips}`;
    if (sit !== 'interview') {
      const sc = P.scenes[sit];
      const sitName = (P.situations.find((x) => x.id === sit) || {}).name || '';
      const ev = [...(D.events || []), D.upcoming, D.yesterday].find((e) => e && e.id === sc.from);
      return {
        tab: 'practice', back: '#/practice', backLabel: '연습하기', title: '연습 준비 · ' + sitName,
        html: head + `
        <div class="cols" style="margin-top:14px">
          <div class="stack" style="gap:16px">
            <section class="card pad-lg scene">
              <div class="scene-who">${face(sc.face, 'face-m')}<span><strong>${esc(sc.role)}</strong><span class="small muted">AI 상대역 · 사진은 AI로 만든 가상 인물</span></span></div>
              ${ev ? `<p class="small scene-from">${icon('calendar')} 내 일정에서 만들었어요 · ${esc(ev.time || ev.when || '')} ${esc(ev.title)}</p>` : ''}
              <div class="scene-q"><span class="eyebrow">첫 질문 예시</span><p>"${esc(sc.first)}"</p></div>
              <div><span class="eyebrow">이 자리에서 보는 것</span><ul class="bullets small">${sc.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
              <span class="example-note">AI 예시 · 원장님 감수 전</span>
            </section>
          </div>
          <div class="stack" style="gap:14px">
            <section class="stack" style="gap:14px">
              <div class="row-between wrap"><strong>압박 강도</strong>${seg('intensity', P.intensity)}</div>
              <div class="row-between wrap"><strong>시간</strong>${seg('minutes', P.minutes, (v) => v + '분')}</div>
            </section>
            <button class="btn btn-primary btn-block" type="button" data-act="sit-start">이 자리로 연습 시작하기</button>
            <p class="small muted" style="text-align:center">예시에서는 면접 연습만 끝까지 열려 있어요. 실제 서비스에서는 이 자리의 상대역 · 질문 · 평가 기준으로 진행해요.</p>
          </div>
        </div>`
      };
    }
    return {
      tab: 'practice', back: '#/practice', backLabel: '연습하기', title: '연습 준비 · 면접',
      html: head + `<p class="small muted" style="margin-top:6px">${D.upcoming.dday}일 뒤 ${esc(D.upcoming.title)}과 이어져요. 면접관을 골라요.</p>
        <div class="cols" style="margin-top:14px">
          <div class="stack" style="gap:20px">
            <div class="cast-list" role="radiogroup" aria-label="면접관">${who}</div>
            <section class="stack" style="gap:14px">
              <div class="row-between wrap"><strong>압박 강도</strong>${seg('intensity', P.intensity)}</div>
              <div class="row-between wrap"><strong>시간</strong>${seg('minutes', P.minutes, (v) => v + '분')}</div>
            </section>
            <div class="mode-list" role="radiogroup" aria-label="연습 방식">${mode('video', '영상으로', '시선·표정·자세까지 봐 드려요')}${mode('voice', '목소리만', '카메라를 끄고 말하기에만 집중해요')}</div>
          </div>
          <div class="stack" style="gap:14px">
            <section><div class="section-head"><h2>단계</h2><span class="small muted">3단계부터 FIT 플러스</span></div><ol class="stages">${stages}</ol></section>
            <button class="btn btn-primary btn-block" type="button" data-act="stage" data-n="${next}">${next === 1 ? '실전 면접 시작하기' : '압박 면접 시작하기'}</button>
            <p class="small muted" style="text-align:center">면접관이 AI 목소리로 질문해요</p>
            <a class="link" href="#/practice/record" style="justify-self:center">아직 떨린다면, 질문 하나씩 녹화하기</a>
            ${pr.result ? `<a class="link" href="#/practice/result" style="justify-self:center">지난 디브리핑 보기 ${icon('chevron')}</a>` : ''}
          </div>
        </div>`
    };
  }

  function josa(word, a, b) {
    const c = word.charCodeAt(word.length - 1) - 0xAC00;
    return word + (c >= 0 && c <= 11171 && c % 28 ? a : b);
  }

  function ro(word) {
    const c = word.charCodeAt(word.length - 1) - 0xAC00;
    if (c < 0 || c > 11171) return word + '로';
    const jong = c % 28;
    return word + (jong === 0 || jong === 8 ? '로' : '으로');
  }

  const CLIPS = window.FIT_VOICE || {};
  const PLAYER = typeof window.Audio === 'function' ? new window.Audio() : null;
  const clipFile = (key) => { const f = `assets/voice/${key}.mp3`; return (window.FIT_FILES || {})[f] || f; };
  const TTS = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null;
  if (TTS) TTS.getVoices();
  const VOICE = {
    warm: { like: /sunhi|jimin|seohyeon|yuna|유나|heami/i, pitch: 1.05, rate: 1, lone: 1.05 },
    direct: { like: /injoon|bongjin|gookmin|rocko|\bmale\b/i, pitch: 0.92, rate: 1.06, lone: 0.6 },
    analytic: { like: /hyunsu|injoon|eddy|reed|\bmale\b/i, pitch: 1, rate: 1, lone: 0.78 }
  };
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const soundOn = () => S.practice.sound !== false;
  let SAY = 0;
  let sayTimers = [];
  let lastLine = null;
  let mouthTimer = 0;

  function mouth(on) {
    clearTimeout(mouthTimer);
    const el = document.querySelector('.live-tile .is-shut');
    if (!el) return;
    if (!on) { el.style.opacity = 1; return; }
    if (calm()) { el.style.opacity = 0; return; }
    let open = false;
    const beat = () => {
      open = !open;
      el.style.opacity = open ? (Math.random() < 0.35 ? 0.5 : 0) : (Math.random() < 0.3 ? 0.5 : 1);
      mouthTimer = setTimeout(beat, !open && Math.random() < 0.14 ? 240 : 75 + Math.random() * 90);
    };
    beat();
  }

  function lips(track) {
    clearTimeout(mouthTimer);
    const el = document.querySelector('.live-tile .is-shut');
    if (!el) return;
    if (calm()) { el.style.opacity = 0; return; }
    const beat = () => {
      const v = track[Math.floor(PLAYER.currentTime * 20)];
      el.style.opacity = v === '2' ? 0 : v === '1' ? 0.5 : 1;
      mouthTimer = setTimeout(beat, 40);
    };
    beat();
  }
  function hush() {
    SAY++;
    sayTimers.forEach(clearTimeout);
    sayTimers = [];
    mouth(false);
    if (PLAYER) PLAYER.pause();
    if (TTS) TTS.cancel();
  }
  function cue(key) {
    const f = clipFile(key);
    if (PLAYER.getAttribute('src') !== f) PLAYER.src = f; else PLAYER.currentTime = 0;
    return PLAYER.play() || Promise.resolve();
  }

  function wakeVoice(key) {
    if (!soundOn()) return;
    if (PLAYER && CLIPS[key]) { cue(key).catch(() => {}); PLAYER.pause(); return; }
    if (!TTS) return;
    const u = new window.SpeechSynthesisUtterance(' ');
    u.volume = 0;
    TTS.speak(u);
  }
  function sayLine(text, done, key) {
    hush();
    const run = SAY;
    const later = (f, ms) => sayTimers.push(setTimeout(() => { if (run === SAY) f(); }, ms));
    const guess = Math.max(2600, text.length * 90);
    let mode = 'wait', over = false;
    const finish = () => { if (run !== SAY || over) return; over = true; mouth(false); later(done, 350); };
    const quiet = () => { mode = 'quiet'; mouth(true); later(finish, guess); };

    const speak = () => {
      if (!TTS) { quiet(); return; }
      const want = VOICE[S.practice.who];
      const ko = TTS.getVoices().filter((v) => /^ko/i.test(v.lang));
      const hit = ko.find((v) => want.like.test(v.name));
      const u = lastLine = new window.SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      if (hit || ko[0]) u.voice = hit || ko[0];
      u.rate = want.rate;
      u.pitch = hit ? want.pitch : want.lone;
      u.onstart = () => { if (run === SAY && mode === 'wait') { mode = 'voice'; mouth(true); } };
      u.onend = () => { if (run === SAY && mode !== 'quiet') finish(); };
      u.onerror = () => { if (run !== SAY || mode === 'quiet') return; if (mode === 'voice') finish(); else quiet(); };
      later(() => TTS.speak(u), 90);
      later(() => { if (mode === 'wait') { quiet(); TTS.cancel(); } }, 1600);
    };

    if (!soundOn()) { quiet(); return; }
    later(finish, guess * 2 + 9000);
    const clip = PLAYER && CLIPS[key];
    if (!clip || clip.q !== text) { speak(); return; }

    let missed = false;
    const miss = () => { if (run !== SAY || missed || mode !== 'wait') return; missed = true; PLAYER.pause(); speak(); };
    PLAYER.onplaying = () => { if (run === SAY && mode === 'wait' && !missed) { mode = 'voice'; lips(clip.m); } };
    PLAYER.onended = () => { if (run === SAY && !missed) finish(); };
    PLAYER.onerror = miss;
    later(() => cue(key).catch(miss), 90);
    later(miss, 4000);
  }
  function blinkLoop() {
    const el = document.querySelector('.live-tile .is-blink');
    if (!el || calm()) return;
    let t = 0;
    const open = () => { el.style.opacity = 0; t = setTimeout(close, 2400 + Math.random() * 3200); };
    const close = () => { el.style.opacity = 1; t = setTimeout(open, 130); };
    t = setTimeout(close, 1600);
    cleanup.push(() => clearTimeout(t));
  }
  const speaker = (on) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5l4.500 4v-13l-4.500 4z"></path>${on ? '<path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.700a7.500 7.500 0 0 1 0 10.600"></path>' : '<path d="M16 9.700l4.600 4.600M20.600 9.700L16 14.300"></path>'}</svg>`;
  function soundButton() {
    const b = document.querySelector('[data-act="live-sound"]');
    if (!b) return;
    b.innerHTML = speaker(soundOn());
    b.setAttribute('aria-label', soundOn() ? '면접관 소리 끄기' : '면접관 소리 켜기');
  }

  let SES = null;
  const newSession = (stage) => ({ stage, q: 0, phase: 'ask', started: Date.now(), said: '', cap: true, mute: false });
  function startSession(stage) {
    SES = newSession(stage);
    wakeVoice(clipKey());
    if (location.hash === '#/practice/session') render(); else location.hash = '#/practice/session';
  }
  const scriptFor = () => (SES.stage >= 3 ? D.practice.pressure : D.practice.script);
  const lineFor = () => {
    const q = scriptFor()[SES.q].q;
    const p = D.practice.interviewers.find((x) => x.id === S.practice.who);
    return q + (SES.q === 0 && SES.stage < 3 && p ? ' ' + p.lead : '');
  };
  const clipKey = () => `${S.practice.who}-${SES.stage >= 3 ? 'p' : 's'}${SES.q + 1}`;
  const CUES = [['시선', '편안해요', 1], ['표정', '부드러워요', 1], ['자세', '어깨 펴기', 0], ['말 속도', '조금 빨라요', 0]];
  const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  function vSession() {
    if (!SES) SES = newSession(1);
    const c = CAST[S.practice.who];
    const voice = S.practice.mode === 'voice';
    const mirror = voice
      ? `<div class="mirror is-off">${icon('mic')}<span>목소리만<br>듣고 있어요</span></div>`
      : `<div class="mirror" data-mirror><img src="${ME}" alt="거울처럼 비치는 내 모습"><span class="rec"><i></i>녹화 중</span></div>`;
    const cues = voice ? '' : isPaid()
      ? `<dl class="cues">${CUES.map((q) => `<div><dt>${q[0]}</dt><dd class="${q[2] ? 'ok' : 'fix'}">${q[1]}</dd></div>`).join('')}</dl>`
      : `<a class="cue-lock" href="#/plus">${icon('lock')}<span>시선·자세 코칭은 FIT 플러스에서</span></a>`;
    return {
      flow: true, live: true, title: '실전 면접',
      html: `<section class="live">
          <header class="live-top"><span class="live-chip"><i></i>실전 <b class="num" data-timer>0:00</b></span><span class="live-left num"><span data-left>${S.practice.minutes}:00</span> 남음</span><button type="button" class="live-pill is-icon" data-act="live-sound">${speaker(soundOn())}</button><button type="button" class="live-pill" data-act="live-cap" aria-pressed="true">자막 켬</button></header>
          <div class="live-tile"><img class="is-talk" src="${c.talk}" alt="AI 면접관 ${c.name}"><img class="is-shut" src="${c.shut}" alt=""><img class="is-hear" src="${c.hear}" alt=""><img class="is-blink" src="${c.blink}" alt=""><div class="live-label"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><h1>${c.name} <span>AI ${c.role}</span></h1><p class="live-turn" data-turn aria-live="polite"></p></div></div></div>
          <aside class="live-side">${mirror}${cues}</aside>
          <div class="live-cap" data-cap><span class="live-tag" data-tag></span><p class="live-q" data-q></p><p class="live-a" data-a hidden></p></div>
          <div class="live-ctrl">
            <button type="button" class="live-round" data-act="live-mute" aria-pressed="false" aria-label="마이크 끄기">${icon('mic')}</button>
            <button type="button" class="live-round" data-act="live-repeat" aria-label="질문 다시 듣기">${icon('refresh')}</button>
            <button type="button" class="live-main" data-act="live-next">답변 시작하기</button>
            <button type="button" class="live-round is-end" data-act="live-end" aria-label="면접 끝내고 디브리핑 보기">${icon('close')}</button>
          </div>
          <p class="live-note">예시 화면 · 사람과 목소리는 모두 AI로 만들었어요</p>
        </section>`,
      after() {
        const tick = () => {
          if (!SES) return;
          const s = Math.floor((Date.now() - SES.started) / 1000);
          const a = document.querySelector('[data-timer]'), b = document.querySelector('[data-left]');
          if (a) a.textContent = mmss(s);
          if (b) b.textContent = mmss(Math.max(0, S.practice.minutes * 60 - s));
        };
        tick();
        const iv = setInterval(tick, 1000);
        cleanup.push(() => clearInterval(iv), hush);
        soundButton();
        blinkLoop();
        liveAsk();
      }
    };
  }
  function liveDraw() {
    const root = document.querySelector('.live');
    if (!root || !SES) return;
    const q = scriptFor()[SES.q];
    const ph = SES.phase;
    root.dataset.phase = ph;
    root.querySelector('[data-turn]').textContent = ph === 'ask' ? '말하고 있어요' : ph === 'turn' ? NAME + ' 님 차례예요' : '듣고 있어요';
    const cap = root.querySelector('[data-cap]');
    cap.hidden = !SES.cap;
    root.querySelector('[data-tag]').textContent = q.tag;
    root.querySelector('[data-q]').textContent = lineFor();
    const a = root.querySelector('[data-a]');
    a.hidden = ph !== 'answer';
    a.textContent = SES.said;
    cap.scrollTop = ph === 'answer' ? cap.scrollHeight : 0;
    cap.classList.toggle('is-scrolled', cap.scrollTop > 2);
    root.querySelector('.live-main').textContent = ph === 'answer' ? '답변 마치기' : '답변 시작하기';
  }
  function liveAsk() {
    SES.phase = 'ask';
    SES.said = '';
    liveDraw();
    sayLine(lineFor(), () => { if (SES && SES.phase === 'ask') { SES.phase = 'turn'; liveDraw(); } }, clipKey());
  }
  function liveAnswer() {
    hush();
    SES.phase = 'answer';
    const text = scriptFor()[SES.q].sample;
    let i = 0;
    clearInterval(SES.iv);
    SES.iv = setInterval(() => {
      i += 2;
      SES.said = text.slice(0, i);
      liveDraw();
      if (i >= text.length) clearInterval(SES.iv);
    }, 55);
    const iv = SES.iv;
    cleanup.push(() => clearInterval(iv));
    liveDraw();
  }
  function liveEnd() {
    hush();
    clearInterval(SES.iv);
    S.practice.done = Math.max(S.practice.done, SES.stage >= 3 ? 4 : 2);
    S.practice.result = { stage: SES.stage };
    SES = null;
    save();
    location.hash = '#/practice/result';
  }

  let REC = { sec: 0, done: false };
  function recPanel() {
    if (REC.done) {
      return `<div class="recv-score">${ring(82, 84)}<div><h2>잘 들리고, 잘 보였어요</h2><p>내용 84 · 말하기 78 · 보이는 모습 84</p></div></div>
        <dl class="recv-fb"><div><dt class="ok">잘한 점</dt><dd>내가 맡은 일과 결과를 숫자로 말했어요.</dd></div><div><dt>고칠 점</dt><dd>포기한 선택지와 이유를 한 문장 더해 보세요.</dd></div><div><dt>자세</dt><dd>답이 길어질 때 어깨가 앞으로 나왔어요.</dd></div></dl>
        <div class="btn-row"><button class="btn" type="button" data-act="rec-again" style="flex:1">다시 녹화</button><button class="btn btn-primary" type="button" data-act="rec-again" style="flex:1.3">다음 질문</button></div>`;
    }
    return `<div class="row-between"><span class="live-chip"><i></i><b class="num" data-rec-time>${mmss(REC.sec)}</b> / 2:00</span><span class="recv-hint">점선 안에 얼굴을 맞춰요</span></div>
      <div class="recv-tips"><span>결론 먼저</span><span>숫자 하나</span><span>3초 눈맞춤</span></div>
      <button class="recv-stop" type="button" data-act="rec-stop" aria-label="녹화 마치기"><i></i></button>`;
  }
  function vRecord() {
    REC = { sec: 0, done: false };
    return {
      flow: true, live: true, title: '질문 하나씩 녹화',
      html: `<section class="recv"><img class="recv-me" src="${ME}" alt="카메라에 비친 내 모습">
          <svg class="recv-guide" viewBox="0 0 390 600" aria-hidden="true"><path d="M46 600V200a149 149 0 0 1 298 0v400" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"></path></svg>
          <div class="recv-top"><a class="recv-x" href="#/practice" aria-label="그만두기">${icon('close')}</a><span class="recv-bar"><i class="on"></i><i class="on"></i><i></i><i></i><i></i></span></div>
          <div class="recv-q"><span>질문 2 / 5</span><h1>마감이 빠듯한 일을 팀과 함께 해낸 경험을 들려주세요.</h1></div>
          <div class="recv-panel" data-rec>${recPanel()}</div></section>`,
      after() {
        const iv = setInterval(() => {
          if (REC.done) return;
          REC.sec = Math.min(120, REC.sec + 1);
          const t = document.querySelector('[data-rec-time]');
          if (t) t.textContent = mmss(REC.sec);
        }, 1000);
        cleanup.push(() => clearInterval(iv));
      }
    };
  }
  function recSet(done) {
    REC = { sec: 0, done };
    const p = document.querySelector('[data-rec]');
    if (p) { p.innerHTML = recPanel(); p.classList.toggle('is-done', done); }
  }

  function vResult() {
    if (!S.practice.result) S.practice.result = { stage: 1 };
    const who = S.practice.who;
    const moments = [['1:12', '비용을 30% 낮췄다고 숫자로 답했어요', 1], ['3:40', '생각하는 동안 시선이 아래로 내려갔어요', 0], ['8:05', '웃으며 감사 인사로 마쳤어요', 1]];
    const tiles = (list) => `<dl class="deb-tiles">${list.map((t) => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd><span>${t[2]}</span></div>`).join('')}</dl>`;
    const panels = [
      ['voice', '말하기', tiles([['말 속도', '분당 310음절', '지난번 342음절'], ['답하기 전', '2.1초', '지난번 0.8초'], ['군더더기 말', '"음" 7번', '지난번 15번'], ['내가 말한 시간', '62%', '지난번 71%']])],
      ['body', '화면 속 모습', tiles([['시선', '78%', '카메라를 본 시간'], ['표정', '부드러움', '웃은 순간 9번'], ['자세', '어깨 말림 4번', '답이 길어질 때'], ['옷차림', '오늘의 한 벌', '추천대로 입었어요']])],
      ['words', '답변 다듬기', `<div class="deb-words"><div><b>내 답변</b><p>광고 소재를 여러 개 테스트해서 비용을 30% 정도 낮췄던 것 같아요.</p></div><div><b class="to">이렇게 말해 보세요</b><p>매주 소재 12개를 시험해 잘되는 3개에 예산을 모으기로 했습니다. 그 결정으로 비용을 30% 낮췄습니다.</p></div></div>`]
    ];
    const tabs = `<section class="card pad-lg"><div class="seg" role="tablist" aria-label="자세히 보기">${panels.map((p, i) => `<button type="button" role="tab" id="tb-${p[0]}" aria-controls="tp-${p[0]}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-act="tab" data-tab="${p[0]}">${p[1]}</button>`).join('')}</div>${panels.map((p, i) => `<div role="tabpanel" id="tp-${p[0]}" aria-labelledby="tb-${p[0]}" style="padding-top:18px" ${i ? 'hidden' : ''}>${p[2]}</div>`).join('')}</section>`;
    return {
      tab: 'practice', back: '#/practice', backLabel: '연습하기', title: '디브리핑',
      html: `<div class="page-head"><h1>디브리핑</h1><p>12월 10일 · ${CAST[who].name} ${josa(CAST[who].role, '과', '와')} ${S.practice.minutes}분</p></div>
        <div class="cols" style="margin-top:12px">
          <div class="stack" style="gap:18px">
            <section class="deb-hero">${ring(84, 120, true)}<div><span class="deb-verdict">면접 볼 준비 완료</span><strong>또렷하고 믿음직했어요</strong><span>지난 연습보다 10점 올랐어요</span></div></section>
            <div class="deb-quote">${face(who, 'face-s')}<p>성과를 숫자로 말해서 믿음이 갔어요. 첫 문장만 한 박자 쉬고 시작해 보세요. <span class="example-note">AI 예시 문장</span></p></div>
            <section class="card pad-lg stack" style="gap:16px"><div><h2 style="font-size:19px">면접관 눈에 비친 나</h2><p class="small muted">외모 점수가 아니라 준비와 태도를 재는 눈금이에요</p></div>${U.ruler([{ name: 'Appearance', note: '옷차림 · 화면 구도', value: 86 }, { name: 'Attitude', note: '시선 · 자세 · 말하기', value: 79 }, { name: 'Affect', note: '표정 · 편안함', value: 88 }], { sub: '이번 연습' })}</section>
          </div>
          <div class="stack" style="gap:18px">
            <section class="card pad-lg"><h2 style="font-size:19px;margin-bottom:6px">다시 볼 순간</h2><ul class="moments">${moments.map((m) => `<li><b class="num">${m[0]}</b><span>${m[1]}</span><em class="badge ${m[2] ? 'badge-ok' : 'badge-warn'}">${m[2] ? '좋았어요' : '고쳐요'}</em></li>`).join('')}</ul></section>
            ${isPaid() ? tabs : lockable(tabs, '자세한 분석은 FIT 플러스', '말 속도·군더더기 말·시선·자세까지 숫자로 봐요.')}
            <section><h2 style="font-size:19px;margin-bottom:10px">다음에 이 세 가지만</h2><ol class="fixes"><li>첫 문장 뒤에 한 박자 쉬기</li><li>답 끝에 결론을 한 번 더 말하기</li><li>마지막 3초는 눈을 보며 마치기</li></ol></section>
            <div class="btn-row"><button class="btn btn-primary" type="button" data-act="stage" data-n="3">압박 면접 이어서</button><button class="btn" type="button" data-act="stage" data-n="1">한 번 더 연습</button><a class="btn" href="#/level">내 레벨 보기</a></div>
          </div>
        </div>`
    };
  }

  function vLevel() {
    const tones = ['#F4C8BB', '#EDA994', '#E4876F', '#D8634A', '#BE412B', '#8C2318'];
    const bars = Array.from({ length: 10 }, (_, i) => `<li class="${i === 5 ? 'is-now' : i > 5 ? 'is-locked' : ''}"><span style="height:${28 + i * 8}px;${i < 6 ? 'background:' + tones[i] : ''}">${i > 5 ? icon('lock') : ''}</span><b class="num">${i + 1}</b></li>`).join('');
    const radar = `<svg class="radar" viewBox="0 0 350 218" role="img" aria-label="첫인상 84, 시선 78, 말하기 70, 자세 68, 표정 76"><polygon points="175,38 251.1,93.3 222,182.7 128,182.7 98.9,93.3" fill="#fff" stroke="#D8CDC0" stroke-width="1.5"></polygon><polygon points="175,78 213,105.6 198.5,150.4 151.5,150.4 137,105.6" fill="none" stroke="#E5DCD0" stroke-width="1.5"></polygon><polygon points="175,50.8 234.3,98.7 207.9,163.3 143,162 117.2,99.2" fill="#D63A22" fill-opacity=".16" stroke="#C9341D" stroke-width="2.6" stroke-linejoin="round"></polygon><circle cx="143" cy="162" r="5.5" fill="#C9341D"></circle><text x="175" y="24" text-anchor="middle">첫인상 <tspan>84</tspan></text><text x="260" y="93">시선 <tspan>78</tspan></text><text x="232" y="206" text-anchor="middle">말하기 <tspan>70</tspan></text><text x="118" y="206" text-anchor="middle" class="low">자세 <tspan>68</tspan></text><text x="90" y="93" text-anchor="end">표정 <tspan>76</tspan></text></svg>`;
    return {
      tab: 'practice', back: '#/practice', backLabel: '연습하기', title: '나의 FIT 레벨',
      html: `<div class="page-head"><h1>나의 FIT 레벨</h1><p>중요한 자리에서 보이는 다섯 가지를 재요.</p></div>
        <div class="cols" style="margin-top:12px">
          <div class="stack" style="gap:18px">
            <section class="lv-hero"><div class="row-between"><div><span>지금 나는</span><strong>또렷한 인상</strong></div><span class="lv-seal"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${PINK}" fill="#FAF1EC"></polygon></svg><b>6</b></span></div><div class="lv-bar"><i></i></div><div class="row-between wrap" style="gap:4px 12px"><span>평균 75점, 레벨 7까지 5점</span><b>첫 진단보다 +17</b></div></section>
            <section class="card pad-lg"><h2 style="font-size:19px;margin-bottom:14px">레벨 열기</h2><ol class="lv-steps">${bars}</ol></section>
          </div>
          <div class="stack" style="gap:18px">
            <section class="card pad-lg"><h2 style="font-size:19px">다섯 가지 인상</h2>${radar}<p class="small muted">가장 먼저 키울 곳은 <b style="color:var(--deep)">자세</b>예요.</p></section>
            <a class="btn btn-primary btn-block" href="#/practice/record">자세부터 3분 연습하기</a>
          </div>
        </div>`
    };
  }

  const IMG = 'assets/img/';
  const ITEMS = [
    ['blouse', '레드 블라우스', '상의', 'warm'], ['knit', '브릭 니트', '상의', 'warm'], ['silk', '실크 블라우스', '상의', 'warm neutral'], ['shirt', '흰 셔츠', '상의', 'cool'],
    ['wine', '버건디 블라우스', '상의', 'cool'], ['rose', '로즈우드 블라우스', '상의', 'neutral'],
    ['blazer', '네이비 재킷', '겉옷', 'cool neutral'], ['coat', '카멜 코트', '겉옷', 'warm'], ['cardigan', '올리브 카디건', '겉옷', 'warm'], ['charcoal', '차콜 재킷', '겉옷', 'cool'],
    ['ivory', '아이보리 슬랙스', '하의', 'warm neutral'], ['navy', '네이비 슬랙스', '하의', 'cool neutral'], ['skirt', '초콜릿 스커트', '하의', 'warm'], ['gray', '그레이 슬랙스', '하의', 'cool neutral'],
    ['loafer', '블랙 로퍼', '신발', ''], ['boots', '브라운 앵클부츠', '신발', 'warm']
  ];
  const ITEM = ITEMS.reduce((m, x) => { m[x[0]] = x[1]; return m; }, {});
  const TONE_LOOK = {
    warm: { name: '레드 블라우스에 네이비 재킷', photos: ['look-meeting', 'look-lunch', 'look-evening'], items: ['blouse', 'blazer', 'ivory', 'loafer'], color: '노란 기가 도는 레드라 얼굴빛이 환해요' },
    cool: { name: '버건디 블라우스에 차콜 재킷', photos: ['look-cool-1', 'look-cool-2', 'look-cool-3'], items: ['wine', 'charcoal', 'gray', 'loafer'], color: '푸른 기가 도는 레드라 얼굴빛이 맑아 보여요' },
    neutral: { name: '로즈우드 블라우스에 네이비 재킷', photos: ['look-neutral-1', 'look-neutral-2', 'look-neutral-3'], items: ['rose', 'blazer', 'ivory', 'loafer'], color: '한 톤 가라앉은 레드라 편안해 보여요' }
  };
  const SPOT_SAY = ['회의에선 재킷 단추를 잠가 단정하게', '점심엔 재킷을 열어 부드럽게', '저녁엔 재킷을 벗고 편안하게'];
  const thumb = (it) => `<span class="thumb"><img src="${IMG}item-${it}.jpg" alt="${ITEM[it]}"></span>`;

  function lookOf(kind, tone) {
    const p = TONE_LOOK[tone].photos;
    const byKind = { '면접': 'look-interview', '회의': p[0], '회의·발표': p[0], '거래처': p[1], '거래처 미팅': p[1], '소개팅·데이트': tone === 'warm' ? 'look-knit' : p[2] };
    return IMG + (byKind[kind] || p[2]) + '.jpg';
  }

  function looksFor(tone) {
    const t = TONE_LOOK[tone];
    const list = [{ key: 'today', name: '행운의 색으로 세 자리를 한 벌에', say: '회의에선 단추를 잠그고, 점심엔 열고, 저녁 모임에선 재킷을 벗으면 돼요.', photo: t.photos[0], items: t.items, color: t.color, place: '회의, 거래처 점심, 저녁 모임', weather: '밖에선 코트를 걸쳐요' }];
    if (tone === 'warm') {
      list.push({ key: 'casual', name: '브릭 니트로 포근하게', say: '힘을 뺀 자리엔 니트가 편해요. 얼굴 가까이 브릭 레드만 두면 심심하지 않아요.', photo: 'look-knit', items: ['knit', 'navy', 'loafer', 'coat'], color: '가을 딥에 잘 받는 브릭 레드', place: '편한 회의, 친구 모임', weather: '니트 한 겹이면 실내에서 딱 좋아요' });
      list.push({ key: 'date', name: '카멜 코트로 부드럽게', say: '처음 만나는 자리엔 부드러운 색이 좋아요. 카멜과 아이보리가 얼굴빛을 환하게 받쳐 줘요.', photo: 'look-coat', items: ['coat', 'silk', 'skirt', 'boots'], color: '카멜과 초콜릿은 내 색 중의 내 색', place: '소개팅, 전시, 저녁 약속', weather: '바깥에 오래 있어도 따뜻해요' });
    } else {
      list.push({ key: 'casual', name: '재킷을 벗고 편안하게', say: '블라우스 하나로도 충분해요. 재킷은 팔에 걸쳐 두면 언제든 다시 갖춰 입을 수 있어요.', photo: t.photos[2], items: t.items, color: t.color, place: '친구 모임, 소개팅, 저녁 약속', weather: '밖에선 코트를 걸쳐요' });
    }
    list.push({ key: 'interview', name: '면접 날엔 네이비 셋업', say: '단정함이 먼저인 자리예요. 네이비 셋업에 흰 셔츠, 포인트는 작은 귀걸이 하나면 충분해요.', photo: 'look-interview', items: ['shirt', 'blazer', 'navy', 'loafer'], color: '얼굴 가까이 흰 셔츠로 또렷하게', place: '14일 2차 면접, 발표', weather: '면접장에선 코트를 벗고 들어가요' });
    return list;
  }

  const ASK_CHIPS = [['오늘 세 자리', 'today'], ['편한 모임', 'casual'], ['소개팅', 'date'], ['2차 면접', 'interview']];
  const ASK_WORDS = [
    [/면접|발표|피티|pt/i, 'interview'],
    [/소개팅|데이트|전시|기념일|결혼식|하객|상견례|부모님/, 'date'],
    [/친구|동기|동창|모임|편하|편한|주말|카페|여행|나들이|회식/, 'casual']
  ];
  function pickLook(key) {
    const list = looksFor(result().tone);
    let i = list.findIndex((k) => k.key === key);
    if (i < 0) i = list.findIndex((k) => k.key === 'casual');
    S.look = i;
    save();
    render();
    U.toast(list[i].name + ', 어때요?');
  }
  function askLook(text) {
    const hit = ASK_WORDS.find((w) => w[0].test(text));
    S.ask = text;
    pickLook(hit ? hit[1] : 'today');
  }

  function lookCard(r) {
    const t = TONE_LOOK[r.tone];
    const spot = S.spot || 0;
    const seg = D.events.map((ev, i) => `<button type="button" aria-pressed="${i === spot}" data-act="spot" data-v="${i}">${ev.time} ${esc(ev.kind === '거래처' ? '점심' : ev.kind)}</button>`).join('');
    return `<article class="card lookc" style="order:1">
        <div class="lookc-t"><h2>오늘은 이 한 벌로 세 자리</h2><p><b>오늘의 운세</b> ${esc(D.fortune.line)}</p></div>
        <div class="seg lookc-seg" role="group" aria-label="자리 고르기">${seg}</div>
        <div class="lookc-body"><img class="lookc-photo" data-look src="${IMG}${t.photos[spot]}.jpg" alt="${esc(josa(t.name, '을', '를'))} 입은 모습"><div class="lookc-items">${t.items.map(thumb).join('')}</div></div>
        <div><p class="lookc-say" data-look-say>${SPOT_SAY[spot]}</p>
        <p class="lookc-luck"><i style="background:${esc(D.fortune.byTone[r.tone].hex)}"></i>행운의 색 ${esc(josa(D.fortune.color, '을', '를'))} 내 ${esc(r.pal.label)}에 맞춰 골랐어요</p></div>
        <div class="btn-row"><a class="btn btn-primary btn-sm" href="#/look">${icon('spark')}코디 AI에게 묻기</a><a class="btn btn-sm" href="#/closet">${icon('hanger')}내 옷장</a></div>
        <p class="tiny muted">운세는 재미로 봐 주세요 · 사진은 AI로 만든 가상 인물이에요</p>
      </article>`;
  }

  function vLook() {
    const r = result();
    const list = looksFor(r.tone);
    const n = list.length;
    const i = ((S.look || 0) % n + n) % n;
    const k = list[i];
    const on = S.worn === k.photo;
    const chips = ASK_CHIPS.filter((c) => list.some((x) => x.key === c[1])).map((c) => `<button class="chip" type="button" aria-pressed="${k.key === c[1]}" data-act="look-chip" data-v="${c[1]}">${c[0]}</button>`).join('');
    return {
      tab: 'today', back: '#/today', backLabel: '오늘', title: '입어 보기',
      html: `<div class="page-head"><h1>입어 보기</h1></div>
        <div class="fit">
          <div class="fit-ask">
            <div class="ask">${icon('spark')}<input id="ask" type="text" placeholder="코디 AI에게 물어보세요" aria-label="코디 AI에게 물어보기. 예: 소개팅에 뭐 입지?" autocomplete="off" enterkeyhint="send" value="${esc(S.ask || '')}"><button class="ask-go" type="button" data-act="look-ask" aria-label="물어보기">${icon('arrow')}</button></div>
            <div class="chips fit-chips" role="group" aria-label="어디에 입을까요">${chips}</div>
          </div>
          <div class="fit-stage">
            <button class="fit-go is-prev" type="button" data-act="look-go" data-v="-1" aria-label="이전 코디">${icon('back')}</button>
            <div class="fit-photo"><img src="${IMG}${k.photo}.jpg" alt="${esc(k.name)}"><span class="fit-n num">${i + 1} / ${n}</span></div>
            <button class="fit-go is-next" type="button" data-act="look-go" data-v="1" aria-label="다음 코디">${icon('chevron')}</button>
          </div>
          <div class="fit-info">
            <div class="fit-say"><h2>${esc(k.name)}</h2><p>${esc(k.say)} ${exampleNote('AI 예시')}</p></div>
            <div class="thumbs">${k.items.map(thumb).join('')}</div>
            <dl class="fit-why"><div><dt>내 색</dt><dd>${esc(k.color)}</dd></div><div><dt>어울려요</dt><dd>${esc(k.place)}</dd></div><div><dt>날씨 ${D.today.temp}°</dt><dd>${esc(k.weather)}</dd></div></dl>
            <button class="btn btn-block ${on ? 'btn-ok' : 'btn-primary'}" type="button" data-act="look-wear" data-v="${k.photo}">${on ? icon('check') + '오늘의 코디로 정했어요' : '오늘 이걸로 입을게요'}</button>
            <a class="link" href="#/closet" style="justify-self:center">내 옷장에서 바꾸기 ${icon('chevron')}</a>
            <p class="tiny muted" style="text-align:center">사진은 AI로 만든 가상 인물이에요. 실제 서비스에서는 내 사진과 내 옷으로 보여 드려요.</p>
          </div>
        </div>`
    };
  }

  let closetKind = '전체';
  function closetGrid() {
    const tone = result().tone;
    return ITEMS.filter((x) => closetKind === '전체' || x[2] === closetKind).map((x) => `<li><img src="${IMG}item-${x[0]}.jpg" alt=""><span>${x[3].includes(tone) ? '<i role="img" aria-label="내 색"></i>' : ''}${x[1]}</span></li>`).join('');
  }
  function vCloset() {
    closetKind = '전체';
    return {
      tab: 'today', back: '#/look', backLabel: '입어 보기', title: '내 옷장',
      html: `<div class="page-head"><h1>내 옷장</h1><p>옷 ${ITEMS.length}벌로 매일 코디를 짜 드려요.</p></div>
        <button class="closet-add" type="button" data-act="closet-add"><span>${icon('camera')}</span><span><strong>옷 사진 찍어 넣기</strong><em>찍기만 하면 옷만 오려서 정리해 드려요</em></span></button>
        <div class="chips" style="margin:14px 0" role="group" aria-label="옷 종류">${['전체', '상의', '겉옷', '하의', '신발'].map((k) => `<button class="chip" type="button" aria-pressed="${k === closetKind}" data-act="closet-kind" data-v="${k}">${k}</button>`).join('')}</div>
        <ul class="closet" data-closet>${closetGrid()}</ul>
        <p class="small muted closet-key"><i></i>내 퍼스널 컬러에 잘 받는 옷이에요</p>`
    };
  }

  function vClass() {
    const C = D.classes;
    const student = S.plan === 'student'
      ? `<div class="qr-banner" style="margin-top:12px">${icon('qr')}<div><strong>${esc(D.qr.lecture)} 수강생</strong>FIT 플러스 체험 ${D.qr.trialDays}일 남았어요 · 코드 ${esc(D.qr.code)}</div></div>` : '';
    const cards = C.review.cards.map((c, i) => `<article class="card review-card"><span class="n">${i + 1} / ${C.review.cards.length}</span><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p></article>`).join('');
    const modules = C.route.map((m, i) => `<li><button class="module" type="button" data-act="lesson" data-title="${esc(m.title)}"><span class="route-n">${i + 1}</span><span><strong style="display:block;letter-spacing:-0.02em">${esc(m.title)}</strong><span class="small muted">${esc(m.lesson)} · ${m.min}분</span></span><span class="play">${icon('play')}</span></button></li>`).join('');
    const threeA = C.threeA.map((a) => `<button class="card a-card" type="button" data-act="lesson" data-title="${esc(a.title)}" style="text-align:left"><span class="eyebrow">${esc(a.a)}</span><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></button>`).join('');
    const programs = D.consulting.map((p) => `<article class="card program"><h3>${esc(p.name)}</h3><span class="kr">${esc(p.kr)}</span><p>${esc(p.desc)}</p><span class="tiny muted">${esc(p.format)}</span><button class="btn btn-sm" type="button" data-act="consult" data-id="${p.id}" style="justify-self:start;margin-top:4px">상담 신청</button></article>`).join('');
    return {
      tab: 'class', title: '클래스',
      html: `<div class="page-head"><h1>클래스</h1><p>황정선 아카데미 강의를 앱에서 이어 가요.</p></div>
        ${student}
        <section class="section"><div class="section-head"><h2>${esc(C.review.title)}</h2>${exampleNote('예시 카드 · 원장님 감수 전')}</div><div class="scroller" tabindex="0" aria-label="강의 복습 카드">${cards}</div></section>
        <section class="section"><div class="card pad"><label class="check-row" style="border:0"><input type="checkbox" data-change="task" ${S.task ? 'checked' : ''}><span class="check-box">${icon('check')}</span><span class="check-text"><span class="eyebrow" style="display:block">오늘의 과제</span>${esc(C.task)}</span></label></div></section>
        <div class="cols section" style="margin-top:28px">
          <section><div class="section-head"><h2>강의 루트</h2><span class="tiny muted">누구를 → 무슨 이야기 → 공간 → 하루 스케줄</span></div><ol class="module-list">${modules}</ol></section>
          <section><div class="section-head"><h2>3A 클래스</h2></div><div class="a-grid" style="grid-template-columns:1fr 1fr">${threeA}</div></section>
        </div>
        <section class="section"><div class="section-head"><h2>컨설팅 프로그램</h2><a class="link" href="#/report">내 리포트 보기 ${icon('chevron')}</a></div><div class="cols cols-3">${programs}</div></section>`
    };
  }

  function vMy() {
    const r = result();
    const sw = (on) => on ? 'checked' : '';
    const studentRow = S.plan === 'student'
      ? `<div class="list-row"><div><strong>${esc(D.qr.code)} 등록됨</strong><small>${esc(D.qr.lecture)} · 체험 ${D.qr.trialDays}일 남음</small></div><span class="badge badge-ok">수강생</span></div>`
      : `<div class="list-row"><div><strong>수강생 코드</strong><small>강의장에서 받은 코드를 넣으면 체험이 열려요</small></div><button class="btn btn-sm" type="button" data-act="set-plan" data-plan="student">${esc(D.qr.code)} 넣기</button></div>`;
    return {
      title: '마이', back: '#/today', backLabel: '오늘',
      html: `<div class="page-head"><h1>마이</h1></div>
        <div class="cols" style="margin-top:12px">
          <div>
            <section class="card profile"><span class="avatar" aria-hidden="true"><img src="${ME}" alt=""></span><div><strong style="font-size:18px;letter-spacing:-0.03em">${esc(D.persona.name)}</strong><div class="small muted">${esc(D.persona.job)} · ${esc(D.persona.goal)}</div><div class="row wrap" style="gap:6px;margin-top:6px"><span class="badge badge-deep">${esc(r.pal.label)}</span><span class="badge">${esc(PLAN_LABEL[S.plan])}</span></div></div></section>
            <p class="group-label">나의 리포트</p>
            <div class="card list-group">
              <a class="list-row" href="#/report"><div><strong>퍼스널 진단 리포트</strong><small>READ ME · ${esc(S.diagDate)}</small></div>${icon('chevron')}</a>
              <a class="list-row" href="#/diagnosis"><div><strong>다시 진단하기</strong><small>4주 플랜이 끝나는 1월 7일을 권해요</small></div>${icon('chevron')}</a>
            </div>
            <p class="group-label">구독</p>
            <div class="card list-group"><a class="list-row" href="#/plus"><div><strong>${esc(PLAN_LABEL[S.plan])}</strong><small>무료 · FIT 플러스 · 이용권 비교</small></div>${icon('chevron')}</a></div>
          </div>
          <div>
            <p class="group-label" style="margin-top:0">캘린더</p>
            <div class="card list-group">
              <div class="list-row"><div><strong>Google 캘린더</strong><small>연결됨 · 오늘 일정 3건을 읽었어요</small></div><span class="badge badge-ok">${icon('check')} 연결됨</span></div>
              <div class="list-row"><div><strong>Apple 캘린더</strong><small>iOS 앱에서 바로 연결 · 웹은 구독 주소(iCal)</small></div><span class="badge">앱에서 연결</span></div>
            </div>
            <p class="group-label">알림</p>
            <div class="card list-group">
              <div class="setting-row"><div><strong>아침 7:30 오늘의 핏</strong><div class="small muted">운세 · 행운 색 · 오늘의 한 벌</div></div><label class="switch"><input type="checkbox" data-change="alarm" data-k="morning" aria-label="아침 알림" ${sw(S.alarms.morning)}><span></span></label></div>
              <div class="setting-row"><div><strong>일정 30분 전 응원</strong><div class="small muted">준비한 일정마다</div></div><label class="switch"><input type="checkbox" data-change="alarm" data-k="cheer" aria-label="응원 알림" ${sw(S.alarms.cheer)}><span></span></label></div>
              <div class="setting-row"><div><strong>일정 끝나고 회고</strong><div class="small muted">한 시간 뒤 "어땠나요?"</div></div><label class="switch"><input type="checkbox" data-change="alarm" data-k="retro" aria-label="회고 알림" ${sw(S.alarms.retro)}><span></span></label></div>
            </div>
            <p class="group-label">수강생</p>
            <div class="card list-group">${studentRow}</div>
            <p class="group-label">예시 화면 설정</p>
            <div class="card pad stack" style="gap:12px">
              <div class="row-between wrap"><strong>체험 상태</strong><div class="seg" role="group" aria-label="체험 상태">${['free', 'plus', 'student'].map((p) => `<button type="button" aria-pressed="${S.plan === p}" data-act="set-plan" data-plan="${p}">${PLAN_LABEL[p]}</button>`).join('')}</div></div>
              <button class="btn btn-sm" type="button" data-act="reset">${icon('refresh')} 처음부터 다시 보기</button>
            </div>
          </div>
        </div>`
    };
  }

  function vPlus() {
    const cards = D.plans.map((p) => `<article class="card plan-card${S.plan === p.id ? ' is-current' : ''}${p.id === 'plus' ? ' is-plus' : ''}">
        <div class="row-between"><h3>${esc(p.name)}</h3>${S.plan === p.id ? '<span class="badge badge-deep">지금 이용 중</span>' : ''}</div>
        <span class="price">${esc(p.price)}</span>
        <ul>${p.items.map((i) => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}</ul>
      </article>`).join('');
    return {
      title: 'FIT 플러스', back: '#/my', backLabel: '마이',
      html: `<div class="page-head"><span class="eyebrow">FIT 플러스</span><h1>황정선 기준으로 더 자세히</h1><p>앞 단계는 무료로 써 보고, 더 깊은 코칭이 필요할 때 구독해요.</p></div>
        <div class="cols" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${cards}</div>
        <div class="stack" style="margin-top:18px;max-width:480px">
          ${isPaid() ? `<button class="btn" type="button" data-act="set-plan" data-plan="free">무료 상태로 돌아가기 (예시)</button>` : '<button class="btn btn-primary btn-block" type="button" data-act="plus-start">FIT 플러스 시작하기</button>'}
          <p class="tiny muted">예시 화면에서는 결제 없이 바로 열려요. 가격과 결제 방식은 협의 중이에요 — 웹은 카드 결제, 앱은 스토어 결제로 나뉘어요.</p>
        </div>`
    };
  }

  function vConsult() {
    const r = result();
    if (S.consult) {
      const p = D.consulting.find((c) => c.id === S.consult.program);
      return {
        title: '상담 신청', back: '#/report', backLabel: '리포트',
        html: `<section class="card done-state" style="margin-top:18px"><span class="ok-ic">${icon('check')}</span><h1 style="font-size:22px">상담 신청을 보냈어요 (예시)</h1>
            <p class="muted">${esc(p.name)} · 퍼스널 진단 리포트 첨부<br>원장님 팀이 리포트를 먼저 읽고 ${esc(S.consult.time)}에 ${esc(ro(S.consult.contact))} 연락드려요.</p>
            <div class="btn-row" style="justify-content:center"><a class="btn btn-primary btn-sm" href="#/today">오늘로</a><button class="btn btn-sm" type="button" data-act="consult-reset">다시 신청해 보기 (예시)</button></div>
            <p class="small muted">예시 화면이라 실제로 접수되지는 않았어요.</p></section>`
      };
    }
    const pick = S.consultPick || r.order[0];
    const progs = D.consulting.map((p) => `<button class="pick" type="button" role="radio" aria-checked="${pick === p.id}" data-act="consult-pick" data-v="${p.id}"><span class="dot"></span><span><strong>${esc(p.name)}</strong><span>${esc(p.kr)} · ${esc(p.format)}</span></span></button>`).join('');
    const chip = (group, list, sel) => list.map((v) => `<button class="chip" type="button" aria-pressed="${v === sel}" data-act="consult-opt" data-g="${group}" data-v="${esc(v)}">${esc(v)}</button>`).join('');
    return {
      title: '상담 신청', back: '#/report', backLabel: '리포트',
      html: `<div class="page-head"><span class="eyebrow">컨설팅 상담 신청</span><h1>리포트를 첨부해 상담을 신청해요</h1><p>원장님 팀이 진단 리포트를 먼저 읽고 연락드려요.</p></div>
        <div class="stack" style="gap:20px;margin-top:16px;max-width:640px">
          <section><div class="section-head"><h2>관심 프로그램</h2></div><div class="pick-list" role="radiogroup" aria-label="관심 프로그램">${progs}</div></section>
          <section><div class="section-head"><h2>첨부</h2></div>
            <div class="attach"><span class="doc-ic">${icon('doc')}</span><div><strong>퍼스널 진단 리포트</strong><div class="small muted">READ ME · ${esc(S.diagDate)} · ${esc(r.pal.label)} · 3A ${r.scores.app}·${r.scores.att}·${r.scores.aff}</div></div><span class="badge badge-ok">${icon('check')} 첨부됨</span></div></section>
          <section><div class="section-head"><h2>연락 방법</h2></div><div class="chips" data-group="contact">${chip('contact', ['카카오톡', '전화', '이메일'], '카카오톡')}</div></section>
          <section><div class="section-head"><h2>연락 받기 좋은 때</h2></div><div class="chips" data-group="time">${chip('time', ['평일 낮', '평일 저녁', '주말'], '평일 저녁')}</div></section>
          <div class="field"><label for="consult-msg">남길 말 (선택)</label><textarea class="textarea" id="consult-msg" placeholder="예: 이직 면접 전에 옷차림을 점검받고 싶어요."></textarea></div>
          <label class="check-row" style="border:0"><input type="checkbox" id="consult-agree"><span class="check-box">${icon('check')}</span><span class="small">상담을 위해 진단 리포트와 연락처를 황정선 아카데미에 보내는 데 동의해요</span></label>
          <button class="btn btn-primary btn-block" type="button" data-act="consult-submit">상담 신청 보내기</button>
          <p class="small muted" style="text-align:center">예시 화면이라 신청 내용이 실제로 보내지지 않아요.</p>
        </div>`
    };
  }

  const PH_IMG = 'assets/img/me.jpg';
  const PH_ITEMS = [
    ['표정', 'Affect', '좋아요', '입꼬리가 살짝 올라가 편안하고 따뜻한 인상이에요. 첫 인사에서는 미소를 2초 더 지켜 보세요.'],
    ['시선', 'Attitude', '좋아요', '카메라를 정면으로 바라봐 또렷해요. 대답을 시작할 때도 이 시선을 지키면 믿음직해 보여요.'],
    ['자세', 'Attitude', '조금만 더', '어깨 높이가 거의 같아 안정적이에요. 턱을 살짝 당기면 더 단정해 보여요.'],
    ['옷 색', 'Appearance', '좋아요', '테라코타 레드 블라우스가 웜 톤 얼굴빛을 환하게 해요. 네이비 재킷과의 대비도 좋아요.']
  ];
  const phPhoto = () => `<div class="ph-wrap"><img src="${PH_IMG}" alt="분석에 쓴 예시 사진 — AI로 만든 가상 인물">
      <svg class="ph-ov" viewBox="0 0 820 1230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <ellipse cx="428" cy="480" rx="158" ry="205" class="ph-face"></ellipse>
        <line x1="360" y1="440" x2="492" y2="440" class="ph-gaze"></line>
        <circle cx="360" cy="440" r="9" class="ph-dot"></circle><circle cx="492" cy="440" r="9" class="ph-dot"></circle>
        <path d="M380 588 Q428 612 476 588" class="ph-smile"></path>
        <line x1="70" y1="770" x2="750" y2="762" class="ph-shoulder"></line>
      </svg></div>`;
  function vPhoto() {
    return {
      tab: 'report', back: '#/report', backLabel: '리포트', title: '사진 한 장 인상 리포트',
      html: `<div class="page-head"><span class="eyebrow">1안 + 새 기능 · 예시</span><h1>사진 한 장 인상 리포트</h1><p>정면 사진 한 장으로 표정 · 시선 · 자세 · 옷 색을 봐 드려요. 외모 점수가 아니라 첫인상 코칭이에요.</p></div>
        <div class="cols" style="margin-top:12px">
          <div class="stack" style="gap:12px">${phPhoto()}
            <ul class="bullets small"><li>밝은 곳에서 정면으로, 어깨까지 보이게 찍어요</li><li>평소 표정 그대로면 돼요</li><li>예시에서는 예시 사진(AI로 만든 가상 인물)으로 분석해요</li></ul>
          </div>
          <div class="stack" style="gap:12px">
            <label class="check-row ph-consent"><input type="checkbox" id="ph-consent"><span class="check-box">${icon('check')}</span><span>얼굴 사진을 인상 분석에만 쓰는 것에 동의해요. 사진은 분석 뒤 바로 지워요.</span></label>
            <p class="small ph-msg" id="ph-msg" role="status" aria-live="polite"></p>
            <button class="btn btn-primary btn-block" type="button" data-act="photo-analyze">예시 사진으로 분석하기</button>
            <button class="btn btn-block" type="button" data-act="photo-camera">${icon('camera')} 사진 찍기</button>
            <p class="tiny muted">무료는 하루 1번 요약, 자세한 리포트와 지난 결과 비교는 FIT 플러스(협의 중)</p>
          </div>
        </div>`,
      after(el) {
        const c = el.querySelector('#ph-consent'), m = el.querySelector('#ph-msg');
        if (c && m) c.addEventListener('change', () => { if (c.checked) m.textContent = ''; });
      }
    };
  }
  function vPhotoResult() {
    if (!S.photoDone) return { redirect: '#/photo' };
    const items = PH_ITEMS.map(([k, a, lv, t]) => `<li class="ph-item"><div class="row-between"><strong>${k} <span class="tiny muted">${a}</span></strong><span class="ph-lv${lv === '좋아요' ? '' : ' is-warn'}">${lv}</span></div><p class="small">${t}</p></li>`).join('');
    const next = [['첫 인사 미소 2초 지키기', '#/practice/record', '연습'], ['턱 살짝 당기고 대답 시작하기', '#/practice/record', '연습'], ['면접 날엔 블라우스를 한 톤 차분하게', '#/look', '입어 보기']];
    return {
      tab: 'report', back: '#/photo', backLabel: '사진 다시 고르기', title: '사진 인상 리포트',
      html: `<div class="page-head"><span class="eyebrow">사진 한 장 인상 리포트 · 예시 결과</span><h1>사진 속 ${esc(NAME)} 님은 단정하고 따뜻한 인상이에요</h1><p>외모 점수가 아니라 표정 · 시선 · 자세 · 옷 색 조화를 보는 코칭이에요. <span class="example-note">AI 예시 · 원장님 감수 전</span></p></div>
        <div class="cols" style="margin-top:12px">
          <div class="stack" style="gap:12px">${phPhoto()}
            <div class="row wrap" style="gap:8px"><span class="chip">네이비 재킷</span><span class="chip">테라코타 레드 블라우스</span><span class="chip">웜 톤과 잘 맞음</span></div>
          </div>
          <div class="stack" style="gap:12px">
            <ul class="ph-list">${items}</ul>
            <section class="card pad-lg"><h2 style="font-size:17px">다음 연습 세 가지</h2><ol class="ph-next">${next.map(([t, h, l]) => `<li><a href="${h}"><span>${t}<span class="small muted"> · ${l}</span></span>${icon('chevron')}</a></li>`).join('')}</ol></section>
            <p class="tiny muted">얼굴 사진은 분석에만 쓰고 바로 지워요. 결과(글)만 남아 3A 기준선(Appearance · Attitude)에 더해져요(제안).</p>
            <a class="btn btn-primary btn-block" href="#/consult">이 결과를 붙여 상담 신청</a>
          </div>
        </div>`
    };
  }

  const ROUTES = [
    [/^#\/welcome$/, vWelcome], [/^#\/qr$/, vQR],
    [/^#\/diagnosis$/, vDiagIntro], [/^#\/diagnosis\/(\d)$/, vDiagStep], [/^#\/diagnosis\/analyzing$/, vAnalyzing],
    [/^#\/report$/, vReport], [/^#\/today$/, vToday],
    [/^#\/prep$/, vPrepList], [/^#\/prep\/(\w+)$/, vPrepDetail],
    [/^#\/practice$/, vPractice], [/^#\/practice\/interview$/, vInterview], [/^#\/practice\/session$/, vSession], [/^#\/practice\/result$/, vResult], [/^#\/practice\/record$/, vRecord], [/^#\/level$/, vLevel], [/^#\/look$/, vLook], [/^#\/closet$/, vCloset],
    [/^#\/class$/, vClass], [/^#\/my$/, vMy], [/^#\/plus$/, vPlus], [/^#\/consult$/, vConsult],
    [/^#\/photo$/, vPhoto], [/^#\/photo\/result$/, vPhotoResult]
  ];
  const TABS = [['today', '#/today', '오늘', '오늘', 'sun'], ['prep', '#/prep', '준비', '준비하기', 'hanger'], ['practice', '#/practice', '연습', '연습하기', 'chat'], ['class', '#/class', '클래스', '클래스', 'book'], ['report', '#/report', '리포트', '리포트', 'doc']];
  let cleanup = [];

  function chrome(view) {
    const cur = view.tab;
    document.getElementById('tabbar').innerHTML = TABS.map((t) => `<a class="tab" href="${t[1]}"${cur === t[0] ? ' aria-current="page"' : ''}>${icon(t[4])}<span>${t[2]}</span></a>`).join('');
    document.getElementById('side').innerHTML = `<a href="#/today" style="text-decoration:none"><span class="wordmark">황정선 <b>FIT</b></span></a>
      <span class="proto-mark">예시 화면 · 가상 데이터</span>
      <nav class="side-nav" aria-label="주 메뉴">${TABS.map((t) => `<a href="${t[1]}"${cur === t[0] ? ' aria-current="page"' : ''}>${icon(t[4])}${t[3]}</a>`).join('')}</nav>
      <div class="side-plan"><span class="small muted">지금 이용</span><strong>${PLAN_LABEL[S.plan]}</strong>${isPaid() ? '<span class="tiny muted">자세한 코칭 · 연습 전 단계 · 리포트 전체</span>' : '<a class="btn btn-sm btn-primary" href="#/plus">FIT 플러스 보기</a>'}</div>
      <a class="side-me" href="#/my"><span class="avatar" aria-hidden="true"><img src="${ME}" alt=""></span><span><strong style="font-size:14px">${esc(D.persona.name)}</strong><small>${esc(D.persona.job)}</small></span></a>`;
    const top = document.getElementById('topbar');
    top.classList.toggle('has-back', !!view.back);
    top.innerHTML = view.back
      ? `<div class="topbar-left"><a class="icon-btn" href="${view.back}" aria-label="${esc(view.backLabel || '뒤로')}로 돌아가기">${icon('back')}</a><span class="topbar-title">${esc(view.backLabel || '')}</span></div>
         <div class="topbar-right"><span class="proto-mark">예시</span></div>`
      : `<div class="topbar-left"><span class="wordmark">황정선 <b>FIT</b></span><span class="proto-mark">예시</span></div>
         <div class="topbar-right"><a class="avatar-btn" href="#/my" aria-label="마이"><span class="avatar"><img src="${ME}" alt=""></span></a></div>`;
  }

  function render() {
    cleanup.forEach((f) => f());
    cleanup = [];
    U.hideTip();
    const h = location.hash;
    if (!h || h === '#' || h === '#/') { location.replace(S.onboarded ? '#/today' : '#/welcome'); return; }
    let view = null;
    for (const [re, fn] of ROUTES) {
      const m = h.match(re);
      if (m) { view = fn(m[1]); break; }
    }
    if (!view) { location.replace(S.onboarded ? '#/today' : '#/welcome'); return; }
    if (view.redirect) { location.replace(view.redirect); return; }
    document.body.dataset.flow = view.flow ? '1' : '0';
    document.body.dataset.live = view.live ? '1' : '0';
    chrome(view);
    const el = document.getElementById('view');
    el.innerHTML = (view.back ? `<a class="link back-link" href="${view.back}">${icon('back')} ${esc(view.backLabel || '뒤로')}</a>` : '') + view.html;
    window.scrollTo(0, 0);
    el.focus({ preventScroll: true });
    document.title = (view.title ? view.title + ' — ' : '') + '황정선 FIT 예시';
    if (view.after) view.after(el);
    tellParent();
  }

  function tellParent(extra) {
    if (window.parent === window) return;
    parent.postMessage(Object.assign({ type: 'fit:route', app: 'app', route: location.hash, plan: S.plan }, extra || {}), '*');
  }

  const paywall = (title, sub) => U.modal({
    title: title || '더 연습하려면 FIT 플러스를 구독하세요',
    body: `<p class="muted">${esc(sub || '3단계 압박 면접과 4단계 실전 종합, 시선·자세 코칭, 자세한 디브리핑은 FIT 플러스에서 열려요.')}</p>
      <ul class="bullets" style="margin:16px 0 18px">${D.plans[1].items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <div class="stack"><a class="btn btn-primary btn-block" href="#/plus" data-modal-close>FIT 플러스 보기</a><button class="btn btn-block" type="button" data-modal-close>나중에</button></div>
      <p class="tiny muted" style="margin-top:12px">강의장 QR로 들어온 수강생은 ${D.qr.trialDays}일 동안 모두 열려요.</p>`
  });
  let RT = { mood: null, tags: [] };

  const ACT = {
    'photo-analyze'() {
      const c = document.getElementById('ph-consent');
      const msg = document.getElementById('ph-msg');
      if (c && !c.checked) { if (msg) msg.textContent = '동의에 체크하면 분석할 수 있어요.'; c.focus(); return; }
      S.photoDone = true; save();
      const wrap = document.querySelector('.ph-wrap');
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (wrap && !reduce) wrap.insertAdjacentHTML('beforeend', '<span class="ph-scanline"></span><span class="ph-status">표정 · 시선 · 자세 · 옷 색을 보는 중</span>');
      setTimeout(() => { location.hash = '#/photo/result'; }, reduce ? 0 : 1400);
    },
    'photo-camera'() { U.toast('예시에서는 카메라 대신 예시 사진으로 분석해요'); },
    signin() { S.draft = {}; save(); location.hash = '#/diagnosis'; },
    'qr-start'() { S.plan = 'student'; S.qrPending = true; save(); location.hash = '#/welcome'; },
    'pwa-help'() {
      U.modal({
        title: '홈 화면에 추가하기',
        body: `<ul class="bullets" style="margin-bottom:14px"><li><b>iPhone</b> — Safari 공유 버튼 → "홈 화면에 추가"</li><li><b>Android</b> — Chrome 메뉴 → "앱 설치"</li></ul>
          <p class="small muted">웹앱이라 스토어 설치 없이 앱처럼 열려요. iPhone은 홈 화면에 추가해야 알림을 받을 수 있어요.</p>
          <button class="btn btn-primary btn-block" type="button" data-modal-close style="margin-top:16px">알겠어요</button>`
      });
    },
    'diag-start'() { S.draft = S.onboarded ? clone(S.answers) : (S.draft || {}); save(); location.hash = '#/diagnosis/1'; },
    'diag-sample'() { S.draft = clone(D.diagnosis.sample); save(); location.hash = '#/diagnosis/analyzing'; },
    'diag-exit'() { S.draft = null; save(); location.hash = S.onboarded ? '#/today' : '#/welcome'; },
    'diag-back'(b) { const n = Number(b.dataset.n); location.hash = n > 1 ? '#/diagnosis/' + (n - 1) : '#/diagnosis'; },
    'diag-next'(b) {
      const n = Number(b.dataset.n);
      const miss = REQUIRED[n].filter((k) => { const v = S.draft[k]; return !v || (Array.isArray(v) && !v.length); });
      if (miss.length) {
        U.toast('아직 고르지 않은 질문이 ' + miss.length + '개 있어요');
        const g = document.getElementById('ql-' + miss[0]);
        if (g) g.scrollIntoView({ block: 'center' });
        return;
      }
      save();
      location.hash = n < 5 ? '#/diagnosis/' + (n + 1) : '#/diagnosis/analyzing';
    },
    pick(b) {
      const id = b.dataset.q, v = b.dataset.v, multi = b.dataset.type === 'multi', max = Number(b.dataset.max) || 0;
      const group = b.parentElement;
      if (!multi) {
        S.draft[id] = v;
        group.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        if (id === 'calendar') { const n = document.querySelector('[data-cal-note]'); if (n) n.textContent = calNote(v); }
      } else {
        const arr = S.draft[id] || [];
        const i = arr.indexOf(v);
        if (i > -1) arr.splice(i, 1);
        else {
          if (max && arr.length >= max) { U.toast(max + '개까지 고를 수 있어요'); return; }
          arr.push(v);
        }
        S.draft[id] = arr;
        b.setAttribute('aria-pressed', String(arr.includes(v)));
      }
      save();
    },
    print() {
      if (!isPaid()) { paywall('PDF 저장은 FIT 플러스에서 할 수 있어요', '리포트 전체를 A4로 저장하고, 상담 때 원장님 팀과 함께 볼 수 있어요.'); return; }
      if (window.FIT_HOST === 'artifact') { U.toast('이 링크에서는 인쇄·PDF 저장이 꺼져 있어요 — 실제 서비스에서는 A4 리포트로 저장돼요'); return; }
      window.print();
    },
    share() { U.toast('리포트 공유 링크를 만들었어요 (예시)'); },
    retro(b) {
      RT = { mood: b.dataset.mood, tags: [] };
      openRetro();
    },
    'retro-mood'(b) {
      RT.mood = b.dataset.mood;
      b.parentElement.querySelectorAll('.mood').forEach((m) => m.setAttribute('aria-pressed', String(m === b)));
    },
    'retro-tag'(b) {
      const v = b.dataset.v; const i = RT.tags.indexOf(v);
      if (i > -1) RT.tags.splice(i, 1); else RT.tags.push(v);
      b.setAttribute('aria-pressed', String(RT.tags.includes(v)));
    },
    'retro-submit'() {
      if (!RT.mood) { U.toast('어땠는지 먼저 골라 주세요'); return; }
      S.retro = { mood: RT.mood, tags: RT.tags.slice() };
      save();
      const body = document.querySelector('.modal-body');
      if (body) body.innerHTML = `<div class="row-between" style="margin-bottom:8px"><span class="eyebrow">한 줄 코칭</span>${exampleNote('AI 예시 코칭')}</div><p class="lead">${esc(D.retro.coach[RT.mood])}</p>
        <button class="btn btn-primary btn-block" type="button" data-modal-close style="margin-top:18px">다음 자리에서 써 볼게요</button>`;
      render();
    },
    tab(b) {
      const card = b.closest('section');
      card.querySelectorAll('[role="tab"]').forEach((t) => { const on = t === b; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      card.querySelectorAll('[role="tabpanel"]').forEach((p) => { p.hidden = p.id !== 'tp-' + b.dataset.tab; });
    },
    'prep-done'(b) {
      const id = b.dataset.ev; const ev = findEvent(id);
      S.prepared[id] = true; save();
      U.toast(`준비 완료! ${minus30(ev.time)}에 응원을 보낼게요`);
      location.hash = '#/today';
    },
    custom() {
      U.modal({
        title: '자리 직접 입력',
        body: `<p class="small muted" style="margin-bottom:14px">캘린더에 없는 자리도 같은 네 단계로 준비해요.</p>
          <div class="stack">
            <div class="field"><label for="cu-1">누구를 만나나요?</label><input class="input" id="cu-1" placeholder="예: 소개받은 분, 처음 만남"></div>
            <div class="field"><label for="cu-2">무슨 이야기를 하나요?</label><input class="input" id="cu-2" placeholder="예: 가벼운 대화"></div>
            <div class="field"><label for="cu-3">어떤 공간인가요?</label><input class="input" id="cu-3" placeholder="예: 성수동 레스토랑"></div>
            <div class="field"><label for="cu-4">그날 하루는요?</label><input class="input" id="cu-4" placeholder="예: 퇴근 후 바로 이동"></div>
            <button class="btn btn-primary btn-block" type="button" data-act="custom-save">코칭 받기</button>
          </div>`
      });
    },
    'custom-save'() { U.closeModal(); U.toast('예시 화면에서는 저장하지 않아요 — 실제 서비스는 이 답으로 바로 코칭을 만들어요'); },
    soon() { U.toast('예시에서는 면접 연습만 끝까지 열려 있어요'); },
    sit(b) { S.practice.sit = b.dataset.v; save(); if (location.hash === '#/practice/interview') render(); else location.hash = '#/practice/interview'; },
    'sit-start'() { U.toast('예시에서는 면접 연습만 끝까지 열려 있어요. 실제 서비스에서는 이 자리의 상대역 · 질문으로 진행해요'); },
    who(b) { S.practice.who = b.dataset.v; save(); b.parentElement.querySelectorAll('.cast').forEach((p) => p.setAttribute('aria-checked', String(p === b))); },
    opt(b) { const k = b.dataset.k; S.practice[k] = Number(b.dataset.v); save(); b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); },
    mode(b) { S.practice.mode = b.dataset.v; save(); b.parentElement.querySelectorAll('.mode').forEach((p) => p.setAttribute('aria-checked', String(p === b))); },
    stage(b) {
      const n = Number(b.dataset.n);
      const st = D.practice.stages[n - 1];
      if (!st.free && !isPaid()) { paywall(); return; }
      startSession(n >= 3 ? 3 : 1);
    },
    'live-next'() {
      if (!SES) return;
      if (SES.phase !== 'answer') { liveAnswer(); return; }
      clearInterval(SES.iv);
      SES.q++;
      if (SES.q < scriptFor().length) liveAsk(); else liveEnd();
    },
    'live-repeat'() { if (!SES) return; clearInterval(SES.iv); liveAsk(); },
    'live-cap'(b) { if (!SES) return; SES.cap = !SES.cap; b.setAttribute('aria-pressed', String(SES.cap)); b.textContent = SES.cap ? '자막 켬' : '자막 끔'; liveDraw(); },
    'live-mute'(b) { if (!SES) return; SES.mute = !SES.mute; b.setAttribute('aria-pressed', String(SES.mute)); b.setAttribute('aria-label', SES.mute ? '마이크 켜기' : '마이크 끄기'); U.toast(SES.mute ? '마이크를 껐어요' : '마이크를 켰어요'); },
    'live-sound'() {
      S.practice.sound = !soundOn();
      save();
      soundButton();
      U.toast(soundOn() ? '면접관 소리를 켰어요' : '면접관 소리를 껐어요');
      if (SES) wakeVoice(clipKey());
      if (SES && SES.phase === 'ask') liveAsk();
    },
    'live-end'() { if (SES) liveEnd(); },
    'rec-stop'() { recSet(true); },
    'rec-again'() { recSet(false); },
    spot(b) {
      S.spot = Number(b.dataset.v); save();
      const t = TONE_LOOK[result().tone];
      const img = document.querySelector('[data-look]'), say = document.querySelector('[data-look-say]');
      if (img) img.src = IMG + t.photos[S.spot] + '.jpg';
      if (say) say.textContent = SPOT_SAY[S.spot];
      b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    },
    'look-go'(b) { S.look = (S.look || 0) + Number(b.dataset.v); S.ask = ''; save(); render(); },
    'look-chip'(b) { S.ask = ''; pickLook(b.dataset.v); },
    'look-ask'() {
      const t = document.getElementById('ask').value.trim();
      if (!t) { U.toast('어떤 자리인지 적어 주세요. 예: 소개팅에 뭐 입지?'); document.getElementById('ask').focus(); return; }
      askLook(t);
    },
    'look-wear'(b) { S.worn = S.worn === b.dataset.v ? null : b.dataset.v; save(); U.toast(S.worn ? '오늘의 코디로 정했어요' : '코디를 다시 고를 수 있어요'); render(); },
    'closet-kind'(b) {
      closetKind = b.dataset.v;
      b.parentElement.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelector('[data-closet]').innerHTML = closetGrid();
    },
    'closet-add'() {
      U.modal({
        title: '옷 사진 찍어 넣기',
        body: `<div class="closet-demo"><img src="${IMG}item-coat.jpg" alt="오려 낸 카멜 코트"><p>옷을 바닥에 펴 두거나 걸어 두고 찍으면, 배경을 지우고 종류와 색을 알아서 적어 드려요.</p></div>
          <p class="small muted" style="margin-top:12px">예시 화면에서는 사진을 받지 않아요.</p>
          <button class="btn btn-primary btn-block" type="button" data-modal-close style="margin-top:14px">알겠어요</button>`
      });
    },
    lesson(b) {
      U.modal({
        title: b.dataset.title,
        body: `<div style="aspect-ratio:16/9;border-radius:14px;background:var(--sunk);display:grid;place-items:center;color:var(--ink-2)"><div style="display:grid;justify-items:center;gap:8px">${icon('play')}<span class="small">3분 강의 영상 자리</span></div></div>
          <p class="small muted" style="margin-top:14px">강의 원본 자료 대신, 강의 체험 뒤 원장님과 함께 짧은 영상과 카드로 만들 예정이에요.</p>
          <button class="btn btn-primary btn-block" type="button" data-modal-close style="margin-top:16px">닫기</button>`
      });
    },
    consult(b) { S.consultPick = b.dataset.id; save(); location.hash = '#/consult'; },
    'consult-pick'(b) { S.consultPick = b.dataset.v; save(); b.parentElement.querySelectorAll('.pick').forEach((p) => p.setAttribute('aria-checked', String(p === b))); },
    'consult-opt'(b) { b.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b))); },
    'consult-submit'() {
      if (!document.getElementById('consult-agree').checked) { U.toast('리포트 전송 동의에 체크해 주세요'); return; }
      const sel = (g) => { const c = document.querySelector(`[data-group="${g}"] [aria-pressed="true"]`); return c ? c.dataset.v : ''; };
      const r = result();
      S.consult = { program: S.consultPick || r.order[0], contact: sel('contact') || '카카오톡', time: sel('time') || '평일 저녁', msg: document.getElementById('consult-msg').value.trim() };
      save();
      render();
      tellParent({ consult: true });
    },
    'consult-reset'() { S.consult = null; save(); render(); },
    'set-plan'(b) {
      S.plan = b.dataset.plan; save();
      U.toast(PLAN_LABEL[S.plan] + ' 상태로 바꿨어요');
      render();
    },
    'plus-start'() { S.plan = 'plus'; save(); U.toast('FIT 플러스가 열렸어요 (예시 — 결제 없음)'); render(); },
    reset() { doReset(); }
  };
  function openRetro() {
    const y = D.yesterday;
    U.modal({
      title: `${y.when} ${y.title}, 어땠나요?`,
      body: `<div class="mood-row" role="group" aria-label="오늘 어땠나요">${D.retro.moods.map((m) => `<button class="mood" type="button" aria-pressed="${RT.mood === m.id}" data-act="retro-mood" data-mood="${m.id}">${icon({ good: 'faceGood', soso: 'faceSoso', hard: 'faceHard' }[m.id])}${esc(m.label)}</button>`).join('')}</div>
        <p class="q-label" style="margin:18px 0 10px">기억에 남는 것 (여러 개)</p>
        <div class="chips">${D.retro.tags.map((t) => `<button class="chip" type="button" aria-pressed="false" data-act="retro-tag" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <button class="btn btn-primary btn-block" type="button" data-act="retro-submit" style="margin-top:20px">한 줄 코칭 받기</button>`
    });
  }
  function doReset() {
    const keepPlan = 'free';
    S = defaults();
    S.plan = keepPlan;
    S.onboarded = false;
    S.draft = null;
    S.practice.result = null;
    save();
    SES = null;
    if (location.hash === '#/welcome') render(); else location.hash = '#/welcome';
  }

  const CHANGE = {
    birth(el) { S.draft.birth = el.value; save(); },
    check(el) {
      const id = el.dataset.ev, i = Number(el.dataset.i);
      const arr = S.checks[id] || [];
      const k = arr.indexOf(i);
      if (el.checked && k < 0) arr.push(i);
      if (!el.checked && k > -1) arr.splice(k, 1);
      S.checks[id] = arr; save();
      const c = document.querySelector('[data-check-count]');
      if (c) c.textContent = arr.length + ' / ' + D.prep[id].checklist.length;
    },
    cheer(el) { S.cheer[el.dataset.ev] = el.checked; save(); U.toast(el.checked ? '응원 알림을 켰어요' : '응원 알림을 껐어요'); },
    alarm(el) { S.alarms[el.dataset.k] = el.checked; save(); },
    task(el) { S.task = el.checked; save(); if (el.checked) U.toast('오늘의 과제 완료!'); }
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && ACT[a.dataset.act]) { e.preventDefault(); ACT[a.dataset.act](a, e); return; }
    const anchor = e.target.closest('a[data-anchor]');
    if (anchor) {
      e.preventDefault();
      const t = document.getElementById(anchor.dataset.anchor);
      if (t) t.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-change]');
    if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el, e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.target.id === 'ask') { e.preventDefault(); ACT['look-ask'](); return; }
    const tab = e.target.closest && e.target.closest('[role="tab"]');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const list = Array.from(tab.parentElement.querySelectorAll('[role="tab"]'));
      const i = list.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1);
      const next = list[(i + list.length) % list.length];
      next.focus(); ACT.tab(next);
    }
  });

  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'fit:go' && typeof d.route === 'string' && d.route.charAt(0) === '#') {
      U.closeModal();
      if (location.hash === d.route) render(); else location.hash = d.route;
    } else if (d.type === 'fit:plan' && PLAN_LABEL[d.plan]) {
      S.plan = d.plan; save(); render();
    } else if (d.type === 'fit:reset') {
      U.closeModal(); doReset();
    } else if (d.type === 'fit:theme') {

      const t = /^[abc]$/.test(d.theme) ? d.theme : '';
      if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
      try { if (t) localStorage.setItem('hwangsfit-theme-261214', t); else localStorage.removeItem('hwangsfit-theme-261214'); } catch (err) { }
      render();
    }
  });

  window.addEventListener('hashchange', render);
  U.bindTips(document);
  render();
})();
