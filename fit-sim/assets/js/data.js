/* 황정선 FIT · 대안 4 「시뮬레이션형 FIT 스토리」 — 예시 데이터 (기획안 v0.1 · 2026-12-14)
   - 문장 출처: 통합 예시(HwangsFIT_통합예시_261214/assets/js/data.js)의 일정 · 준비 · 연습 · 클래스 · 컨설팅 문장을 그대로 옮겼다(폴더 사이 불러오기 없음).
   - 인물 · 일정 · 회사는 모두 가상이다(김지수, ○○커머스, 한서윤 · 강도현 · 윤재이, 정우진(대안 4에서 새로 만든 가상 인물)).
   - 연애 시뮬레이션 게임의 「문법」(장면 · 대화창 · 이름표 · 선택지 · 호감도 · 루트 · 엔딩 · 앨범)만 빌렸다. 연애 앱이 아니다.
   - 대사 · 선택지 · 반응 · 원장님 팁 · 엔딩 문장은 대안 4를 위해 새로 쓴 예시다 → 화면에 「AI 예시 · 원장님 감수 전」으로 표시한다.
   - 「상대의 마음」 세 칸은 3A와 짝이다: 신뢰 ↔ Appearance · 편안함 ↔ Attitude · 기억 ↔ Affect. 시작 눈금은 나의 첫인상 카드(3A 기준선).
     외모 점수가 아니다 — 옷차림의 격식 · 말의 내용 · 태도 · 마무리로만 오르내린다.
   - 면접 루트를 모두 좋은 선택(+ 원장님 추천 의상)으로 끝내면 Appearance 86 · Attitude 79 · Affect 88 · 종합 84 (통합 예시 디브리핑 숫자와 같음). */
window.SIM_DATA = (function () {
  'use strict';

  var persona = { name: '김지수', short: '지수', job: '퍼포먼스 마케터 · 5년 차', goal: '이직 준비 중' };
  var today = { label: '12월 10일 목요일', md: '12.10', dow: '목', weather: '맑음', temp: 2, city: '서울', streak: 4 };

  var fortune = {
    color: '레드', hex: '#C8372D',
    line: '먼저 다가가면 좋은 일이 생기는 날',
    detail: '오늘은 먼저 인사를 건네고 상대 이름을 불러 주세요. 그 한마디가 자리의 온도를 바꿔요.',
    item: '토마토 레드 셔링 블라우스', itemHex: '#D9472B',
    why: '노란 기가 도는 레드라 웜 톤 얼굴빛을 환하게 받아 줘요.',
    bonus: '행운 색을 입고 만나면 첫 반응에 「기억 +3」'
  };
  var outfitTip = '회의에선 재킷을 입고, 점심엔 단추 하나를 풀고, 저녁 모임에선 재킷을 벗으면 한 벌로 세 자리가 끝나요.';

  /* 오늘 만나는 사람 = 오늘의 에피소드(장 3개) */
  var events = [
    { id: 'e1', ch: 1, time: '10:00', end: '11:00', title: '팀 주간 회의', place: '본사 8층 회의실', kind: '회의', formality: '세미 포멀', route: 'present' },
    { id: 'e2', ch: 2, time: '12:30', end: '14:00', title: '거래처 점심 미팅', place: '광화문 한식당', kind: '거래처', formality: '포멀', route: 'client', main: true },
    { id: 'e3', ch: 3, time: '19:00', end: '21:30', title: '대학 동기 모임', place: '성수동 와인바', kind: '모임', formality: '캐주얼', route: 'network' }
  ];
  var upcoming = { id: 'e4', date: '12월 14일 월요일', dday: 4, time: '14:00', title: '○○커머스 2차 면접', place: '○○커머스 본사', kind: '면접', route: 'interview' };
  var yesterday = { id: 'e0', when: '어제 19:30', title: '소개팅', place: '성수동', kind: '소개팅', route: 'first' };

  /* AI 배역 — 같은 AI 가상 인물이 자리마다 배역만 바꾼다(그림 · 목소리 비용을 늘리지 않으려는 제안) */
  var cast = {
    warm: { name: '한서윤', base: '따뜻한 인사 담당자', desc: '편하게 묻고 끝까지 들어 줘요' },
    direct: { name: '강도현', base: '직설적인 부서장', desc: '짧게 끊고 핵심을 다시 물어요' },
    analytic: { name: '윤재이', base: '분석적인 팀 리더', desc: '숫자와 근거를 하나씩 확인해요' },
    first: { name: '정우진', base: '처음 만나는 상대', desc: '천천히 묻고 잘 들어 줘요', fresh: true }
  };

  /* 루트 = 상황별 실전 연습(사람마다 다른 자리). 상대역 · 첫 대사 · 보는 것 3가지(통합 예시 practice.scenes 그대로) */
  var routes = [
    { id: 'interview', name: '면접', short: '면접', who: 'warm', lineup: ['warm', 'analytic', 'direct'], role: '면접관 세 명 중 한 명', bg: 'interview',
      first: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.', points: ['첫 문장', '근거와 숫자', '시선과 자세'],
      from: 'e4', place: '○○커머스 본사 면접실', when: 'D-4 · 12월 14일 월 14:00', desc: '자기소개 · 꼬리질문 · 이직 이유, 세 장면', playable: true, rec: 'interview' },
    { id: 'client', name: '거래처 미팅', short: '거래처 미팅', who: 'direct', role: '거래처 팀장', bg: 'restaurant',
      first: '내년 공동 프로모션, 조건부터 들어 볼까요?', points: ['결론 먼저', '숫자 근거', '관계를 지키는 마무리'],
      from: 'e2', place: '광화문 한식당 룸', when: '오늘 12:30', desc: '관계 쌓기 · 조건 말하기 · 거절하기', rec: 'meeting' },
    { id: 'present', name: '발표·보고', short: '발표·보고', who: 'analytic', role: '팀장 · 임원 청중', bg: 'meeting',
      first: '그래서 결론이 뭔가요? 30초로 말씀해 주세요.', points: ['결론 먼저', '쉬운 말', '질문 받기'],
      from: 'e1', place: '본사 8층 회의실', when: '오늘 10:00', desc: '결론 먼저 말하기 · 질문 받기', rec: 'meeting' },
    { id: 'first', name: '첫 만남·소개팅', short: '소개팅', who: 'first', role: '처음 만나는 상대', bg: 'cafe',
      first: '주말엔 주로 뭐 하세요?', points: ['첫인사', '질문으로 대화 잇기', '마무리 인사'],
      from: 'e0', place: '성수동 작은 카페', when: '저녁 7시 30분', desc: '첫인사 · 대화 잇기 · 마무리 인사, 세 장면', playable: true, rec: 'date' },
    { id: 'network', name: '모임·네트워킹', short: '모임', who: 'warm', role: '처음 보는 모임 사람', bg: 'cafe', tint: 'night',
      first: '처음 뵙네요. 어떤 일 하세요?', points: ['한 문장 소개', '공통점 찾기', '다음 약속'],
      from: 'e3', place: '성수동 와인바', when: '오늘 19:00', desc: '처음 보는 사람에게 말 걸기', rec: 'meeting' },
    { id: 'intro30', name: '30초 자기소개', short: '30초 소개', who: 'analytic', role: '듣는 사람', bg: 'meeting', tint: 'day',
      first: '30초 동안 자기소개 부탁드려요.', points: ['30초 안에', '핵심 한 가지', '마무리 문장'],
      from: null, place: '세미나 · 강의 첫 시간', when: '일정 없이 언제든', desc: '첫인상 카드의 첫 문장으로 연습', rec: 'interview' }
  ];

  /* 내 일정에서 고르기 → 그 자리에 맞는 루트 */
  var picks = [
    { id: 'e2', time: '12:30', title: '거래처 점심 미팅', route: 'client', main: true },
    { id: 'e1', time: '10:00', title: '팀 주간 회의', route: 'present' },
    { id: 'e3', time: '19:00', title: '대학 동기 모임', route: 'network' },
    { id: 'e4', time: 'D-4', title: '○○커머스 2차 면접', route: 'interview' },
    { id: 'e0', time: '어제', title: '19:30 소개팅 · 다시 해 보기', route: 'first', replay: true }
  ];

  /* 의상 = 이벤트 선택. 세트 3개(오늘의 한 벌 = 통합 예시 웜 톤 한 벌) */
  var sets = {
    meeting: { name: '오늘의 한 벌', sub: '신뢰감 세트', line: '단정한 첫인상', lucky: true,
      items: [['상의', '토마토 레드 셔링 블라우스', '#D9472B', 'top'], ['아우터', '네이비 싱글 재킷', '#22304A', 'outer'], ['하의', '아이보리 와이드 슬랙스', '#EFE6D6', 'bottom'], ['포인트', '골드 작은 귀걸이', '#C9A45C', 'point']] },
    interview: { name: '면접 세트', sub: '정돈 세트', line: '답에 집중하는 차분함',
      items: [['상의', '화이트 셔츠', '#F4F2EE', 'top'], ['아우터', '네이비 셋업 재킷', '#1F2A44', 'outer'], ['하의', '네이비 셋업 슬랙스', '#1F2A44', 'bottom'], ['포인트', '골드 작은 귀걸이', '#C9A45C', 'point']] },
    date: { name: '소개팅 세트', sub: '온기 세트', line: '부드러운 첫 대화',
      items: [['상의', '테라코타 소프트 니트', '#B5562F', 'top'], ['아우터', '카멜 코트', '#B9864E', 'outer'], ['하의', '브라운 플리츠 스커트', '#6B4632', 'skirt'], ['포인트', '골드 작은 귀걸이', '#C9A45C', 'point']] }
  };
  var setOrder = ['meeting', 'interview', 'date'];

  /* 첫 반응 — 상대가 나를 처음 본 순간(의상이 바꾼다). d = 상대의 마음 변화. 외모를 평가하는 말은 쓰지 않는다 */
  var firstReact = {
    interview: {
      interview: { face: 'smile', text: '어서 오세요. 단정하게 준비해 오셨네요.', d: { trust: 8 }, grade: 'best',
        tip: '면접 세트 — 원장님 추천. 포인트 색은 얼굴 가까이 한 곳만, 오늘은 골드 귀걸이 하나로 충분해요.' },
      meeting: { face: 'base', text: '어서 오세요. 표정이 밝아 보여서 좋네요.', d: { trust: 4, memory: 3 }, grade: 'ok',
        tip: '행운 색 레드는 기억에 남아요. 다만 면접에선 레드를 작은 포인트로 줄이면 신뢰가 더 쌓여요.' },
      date: { face: 'base', text: '어서 오세요. 편하게 앉으세요.', d: { ease: 2 }, grade: 'miss',
        tip: '부드러운 차림은 편안해 보이지만, 면접 자리엔 재킷 한 겹이 「준비해 왔다」는 신호가 돼요.' }
    },
    client: {
      meeting: { face: 'smile', text: '격식 있게 와 주셨네요. 그럼 시작해 볼까요?', d: { trust: 6, memory: 3 }, grade: 'best',
        tip: '오늘의 한 벌 — 원장님 추천. 첫 만남이니 재킷은 끝까지 입고 시작하세요.' },
      interview: { face: 'base', text: '오늘 중요한 발표라도 있으신가 봐요.', d: { trust: 4, ease: -1 }, grade: 'ok',
        tip: '면접 세트는 조금 딱딱해 보일 수 있어요. 식사 자리엔 내 톤 컬러 이너가 대화를 부드럽게 해요.' },
      date: { face: 'base', text: '오늘은 편한 자리인가 봅니다.', d: { ease: 2 }, grade: 'miss',
        tip: '거래처 첫 만남엔 진한 재킷이 먼저 신뢰를 보여 줘요.' }
    },
    present: {
      meeting: { face: 'smile', text: '재킷까지 챙기셨네요. 바로 들어 보죠.', d: { trust: 6 }, grade: 'best',
        tip: '보고할 때만 재킷을 입어도 격식이 충분해요. 화면 앞에서는 무늬 없는 상의가 깔끔해요.' },
      interview: { face: 'base', text: '오늘 보고, 꽤 준비하고 오셨네요.', d: { trust: 5, ease: -1 }, grade: 'ok',
        tip: '팀 회의엔 셋업이 조금 무거울 수 있어요. 재킷 하나로도 충분해요.' },
      date: { face: 'base', text: '오늘은 좀 편하게 오셨네요.', d: { ease: 2 }, grade: 'miss',
        tip: '발표하는 날엔 단색 재킷 하나가 말보다 먼저 정리된 인상을 줘요.' }
    },
    first: {
      date: { face: 'smile', text: '편안해 보이셔서, 저도 긴장이 좀 풀리네요.', d: { ease: 6, memory: 2 }, grade: 'best',
        tip: '소개팅 세트 — 원장님 추천. 촉감이 부드러운 소재가 편안한 인상을 줘요.' },
      meeting: { face: 'base', text: '퇴근하고 바로 오셨어요? 오늘 바쁘셨겠어요.', d: { trust: 4, memory: 2 }, grade: 'ok',
        tip: '오늘의 한 벌도 좋아요. 재킷만 벗으면 한결 편안한 자리가 돼요.' },
      interview: { face: 'base', text: '혹시 오늘 발표 같은 거 있으셨어요?', d: { trust: 4, ease: -2 }, grade: 'miss',
        tip: '셋업은 첫 만남에 조금 딱딱해 보일 수 있어요. 니트 한 벌이면 대화가 부드러워져요.' }
    },
    network: {
      meeting: { face: 'smile', text: '반가워요. 오늘 하루 길으셨죠?', d: { ease: 4, memory: 3 }, grade: 'best',
        tip: '재킷을 벗고 블라우스만으로. 레드 하나로 이미 충분히 화사해요.' },
      interview: { face: 'base', text: '회사에서 바로 오셨나 봐요.', d: { trust: 3, ease: -2 }, grade: 'miss',
        tip: '모임엔 재킷을 벗어도 완성되는 이너가 좋아요.' },
      date: { face: 'smile', text: '처음 뵙는데도 편안한 분 같아요.', d: { ease: 5 }, grade: 'ok',
        tip: '부드러운 니트도 잘 어울리는 자리예요. 가방은 작게 — 테이블이 좁을 수 있어요.' }
    },
    intro30: {
      interview: { face: 'smile', text: '준비 많이 하셨네요. 시작해 주세요.', d: { trust: 6 }, grade: 'best',
        tip: '단정한 차림이 30초를 더 또렷하게 들리게 해요.' },
      meeting: { face: 'base', text: '네, 편하게 시작해 주세요.', d: { trust: 4, memory: 2 }, grade: 'ok',
        tip: '행운 색 레드는 기억에 남아요. 첫 문장도 그만큼 또렷하게.' },
      date: { face: 'base', text: '네, 시작해 주세요.', d: { ease: 2 }, grade: 'ok',
        tip: '어떤 옷이든 30초의 핵심은 첫 문장이에요.' }
    }
  };

  /* 끝까지 열린 루트의 장면(대사 · 선택지). opts: k · grade(best/ok/miss) · dir(지문) · text · d(마음 변화) · react · tip */
  var scripts = {
    interview: [
      { t: 'loc', kicker: 'ROUTE · 면접', title: 'D-4 · 2차 면접', sub: '○○커머스 본사 면접실 · 12월 14일 월 14:00' },
      { t: 'nar', text: '노크 두 번. 문을 열자 면접관 세 명이 고개를 든다.' },
      { t: 'first', who: 'warm' },
      { t: 'choice', id: 'b1', point: '첫 문장', who: 'warm', q: '반갑습니다. 1분 정도로 자기소개 부탁드릴게요.',
        opts: [
          { k: 'A', grade: 'best', dir: '이름 뒤 한 박자 쉬고', text: '5년 차 퍼포먼스 마케터 김지수입니다. 신규 고객 비용을 30% 낮춘 캠페인을 맡았습니다.',
            d: { trust: 4, ease: 6, memory: 5 }, react: { face: 'smile', text: '숫자로 들으니 바로 그려지네요. 편하게 이어 가 주세요.' },
            tip: '이름 뒤 한 박자, 좋았어요. 숫자(30%)로 시작하니 기억에 남아요.' },
          { k: 'B', grade: 'ok', text: '성실하고 책임감이 강한 사람입니다. 맡은 일은 끝까지 해냅니다.',
            d: { trust: 1, ease: 2, memory: -3 }, react: { face: 'base', text: '네, 그 책임감이 드러난 경험을 하나 들어 볼까요?' },
            tip: '형용사보다 숫자 하나. 「30% 낮춘 캠페인」처럼 장면이 그려지는 말로 시작해 보세요.' },
          { k: 'C', grade: 'miss', dir: '고개를 숙이며', text: '제가 긴장을 많이 해서요… 죄송합니다. 그래도 해 보겠습니다.',
            d: { trust: -2, ease: 1, memory: -2 }, react: { face: 'base', text: '천천히 하셔도 괜찮아요.' },
            tip: '사과로 시작하면 강점보다 걱정이 먼저 전해져요. 인사 → 이름 → 한 줄 강점 순서로.' }
        ] },
      { t: 'nar', show: 'analytic', text: '옆자리의 윤재이 팀 리더가 태블릿에서 눈을 들었다.' },
      { t: 'choice', id: 'b2', point: '근거와 숫자', who: 'analytic', q: '방금 말씀하신 30% 캠페인에서 지수 님이 맡은 역할은 정확히 무엇이었나요?',
        qAlt: { unless: ['b1', 'A'], text: '방금 말씀하신 경험에서 지수 님이 맡은 역할은 정확히 무엇이었나요?' },
        opts: [
          { k: 'A', grade: 'best', text: '예산 배분과 소재 테스트를 맡았습니다. 매주 12개를 시험해 좋은 3개에 예산을 모았고, 그래서 비용이 30% 줄었습니다.',
            d: { trust: 5, ease: 4, memory: 4 }, react: { face: 'smile', text: '역할, 방법, 결과가 한 번에 들리네요.' },
            tip: '역할과 방법을 구체적으로 말하고 「그래서 결과는」으로 맺었어요. 답이 깔끔해요.' },
          { k: 'B', grade: 'ok', text: '팀 전체가 함께 만든 결과라서, 제 몫을 딱 나누기는 어렵습니다.',
            d: { trust: -1, ease: 2, memory: -1 }, react: { face: 'base', text: '겸손하시네요. 그래도 지수 님이 직접 한 일이 궁금해요.' },
            tip: '팀을 존중하면서도 내 몫은 숫자로. 「제 몫을 나눠 말씀드리면」으로 시작해 보세요.' },
          { k: 'C', grade: 'miss', text: '사실상 제가 거의 다 했다고 보시면 됩니다.',
            d: { trust: -3, ease: -3, memory: 1 }, react: { face: 'base', text: '…그렇군요. 구체적으로는요?' },
            tip: '크게 말하기보다 정확하게. 방법과 숫자가 신뢰를 만들어요.' }
        ] },
      { t: 'nar', show: 'direct', text: '강도현 부서장이 팔짱을 낀 채 지수를 바라본다.' },
      { t: 'choice', id: 'b3', point: '시선과 자세', who: 'direct', q: '이직을 결심한 이유를 솔직하게 말씀해 주세요.',
        opts: [
          { k: 'A', grade: 'best', dir: '질문한 부서장을 보며, 마지막 문장은 3초 눈맞춤', text: '배운 것을 더 큰 규모에서 시험해 보고 싶습니다. ○○커머스의 새 카테고리를 키우는 데 힘을 보태고 싶습니다.',
            d: { trust: 2, ease: 10, memory: 6 }, react: { face: 'smile', text: '앞을 보고 말씀하시니 듣기 좋네요.' },
            tip: '지금 회사를 깎아내리지 않고 앞으로 하고 싶은 일을 말했어요. 마지막 3초 눈맞춤까지 좋았어요.' },
          { k: 'B', grade: 'ok', dir: '책상 위 서류를 보며', text: '지금 회사는 성장이 좀 정체돼서요. 더 늦기 전에 옮기고 싶었습니다.',
            d: { trust: 0, ease: -2, memory: -2 }, react: { face: 'base', text: '지금 회사 이야기보다, 여기서 하고 싶은 일을 듣고 싶네요.' },
            tip: '떠나는 이유보다 오고 싶은 이유. 시선은 질문한 사람에게 먼저 두세요.' },
          { k: 'C', grade: 'miss', dir: '빠르게', text: '솔직히 연봉과 복지가 더 좋다고 들어서요.',
            d: { trust: -2, ease: -3, memory: -3 }, react: { face: 'base', text: '솔직하시네요. 그것 말고는요?' },
            tip: '조건도 중요한 이유지만, 첫 답은 앞으로 하고 싶은 일로. 말끝은 천천히요.' }
        ] },
      { t: 'say', who: 'warm', good: { face: 'smile', text: '오늘 이야기 잘 들었습니다. 숫자로 말씀해 주셔서 기억에 남네요.' },
        normal: { face: 'base', text: '오늘 이야기 잘 들었습니다. 결과는 이번 주 안에 연락드릴게요.' } },
      { t: 'nar', good: '문을 닫고 나오는 길, 지수는 어깨를 한 번 편하게 내렸다.', normal: '문을 닫고 나오는 길, 지수는 첫 문장을 다시 떠올려 보았다.' },
      { t: 'end' }
    ],
    first: [
      { t: 'loc', kicker: 'ROUTE · 첫 만남 · 소개팅', title: '첫 만남', sub: '성수동 작은 카페 · 저녁 7시 30분' },
      { t: 'nar', show: 'first', text: '약속 5분 전. 창가 자리에 앉아 있던 사람이 일어나 가볍게 고개를 숙인다.' },
      { t: 'first', who: 'first' },
      { t: 'choice', id: 'f1', point: '첫인사', who: 'first', q: '안녕하세요, 지수 님 맞으시죠? 정우진입니다.',
        opts: [
          { k: 'A', grade: 'best', dir: '일어서서 눈을 맞추며', text: '네, 김지수입니다. 오시는 길 괜찮으셨어요?',
            d: { trust: 5, ease: 8, memory: 3 }, react: { face: 'smile', text: '네, 덕분에요. 지수 님은 일찍 오셨네요.' },
            tip: '이름을 말하고, 상대를 향한 질문 하나. 첫인사는 그걸로 충분해요.' },
          { k: 'B', grade: 'ok', dir: '휴대폰을 내려놓으며', text: '아, 네. 안녕하세요.',
            d: { trust: 1, ease: 1, memory: -2 }, react: { face: 'base', text: '아… 네. 앉으세요.' },
            tip: '휴대폰은 가방에 먼저 넣고, 내 이름을 한 번 소리 내어 말해 보세요.' },
          { k: 'C', grade: 'miss', text: '오늘 길이 너무 막혀서 엄청 뛰어왔어요. 아까 지하철에서는요…',
            d: { trust: 0, ease: -1, memory: 1 }, react: { face: 'base', text: '아, 고생하셨겠어요.' },
            tip: '첫마디가 내 이야기로 길어지면 상대가 들어올 자리가 없어요. 짧게 인사하고 질문 하나.' }
        ] },
      { t: 'nar', text: '주문한 커피가 나오고, 잠깐의 정적이 흐른다.' },
      { t: 'choice', id: 'f2', point: '질문으로 대화 잇기', who: 'first', q: '주말엔 주로 뭐 하세요?',
        opts: [
          { k: 'A', grade: 'best', text: '요즘은 주말 아침마다 한강을 걸어요. 우진 님은 주말에 어떻게 보내세요?',
            d: { trust: 4, ease: 6, memory: 5 }, react: { face: 'smile', text: '저는 전시를 자주 보러 가요. 지난주엔 오래된 건축 사진전을 봤어요.' },
            tip: '내 답은 짧게, 끝은 상대에게 돌려주는 질문으로. 대화가 자연스럽게 이어져요.' },
          { k: 'B', grade: 'ok', text: '그냥 집에서 쉬어요.',
            d: { trust: 0, ease: -2, memory: -3 }, react: { face: 'base', text: '아… 쉬는 것도 좋죠.' },
            tip: '단답은 대화를 닫아요. 무엇을 하며 쉬는지 한 문장, 그리고 상대에게 질문 하나.' },
          { k: 'C', grade: 'miss', text: '요즘은 이직 준비로 주말에도 일 생각만 해요. 포트폴리오를 정리하는데, 이게 생각보다…',
            d: { trust: 2, ease: -3, memory: -1 }, react: { face: 'base', text: '아, 바쁘시겠어요.' },
            tip: '솔직한 고민도 좋지만 첫 만남에선 1분 안에. 그다음은 상대 차례예요.' }
        ] },
      { t: 'nar', text: '사진전 이야기에서 좋아하는 동네 이야기까지. 시간이 금방 지나갔다. 카페 앞, 헤어질 시간.' },
      { t: 'choice', id: 'f3', point: '마무리 인사', who: 'first', q: '오늘 즐거웠어요. 조심히 들어가세요.',
        opts: [
          { k: 'A', grade: 'best', text: '저도요. 사진전 이야기가 특히 재미있었어요. 오늘 시간 내 주셔서 고마워요, 우진 님.',
            d: { trust: 6, ease: 6, memory: 7 }, react: { face: 'smile', text: '저도 한강 이야기 재미있었어요. 다음에 또 이야기 나눠요.' },
            tip: '오늘 좋았던 점 하나 + 이름 + 고마움. 그 감정이 다음 만남으로 이어져요.' },
          { k: 'B', grade: 'ok', text: '네, 들어가세요.',
            d: { trust: 1, ease: 0, memory: -3 }, react: { face: 'base', text: '네… 조심히 가세요.' },
            tip: '헤어질 때 남는 것이 첫인상의 마지막 장면이에요. 좋았던 점 하나만 말해 보세요.' },
          { k: 'C', grade: 'miss', dir: '멋쩍게 웃으며', text: '오늘 제가 말을 너무 많이 했죠? 죄송해요.',
            d: { trust: 0, ease: 1, memory: -2 }, react: { face: 'base', text: '아니에요, 괜찮았어요.' },
            tip: '사과보다 고마움으로 마무리하면 좋은 감정이 남아요.' }
        ] },
      { t: 'nar', good: '돌아오는 길, 「오늘 이야기 즐거웠어요」라는 짧은 메시지가 와 있었다.', normal: '돌아오는 길, 오늘 나눈 이야기를 하나씩 떠올려 보았다.' },
      { t: 'end' }
    ]
  };

  /* 「직접 말하기」 — AI가 판단하는 예시(실제 서비스에서는 말의 내용 · 속도 · 표정을 본다). 규칙은 화면 시연용 */
  var speakJudge = {
    b1: { sample: '안녕하세요, 김지수입니다. 지난해 신규 고객 비용을 30% 낮춘 캠페인을 맡았습니다.', rules: [[/\d|%/, 'A', '숫자로 성과를 말했어요'], [/죄송|긴장/, 'C', '사과로 시작했어요']], fallback: ['B', '성실함은 전해지지만 장면이 그려지는 숫자가 없어요'] },
    b2: { sample: '소재 테스트를 맡았습니다. 매주 12개를 시험해 좋은 3개에 예산을 모았습니다.', rules: [[/거의 다|제가 다|혼자/, 'C', '내 몫을 크게만 말했어요'], [/\d/, 'A', '역할과 방법을 숫자로 말했어요']], fallback: ['B', '내 몫이 숫자로 드러나지 않았어요'] },
    b3: { sample: '배운 것을 더 큰 규모에서 써 보고 싶습니다. ○○커머스의 새 카테고리에 보태고 싶어요.', rules: [[/연봉|복지|돈/, 'C', '조건이 첫 이유가 됐어요'], [/정체|힘들|싫|불만/, 'B', '떠나는 이유가 앞섰어요'], [/싶/, 'A', '앞으로 하고 싶은 일을 말했어요']], fallback: ['B', '오고 싶은 이유가 조금 더 필요해요'] },
    f1: { sample: '네, 김지수입니다. 오시는 길 괜찮으셨어요?', rules: [[/막혀|늦|뛰어/, 'C', '내 이야기가 먼저 길어졌어요'], [/\?|괜찮으셨|오시는/, 'A', '이름 + 상대를 향한 질문']], fallback: ['B', '인사는 했지만 상대를 향한 질문이 없어요'] },
    f2: { sample: '주말엔 한강을 걸어요. 우진 님은 주말에 뭐 하세요?', rules: [[/\?|어떻게|님은/, 'A', '내 답 뒤에 질문을 돌려줬어요']], fallback: ['B', '대화가 내 쪽에서 끝났어요'], long: ['C', '내 이야기가 길어졌어요'] },
    f3: { sample: '저도요. 사진전 이야기 재미있었어요. 고마워요, 우진 님.', rules: [[/죄송|미안/, 'C', '사과로 마무리했어요'], [/고마|감사|재미있|즐거/, 'A', '좋았던 점과 고마움을 말했어요']], fallback: ['B', '마무리가 짧았어요'] }
  };

  /* 엔딩 — 좋은 선택(◎)이 세 장면 중 둘 이상이면 굿 엔딩 */
  var endings = {
    interview: {
      good: { title: '믿음이 가는 지원자', line: '숫자로 시작한 첫 문장과 마지막 3초 눈맞춤. 세 면접관의 마음에 「다시 이야기 나누고 싶은 사람」으로 남았어요.' },
      normal: { title: '무난했던 1분', line: '성실함은 전해졌지만, 기억에 남을 장면이 하나 부족했어요. 다시 볼 장면에서 한 번만 바꿔 보세요.' },
      review: {
        good: '숫자로 말한 첫 답, 믿음이 갔어요. 다음엔 이름 뒤에 숨 한 번만 쉬어 봐요. 그럼 훨씬 차분하게 들려요.',
        normal: '준비한 마음은 충분히 보였어요. 형용사 대신 숫자 하나, 떠나는 이유 대신 오고 싶은 이유. 이 두 가지만 바꿔 봐요.'
      },
      next: ['첫 문장 뒤에 한 박자 쉬기', '답 끝에 결론을 한 번 더 말하기', '마지막 3초는 눈을 보며 마치기']
    },
    first: {
      good: { title: '다음에 또 이야기 나눠요', line: '이름을 부르는 첫인사, 질문을 돌려주는 대화, 좋았던 점을 말하는 마무리. 상대가 편안했던 두 시간이었어요.' },
      normal: { title: '예의 바른 첫 만남', line: '예의는 충분했지만 대화가 한쪽으로 흘렀어요. 내 답 뒤에 질문 하나만 더해 보세요.' },
      review: {
        good: '처음부터 끝까지 상대를 향해 있었어요. 이름 한 번, 질문 한 번, 고마움 한 번. 그게 다시 만나고 싶은 감정을 남겨요.',
        normal: '예의는 이미 충분해요. 내 이야기 뒤에 「○○ 님은요?」 한마디만 붙여 봐요. 대화의 온도가 달라져요.'
      },
      next: ['내 이름을 한 번 소리 내어 말하기', '내 답 뒤엔 질문 하나 돌려주기', '헤어질 때 좋았던 점 하나 말하기']
    }
  };

  /* 상대의 마음 세 칸 = 3A */
  var heart = [
    { key: 'trust', ko: '신뢰', a: 'Appearance', aKo: '신뢰가 보이는 외적 표현', note: '옷차림의 격식 · 근거와 숫자' },
    { key: 'ease', ko: '편안함', a: 'Attitude', aKo: '품격이 드러나는 태도', note: '시선 · 자세 · 말 속도 · 경청' },
    { key: 'memory', ko: '기억', a: 'Affect', aKo: '다시 만나고 싶은 감정', note: '남는 장면 · 마무리 · 따뜻함' }
  ];

  /* 프로필 만들기 — 주인공 설정 + 3A 질문 3개(통합 예시 퍼스널 진단 문항, 김지수의 답이 기본값) */
  var profileQ = [
    { id: 'vein', a: 'Appearance', label: '손목 안쪽 혈관은 어떤 색에 가까운가요?', options: ['초록빛', '파란빛·보랏빛', '잘 모르겠어요'], sample: '초록빛',
      say: '먼저 Appearance예요. 지수 님에게 어울리는 색을 찾을게요.' },
    { id: 'pace', a: 'Attitude', label: '중요한 자리에서 내 말 속도는 어떤가요?', options: ['빨라지는 편', '적당해요', '느려지는 편'], sample: '빨라지는 편',
      say: '이번엔 Attitude. 중요한 자리에서의 나를 떠올려 볼까요?' },
    { id: 'tobe', a: 'Affect', label: '앞으로 기억되고 싶은 모습을 두 개 골라 주세요.', options: ['따뜻한', '믿음직한', '세련된', '유쾌한', '편안한', '당당한'], sample: ['따뜻한', '믿음직한'], multi: 2,
      say: '마지막은 Affect. 사람들이 지수 님을 어떻게 기억하면 좋겠어요?' }
  ];
  var roles = ['취업 준비 중', '직장인', '리더·전문직', '아카데미 수강생'];
  var scenesOften = ['면접', '거래처 미팅', '발표·보고', '첫 만남·소개팅', '모임·네트워킹'];

  var palettes = {
    warm: { label: '웜 톤', season: '가을 딥 계열', desc: '노란 기가 도는 깊은 색이 얼굴빛을 환하게 받아 줘요.',
      best: [['토마토 레드', '#D9472B'], ['브릭', '#9E3B26'], ['테라코타', '#B5562F'], ['카멜', '#B9864E'], ['머스터드', '#C99A2E'], ['올리브', '#6B6A3A'], ['딥 틸', '#1F5C5B'], ['초콜릿 브라운', '#5A3A29']] },
    cool: { label: '쿨 톤', season: '겨울 클리어 계열', desc: '푸른 기가 도는 선명한 색이 얼굴빛을 맑게 보이게 해요.',
      best: [['버건디', '#7A1F33'], ['로즈 핑크', '#C9577A'], ['네이비', '#1F2E4D'], ['차콜', '#3A3D42'], ['라벤더', '#9C8FC4'], ['아이시 블루', '#A9C8E8'], ['에메랄드', '#11705A'], ['퓨어 화이트', '#FFFFFF']] },
    neutral: { label: '뉴트럴', season: '부드러운 중간 톤', desc: '너무 진하거나 쨍하지 않은, 한 톤 가라앉은 색이 편안해 보여요.',
      best: [['로즈우드', '#9A4F4F'], ['소프트 네이비', '#3B4A66'], ['토프', '#8B7D72'], ['세이지', '#8A9A7B'], ['더스티 핑크', '#C99A9A'], ['오프 화이트', '#F2EEE6'], ['그레이시 블루', '#7A8CA3'], ['와인', '#6E2A38']] }
  };
  var paceTip = {
    '빨라지는 편': ['첫 문장 뒤 한 박자 쉬기', '이름을 말한 뒤 숨 한 번 — 듣는 사람이 따라올 시간이 생겨요.'],
    '적당해요': ['중요한 숫자 앞에서만 살짝 늦추기', '말 속도가 편안해요. 숫자 앞에서만 한 박자 늦추면 더 또렷해져요.'],
    '느려지는 편': ['결론을 먼저 말하기', '첫 문장에 결론을 두면 천천히 말해도 답답하지 않아요.']
  };
  var affectHabit = {
    '따뜻한': '상대 이름을 대화 중 두 번 불러 주기', '믿음직한': '약속한 것을 그 자리에서 한 번 더 정리하기', '세련된': '말끝을 흐리지 않고 마침표로 끝내기',
    '유쾌한': '대화 첫 5분에 가벼운 질문 하나', '편안한': '침묵을 3초 기다려 주기', '당당한': '결론부터 말하기'
  };
  var firstLine = { formula: '인사 → 이름 → 한 줄 강점 → 오늘의 마음', example: '안녕하세요, 김지수입니다. 숫자 뒤의 고객 마음을 읽는 마케터예요. 오늘 이야기 나눌 수 있어 기뻐요.' };

  /* 만남 전 준비 — 원장님의 공략 노트(강의 루트 4단계). 통합 예시 prep 그대로, e0(소개팅)만 대안 4 예시 */
  function route4(who, talk, space, day) {
    return [{ step: '누구를', a: who }, { step: '무슨 이야기', a: talk }, { step: '공간', a: space }, { step: '하루 스케줄', a: day }];
  }
  var prep = {
    e4: { title: '○○커머스 2차 면접', when: 'D-4 · 12월 14일 월 14:00', route: 'interview', say: '메인 루트 공략 노트예요. 네 칸만 같이 볼까요?',
      note: route4('면접관 3명 · 팀장, 본부장, 인사 담당', '경력·성과·이직 이유', '본사 회의실 · 포멀', '오후 2시 면접 · 앞뒤 일정 없음'),
      guide: { outfit: '네이비 셋업에 흰 셔츠. 포인트는 얼굴 가까이 한 곳만.', makeup: '내 피부색보다 반 톤 밝게, 립은 코랄 브라운.', speech: '모든 답은 결론 → 근거 → 마무리 한 줄.', nonverbal: '들어가며 3초 눈맞춤, 앉을 땐 등받이에서 주먹 하나만큼.' },
      checklist: ['셔츠 구김 확인', '1분 자기소개 3번 소리 내어 연습', '회사 최근 뉴스 3개', '이력서 2부 출력'],
      cheer: '여기까지 준비한 지수 님이라면 충분해요. 첫 문장만 천천히.' },
    e1: { title: '팀 주간 회의', when: '오늘 10:00 – 11:00', route: 'present', say: '숫자 하나로 시작하는 회의예요. 네 칸만 같이 볼까요?',
      note: route4('팀원 6명 · 팀장님', '이번 주 캠페인 성과 보고', '회의실 · 화면 공유', '오전 회의 → 점심 미팅 → 저녁 모임'),
      guide: { outfit: '재킷을 입고 들어가 보고가 끝나면 벗어 두세요. 화면 앞에서는 무늬 없는 상의가 깔끔해요.', makeup: '형광등 아래에선 볼에 피치 톤을 아주 옅게 — 피곤해 보이지 않아요.', speech: '숫자 하나로 시작하세요. "이번 주 핵심은 전환율 2.4%입니다."', nonverbal: '화면을 가리킬 때도 몸은 사람 쪽으로 열어 두세요.' },
      checklist: ['보고 숫자 3개 메모', '재킷 챙기기', '노트북 충전'],
      cheer: '숫자로 시작하면 긴장이 줄어요. 오늘 보고는 1분이면 충분해요.' },
    e2: { title: '거래처 점심 미팅', when: '오늘 12:30 – 14:00', route: 'client', say: '오늘의 메인 에피소드, 처음 만나는 거래처예요. 네 칸만 같이 볼까요?',
      note: route4('거래처 팀장 2명 · 처음 만나는 자리', '내년 공동 프로모션 조건', '조용한 한식당 룸 · 좌식일 수 있어요', '오전 회의 → 점심 미팅 → 저녁 모임까지 한 벌로'),
      guide: { outfit: '진한 재킷에 오늘의 레드를 블라우스로. 좌식일 수 있으니 무릎을 덮는 와이드 슬랙스가 편해요.', makeup: '웜 톤이라면 코랄 브라운 립 한 겹. 식사 뒤에도 자연스럽게 남는 틴트가 좋아요.', speech: '첫 5분은 상대 회사 이야기를 먼저 묻고, 조건 이야기는 식사가 반쯤 지난 뒤에.', nonverbal: '명함은 두 손으로 받고, 상대 이름을 한 번 소리 내어 불러 주세요.' },
      checklist: ['명함 10장 이상', '제안서 출력 2부', '신발 뒤꿈치·양말 확인 (좌식 대비)', '립 틴트 챙기기', '"결론부터" 첫 문장 정리'],
      cheer: '첫 문장은 천천히, 어깨는 편하게. 준비한 만큼 충분히 전해져요.' },
    e3: { title: '대학 동기 모임', when: '오늘 19:00 – 21:30', route: 'network', say: '오늘의 마지막 장이에요. 편하게, 네 칸만 볼까요?',
      note: route4('대학 동기 5명', '근황 · 이직 고민', '성수동 와인바 · 캐주얼', '하루의 마지막 일정'),
      guide: { outfit: '재킷을 벗고 블라우스만으로. 레드 하나로 이미 충분히 화사해요.', makeup: '립만 한 톤 진하게 덧바르면 저녁 분위기로 바뀌어요.', speech: '이직 이야기는 길게 하지 말고, 친구들 근황을 먼저 물어 주세요.', nonverbal: '오늘 하루 수고한 어깨를 한 번 내리고 들어가세요.' },
      checklist: ['재킷 걸 곳 확인', '립 한 톤 진하게', '귀가 교통편'],
      cheer: '오늘 하루 정말 수고했어요. 이 자리는 편하게 즐겨요.' },
    e0: { title: '첫 만남 · 소개팅', when: '어제 19:30 · 다시 해 보기', route: 'first', say: '어제 장면을 한 번 더 해 봐요. 네 칸만 같이 볼까요?',
      note: route4('처음 만나는 상대 1명', '서로 알아 가는 가벼운 대화', '성수동 작은 카페 · 창가 자리', '퇴근 뒤 저녁 · 앞뒤 일정 없음'),
      guide: { outfit: '부드러운 니트 + 얼굴 가까이 베스트 컬러. 촉감이 부드러운 소재가 편안한 인상을 줘요.', makeup: '낮의 메이크업 위에 립만 한 겹 — 조명이 따뜻한 곳이면 충분해요.', speech: '내 답은 짧게, 끝은 「○○ 님은요?」로 돌려주세요.', nonverbal: '휴대폰은 가방에. 상대가 말할 때 고개를 천천히 두 번 끄덕여 주세요.' },
      checklist: ['휴대폰 무음 · 가방에', '상대에게 물을 질문 하나 정하기', '헤어질 때 말할 고마움 한 문장'],
      cheer: '잘 보이려 하기보다, 잘 들어 주는 두 시간이면 충분해요.' }
  };
  var coachTabs = [['outfit', '옷차림'], ['makeup', '메이크업'], ['speech', '화법'], ['nonverbal', '비언어']];

  /* 원장님의 공략집 — 강의 루트 4모듈 + 3A 레슨(원장님 원고 제목) + 강의 복습 카드 */
  var guide = {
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
    task: '거울 앞에서 인사 세 번 — 눈맞춤 3초, 미소, 고개는 가볍게.'
  };

  /* 원장님과 1:1 — 컨설팅 3종(원장님 제안서 문장 그대로, 가격은 싣지 않음) */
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

  /* 프리미엄 루트 — 이용 등급(가격은 모두 협의 중). 뽑기(확률형 아이템) 없음 */
  var premium = {
    routes: [
      { id: 'pressure', name: '압박 면접 루트', who: 'direct', line: '30%라는 성과, 솔직히 팀이나 예산 덕분 아닌가요? 지수 님 몫만 숫자로 말해 주세요.', desc: '까다로운 면접관과 세 장면 · 내 몫을 숫자로 나눠 말하기' },
      { id: 'season', name: '시즌 에피소드 1 「첫인상」', who: 'warm', line: '4주 동안 매주 새 장이 열려요.', desc: '1주 첫 문장 · 2주 시선과 자세 · 3주 목소리와 경청 · 4주 시즌 결산' }
    ],
    plans: [
      { id: 'free', name: '무료', price: '0원', items: ['오늘의 에피소드 3장 · 행운 색 보너스', '루트마다 첫 장면', '엔딩 · 원장님 리뷰 요약', '공략집 복습 카드'] },
      { id: 'plus', name: '프리미엄 루트', price: '협의 중', items: ['모든 루트 끝까지 · 엔딩 전부', '압박 면접 루트 · 시즌 에피소드', '직접 말하기 AI 판단 · 자세한 원장님 리뷰', '첫인상 카드 전체 + PDF · 4주 뒤 다시 만들기'] },
      { id: 'pass', name: '면접 2주 이용권', price: '협의 중', items: ['면접 루트 전부(압박 면접 포함)', '면접 일정 준비 코칭'] },
      { id: 'student', name: '수강생 체험', price: 'QR 가입 시', items: ['프리미엄 루트 30일 체험', '공략집 전체'] }
    ]
  };

  return {
    persona: persona, today: today, fortune: fortune, outfitTip: outfitTip,
    events: events, upcoming: upcoming, yesterday: yesterday,
    cast: cast, routes: routes, picks: picks, sets: sets, setOrder: setOrder, firstReact: firstReact,
    scripts: scripts, speakJudge: speakJudge, endings: endings, heart: heart,
    profileQ: profileQ, roles: roles, scenesOften: scenesOften, palettes: palettes, paceTip: paceTip, affectHabit: affectHabit, firstLine: firstLine,
    prep: prep, coachTabs: coachTabs, guide: guide, consulting: consulting, contacts: contacts, premium: premium
  };
})();
