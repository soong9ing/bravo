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
      level: 'repeat',
      question: 'Hi! Where to?',
      model: 'Could you take me to this hotel, please?',
      keywords: { anyOf: ['hotel', 'take', 'downtown', 'address'] },
      hints: ['가고 싶은 곳을 말해 보세요.', 'take me to · hotel', 'Could you take me to ______?'],
    },
    {
      id: 'route',
      level: 'choice',
      question: 'Sure thing. Should we take the highway or the scenic route?',
      choices: [
        "Let's take the highway, please. It's faster.",
        'The scenic route, please. I want to see the city.',
        'Whichever is faster, please.',
      ],
      model: "Let's take the highway, please. It's faster.",
      keywords: { anyOf: ['highway', 'scenic', 'faster', 'fast', 'quick', 'city', 'whichever', 'route', 'view'] },
      hints: ['어느 길로 갈지 하나 골라서 말해 보세요.', 'highway · scenic route', "Let's take the ______, please."],
    },
    {
      id: 'plans',
      level: 'hint',
      question: "So, what are you planning to do while you're here?",
      model: "I'm planning to visit the Golden Gate Bridge and try some local food.",
      keywords: { anyOf: ['visit', 'see', 'go', 'try', 'eat', 'bridge', 'plan', 'want', 'shopping', 'museum', 'walk', 'tour'] },
      hints: ['여행하면서 하고 싶은 일을 말해 보세요.', 'visit · try · Golden Gate Bridge', "I'm planning to ______."],
    },
    {
      id: 'memory',
      level: 'free',
      question: "Do you travel a lot? What's the most memorable trip you've had?",
      model: 'My most memorable trip was to Jeju Island with my family.',
      keywords: { anyOf: ['trip', 'travel', 'memorable', 'went', 'visit', 'family', 'friend', 'island', 'first', 'this', 'not', 'yes', 'no'] },
      hints: ['가장 기억에 남는 여행을 말해 보세요.', 'memorable trip · went to · with my family', 'My most memorable trip was to ______.'],
    },
    {
      id: 'payment',
      level: 'surprise',
      question: "Oh, the card reader in my car isn't working today. Can you pay in cash?",
      model: "Sorry, I don't have much cash. Can I pay with my phone instead?",
      keywords: { anyOf: ['cash', 'card', 'pay', 'phone', 'app', 'sorry', 'atm', 'dollar', 'yes', 'okay', 'sure', '#number'] },
      hints: ['현금으로 낼 수 있는지, 다른 방법이 있는지 말해 보세요.', "don't have much cash · pay with my phone", 'Can I pay with ______ instead?'],
    },
  ],

  repeatLine: 'Sorry, what was that?',
  moveOnLine: 'Got it. No problem.',
  closing: "No worries, we'll figure it out. Here we are! Oh, and try Luigi's, the little Italian place around the corner. Enjoy your stay!",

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
