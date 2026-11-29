// ═══════════════════════════════════════════════════════════════
// Chapter 1 · Step 2 · 수하물 찾기 — 장면 데이터
// 형식 설명은 ch1_step1_immigration.js 맨 위를 봐 주세요.
// 영상·사진·배경음 파일이 아직 없으면 앱은 "준비 중" 화면과 기계 음성으로 대신 보여줘요.
// ═══════════════════════════════════════════════════════════════

const scene = {
  id: 'ch1_step2_baggage',
  chapterLabel: 'CHAPTER 1 · STEP 2',
  title: '수하물 찾기',
  situation: '입국 심사를 마쳤어요. 이제 내 캐리어를 찾아야 해요. 공항 직원에게 도움을 요청해 보세요.',

  partner: { name: '공항 직원', voice: 'airport' },

  ui: {
    startLabel: '준비됐어요, 직원에게 가기',
    listen: '직원의 말을 들어 보세요',
    checking: '직원이 듣고 있어요…',
    passTitle: '캐리어를 찾았어요! 🧳',
    reviewLead: '오늘 수하물 찾는 곳에서 한 말을 함께 돌아볼게요.',
    stamp: null,
  },

  // 공항 직원 영상 (960x720) — 파일을 넣으면 바로 보여요
  media: {
    poster: '/scenes/baggage/staff-poster.jpg',
    idle: '/scenes/baggage/staff-idle.mp4',
    talk: '/scenes/baggage/staff-talk.mp4',
    smile: '/scenes/baggage/staff-smile.mp4',
    ambience: '/audio/ambience/baggage.mp3', // 컨베이어 벨트 + 공항 소음
  },

  keyExpressions: [
    { en: 'Where can I pick up my luggage?', ko: '짐은 어디에서 찾나요?' },
    { en: 'Where can I find a luggage cart?', ko: '수하물 카트는 어디에 있나요?' },
    { en: "My suitcase hasn't come out yet.", ko: '제 캐리어가 아직 안 나왔어요.' },
    { en: "It's a black suitcase with a red ribbon.", ko: '빨간 리본이 달린 검은색 캐리어예요.' },
  ],

  memoGuide: '직원에게 할 말을 단어로 적어 보세요. (예: luggage, cart, black suitcase)',

  turns: [
    {
      id: 'ask',
      level: 'repeat',
      question: 'Hi there! Welcome to San Francisco. Can I help you?',
      model: 'Excuse me, where can I pick up my luggage?',
      keywords: { anyOf: ['luggage', 'baggage', 'bag', 'suitcase', 'pick'] },
      hints: ['짐을 어디에서 찾는지 물어보세요.', 'luggage · pick up', 'Where can I pick up my ______?'],
    },
    {
      id: 'flight',
      level: 'choice',
      question: 'Sure. What flight did you come in on?',
      choices: [
        'I came in on flight BV 001 from Seoul.',
        'My flight was BV 001 from Incheon.',
        'I was on the flight from Seoul.',
      ],
      model: 'I came in on flight BV 001 from Seoul.',
      keywords: { anyOf: ['flight', 'seoul', 'incheon', 'korea', 'bv', '#number'] },
      hints: ['어느 비행기를 타고 왔는지 하나 골라서 말해 보세요.', 'flight · from Seoul', 'I came in on flight ______.'],
    },
    {
      id: 'cart',
      level: 'hint',
      question: 'Your bags will be at carousel five. Is there anything else I can help you with?',
      model: 'Yes. Where can I find a luggage cart?',
      keywords: { anyOf: ['cart', 'trolley'] },
      hints: ['짐을 옮길 카트가 어디 있는지 물어보세요.', 'luggage cart · where', 'Where can I find a ______?'],
    },
    {
      id: 'notyet',
      level: 'free',
      question: 'Did you find your suitcase?',
      model: "Not yet. My suitcase hasn't come out yet.",
      keywords: { anyOf: ['not', 'yet', 'hasn', 'haven', 'no', 'still', 'missing', 'find', 'can', 'see'] },
      hints: ['아직 캐리어가 안 나왔다고 말해 보세요.', 'not yet · come out', "My suitcase hasn't ______ yet."],
    },
    {
      id: 'describe',
      level: 'surprise',
      question: 'Oh no. Can you describe your suitcase for me?',
      model: "It's a medium-sized black suitcase with a red ribbon on the handle.",
      keywords: {
        anyOf: ['black', 'white', 'red', 'blue', 'gray', 'grey', 'pink', 'green', 'yellow', 'silver', 'brown', 'purple', 'orange',
          'big', 'small', 'large', 'medium', 'ribbon', 'tag', 'sticker', 'color', 'colour', 'size', 'hard', 'soft'],
      },
      hints: ['캐리어의 색깔과 크기를 말해 보세요.', 'black · medium-sized · ribbon', "It's a ______ suitcase with ______."],
    },
  ],

  repeatLine: 'Sorry, could you say that again?',
  moveOnLine: "Okay, I see. Let's check.",
  closing: "Look! I think that's yours coming out right now. Have a great trip!",

  maxAttempts: 3,

  praise: {
    ask: '도움이 필요한 걸 정확하게 물어봤어요.',
    flight: '타고 온 비행기를 분명하게 전했어요.',
    cart: '필요한 것을 스스로 물어봤어요.',
    notyet: '지금 상황을 정확하게 설명했어요.',
    describe: '예상 못 한 질문에도 캐리어를 자세히 설명했어요.',
  },

  stamp: { place: 'SFO', day: 'DAY 1', label: '수하물 찾기' },
};

export default scene;
