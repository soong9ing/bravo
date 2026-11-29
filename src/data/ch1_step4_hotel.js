// ═══════════════════════════════════════════════════════════════
// Chapter 1 · Step 4 · 호텔 체크인 — 장면 데이터
// 형식 설명은 ch1_step1_immigration.js 맨 위를 봐 주세요.
// 영상·사진·배경음 파일이 아직 없으면 앱은 "준비 중" 화면과 기계 음성으로 대신 보여줘요.
// ═══════════════════════════════════════════════════════════════

const scene = {
  id: 'ch1_step4_hotel',
  chapterLabel: 'CHAPTER 1 · STEP 4',
  title: '호텔 체크인',
  situation: '호텔에 도착했어요. 프런트 직원에게 예약을 확인하고 궁금한 것을 물어보세요.',

  partner: { name: '호텔 직원', voice: 'hotel' },

  ui: {
    startLabel: '준비됐어요, 프런트로 가기',
    listen: '직원의 말을 들어 보세요',
    checking: '직원이 확인 중…',
    passTitle: '체크인 완료! 🔑',
    reviewLead: '오늘 호텔 프런트에서 한 말을 함께 돌아볼게요.',
    stamp: null,
  },

  media: {
    poster: '/scenes/hotel/clerk-poster.jpg',
    idle: '/scenes/hotel/clerk-idle.mp4',
    talk: '/scenes/hotel/clerk-talk.mp4',
    smile: '/scenes/hotel/clerk-smile.mp4',
    ambience: '/audio/ambience/hotel.mp3', // 조용한 로비 음악 + 사람 소리
  },

  keyExpressions: [
    { en: 'I have a reservation under the name Kim.', ko: '김이라는 이름으로 예약했어요.' },
    { en: 'Is breakfast included?', ko: '조식이 포함되어 있나요?' },
    { en: 'What time is check-out?', ko: '체크아웃은 몇 시예요?' },
    { en: 'Could I get an extra pillow?', ko: '베개 하나 더 받을 수 있을까요?' },
  ],

  memoGuide: '직원에게 할 말을 단어로 적어 보세요. (예: reservation, breakfast, check-out)',

  turns: [
    {
      id: 'reservation',
      level: 'repeat',
      question: 'Good evening! Welcome. Are you checking in?',
      model: 'Yes. I have a reservation under the name Kim.',
      keywords: { anyOf: ['reservation', 'reserved', 'booked', 'booking', 'name', 'check', 'yes'] },
      hints: ['예약한 이름을 말해 보세요.', 'reservation · under the name', 'I have a reservation under the name ______.'],
    },
    {
      id: 'view',
      level: 'choice',
      question: 'Thank you. Would you prefer a room with a city view or a garden view?',
      choices: ['A city view, please.', "I'd prefer a garden view. It sounds quieter.", 'Either is fine with me.'],
      model: 'A city view, please.',
      keywords: { anyOf: ['city', 'garden', 'either', 'prefer', 'view', 'quiet', 'fine'] },
      hints: ['원하는 방을 하나 골라서 말해 보세요.', 'city view · garden view', "I'd prefer a ______ view."],
    },
    {
      id: 'question',
      level: 'hint',
      question: 'Great. Do you have any questions about the hotel?',
      model: 'Is breakfast included?',
      keywords: { anyOf: ['breakfast', 'included', 'wifi', 'gym', 'pool', 'parking', 'restaurant', 'where', 'what', 'when', 'is', 'do', 'can'] },
      hints: ['호텔에 대해 궁금한 것을 물어보세요. (조식, 와이파이 등)', 'breakfast · included', 'Is ______ included?'],
    },
    {
      id: 'checkout',
      level: 'free',
      question: 'Yes, breakfast is from seven to ten on the second floor. Anything else?',
      model: 'What time is check-out?',
      keywords: { anyOf: ['check', 'checkout', 'time', 'late', 'when', 'what', 'luggage', 'towel', 'no', 'thank'] },
      hints: ['체크아웃 시간을 물어보세요.', 'what time · check-out', 'What time is ______?'],
    },
    {
      id: 'request',
      level: 'surprise',
      question: "I'm so sorry, but the city-view rooms are fully booked tonight. We can upgrade you for free tomorrow. Is that okay?",
      model: "That's okay. Could I get an extra pillow tonight, then?",
      keywords: { anyOf: ['okay', 'ok', 'fine', 'sure', 'problem', 'could', 'pillow', 'towel', 'blanket', 'thank', 'yes', 'alright', 'understand'] },
      hints: ['괜찮다고 말하고, 필요한 것을 하나 부탁해 보세요.', "That's okay · extra pillow", "That's okay. Could I get ______?"],
    },
  ],

  repeatLine: "I'm sorry, could you say that again?",
  moveOnLine: "Of course. Let me take care of that.",
  closing: "Of course. Here's your key card. You're in room twelve-oh-five. Have a wonderful stay!",

  maxAttempts: 3,

  praise: {
    reservation: '예약 정보를 분명하게 전했어요.',
    view: '원하는 방을 정중하게 골랐어요.',
    question: '필요한 정보를 스스로 물어봤어요.',
    checkout: '꼭 필요한 질문을 정확하게 했어요.',
    request: '예상 못 한 상황에도 침착하게 부탁했어요.',
  },

  stamp: { place: 'SFO', day: 'DAY 1', label: '호텔 체크인' },
};

export default scene;
