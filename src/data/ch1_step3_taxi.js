// ═══════════════════════════════════════════════════════════════
// Chapter 1 · Step 3 · 택시 타기 — 장면 데이터
// 형식 설명은 ch1_step1_immigration.js 맨 위를 봐 주세요.
// 영상·사진·배경음 파일이 아직 없으면 앱은 "준비 중" 화면과 기계 음성으로 대신 보여줘요.
// ═══════════════════════════════════════════════════════════════

const scene = {
  id: 'ch1_step3_taxi',
  chapterLabel: 'CHAPTER 1 · STEP 3',
  title: '택시 타기',
  situation: '공항 밖으로 나와 택시를 탔어요. 기사님에게 목적지를 말하고 이야기를 나눠 보세요.',

  partner: { name: '택시 기사', voice: 'taxi' },

  ui: {
    startLabel: '준비됐어요, 택시 타기',
    listen: '기사님의 말을 들어 보세요',
    checking: '기사님이 듣고 있어요…',
    passTitle: '호텔에 도착했어요! 🚕',
    reviewLead: '오늘 택시에서 한 말을 함께 돌아볼게요.',
    stamp: null,
  },

  media: {
    poster: '/scenes/taxi/driver-poster.jpg',
    idle: '/scenes/taxi/driver-idle.mp4',
    talk: '/scenes/taxi/driver-talk.mp4',
    smile: '/scenes/taxi/driver-smile.mp4',
    ambience: '/audio/ambience/taxi.mp3', // 차 안 엔진 소리 + 도시 소음
  },

  keyExpressions: [
    { en: 'Could you take me to this hotel, please?', ko: '이 호텔로 가 주시겠어요?' },
    { en: "Let's take the highway. It's faster.", ko: '고속도로로 가요. 더 빠르니까요.' },
    { en: "I'm planning to visit the Golden Gate Bridge.", ko: '금문교에 가 볼 계획이에요.' },
    { en: 'Can I pay with my phone?', ko: '휴대폰으로 결제해도 될까요?' },
  ],

  memoGuide: '기사님에게 할 말을 단어로 적어 보세요. (예: hotel, highway, Golden Gate Bridge)',

  turns: [
    {
      id: 'destination',
      missionLabel: '목적지 말하기',
      level: 'repeat',
      question: 'Hi! Where to?',
      questionKo: "안녕하세요! 어디로 모실까요?",
      model: 'Could you take me to this hotel, please?',
      keywords: { anyOf: ['hotel', 'take', 'downtown', 'address'] },
      hints: ['가고 싶은 곳을 말해 보세요.', 'take me to · hotel', 'Could you take me to ______?'],
    },
    {
      id: 'route',
      missionLabel: '길 고르기',
      level: 'choice',
      question: 'Sure thing. Should we take the highway or the scenic route?',
      questionKo: "알겠습니다. 고속도로로 갈까요, 아니면 경치 좋은 길로 갈까요?",
      choices: [
        "Let's take the highway, please. It's faster.",
        'The scenic route, please. I want to see the city.',
        'Whichever is faster, please.',
      ],
      model: "Let's take the highway, please. It's faster.",
      keywords: { anyOf: ['highway', 'scenic', 'faster', 'fast', 'quick', 'city', 'whichever', 'route', 'view'] },
      reactions: [
        { match: ["highway"], line: "Highway it is. We'll be there in no time!", lineKo: "고속도로로 갈게요. 금방 도착할 거예요!" },
        { match: ["scenic", "city", "view", "see"], line: "Great choice. You'll love the view of the bay.", lineKo: "좋은 선택이에요. 바다 풍경이 정말 멋질 거예요." },
        { match: ["whichever", "faster", "fast", "quick"], line: "Got it. I'll take the fastest way.", lineKo: "알겠어요. 제일 빠른 길로 갈게요." },
      ],
      hints: ['어느 길로 갈지 하나 골라서 말해 보세요.', 'highway · scenic route', "Let's take the ______, please."],
    },
    {
      id: 'plans',
      missionLabel: '여행 계획',
      level: 'hint',
      question: "So, what are you planning to do while you're here?",
      questionKo: "그래서 여기 있는 동안 뭐 할 계획이에요?",
      model: "I'm planning to visit the Golden Gate Bridge and try some local food.",
      keywords: { anyOf: ['visit', 'see', 'go', 'try', 'eat', 'bridge', 'plan', 'want', 'shopping', 'museum', 'walk', 'tour'] },
      hints: ['여행하면서 하고 싶은 일을 말해 보세요.', 'visit · try · Golden Gate Bridge', "I'm planning to ______."],
    },
    {
      id: 'memory',
      missionLabel: '여행 이야기',
      level: 'free',
      question: "Do you travel a lot? What's the most memorable trip you've had?",
      questionKo: "여행 자주 다니세요? 가장 기억에 남는 여행은 어디였어요?",
      model: 'My most memorable trip was to Jeju Island with my family.',
      keywords: { anyOf: ['trip', 'travel', 'memorable', 'went', 'visit', 'family', 'friend', 'island', 'first', 'this', 'not', 'yes', 'no'] },
      hints: ['가장 기억에 남는 여행을 말해 보세요.', 'memorable trip · went to · with my family', 'My most memorable trip was to ______.'],
    },
    {
      id: 'payment',
      missionLabel: '예상 못 한 질문',
      level: 'surprise',
      question: "Oh, the card reader in my car isn't working today. Can you pay in cash?",
      questionKo: "아, 오늘 차에 있는 카드 단말기가 고장 났네요. 현금으로 내실 수 있어요?",
      model: "Sorry, I don't have much cash. Can I pay with my phone instead?",
      keywords: { anyOf: ['cash', 'card', 'pay', 'phone', 'app', 'sorry', 'atm', 'dollar', 'yes', 'okay', 'sure', '#number'] },
      reactions: [
        { match: ["phone", "app", "apple", "venmo", "mobile"], line: "Sure, you can pay with your phone. I'll show you the QR code.", lineKo: "그럼요, 휴대폰으로 내셔도 돼요. QR 코드를 보여 드릴게요." },
        { match: ["card", "credit"], line: "Sorry, the card reader is down. But you can pay with your phone if you like.", lineKo: "죄송해요, 카드 단말기가 고장 났어요. 대신 원하시면 휴대폰으로 내셔도 돼요." },
        { match: ["atm"], line: "There's an ATM right in the hotel lobby. I can wait for you.", lineKo: "호텔 로비에 바로 ATM이 있어요. 기다려 드릴게요." },
        { match: ["yes", "sure", "okay", "ok", "of course", "no problem", "have cash", "dollar", "dollars"], line: "Great, cash is perfect. Thank you!", lineKo: "좋아요, 현금이면 딱이에요. 감사합니다!" },
      ],
      reactionOther: { line: "No worries, we'll figure it out.", lineKo: "걱정 마세요, 어떻게든 해결될 거예요." },
      hints: ['현금으로 낼 수 있는지, 다른 방법이 있는지 말해 보세요.', "don't have much cash · pay with my phone", 'Can I pay with ______ instead?'],
    },
  ],

  slowLine: "Sure thing, let me say that again.", // 학습자가 '다시 말해 주세요'라고 하면 이 말 뒤에 질문을 천천히 다시
  slowLineKo: "그럼요, 다시 말할게요.",
  repeatLine: 'Sorry, what was that?',
  repeatLineKo: "죄송해요, 뭐라고 하셨죠?",
  moveOnLine: 'Got it. No problem.',
  moveOnLineKo: "알겠어요. 문제없어요.",
  closing: "Here we are! Oh, and try Luigi's, the little Italian place around the corner. Enjoy your stay!",
  closingKo: "다 왔습니다! 아, 그리고 모퉁이에 있는 작은 이탈리안 식당 루이지스에 꼭 가 보세요. 즐거운 시간 보내세요!",

  maxAttempts: 3,

  praise: {
    destination: '가고 싶은 곳을 정중하게 부탁했어요.',
    route: '원하는 길과 이유까지 분명하게 말했어요.',
    plans: '여행 계획을 자연스럽게 설명했어요.',
    memory: '지난 경험을 이야기로 전했어요.',
    payment: '예상 못 한 상황에서도 다른 방법을 찾아 말했어요.',
  },

  stamp: { place: 'SFO', day: 'DAY 1', label: '택시 타기' },
};

export default scene;
