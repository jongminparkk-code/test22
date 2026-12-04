export interface QuoteCardEntry {
  id: string;
  insight: string;
  quote: string;
  author: string;
  action: string;
}

export const QUOTE_POOL: QuoteCardEntry[] = [
  {
    id: 'q-01',
    insight:
      '좋은 브랜드는 제품의 스펙이 아니라 고객의 하루가 달라지는 장면을 먼저 보여줍니다.',
    quote: '사람들은 드릴이 아니라 벽에 뚫린 구멍을 산다.',
    author: '시어도어 레빗',
    action:
      '제품 소개 첫 문장에 스펙 대신 고객이 누릴 위생·편안함의 변화를 적어보세요.',
  },
  {
    id: 'q-02',
    insight:
      '작은 마감과 사용감의 차이가 33년 제조 노하우를 증명하는 가장 빠른 언어입니다.',
    quote: '디테일은 장식이 아니다. 디테일 자체가 디자인이다.',
    author: '찰스 임스',
    action:
      '상세페이지에 세비앙만의 보이지 않는 마감·품질 기준 한 가지를 확대해 강조해 보세요.',
  },
  {
    id: 'q-03',
    insight:
      '완벽한 기획서보다 빠른 시장 반응이 더 정확한 다음 방향을 알려줍니다.',
    quote: '완벽을 기다리느라 늦는 것보다 작은 실행으로 배우는 편이 낫다.',
    author: '린 스타트업 원칙',
    action:
      '오늘 떠오른 카피나 배너 안을 70% 완성도에서 팀과 먼저 테스트해 보세요.',
  },
  {
    id: 'q-04',
    insight:
      '모두에게 맞추려는 메시지보다 한 사람에게 깊이 닿는 문장이 공유를 만듭니다.',
    quote: '더 좋게 만들려 애쓰기보다, 다르게 기억될 이유 하나를 세워라.',
    author: '세스 고딘',
    action:
      '이번 캠페인의 핵심 타깃 한 명을 구체적으로 떠올리고 그 사람에게 말하듯 써보세요.',
  },
  {
    id: 'q-05',
    insight:
      '가장 약한 사용자를 배려한 설계는 결국 온 가족이 선호하는 프리미엄 기준이 됩니다.',
    quote: '한 사람을 위한 세심한 배려가 모두를 위한 가장 좋은 기준이 된다.',
    author: '유니버설 디자인 철학',
    action:
      '시니어 안전 기능이 젊은 부모·가족에게도 주는 안심 포인트를 함께 연결해 보세요.',
  },
  {
    id: 'q-06',
    insight:
      '어려운 업계 용어를 생활 언어로 번역하는 순간 고객의 망설임이 줄어듭니다.',
    quote: '단순함은 궁극의 정교함이다.',
    author: '레오나르도 다빈치',
    action:
      '기술·인증 명칭 바로 옆에 "그래서 내 생활이 어떻게 편해지는지" 한 줄을 붙여보세요.',
  },
  {
    id: 'q-07',
    insight:
      '단기 할인보다 오래 쓰는 신뢰의 경험이 재구매와 입소문을 만듭니다.',
    quote: '평판은 20년에 걸쳐 쌓이지만 무너지는 데는 5분도 걸리지 않는다.',
    author: '워런 버핏',
    action:
      '고객 후기 중 장기 사용 만족 사례를 골라 신뢰 콘텐츠의 첫 화면에 배치해 보세요.',
  },
  {
    id: 'q-08',
    insight:
      '해답은 책상 앞 슬라이드가 아니라 고객이 제품을 만지고 고민하는 현장에 있습니다.',
    quote: '관찰이 시작되는 곳에서 진짜 혁신이 자란다.',
    author: '피터 드러커',
    action:
      '최근 접수된 고객 문의 3건을 다시 읽고 공통된 불편 키워드를 뽑아보세요.',
  },
  {
    id: 'q-09',
    insight:
      '전달하고 싶은 장점이 열 가지여도 고객 기억에 남는 핵심은 단 하나입니다.',
    quote: '전략의 본질은 무엇을 하지 않을지 선택하는 데 있다.',
    author: '마이클 포터',
    action:
      '현재 제작 중인 홍보물에서 덜어내도 될 보조 문구 2개를 과감히 정리해 보세요.',
  },
  {
    id: 'q-10',
    insight:
      '숫자는 결과를 말해주고, 고객의 이야기는 그 결과가 만들어진 이유를 설명합니다.',
    quote: '사실은 알려줄 뿐이지만, 이야기는 마음을 움직인다.',
    author: '브랜드 스토리텔링 격언',
    action:
      '클릭률 데이터 옆에 고객이 실제로 남긴 한 줄 리뷰를 나란히 붙여 해석해 보세요.',
  },
  {
    id: 'q-11',
    insight:
      '도구가 똑똑해질수록 빛나는 것은 무엇이 옳고 다정한지 고르는 기획자의 안목입니다.',
    quote: '좋은 질문 하나가 백 개의 평범한 답보다 값지다.',
    author: '크리에이티브 노트',
    action:
      'AI에게 초안을 맡긴 뒤 세비앙 고객의 실제 말투와 현장 감각으로 다듬어 보세요.',
  },
  {
    id: 'q-12',
    insight:
      '욕실은 단순한 설비 공간이 아니라 하루를 시작하고 회복하는 가장 사적인 쉼표입니다.',
    quote: '공간이 바뀌면 그 안에서 머무는 사람의 하루가 달라진다.',
    author: '리빙 큐레이션 노트',
    action:
      '제품 단품 사진과 함께 욕실에서의 편안한 아침·저녁 장면을 함께 제안해 보세요.',
  },
  {
    id: 'q-13',
    insight:
      '혼자 빠르게 만든 안보다 여섯 명이 의견을 보탠 안이 시장에서 훨씬 단단합니다.',
    quote: '빨리 가려면 혼자 가고, 멀리 가려면 함께 가라.',
    author: '아프리카 속담',
    action:
      '초안 단계의 아이디어를 5분만 팀원에게 공유해 예상 밖의 관점을 얻어보세요.',
  },
  {
    id: 'q-14',
    insight:
      '위생과 살균의 가치는 불안감을 자극하기보다 매일 누리는 안심으로 전달할 때 오래 갑니다.',
    quote: '진정성 있는 약속만이 고객의 오랜 선택을 얻는다.',
    author: '필립 코틀러',
    action:
      '공포 소구 대신 가족의 일상을 지켜주는 따뜻하고 과학적인 안심 톤을 점검해 보세요.',
  },
  {
    id: 'q-15',
    insight:
      '매일 쌓이는 작은 개선과 기록이 몇 달 뒤 누구도 따라올 수 없는 격차를 만듭니다.',
    quote: '위대한 결과는 매일의 작은 습관이 복리로 쌓여 만들어진다.',
    author: '제임스 클리어',
    action:
      '오늘 눈여겨본 경쟁사·타 업종 레퍼런스 1건만 팀 메모에 짧게 남겨두세요.',
  },
  {
    id: 'q-16',
    insight:
      '영업과 마케팅의 출발점은 설득하는 입이 아니라 고객의 망설임을 듣는 귀입니다.',
    quote: '경청은 상대의 마음을 여는 가장 조용하고 강력한 열쇠다.',
    author: '세일즈 마스터리',
    action:
      'B2B·시공사 미팅 자료 첫 페이지에 고객사가 가장 자주 걱정하는 납기·A/S 해답을 넣어보세요.',
  },
];

export function pickRandomEntry(excludeIds: string[] = []): QuoteCardEntry {
  const excluded = new Set(excludeIds);
  const candidates = QUOTE_POOL.filter((item) => !excluded.has(item.id));
  const pool = candidates.length > 0 ? candidates : QUOTE_POOL;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

export function pickInitialEntryTrio(): [
  QuoteCardEntry,
  QuoteCardEntry,
  QuoteCardEntry,
] {
  const copy = [...QUOTE_POOL];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return [copy[0], copy[1], copy[2]];
}
