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
      missionLabel: '예약 확인',
      level: 'repeat',
      question: 'Good evening! Welcome. Are you checking in?',
      questionKo: "안녕하세요! 어서 오세요. 체크인하시나요?",
      model: 'Yes. I have a reservation under the name Kim.',
      keywords: { anyOf: ['reservation', 'reserved', 'booked', 'booking', 'name', 'check', 'yes'] },
      hints: ['예약한 이름을 말해 보세요.', 'reservation · under the name', 'I have a reservation under the name ______.'],
    },
    {
      id: 'view',
      missionLabel: '방 고르기',
      level: 'choice',
      question: 'Thank you. Would you prefer a room with a city view or a garden view?',
      questionKo: "감사합니다. 시티 뷰 방이 좋으세요, 아니면 가든 뷰 방이 좋으세요?",
      choices: ['A city view, please.', "I'd prefer a garden view. It sounds quieter.", 'Either is fine with me.'],
      model: 'A city view, please.',
      keywords: { anyOf: ['city', 'garden', 'either', 'prefer', 'view', 'quiet', 'fine'] },
      reactions: [
        { match: ["city"], line: "A city view. Great choice!", lineKo: "시티 뷰요. 좋은 선택이에요!" },
        { match: ["garden", "quiet", "quieter"], line: "A garden view. It's very peaceful.", lineKo: "가든 뷰요. 아주 조용하고 편안해요." },
        { match: ["either", "fine", "any"], line: "Perfect. I'll find you a nice one.", lineKo: "좋아요. 좋은 방으로 찾아 드릴게요." },
      ],
      hints: ['원하는 방을 하나 골라서 말해 보세요.', 'city view · garden view', "I'd prefer a ______ view."],
    },
    {
      id: 'question',
      missionLabel: '궁금한 점 묻기',
      level: 'hint',
      question: 'Do you have any questions about the hotel?',
      questionKo: "호텔에 대해 궁금한 점 있으세요?",
      model: 'Is breakfast included?',
      keywords: { anyOf: ['breakfast', 'included', 'wifi', 'gym', 'pool', 'parking', 'restaurant', 'where', 'what', 'when', 'is', 'do', 'can'] },
      reactions: [
        { match: ["breakfast", "included"], line: "Breakfast is from seven to ten on the second floor.", lineKo: "조식은 7시부터 10시까지 2층에서 드실 수 있어요." },
        { match: ["check-out", "checkout", "check out", "late"], line: "Check-out is at eleven a.m.", lineKo: "체크아웃은 오전 11시예요." },
        { match: ["wifi", "wi-fi", "internet", "password"], line: "The Wi-Fi password is on the card with your room key.", lineKo: "와이파이 비밀번호는 객실 키와 함께 드리는 카드에 적혀 있어요." },
        { match: ["pool", "gym", "fitness", "swim", "swimming"], line: "The gym and the pool are on the third floor. They're open until ten p.m.", lineKo: "헬스장과 수영장은 3층에 있고, 밤 10시까지 열어요." },
        { match: ["parking", "park", "car"], line: "Parking is in the basement. It's twenty dollars a night.", lineKo: "주차장은 지하에 있고, 하룻밤에 20달러예요." },
        { match: ["luggage", "bag", "bags", "suitcase"], line: "Of course. We can keep your luggage here at the front desk.", lineKo: "물론이죠. 짐은 여기 프런트에서 보관해 드릴 수 있어요." },
        { match: ["towel", "towels", "pillow", "blanket"], line: "Sure. I'll send them up to your room.", lineKo: "그럼요. 객실로 보내 드릴게요." },
        { match: ["restaurant", "dinner", "lunch", "eat"], line: "Our restaurant on the first floor is open until ten p.m.", lineKo: "1층 레스토랑은 밤 10시까지 열어요." },
      ],
      reactionOther: { line: "Good question. Let me check that and get back to you.", lineKo: "좋은 질문이에요. 확인해 보고 알려 드릴게요." },
      hints: ['호텔에 대해 궁금한 것을 물어보세요. (조식, 와이파이 등)', 'breakfast · included', 'Is ______ included?'],
    },
    {
      id: 'checkout',
      missionLabel: '더 물어보기',
      level: 'free',
      question: 'Anything else I can help you with?',
      questionKo: "또 도와드릴 일이 있을까요?",
      model: 'What time is check-out?',
      keywords: { anyOf: ['check', 'checkout', 'time', 'late', 'when', 'what', 'luggage', 'towel', 'no', 'thank'] },
      reactions: [
        { match: ["breakfast", "included"], line: "Breakfast is from seven to ten on the second floor.", lineKo: "조식은 7시부터 10시까지 2층에서 드실 수 있어요." },
        { match: ["check-out", "checkout", "check out", "late"], line: "Check-out is at eleven a.m.", lineKo: "체크아웃은 오전 11시예요." },
        { match: ["wifi", "wi-fi", "internet", "password"], line: "The Wi-Fi password is on the card with your room key.", lineKo: "와이파이 비밀번호는 객실 키와 함께 드리는 카드에 적혀 있어요." },
        { match: ["pool", "gym", "fitness", "swim", "swimming"], line: "The gym and the pool are on the third floor. They're open until ten p.m.", lineKo: "헬스장과 수영장은 3층에 있고, 밤 10시까지 열어요." },
        { match: ["parking", "park", "car"], line: "Parking is in the basement. It's twenty dollars a night.", lineKo: "주차장은 지하에 있고, 하룻밤에 20달러예요." },
        { match: ["luggage", "bag", "bags", "suitcase"], line: "Of course. We can keep your luggage here at the front desk.", lineKo: "물론이죠. 짐은 여기 프런트에서 보관해 드릴 수 있어요." },
        { match: ["towel", "towels", "pillow", "blanket"], line: "Sure. I'll send them up to your room.", lineKo: "그럼요. 객실로 보내 드릴게요." },
        { match: ["restaurant", "dinner", "lunch", "eat"], line: "Our restaurant on the first floor is open until ten p.m.", lineKo: "1층 레스토랑은 밤 10시까지 열어요." },
        { match: ["no", "thank", "thanks", "that's all", "nothing"], line: "You're welcome.", lineKo: "천만에요." },
      ],
      reactionOther: { line: "Good question. Let me check that and get back to you.", lineKo: "좋은 질문이에요. 확인해 보고 알려 드릴게요." },
      hints: ['체크아웃 시간을 물어보세요.', 'what time · check-out', 'What time is ______?'],
    },
    {
      id: 'request',
      missionLabel: '예상 못 한 질문',
      level: 'surprise',
      question: "I'm so sorry, but the room type you chose is fully booked tonight. We can upgrade you for free tomorrow. Is that okay?",
      questionKo: "정말 죄송하지만, 고르신 방이 오늘 밤 모두 예약이 찼어요. 내일 무료로 업그레이드해 드릴 수 있는데, 괜찮으실까요?",
      model: "That's okay. Could I get an extra pillow tonight, then?",
      keywords: { anyOf: ['okay', 'ok', 'fine', 'sure', 'problem', 'could', 'pillow', 'towel', 'blanket', 'thank', 'yes', 'alright', 'understand'] },
      hints: ['괜찮다고 말하고, 필요한 것을 하나 부탁해 보세요.', "That's okay · extra pillow", "That's okay. Could I get ______?"],
    },
  ],

  slowLine: "Certainly. Let me repeat that.", // 학습자가 '다시 말해 주세요'라고 하면 이 말 뒤에 질문을 천천히 다시
  slowLineKo: "물론입니다. 다시 말씀드릴게요.",
  repeatLine: "I'm sorry, could you say that again?",
  repeatLineKo: "죄송합니다, 다시 한번 말씀해 주시겠어요?",
  moveOnLine: "Of course. Let me take care of that.",
  moveOnLineKo: "물론이죠. 제가 처리해 드릴게요.",
  closing: "Of course. Here's your key card. You're in room twelve-oh-five. Have a wonderful stay!",
  closingKo: "물론이죠. 여기 카드 키 드릴게요. 1205호실입니다. 편안한 시간 보내세요!",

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
