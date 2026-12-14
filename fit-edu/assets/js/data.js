/* 황정선 FIT · 대안 3 「에듀 플랫폼형 FIT 클래스」 — 예시 데이터 (v0.1 · 2026-12-14)
   - 문장은 통합 예시(HwangsFIT_통합예시_261214/assets/js/data.js · app.js)에서 옮겨 와 이 폴더 안에서만 쓴다.
   - 인물 · 회사 · 일정은 모두 가상이다(김지수, ○○커머스). 사람과 옷 사진은 AI로 만든 가상 인물이다.
   - 코칭 · 피드백 문장은 기획 측 예시다(AI 예시 · 원장님 감수 전). 컨설팅 3종은 원장님 제안서 문장 그대로다.
   - 이 예시를 위해 새로 정한 값(원장님 · 고객 확인 필요): 레벨 테스트 3문항의 점수, 4주 커리큘럼 순서,
     시험 통과 기준 70점, 수료증 문구 · 번호 · 날짜, 수강권 구성, 2주차 예시 진도,
     실전 상황 시험의 자리별 AI 상대역 · 첫 질문 · 채점 3가지(면접 외 자리는 미리보기까지). */
window.EDU_DATA = (function () {
  'use strict';

  var persona = { name: '김지수', short: '지수', initial: '지', job: '퍼포먼스 마케터 · 5년 차', goal: '이직 준비 중' };
  var today = { label: '12월 10일 목요일', md: '12.10', dow: '목' };

  /* 외면소통 3A — 원장님 프로그램 원고의 틀 */
  var areas = {
    appearance: { a: 'Appearance', kr: '신뢰가 보이는 외적 표현' },
    attitude: { a: 'Attitude', kr: '품격이 드러나는 태도' },
    affect: { a: 'Affect', kr: '다시 만나고 싶은 감정' }
  };

  /* 레벨 테스트 — 3문항, 한 문항이 3A 한 영역. 점수는 예시 값.
     김지수의 답(sample)으로 풀면 Appearance 67 · Attitude 59 · Affect 73 */
  var test = [
    {
      area: 'appearance', q: '중요한 자리에 갈 때 옷차림은',
      options: [
        { t: '자리와 상대에 맞춰 골라요', s: 82, tip: '말하기 전에 이미 읽혀요', how: '옷차림과 표정은 첫마디보다 먼저 도착해요. 오늘 만날 사람에게 무엇을 먼저 보여 줄지 정해 보세요.' },
        { t: '늘 비슷하게만 입어요', s: 67, tip: '포인트 색은 얼굴 가까이 한 곳', how: '포인트는 한 곳이면 충분해요. 얼굴 가까이 둘수록 인상이 밝아져요.' },
        { t: '자리마다 격식을 모르겠어요', s: 60, tip: '격식은 상대를 위한 예의', how: '내가 편한 옷보다, 그 자리와 상대에 맞는 옷이 신뢰를 만들어요.' }
      ],
      sample: 1
    },
    {
      area: 'attitude', q: '중요한 자리에서 내 말 속도는',
      options: [
        { t: '빨라지는 편', s: 59, tip: '첫 문장 뒤 한 박자 쉬기', how: '이름을 말한 뒤 숨 한 번 — 듣는 사람이 따라올 시간이 생겨요.' },
        { t: '적당해요', s: 80, tip: '말 속도가 편안해요', how: '중요한 숫자 앞에서만 살짝 늦추면 더 또렷해져요.' },
        { t: '느려지는 편', s: 66, tip: '결론을 먼저 말하기', how: '첫 문장에 결론을 두면 천천히 말해도 답답하지 않아요.' }
      ],
      sample: 0
    },
    {
      area: 'affect', q: '대화를 마치고 헤어질 때',
      options: [
        { t: '오늘 좋았던 점 하나를 말해요', s: 85, tip: '헤어질 때 남는 것', how: '마지막 인사에서 오늘 좋았던 점 하나를 말해 보세요. 그 감정이 다음 만남으로 이어져요.' },
        { t: '인사만 하고 헤어져요', s: 73, tip: '헤어질 때 오늘 좋았던 점 하나 말하기', how: '상대 이름을 대화 중 두 번 불러 주고, 마지막엔 좋았던 점 하나를 말해 주세요.' },
        { t: '마무리가 어색해 서둘러 나와요', s: 62, tip: '헤어질 때 남는 것', how: '마지막 인사에서 오늘 좋았던 점 하나를 말해 보세요. 그 감정이 다음 만남으로 이어져요.' }
      ],
      sample: 1
    }
  ];

  /* 강의 — 입문 과정. 1장 = 강의 루트 4모듈, 2장 = 3A 레슨 4개(원장님 원고 제목) */
  var course = {
    id: 'route', level: '입문 과정', title: '외면소통 입문', sub: '강의 루트와 3A로 배우는 자리별 첫인상',
    instructor: '황정선 원장', role: '대표 강사', weeks: 4
  };
  var chapters = [
    { n: 1, title: '강의 루트', sub: '누구를 → 무슨 이야기 → 공간 → 하루 스케줄' },
    { n: 2, title: '외면소통 3A', sub: 'Appearance · Attitude · Affect' }
  ];
  var lessons = [
    { id: '1-1', ch: 1, step: '누구를', title: '누구를 만나나', sub: '상대에 따라 달라지는 첫인상의 기준', min: 3 },
    { id: '1-2', ch: 1, step: '무슨 이야기', title: '무슨 이야기를 하나', sub: '대화 목적에 맞는 옷의 격식', min: 3 },
    { id: '1-3', ch: 1, step: '공간', title: '어떤 공간인가', sub: '회의실·식당·좌식·야외에서 달라지는 것', min: 4 },
    { id: '1-4', ch: 1, step: '하루 스케줄', title: '하루가 어떻게 흐르나', sub: '일정 여러 개를 한 벌로 소화하는 법', min: 3 },
    { id: '2-1', ch: 2, a: 'Appearance', area: 'appearance', title: '신뢰가 보이게 하라', sub: '역할과 상황에 맞는 복장과 그루밍' },
    { id: '2-2', ch: 2, a: 'Attitude Ⅰ', area: 'attitude', title: '몸이 먼저 말한다', sub: '자세 · 시선 · 표정 · 제스처 · 인사' },
    { id: '2-3', ch: 2, a: 'Attitude Ⅱ', area: 'attitude', title: '품격은 화법에서 드러난다', sub: '목소리 · 경청 · 질문 · 칭찬 · 거절' },
    { id: '2-4', ch: 2, a: 'Affect', area: 'affect', title: '어떤 감정을 남길 것인가', sub: '여유 · 따뜻함 · 안정감 · 적절한 거리감' }
  ];
  /* 2주차 예시 진도 — 이어 보기 1-2(2:04 / 3:00), 오늘의 5분 레슨 1-3 */
  var progress = { week: 2, resume: '1-2', resumeAt: '2:04', resumePct: 69, todayLesson: '1-3', weekDone: ['월', '화', '수'], days: ['월', '화', '수', '목', '금'] };

  var review = {
    title: '12월 10일 대면 강의 복습',
    cards: [
      { h: '말하기 전에 이미 읽혀요', p: '옷차림과 표정은 첫마디보다 먼저 도착해요. 오늘 만날 사람에게 무엇을 먼저 보여 줄지 정해 보세요.' },
      { h: '격식은 상대를 위한 예의', p: '내가 편한 옷보다, 그 자리와 상대에 맞는 옷이 신뢰를 만들어요.' },
      { h: '포인트 색은 얼굴 가까이 한 곳', p: '포인트는 한 곳이면 충분해요. 얼굴 가까이 둘수록 인상이 밝아져요.' },
      { h: '첫 문장은 천천히', p: '긴장하면 첫 문장이 빨라져요. 이름 뒤에 숨 한 번이면 충분해요.' },
      { h: '헤어질 때 남는 것', p: '마지막 인사에서 오늘 좋았던 점 하나를 말해 보세요. 그 감정이 다음 만남으로 이어져요.' }
    ]
  };
  var task = '거울 앞에서 인사 세 번 — 눈맞춤 3초, 미소, 고개는 가볍게.';

  /* 오늘의 실습 — 운세 → 행운 색 → 내 톤의 한 벌 (김지수: 웜 톤 · 가을 딥) */
  var fortune = {
    color: '레드', hex: '#C8372D', line: '먼저 다가가면 좋은 일이 생기는 날',
    detail: '오늘은 먼저 인사를 건네고 상대 이름을 불러 주세요. 그 한마디가 자리의 온도를 바꿔요.',
    tone: '웜 톤', season: '가을 딥 계열',
    item: '토마토 레드 셔링 블라우스', itemHex: '#D9472B', why: '노란 기가 도는 레드라 웜 톤 얼굴빛을 환하게 받아 줘요.'
  };
  var outfit = {
    items: [
      { part: '상의', item: '토마토 레드 셔링 블라우스', hex: '#D9472B', img: 'item-blouse.jpg' },
      { part: '아우터', item: '네이비 싱글 재킷', hex: '#22304A', img: 'item-blazer.jpg' },
      { part: '하의', item: '아이보리 와이드 슬랙스', hex: '#EFE6D6', img: 'item-ivory.jpg' },
      { part: '포인트', item: '골드 작은 귀걸이', hex: '#C9A45C', img: '' }
    ],
    tip: '회의에선 재킷을 입고, 점심엔 단추 하나를 풀고, 저녁 모임에선 재킷을 벗으면 한 벌로 세 자리가 끝나요.',
    looks: [
      { img: 'look-meeting.jpg', time: '10:00', spot: '회의', say: '회의에선 재킷 단추를 잠가 단정하게' },
      { img: 'look-lunch.jpg', time: '12:30', spot: '점심', say: '점심엔 재킷을 열어 부드럽게' },
      { img: 'look-evening.jpg', time: '19:00', spot: '모임', say: '저녁엔 재킷을 벗고 편안하게' }
    ],
    tasks: ['오늘의 레드를 얼굴 가까이 한 곳에', '재킷 하나로 회의 · 점심 · 모임의 격식 조절하기', '입은 모습을 거울로 한 번 확인하기']
  };
  /* 내 옷장 = 실습 재료 (옷 사진은 AI로 만든 가상 이미지) */
  var wardrobe = [
    { id: 'blouse', name: '레드 블라우스', part: '상의', best: true },
    { id: 'knit', name: '브릭 니트', part: '상의', best: true },
    { id: 'silk', name: '실크 블라우스', part: '상의', best: true },
    { id: 'blazer', name: '네이비 재킷', part: '겉옷', best: false },
    { id: 'coat', name: '카멜 코트', part: '겉옷', best: true },
    { id: 'ivory', name: '아이보리 슬랙스', part: '하의', best: true },
    { id: 'skirt', name: '초콜릿 스커트', part: '하의', best: true },
    { id: 'loafer', name: '블랙 로퍼', part: '신발', best: false }
  ];

  /* 캘린더에서 읽어 온 오늘 일정 */
  var events = [
    { id: 'e1', time: '10:00', end: '11:00', title: '팀 주간 회의', place: '본사 8층 회의실', kind: '회의', formality: '세미 포멀' },
    { id: 'e2', time: '12:30', end: '14:00', title: '거래처 점심 미팅', place: '광화문 한식당', kind: '거래처', formality: '포멀' },
    { id: 'e3', time: '19:00', end: '21:30', title: '대학 동기 모임', place: '성수동 와인바', kind: '모임', formality: '캐주얼' }
  ];
  var upcoming = { id: 'e4', date: '12월 14일 월요일', dday: 4, time: '14:00', title: '○○커머스 2차 면접', place: '○○커머스 본사', kind: '면접' };

  function route(who, talk, space, day) {
    return [
      { step: '누구를', q: '누구를 만나나요?', a: who, lesson: '1-1' },
      { step: '무슨 이야기', q: '무슨 이야기를 하나요?', a: talk, lesson: '1-2' },
      { step: '공간', q: '어떤 공간인가요?', a: space, lesson: '1-3' },
      { step: '하루 스케줄', q: '그날 하루는 어떻게 흐르나요?', a: day, lesson: '1-4' }
    ];
  }
  var coachTabs = [
    { id: 'outfit', name: '옷차림', a: 'Appearance' },
    { id: 'makeup', name: '메이크업', a: 'Appearance' },
    { id: 'speech', name: '화법', a: 'Attitude' },
    { id: 'nonverbal', name: '비언어', a: 'Attitude' }
  ];
  var prep = {
    e1: {
      route: route('팀원 6명 · 팀장님', '이번 주 캠페인 성과 보고', '회의실 · 화면 공유', '오전 회의 → 점심 미팅 → 저녁 모임'),
      guide: {
        outfit: { light: '재킷을 입고 들어가 보고가 끝나면 벗어 두세요. 화면 앞에서는 무늬 없는 상의가 깔끔해요.', detail: ['보고할 때만 재킷을 입어도 격식이 충분해요.', '화면 공유 중에는 작은 무늬가 어지러워 보일 수 있어요.', '점심 미팅까지 이어지니 구김 적은 소재를 고르세요.'] },
        makeup: { light: '형광등 아래에선 볼에 피치 톤을 아주 옅게 — 피곤해 보이지 않아요.', detail: ['회의실 조명은 얼굴을 창백하게 만들어요. 볼에 한 톤만 더해 주세요.', '립은 점심 전까지 유지되는 틴트로.'] },
        speech: { light: '숫자 하나로 시작하세요. "이번 주 핵심은 전환율 2.4%입니다."', detail: ['결론 → 이유 두 개 → 다음 할 일 순서로 1분 안에.', '질문을 받으면 "좋은 질문이에요" 대신 바로 답부터.'] },
        nonverbal: { light: '화면을 가리킬 때도 몸은 사람 쪽으로 열어 두세요.', detail: ['화면을 보며 말하는 시간은 짧게, 사람을 보는 시간은 길게.', '발표가 끝나면 2초 멈추고 "질문 있으실까요?"'] }
      },
      checklist: ['보고 숫자 3개 메모', '재킷 챙기기', '노트북 충전'],
      cheer: '숫자로 시작하면 긴장이 줄어요. 오늘 보고는 1분이면 충분해요.'
    },
    e2: {
      route: route('거래처 팀장 2명 · 처음 만나는 자리', '내년 공동 프로모션 조건', '조용한 한식당 룸 · 좌식일 수 있어요', '오전 회의 → 점심 미팅 → 저녁 모임까지 한 벌로'),
      guide: {
        outfit: { light: '진한 재킷에 오늘의 레드를 블라우스로. 좌식일 수 있으니 무릎을 덮는 와이드 슬랙스가 편해요.', detail: ['첫 만남이니 재킷은 끝까지 입고 시작하세요. 식사가 시작되면 단추 하나만 풀어도 충분해요.', '좌식이면 앉았을 때 허리선이 드러나지 않는 길이의 상의가 좋아요.', '저녁 모임 전에는 재킷만 벗으면 캐주얼로 바뀌어요.'] },
        makeup: { light: '웜 톤이라면 코랄 브라운 립 한 겹. 식사 뒤에도 자연스럽게 남는 틴트가 좋아요.', detail: ['식사 자리라 글로시한 립보다 틴트 위에 한 겹만.', '볼은 피치 톤으로 아주 옅게 — 첫 만남의 굳은 얼굴을 부드럽게 해 줘요.', '식사 뒤 거울 한 번: 립 라인만 정리하면 돼요.'] },
        speech: { light: '첫 5분은 상대 회사 이야기를 먼저 묻고, 조건 이야기는 식사가 반쯤 지난 뒤에.', detail: ['첫 문장: "오늘 시간 내 주셔서 감사합니다. 먼저 요즘 ○○사 이야기부터 듣고 싶어요."', '조건을 말할 때는 "결론부터 말씀드리면…"으로 시작하세요.', '바로 답하기 어려우면 "내부에서 확인하고 내일 오전까지 답드릴게요."'] },
        nonverbal: { light: '명함은 두 손으로 받고, 상대 이름을 한 번 소리 내어 불러 주세요.', detail: ['받은 명함은 대화가 끝날 때까지 테이블 위 왼쪽에 두세요.', '상대가 말할 때 고개를 천천히 두 번 끄덕이면 "잘 듣고 있어요" 신호가 돼요.', '좌식이면 가방은 오른쪽 뒤에. 일어설 때 동선이 깔끔해요.'] }
      },
      checklist: ['명함 10장 이상', '제안서 출력 2부', '신발 뒤꿈치·양말 확인 (좌식 대비)', '립 틴트 챙기기', '"결론부터" 첫 문장 정리'],
      cheer: '첫 문장은 천천히, 어깨는 편하게. 준비한 만큼 충분히 전해져요.'
    },
    e3: {
      route: route('대학 동기 5명', '근황 · 이직 고민', '성수동 와인바 · 캐주얼', '하루의 마지막 일정'),
      guide: {
        outfit: { light: '재킷을 벗고 블라우스만으로. 레드 하나로 이미 충분히 화사해요.', detail: ['와인바 조명은 따뜻해서 레드가 더 깊어 보여요.', '가방은 작게 — 테이블이 좁을 수 있어요.'] },
        makeup: { light: '립만 한 톤 진하게 덧바르면 저녁 분위기로 바뀌어요.', detail: ['낮의 메이크업 위에 립만 한 겹.', '조명이 어두우니 아이라인은 그대로 두세요.'] },
        speech: { light: '이직 이야기는 길게 하지 말고, 친구들 근황을 먼저 물어 주세요.', detail: ['"요즘 어떻게 지내?" 다음엔 상대 이야기에서 질문 하나 더.', '고민은 한 문장으로: "새로운 데서 더 크게 해 보고 싶어서 준비 중이야."'] },
        nonverbal: { light: '오늘 하루 수고한 어깨를 한 번 내리고 들어가세요.', detail: ['건배할 때는 눈을 한 번씩 맞춰요.', '헤어질 때 오늘 좋았던 점 하나를 말해 주세요.'] }
      },
      checklist: ['재킷 걸 곳 확인', '립 한 톤 진하게', '귀가 교통편'],
      cheer: '오늘 하루 정말 수고했어요. 이 자리는 편하게 즐겨요.'
    }
  };

  /* 실전 상황 시험 — AI 상대역 3명(AI 가상 인물), 단계 1~4. 면접에서는 면접관 */
  var interviewers = [
    { id: 'warm', name: '한서윤', role: '인사 담당자', type: '따뜻한 인사 담당자', say: '편하게 묻고 끝까지 들어 줘요', lead: '편하게 말씀해 주세요.', img: 'face-warm.jpg' },
    { id: 'direct', name: '강도현', role: '부서장', type: '직설적인 부서장', say: '짧게 끊고 핵심을 다시 물어요', lead: '짧게, 핵심만 부탁합니다.', img: 'face-direct.jpg' },
    { id: 'analytic', name: '윤재이', role: '팀 리더', type: '분석적인 팀 리더', say: '숫자와 근거를 하나씩 확인해요', lead: '가능하면 숫자로 말씀해 주세요.', img: 'face-analytic.jpg' }
  ];
  var stages = [
    { n: 1, name: '기초', desc: '첫 질문 · 기본 답하기', free: true },
    { n: 2, name: '응용', desc: '내 답에 이어지는 질문', free: true },
    { n: 3, name: '심화', desc: '까다로운 상대와 연습', free: false },
    { n: 4, name: '실전', desc: '처음부터 끝까지 + 상세 피드백', free: false }
  ];

  /* 실전 상황 시험 — 자리마다 AI 상대역(사진 3장은 같은 AI 가상 인물) · 첫 질문 · 채점 3가지가 바뀐다.
     자리 6가지와 설명은 통합 예시 data.js practice.situations. 첫 질문 · 채점 3가지는 AI 예시(원장님 감수 전).
     예시에서는 면접만 끝까지 시험을 볼 수 있다. */
  var situations = [
    { id: 'interview', name: '면접', desc: '자기소개부터 압박 질문까지 4단계', role: '면접관', ready: true,
      cast: { warm: '인사 담당자', direct: '부서장', analytic: '팀 리더' },
      say: { warm: '편하게 묻고 끝까지 들어 줘요', direct: '짧게 끊고 핵심을 다시 물어요', analytic: '숫자와 근거를 하나씩 확인해요' },
      first: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.',
      points: ['결론 → 근거 → 마무리', '숫자 · 사례로 말하기', '첫 문장 뒤 한 박자'],
      pointScores: [71, 84, 69] },  /* 통합 예시 디브리핑 기준: 답변 구조 71 · 구체성 84 · 전달력 69 */
    { id: 'client', name: '거래처 미팅', desc: '관계 쌓기 · 조건 말하기 · 거절하기', role: '거래처 팀장',
      cast: { warm: '거래처 팀장', direct: '거래처 본부장', analytic: '실무 팀장' },
      say: { warm: '관계부터 쌓으며 끝까지 들어 줘요', direct: '조건부터 짧게 물어요', analytic: '숫자와 근거를 확인해요' },
      first: '내년 공동 프로모션, 조건부터 들어 볼까요?',
      points: ['결론 먼저', '숫자 근거', '관계 마무리'] },
    { id: 'present', name: '발표 · 보고', desc: '결론 먼저 말하기 · 질문 받기', role: '청중 · 임원',
      cast: { warm: '팀장', direct: '임원', analytic: '기획 팀 리더' },
      say: { warm: '고개를 끄덕이며 들어 줘요', direct: '결론부터 다시 물어요', analytic: '숫자 근거를 하나씩 확인해요' },
      first: '그래서 결론이 뭔가요? 30초로 말씀해 주세요.',
      points: ['결론 먼저', '쉬운 말', '질문 받기'] },
    { id: 'first', name: '첫 만남 · 소개팅', desc: '첫인사 · 대화 주제 · 마무리 인사', role: '처음 만나는 상대',
      cast: { warm: '처음 만나는 상대', direct: '처음 만나는 상대', analytic: '처음 만나는 상대' },
      say: { warm: '먼저 웃으며 말을 받아 줘요', direct: '말수가 적어 내 질문을 기다려요', analytic: '궁금한 걸 하나씩 물어요' },
      first: '주말엔 주로 뭐 하세요?',
      points: ['첫인사', '질문으로 잇기', '마무리 인사'] },
    { id: 'network', name: '모임 · 네트워킹', desc: '처음 보는 사람에게 말 걸기', role: '처음 보는 참석자',
      cast: { warm: '모임 참석자', direct: '모임 참석자', analytic: '모임 참석자' },
      say: { warm: '먼저 말을 걸어 줘요', direct: '짧게 답하는 편이에요', analytic: '하는 일을 자세히 물어요' },
      first: '처음 뵙네요. 어떤 일 하세요?',
      points: ['한 줄 소개', '상대 이야기로 잇기', '이름 두 번 부르기'] },
    { id: 'intro30', name: '30초 자기소개', desc: '학습 리포트의 초안으로 연습', role: '듣는 사람',
      cast: { warm: '듣는 사람', direct: '듣는 사람', analytic: '듣는 사람' },
      say: { warm: '웃으며 끝까지 들어 줘요', direct: '30초가 넘으면 끊어요', analytic: '한 줄 강점을 다시 물어요' },
      first: '30초 동안 자기소개 부탁드려요.',
      points: ['인사 → 이름', '한 줄 강점', '30초 안에 마치기'] }
  ];
  /* 오늘 일정 → 자리 (내 일정에서 고르기) */
  var eventScene = { e1: 'present', e2: 'client', e3: 'network', e4: 'interview' };
  /* 김지수가 「내가 자주 겪는 자리」로 고른 예시 */
  var sampleScenes = ['client', 'present'];
  var script = [
    {
      tag: '기본 질문',
      q: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.',
      sample: '안녕하세요, 5년 차 퍼포먼스 마케터 김지수입니다. 지난해 신규 고객 한 명을 데려오는 비용을 30% 낮춘 캠페인을 맡았고, 이 경험을 ○○커머스의 성장에 보태고 싶어 지원했습니다.',
      good: '숫자(30%)로 성과를 보여 줘서 기억에 남아요.',
      fix: '이름 다음에 한 박자 쉬면 첫인상이 더 차분해져요.'
    },
    {
      tag: '꼬리질문',
      q: '방금 말씀하신 30% 캠페인에서 지수 님이 맡은 역할은 정확히 무엇이었나요?',
      qGeneric: '방금 말씀하신 경험에서 지수 님이 맡은 역할은 정확히 무엇이었나요?',
      sample: '예산 배분과 광고 소재 테스트를 맡았습니다. 매주 소재 12개를 시험해 성과가 좋은 3개에 예산을 모았습니다.',
      good: '역할과 방법을 구체적으로 말했어요.',
      fix: '"그래서 결과는 ~였습니다"로 끝맺으면 답이 깔끔해져요.'
    },
    {
      tag: '기본 질문',
      q: '이직을 결심한 이유를 솔직하게 말씀해 주세요.',
      sample: '지금 회사에서 배운 것을 더 큰 규모에서 시험해 보고 싶습니다. 특히 ○○커머스가 새로 여는 카테고리를 키우는 데 힘을 보태고 싶습니다.',
      good: '지금 회사를 깎아내리지 않고 앞으로 하고 싶은 일을 말했어요.',
      fix: '마지막 문장은 면접관 눈을 3초 보며 말해 보세요.'
    }
  ];
  /* 채점 결과 — 통합 예시 디브리핑 값 그대로(종합 84 · Appearance 86 · Attitude 79 · Affect 88) */
  var result = {
    total: 84, pass: 70, verdict: '또렷하고 믿음직했어요',
    areas: [
      { key: 'appearance', a: 'Appearance', note: '옷차림 · 화면 구도', value: 86 },
      { key: 'attitude', a: 'Attitude', note: '시선 · 자세 · 말하기', value: 79 },
      { key: 'affect', a: 'Affect', note: '표정 · 편안함', value: 88 }
    ],
    feedback: '성과를 숫자로 말해서 믿음이 갔어요. 첫 문장만 한 박자 쉬고 시작해 보세요.',
    strengths: ['숫자로 성과를 말해서 기억에 남아요.', '지금 회사를 깎아내리지 않고 앞을 향해 말했어요.'],
    improve: ['답 끝에 "그래서 ~했습니다"로 결론을 한 번 더 말해 보세요.', '첫 문장 뒤 한 박자 쉬기 — 레벨 테스트의 Attitude 연습 포인트와 같아요.'],
    fixes: ['첫 문장 뒤에 한 박자 쉬기', '답 끝에 결론을 한 번 더 말하기', '마지막 3초는 눈을 보며 마치기'],
    better: { q: '이직을 결심한 이유', a: '더 큰 무대에서 제 강점을 시험해 보고 싶어서입니다. 지금 회사에서 고객 획득 비용을 30% 낮춘 방법을, ○○커머스의 새 카테고리에서 처음부터 설계해 보고 싶습니다.' }
  };

  /* 컨설팅 프로그램 — 원장님 제안서 문장 그대로 (가격은 싣지 않음) */
  var consulting = [
    { id: 'bs', name: 'BUSINESS STYLE CONSULTING', kr: '비즈니스 스타일 컨설팅', area: 'Appearance', desc: '현재의 직업과 역할, 체형과 라이프스타일을 진단해 옷차림과 헤어 메이크업, 옷장과 쇼핑의 기준을 만듭니다.', format: '그룹 컨설팅 4회, 1:1 코칭 1회, 메이크오버 1회' },
    { id: 'pb', name: 'PERSONAL BRAND CONSULTING', kr: '퍼스널 브랜드 컨설팅', area: 'Attitude · Affect', desc: '개인이 가진 전문성, 경험, 가치와 사회적 매력을 타인이 이해하고 선택할 수 있는 브랜드로 정리하는 1대1 프로그램입니다.', format: '1대1 맞춤형 컨설팅 5회 각 90분' },
    { id: 'ep', name: 'EXECUTIVE PRESENCE CONSULTING', kr: '이그제큐티브 프레즌스 컨설팅', area: '3A 전체', desc: 'CEO의 경영철학과 리더십이 옷차림과 그루밍, 자세와 시선, 목소리와 매너, 대화와 관계 경험을 통해 일관되게 전달되도록 설계하는 1대1 CEO PI 프로그램입니다.', format: 'CEO 1대1 컨설팅 8회 각 90분' }
  ];

  /* 수강권 — 가격은 모두 협의 중 */
  var passes = [
    { id: 'free', name: '무료 강의', price: '범위 협의 중', items: ['레벨 테스트 + 맞춤 커리큘럼', '오늘의 수업(5분 레슨) 맛보기', '상황 실습 한 줄 코칭', '실전 상황 시험 1 · 2단계', '강의 복습 카드'] },
    { id: 'full', name: '전체 수강권', price: '가격 협의 중', items: ['모든 강의 · 챕터', '상황 실습 · 스타일 실습실 전체 코칭', '실전 상황 시험 3 · 4단계 · 모든 자리', '자세한 채점 · 강사 피드백', '학습 리포트 전체 + 4주 종합 평가 · 수료증'] },
    { id: 'interview', name: '면접 집중반', price: '가격 협의 중', items: ['실전 상황 시험 면접 전 단계', '면접 일정 상황 실습', '2주 과정'] },
    { id: 'student', name: '수강생 체험', price: '가격 협의 중', note: '강의장 QR 가입', items: ['전체 수강권 30일 체험', '강의 복습 카드 전체'] }
  ];
  var qr = { code: 'HJS-1210', lecture: '12월 10일 대면 강의', trialDays: 30 };

  /* 수료 단계 (FIT 레벨 대신) · 수료증 — 문구 · 번호 · 날짜는 예시 */
  var levels = ['입문', '중급', '고급', '마스터'];
  var cert = {
    no: 'FIT-2612-0001', date: '2026년 12월 27일', course: '외면소통 입문 과정',
    text: '위 사람은 황정선 FIT 클래스의 외면소통 입문 4주 과정과 종합 평가를 마쳤기에 이 증서를 드립니다.'
  };

  return {
    persona: persona, today: today, areas: areas, test: test, course: course, chapters: chapters, lessons: lessons,
    progress: progress, review: review, task: task, fortune: fortune, outfit: outfit, wardrobe: wardrobe,
    events: events, upcoming: upcoming, coachTabs: coachTabs, prep: prep, interviewers: interviewers, stages: stages,
    script: script, result: result, consulting: consulting, passes: passes, qr: qr, levels: levels, cert: cert,
    situations: situations, eventScene: eventScene, sampleScenes: sampleScenes
  };
})();
