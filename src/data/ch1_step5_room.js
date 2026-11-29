// ═══════════════════════════════════════════════════════════════
// Chapter 1 · Step 5 · 나의 첫 호텔 — 장면 데이터 (방 사진 설명)
// 친구 미나는 목소리만 나와요. 화면에는 방 사진이 보여요.
// 형식 설명은 ch1_step1_immigration.js 맨 위를 봐 주세요.
// 영상·사진·배경음 파일이 아직 없으면 앱은 "준비 중" 화면과 기계 음성으로 대신 보여줘요.
// ═══════════════════════════════════════════════════════════════

const scene = {
  id: 'ch1_step5_room',
  chapterLabel: 'CHAPTER 1 · STEP 5',
  title: '나의 첫 호텔',
  situation: '한국에 있는 친구 미나와 "영어로만 말하기" 약속을 했어요. 영상 통화로 방을 보여주며 설명해 보세요.',

  partner: { name: '친구 미나', voice: 'friend' },

  ui: {
    startLabel: '준비됐어요, 미나에게 전화하기',
    listen: '미나의 말을 들어 보세요',
    checking: '미나가 듣고 있어요…',
    passTitle: '첫날 여행 완주! 🌙',
    reviewLead: '오늘 미나에게 방을 설명한 말을 함께 돌아볼게요.',
    stamp: null,
    callBadge: '📞 미나와 영상 통화 중', // 사진 위에 보이는 표시
  },

  // 영상 대신 방 사진 한 장 (가로 4:3)
  media: {
    photo: '/scenes/room/room.jpg',
    poster: '/scenes/room/room.jpg',
    ambience: '/audio/ambience/room.mp3', // 창밖 도시 소리 (아주 작게)
  },

  keyExpressions: [
    { en: 'There is a large bed in the middle of the room.', ko: '방 가운데에 큰 침대가 있어.' },
    { en: 'Next to the window, there is a small desk.', ko: '창문 옆에 작은 책상이 있어.' },
    { en: 'The room looks clean and comfortable.', ko: '방이 깨끗하고 편안해 보여.' },
    { en: 'I can see tall buildings outside the window.', ko: '창밖으로 높은 건물들이 보여.' },
  ],

  memoGuide: '사진에서 보이는 것을 단어로 적어 보세요. (예: bed, desk, window, buildings)',

  turns: [
    {
      id: 'show',
      missionLabel: '방 보여 주기',
      level: 'repeat',
      question: 'Hey! Did you get to your hotel? Show me your room!',
      questionKo: "안녕! 호텔 잘 도착했어? 방 좀 보여 줘!",
      model: 'Sure! Let me show you my room.',
      keywords: { anyOf: ['show', 'room', 'sure', 'okay', 'ok', 'yes', 'look'] },
      hints: ['방을 보여주겠다고 말해 보세요.', 'let me show you', 'Let me show you my ______.'],
    },
    {
      id: 'middle',
      missionLabel: '방 가운데',
      level: 'choice',
      question: "Wow! What's in the middle of the room?",
      questionKo: "와! 방 가운데에 뭐가 있어?",
      choices: [
        'There is a large bed in the middle of the room.',
        'In the middle of the room, I can see a big bed.',
        'A large bed is in the center of the room.',
      ],
      model: 'There is a large bed in the middle of the room.',
      keywords: { anyOf: ['bed'] },
      hints: ['방 가운데에 무엇이 있는지 하나 골라서 말해 보세요.', 'bed · in the middle', 'There is a ______ in the middle of the room.'],
    },
    {
      id: 'window',
      missionLabel: '창문 옆',
      level: 'hint',
      question: "What's next to the window?",
      questionKo: "창문 옆에는 뭐가 있어?",
      model: 'Next to the window, there is a small desk and a chair.',
      keywords: { anyOf: ['desk', 'chair', 'table', 'lamp', 'sofa', 'plant'] },
      hints: ['창문 옆에 있는 가구를 말해 보세요.', 'desk · chair · lamp', 'Next to the window, there is ______.'],
    },
    {
      id: 'overall',
      missionLabel: '방 전체 느낌',
      level: 'free',
      question: 'How does the room look overall?',
      questionKo: "방이 전체적으로 어때 보여?",
      model: 'The room looks clean and comfortable.',
      keywords: { anyOf: ['clean', 'comfortable', 'cozy', 'nice', 'bright', 'big', 'small', 'quiet', 'beautiful', 'modern', 'warm', 'looks', 'good', 'great'] },
      hints: ['방 전체가 어떤 느낌인지 말해 보세요.', 'clean · comfortable · cozy', 'The room looks ______.'],
    },
    {
      id: 'outside',
      missionLabel: '예상 못 한 질문',
      level: 'surprise',
      question: 'Oh! What can you see outside the window?',
      questionKo: "오! 창밖으로 뭐가 보여?",
      model: 'I can see tall buildings and the bay outside the window.',
      keywords: { anyOf: ['building', 'city', 'bay', 'sea', 'ocean', 'water', 'bridge', 'street', 'sky', 'light', 'tower', 'view'] },
      hints: ['창밖으로 보이는 풍경을 말해 보세요.', 'tall buildings · the bay', 'I can see ______ outside the window.'],
    },
  ],

  slowLine: "Oh, sorry! I'll say it again.", // 학습자가 '다시 말해 주세요'라고 하면 이 말 뒤에 질문을 천천히 다시
  slowLineKo: "아, 미안! 다시 말할게.",
  repeatLine: "Sorry, I didn't catch that. Can you say it again?",
  repeatLineKo: "미안, 잘 못 들었어. 다시 말해 줄래?",
  moveOnLine: 'Oh, I see!',
  moveOnLineKo: "아, 그렇구나!",
  closing: 'It looks amazing! Get some rest. Enjoy your first night in San Francisco!',
  closingKo: "완전 멋지다! 푹 쉬어. 샌프란시스코에서의 첫날 밤 즐겁게 보내!",

  maxAttempts: 3,

  praise: {
    show: '친구에게 자연스럽게 대답했어요.',
    middle: '사진의 가운데부터 차근차근 설명했어요.',
    window: '물건의 위치를 정확하게 설명했어요.',
    overall: '방의 느낌을 형용사로 잘 표현했어요.',
    outside: '예상 못 한 질문에도 보이는 풍경을 설명했어요.',
  },

  stamp: { place: 'SFO', day: 'DAY 1', label: '나의 첫 호텔' },
};

export default scene;
