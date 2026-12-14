/* 황정선 FIT · 대안 2 게임형 FIT 퀘스트 — 예시 데이터
   - 문장 출처: 통합 예시(HwangsFIT_통합예시_261214/assets/js/data.js · app.js)에서 그대로 옮겨 적었다(폴더 사이 불러오기 없음).
   - 인물 · 일정 · 회사는 모두 가상이다(김지수, ○○커머스).
   - 코칭 문장은 기획 측 예시다 → 화면에 「AI 예시 · 원장님 감수 전」으로 표시한다.
   - 컨설팅 3종은 원장님 제안서 문장 그대로다.
   - 게임 장치(경험치 · 레벨 · 배지 · 세트 효과 · 시즌 패스 보상 · 원장님 말풍선 · 답 조각)는 대안 2를 위해 새로 쓴 예시다.
   - 보스 스테이지 = 그날의 중요한 자리(사람마다 다름). 상황별 상대 · 첫 질문 · 평가 포인트는 예시 → 「AI 예시 · 원장님 감수 전」.
     평가 포인트 설명은 통합 예시의 코칭 문장(준비하기 · 진단)에서 가져왔고, 첫 질문 일부는 이번에 새로 쓴 예시다. */
window.GAME_DATA = (function () {
  'use strict';

  var persona = { name: '김지수', short: '지수', job: '퍼포먼스 마케터 · 5년 차', goal: '이직 준비 중' };

  /* 예시 화면의 「오늘」 = 시즌 1 시작 4일째 */
  var today = { label: '12월 10일 목요일', md: '12.10', dow: '목', weather: '맑음', temp: 2, city: '서울', seasonDay: 4, born: '12월 7일 월요일' };

  var fortune = {
    color: '레드', hex: '#C8372D',
    line: '먼저 다가가면 좋은 일이 생기는 날',
    detail: '오늘은 먼저 인사를 건네고 상대 이름을 불러 주세요. 그 한마디가 자리의 온도를 바꿔요.',
    item: '토마토 레드 셔링 블라우스', itemHex: '#D9472B',
    why: '노란 기가 도는 레드라 웜 톤 얼굴빛을 환하게 받아 줘요.'
  };

  var outfitTip = '회의에선 재킷을 입고, 점심엔 단추 하나를 풀고, 저녁 모임에선 재킷을 벗으면 한 벌로 세 자리가 끝나요.';

  var events = [
    { id: 'e1', time: '10:00', end: '11:00', title: '팀 주간 회의', place: '본사 8층 회의실', kind: '회의', formality: '세미 포멀', xp: 20 },
    { id: 'e2', time: '12:30', end: '14:00', title: '거래처 점심 미팅', place: '광화문 한식당', kind: '거래처', formality: '포멀', xp: 20, main: true },
    { id: 'e3', time: '19:00', end: '21:30', title: '대학 동기 모임', place: '성수동 와인바', kind: '모임', formality: '캐주얼', xp: 20 }
  ];
  var upcoming = { id: 'e4', date: '12월 14일 월요일', dday: 4, time: '14:00', title: '○○커머스 2차 면접', place: '○○커머스 본사', kind: '면접' };
  var yesterday = { when: '어제 19:30', title: '소개팅', place: '성수동 레스토랑' };

  function route(who, talk, space, day) {
    return [
      { step: '누구를', q: '누구를 만나나요?', a: who },
      { step: '무슨 이야기', q: '무슨 이야기를 하나요?', a: talk },
      { step: '공간', q: '어떤 공간인가요?', a: space },
      { step: '하루 스케줄', q: '그날 하루는 어떻게 흘러가나요?', a: day }
    ];
  }

  /* 원장님 브리핑 첫마디(say)는 대안 2용 예시 문장 */
  var prep = {
    e1: {
      say: '숫자 하나로 시작하는 회의예요. 네 칸만 같이 볼까요?',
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
      say: '오늘 메인 퀘스트는 처음 만나는 거래처예요. 네 칸만 같이 볼까요?',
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
      say: '오늘의 마지막 퀘스트예요. 편하게, 네 칸만 볼까요?',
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

  var coachTabs = [
    { id: 'outfit', label: '옷차림' },
    { id: 'makeup', label: '메이크업' },
    { id: 'speech', label: '화법' },
    { id: 'nonverbal', label: '비언어' }
  ];

  /* 캐릭터 만들기 — 통합 예시 퍼스널 진단 문항 중 3개 (김지수의 답이 기본값) */
  var create = [
    { id: 'vein', a: 'Appearance', title: '속성 컬러 찾기', label: '손목 안쪽 혈관은 어떤 색에 가까운가요?', options: ['초록빛', '파란빛·보랏빛', '잘 모르겠어요'], sample: '초록빛', type: 'single',
      say: '반가워요! 지수 님의 캐릭터를 같이 만들어요. 세 가지만 물어볼게요. 정답은 없어요.' },
    { id: 'pace', a: 'Attitude', title: '말하기 속도', label: '중요한 자리에서 내 말 속도는', options: ['빨라지는 편', '적당해요', '느려지는 편'], sample: '빨라지는 편', type: 'single',
      say: '좋아요. 이번엔 중요한 자리에서의 나를 떠올려 볼까요?' },
    { id: 'tobe', a: 'Affect', title: '남기고 싶은 인상', label: '앞으로 기억되고 싶은 모습 (2개)', options: ['따뜻한', '믿음직한', '세련된', '유쾌한', '편안한', '당당한'], sample: ['따뜻한', '믿음직한'], type: 'multi', max: 2,
      say: '마지막이에요. 사람들이 지수 님을 어떻게 기억하면 좋겠어요?' }
  ];

  var palettes = {
    warm: { label: '웜', season: '가을 딥 계열', desc: '노란 기가 도는 깊은 색이 얼굴빛을 환하게 받아 줘요.',
      best: [['토마토 레드', '#D9472B'], ['브릭', '#9E3B26'], ['테라코타', '#B5562F'], ['카멜', '#B9864E'], ['머스터드', '#C99A2E'], ['올리브', '#6B6A3A'], ['딥 틸', '#1F5C5B'], ['초콜릿 브라운', '#5A3A29']] },
    cool: { label: '쿨', season: '겨울 클리어 계열', desc: '푸른 기가 도는 선명한 색이 얼굴빛을 맑게 보이게 해요.',
      best: [['버건디', '#7A1F33'], ['로즈 핑크', '#C9577A'], ['네이비', '#1F2E4D'], ['차콜', '#3A3D42'], ['라벤더', '#9C8FC4'], ['아이시 블루', '#A9C8E8'], ['에메랄드', '#11705A'], ['퓨어 화이트', '#FFFFFF']] },
    neutral: { label: '뉴트럴', season: '부드러운 중간 톤', desc: '너무 진하거나 쨍하지 않은, 한 톤 가라앉은 색이 편안해 보여요.',
      best: [['로즈우드', '#9A4F4F'], ['소프트 네이비', '#3B4A66'], ['토프', '#8B7D72'], ['세이지', '#8A9A7B'], ['더스티 핑크', '#C99A9A'], ['오프 화이트', '#F2EEE6'], ['그레이시 블루', '#7A8CA3'], ['와인', '#6E2A38']] }
  };

  var threeA = [
    { key: 'app', name: 'Appearance', ko: '신뢰가 보이는 외적 표현', note: '옷차림 · 컬러 · 화면 구도' },
    { key: 'att', name: 'Attitude', ko: '품격이 드러나는 태도', note: '시선 · 자세 · 말하기' },
    { key: 'aff', name: 'Affect', ko: '다시 만나고 싶은 감정', note: '표정 · 편안함' }
  ];
  var resultStats = { app: 86, att: 79, aff: 88, total: 84 };

  /* 장비실 — 세트 3개(캐릭터 그림 jisu_meeting · jisu_interview · jisu_date와 같은 옷) */
  var slots = [
    { id: 'top', label: '상의' },
    { id: 'outer', label: '겉옷' },
    { id: 'bottom', label: '하의' },
    { id: 'shoes', label: '신발' }
  ];
  var items = {
    blouse: { name: '토마토 레드 셔링 블라우스', short: '레드 블라우스', slot: 'top', set: 'meeting', png: 'assets/item/item_blouse.png', lucky: true },
    shirt: { name: '화이트 셔츠', short: '흰 셔츠', slot: 'top', set: 'interview' },
    silk: { name: '아이보리 리본 실크 블라우스', short: '실크 블라우스', slot: 'top', set: 'date', v2: 'silk' },
    blazer: { name: '네이비 싱글 재킷', short: '네이비 재킷', slot: 'outer', set: 'meeting', v2: 'blazer' },
    jacket: { name: '블랙 셋업 재킷', short: '블랙 재킷', slot: 'outer', set: 'interview' },
    coat: { name: '카멜 코트', short: '카멜 코트', slot: 'outer', set: 'date', v2: 'coat' },
    slacks: { name: '아이보리 와이드 슬랙스', short: '아이보리 슬랙스', slot: 'bottom', set: 'meeting', v2: 'slacks' },
    blackSlacks: { name: '블랙 셋업 슬랙스', short: '블랙 슬랙스', slot: 'bottom', set: 'interview' },
    skirt: { name: '브라운 플리츠 스커트', short: '브라운 스커트', slot: 'bottom', set: 'date', v2: 'skirt' },
    loafer: { name: '블랙 홀스빗 로퍼', short: '블랙 로퍼', slot: 'shoes', set: 'meeting', v2: 'loafer' },
    pumps: { name: '블랙 미들힐 펌프스', short: '블랙 펌프스', slot: 'shoes', set: 'interview' },
    boots: { name: '브라운 앵클부츠', short: '앵클부츠', slot: 'shoes', set: 'date', v2: 'boots' }
  };
  var sets = {
    meeting: { name: '회의 세트', img: 'jisu_meeting', effect: '신뢰감 세트', effectLine: '단정한 첫인상', items: { top: 'blouse', outer: 'blazer', bottom: 'slacks', shoes: 'loafer' }, fit: '오늘 일정 3개 · 거래처 점심', bonus: '행운 색 레드 버프 적용' },
    interview: { name: '면접 세트', img: 'jisu_interview', effect: '정돈 세트', effectLine: '답에 집중하는 차분함', items: { top: 'shirt', outer: 'jacket', bottom: 'blackSlacks', shoes: 'pumps' }, fit: 'D-4 ○○커머스 2차 면접', bonus: '포인트 색은 얼굴 가까이 한 곳만' },
    date: { name: '소개팅 세트', img: 'jisu_date', effect: '온기 세트', effectLine: '부드러운 첫 대화', items: { top: 'silk', outer: 'coat', bottom: 'skirt', shoes: 'boots' }, fit: '첫 만남 · 소개팅', bonus: '촉감이 부드러운 소재로 편안한 인상' }
  };

  /* 훈련장 · 보스 스테이지 */
  var cast = {
    warm: { name: '한서윤', role: '따뜻한 인사 담당자', desc: '편하게 묻고 끝까지 들어 줘요', lead: '편하게 말씀해 주세요.', img: 'int_warm' },
    direct: { name: '강도현', role: '직설적인 부서장', desc: '짧게 끊고 핵심을 다시 물어요', lead: '짧게, 핵심만 부탁합니다.', img: 'int_direct' },
    analytic: { name: '윤재이', role: '분석적인 팀 리더', desc: '숫자와 근거를 하나씩 확인해요', lead: '가능하면 숫자로 말씀해 주세요.', img: 'int_analytic' }
  };
  /* 보스 스테이지 = 그날의 중요한 자리. 면접만 끝까지 열려 있고, 나머지는 미리 보기(상대 · 첫 질문 · 평가 포인트) */
  var situations = [
    { id: 'interview', name: '2차 면접', icon: 'mic', who: null, role: null, scene: 'stage', full: true,
      where: '○○커머스 본사 · 12월 14일 월 14:00', q: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.',
      points: [['첫인상', '인사 · 첫 문장 — 이름 뒤에 한 박자 쉬기'], ['답변 구조', '결론 → 근거 → 마무리 한 줄'], ['구체성', '숫자 · 사례로 말하기(30% 캠페인)']] },
    { id: 'client', name: '거래처 미팅', icon: 'briefcase', who: 'direct', role: '거래처 팀장', scene: 'stage',
      where: '광화문 한식당 · 12:30', q: '내년 공동 프로모션, 조건부터 들어 볼까요?',
      points: [['결론 먼저', '조건은 "결론부터 말씀드리면…"으로 시작해요.'], ['숫자 근거', '예산 · 기간 · 기대 효과를 숫자 하나씩으로.'], ['관계 마무리', '"내부에서 확인하고 내일 오전까지 답드릴게요." 기한까지 말해요.']] },
    { id: 'present', name: '팀 발표', icon: 'chart', who: 'analytic', role: '청중 대표', scene: 'stage',
      where: '본사 8층 회의실 · 10:00', q: '그래서 결론이 뭔가요? 30초로 말씀해 주세요.',
      points: [['결론 먼저', '결론 → 이유 두 개 → 다음 할 일 순서로 1분 안에.'], ['쉬운 말', '숫자 하나로 시작: "이번 주 핵심은 전환율 2.4%입니다."'], ['질문 받기', '끝나면 2초 멈추고 "질문 있으실까요?"']] },
    { id: 'first', name: '첫 만남', icon: 'chat', who: 'warm', role: '처음 만나는 상대', scene: 'town',
      where: '처음 만나는 자리', q: '주말엔 주로 뭐 하세요?',
      points: [['첫인사', '먼저 인사를 건네고 상대 이름을 불러 주세요.'], ['질문으로 잇기', '내 답 뒤에 상대 이야기에서 질문 하나 더.'], ['마무리 인사', '헤어질 때 오늘 좋았던 점 하나를 말해요.']] },
    { id: 'network', name: '모임 첫인사', icon: 'users', who: 'analytic', role: '옆자리 참석자', scene: 'town',
      where: '성수동 와인바 · 19:00', q: '처음 뵙네요. 여기는 어떻게 오시게 됐어요?',
      points: [['먼저 인사', '먼저 다가가면 좋은 일이 생겨요 — 인사는 내가 먼저.'], ['이름 두 번 부르기', '대화 중 상대 이름을 두 번 불러 주세요.'], ['가벼운 질문 하나', '첫 5분에 가벼운 질문 하나로 대화를 열어요.']] },
    { id: 'intro30', name: '30초 자기소개', icon: 'user', who: 'direct', role: '세미나 진행자', scene: 'stage',
      where: '세미나 · 강의 첫 시간', q: '한 분씩 30초 자기소개 부탁드립니다.',
      points: [['이름 뒤 한 박자', '이름 뒤에 숨 한 번이면 충분해요.'], ['한 줄 강점', '"숫자 뒤의 고객 마음을 읽는 마케터예요."'], ['오늘의 마음', '인사 → 이름 → 한 줄 강점 → 오늘의 마음으로 끝내요.']] }
  ];
  /* 내 일정에서 고르기: 오늘 일정 3개 + D-4 면접 → 그 자리에 맞는 보스 */
  var schedulePicks = [
    { id: 'e1', time: '10:00', title: '팀 주간 회의', situation: 'present' },
    { id: 'e2', time: '12:30', title: '거래처 점심 미팅', situation: 'client', main: true },
    { id: 'e3', time: '19:00', title: '대학 동기 모임', situation: 'network' },
    { id: 'e4', time: 'D-4', title: '○○커머스 2차 면접', situation: 'interview', boss: true }
  ];
  var intensity = ['편안하게', '보통', '강하게'];
  var stages = [
    { n: 1, name: '기본 질문', desc: '자기소개 · 지원 동기', free: true },
    { n: 2, name: '꼬리질문', desc: '내 답변에 이어지는 질문', free: true },
    { n: 3, name: '압박 면접', desc: '까다로운 면접관과 연습', free: false },
    { n: 4, name: '실전 종합', desc: '처음부터 끝까지 + 상세 피드백', free: false }
  ];
  /* 라운드 = 질문 하나. 답 조각(pieces)은 통합 예시의 모범 답변을 나눈 것 + 코칭 문장에 맞춘 예시 */
  var rounds = [
    { tag: '기본 질문', q: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.', withLead: true,
      pieces: [['첫인사', '안녕하세요, 5년 차 퍼포먼스 마케터 김지수입니다.'], ['성과 숫자', '지난해 신규 고객 한 명을 데려오는 비용을 30% 낮춘 캠페인을 맡았고,'], ['지원 동기', '이 경험을 ○○커머스의 성장에 보태고 싶어 지원했습니다.']],
      good: '숫자(30%)로 성과를 보여 줘서 기억에 남아요.', fix: '이름 다음에 한 박자 쉬면 첫인상이 더 차분해져요.' },
    { tag: '꼬리질문', q: '방금 말씀하신 30% 캠페인에서 지수 님이 맡은 역할은 정확히 무엇이었나요?',
      pieces: [['맡은 역할', '예산 배분과 광고 소재 테스트를 맡았습니다.'], ['방법', '매주 소재 12개를 시험해 성과가 좋은 3개에 예산을 모았습니다.'], ['결과로 맺기', '그래서 결과는 신규 고객 비용 30% 절감이었습니다.']],
      good: '역할과 방법을 구체적으로 말했어요.', fix: '"그래서 결과는 ~였습니다"로 끝맺으면 답이 깔끔해져요.' },
    { tag: '기본 질문', q: '이직을 결심한 이유를 솔직하게 말씀해 주세요.',
      pieces: [['앞을 향한 이유', '지금 회사에서 배운 것을 더 큰 규모에서 시험해 보고 싶습니다.'], ['회사와 잇기', '특히 ○○커머스가 새로 여는 카테고리를 키우는 데 힘을 보태고 싶습니다.'], ['좋은 마무리', '지금 팀과도 좋은 관계로 마무리할 계획입니다.']],
      good: '지금 회사를 깎아내리지 않고 앞으로 하고 싶은 일을 말했어요.', fix: '마지막 문장은 면접관 눈을 3초 보며 말해 보세요.' }
  ];
  var verdict = { tag: '면접 볼 준비 완료', line: '또렷하고 믿음직했어요', sub: '지난 연습보다 10점 올랐어요' };
  var moments = [['1:12', '비용을 30% 낮췄다고 숫자로 답했어요', true], ['3:40', '생각하는 동안 시선이 아래로 내려갔어요', false], ['8:05', '웃으며 감사 인사로 마쳤어요', true]];
  var nextQuests = ['첫 문장 뒤에 한 박자 쉬기', '답 끝에 결론을 한 번 더 말하기', '마지막 3초는 눈을 보며 마치기'];
  /* 원장님 한마디 — 대안 2용 예시 문장(AI 예시 · 원장님 감수 전) */
  var mentorWord = '숫자로 말한 첫 답, 믿음이 갔어요. 다음엔 이름 뒤에 숨 한 번만 쉬어 봐요. 그럼 훨씬 차분하게 들려요.';
  var badge = { name: '첫 보스 도전', sub: '2차 면접 스테이지 1 완료' };

  /* 아카데미 — 강의 루트 4모듈 + 3A 프로그램 제목(원장님 원고) */
  var academy = {
    route: [
      { step: '누구를', title: '누구를 만나나', lesson: '상대에 따라 달라지는 첫인상의 기준', min: 3 },
      { step: '무슨 이야기', title: '무슨 이야기를 하나', lesson: '대화 목적에 맞는 옷의 격식', min: 3 },
      { step: '공간', title: '어떤 공간인가', lesson: '회의실·식당·좌식·야외에서 달라지는 것', min: 4 },
      { step: '하루 스케줄', title: '하루가 어떻게 흐르나', lesson: '일정 여러 개를 한 벌로 소화하는 법', min: 3 }
    ],
    threeA: [
      { a: 'Appearance', title: '신뢰가 보이게 하라', desc: '역할과 상황에 맞는 복장과 그루밍' },
      { a: 'Attitude Ⅰ', title: '몸이 먼저 말한다', desc: '자세 · 시선 · 표정 · 제스처 · 인사' },
      { a: 'Attitude Ⅱ', title: '품격은 화법에서 드러난다', desc: '목소리 · 경청 · 질문 · 칭찬 · 거절' },
      { a: 'Affect', title: '어떤 감정을 남길 것인가', desc: '여유 · 따뜻함 · 안정감 · 적절한 거리감' }
    ],
    review: {
      title: '12월 10일 대면 강의 복습',
      cards: [
        { h: '말하기 전에 이미 읽혀요', p: '옷차림과 표정은 첫마디보다 먼저 도착해요. 오늘 만날 사람에게 무엇을 먼저 보여 줄지 정해 보세요.' },
        { h: '격식은 상대를 위한 예의', p: '내가 편한 옷보다, 그 자리와 상대에 맞는 옷이 신뢰를 만들어요.' },
        { h: '포인트 색은 얼굴 가까이 한 곳', p: '포인트는 한 곳이면 충분해요. 얼굴 가까이 둘수록 인상이 밝아져요.' },
        { h: '첫 문장은 천천히', p: '긴장하면 첫 문장이 빨라져요. 이름 뒤에 숨 한 번이면 충분해요.' },
        { h: '헤어질 때 남는 것', p: '마지막 인사에서 오늘 좋았던 점 하나를 말해 보세요. 그 감정이 다음 만남으로 이어져요.' }
      ]
    },
    task: '거울 앞에서 인사 세 번 — 눈맞춤 3초, 미소, 고개는 가볍게.',
    season: { name: '시즌 1 「첫인상」', weeks: ['첫 문장', '시선 · 자세', '목소리 · 경청', '시즌 결산'] }
  };

  /* 컨설팅 프로그램 — 원장님 제안서 문장 그대로 (가격은 싣지 않음) */
  var consulting = [
    { id: 'bs', name: 'BUSINESS STYLE CONSULTING', kr: '비즈니스 스타일 컨설팅', area: 'Appearance',
      desc: '현재의 직업과 역할, 체형과 라이프스타일을 진단해 옷차림과 헤어 메이크업, 옷장과 쇼핑의 기준을 만듭니다.',
      format: '그룹 컨설팅 4회, 1:1 코칭 1회, 메이크오버 1회' },
    { id: 'pb', name: 'PERSONAL BRAND CONSULTING', kr: '퍼스널 브랜드 컨설팅', area: 'Attitude · Affect',
      desc: '개인이 가진 전문성, 경험, 가치와 사회적 매력을 타인이 이해하고 선택할 수 있는 브랜드로 정리하는 1대1 프로그램입니다.',
      format: '1대1 맞춤형 컨설팅 5회 각 90분' },
    { id: 'ep', name: 'EXECUTIVE PRESENCE CONSULTING', kr: '이그제큐티브 프레즌스 컨설팅', area: '3A 전체',
      desc: 'CEO의 경영철학과 리더십이 옷차림과 그루밍, 자세와 시선, 목소리와 매너, 대화와 관계 경험을 통해 일관되게 전달되도록 설계하는 1대1 CEO PI 프로그램입니다.',
      format: 'CEO 1대1 컨설팅 8회 각 90분' }
  ];
  var contacts = ['카카오톡', '전화', '이메일'];

  /* 시즌 패스 — 무료 · 플러스 두 줄. 보상은 레벨마다 미리 정해져 있고 뽑기(확률형 보상)는 없다 */
  var pass = {
    levels: [2, 3, 4, 5, 6],
    free: ['스킬북 카드 2장', '와펜 「첫 퀘스트」', '캐릭터 카드 테마 · 크림', '스킬북 카드 3장', '시즌 결산 요약'],
    plus: ['코칭 4탭 자세히 보기', '훈련장 3단계 압박 면접', '훈련장 4단계 실전 종합', '자세한 스테이지 분석', '4주 뒤 재진단 비교 · PDF'],
    plans: [
      { id: 'free', name: '무료', price: '0원', items: ['오늘의 퀘스트 3개 · 행운 색 버프', '퀘스트 브리핑 가벼운 코칭', '훈련장 1 · 2단계', '캐릭터 카드 요약', '스킬북(복습 카드)'] },
      { id: 'plus', name: '시즌 패스 플러스', price: '협의 중', items: ['코칭 자세히 · 한도 없음', '훈련장 3 · 4단계', '자세한 스테이지 분석', '캐릭터 카드 전체 + PDF', '시즌 결산 · 4주 뒤 재진단'] },
      { id: 'boss', name: '면접 2주 이용권', price: '협의 중', items: ['훈련장 전 단계', '보스 스테이지 준비 코칭'] },
      { id: 'student', name: '수강생 체험', price: 'QR 가입 시', items: ['플러스 30일 체험', '스킬북 전체'] }
    ]
  };

  return {
    persona: persona, today: today, fortune: fortune, outfitTip: outfitTip,
    events: events, upcoming: upcoming, yesterday: yesterday, prep: prep, coachTabs: coachTabs,
    create: create, palettes: palettes, threeA: threeA, resultStats: resultStats,
    slots: slots, items: items, sets: sets,
    cast: cast, situations: situations, schedulePicks: schedulePicks, intensity: intensity, stages: stages, rounds: rounds, verdict: verdict, moments: moments,
    nextQuests: nextQuests, mentorWord: mentorWord, badge: badge,
    academy: academy, consulting: consulting, contacts: contacts, pass: pass
  };
})();
