// 앵보를 누르면 알려 주는 영어 표현
// 실제 영미권에서 자주 쓰는, 여행에서 바로 써먹을 수 있는 문장
// place: airport(공항) · taxi(택시) · hotel(호텔) · food(식당) · shop(쇼핑) · talk(스몰토크)
// when: 언제 쓰는지 (짧게, 존댓말)

export const TIP_PLACES = {
  airport: { label: '공항', emoji: '✈️' },
  taxi: { label: '택시', emoji: '🚕' },
  hotel: { label: '호텔', emoji: '🏨' },
  food: { label: '식당', emoji: '🍝' },
  shop: { label: '쇼핑', emoji: '🛍️' },
  talk: { label: '스몰토크', emoji: '💬' },
};

const ANGBO_TIPS = [
  // ✈️ 공항
  { place: 'airport', en: 'Is this seat taken?', ko: '여기 자리 있나요?', when: '빈자리에 앉기 전에 물어봐요.' },
  { place: 'airport', en: 'Could you keep an eye on my bag?', ko: '제 가방 좀 잠깐 봐 주시겠어요?', when: '화장실 갈 때 옆 사람에게 부탁해요.' },
  { place: 'airport', en: "Where's the restroom?", ko: '화장실이 어디예요?', when: '미국에서는 toilet보다 restroom을 많이 써요.' },
  { place: 'airport', en: 'Is this the line for check-in?', ko: '여기가 체크인 줄인가요?', when: '줄을 서기 전에 확인할 때 써요.' },
  { place: 'airport', en: 'My flight got delayed.', ko: '비행기가 지연됐어요.', when: '늦은 이유를 설명할 때 써요.' },
  { place: 'airport', en: 'I have a connecting flight.', ko: '환승 비행기가 있어요.', when: '갈아탈 비행기가 있을 때 말해요.' },
  { place: 'airport', en: 'Just a carry-on.', ko: '기내용 가방 하나뿐이에요.', when: '부칠 짐이 있냐고 물을 때 대답해요.' },
  { place: 'airport', en: 'Can I get a window seat?', ko: '창가 자리로 주실 수 있나요?', when: '좌석을 고를 때 부탁해요.' },

  // 🚕 택시
  { place: 'taxi', en: 'Could you take me to this address?', ko: '이 주소로 가 주시겠어요?', when: '휴대폰 속 주소를 보여 주며 말해요.' },
  { place: 'taxi', en: 'How long will it take?', ko: '얼마나 걸릴까요?', when: '도착 시간이 궁금할 때 물어봐요.' },
  { place: 'taxi', en: 'Could you pull over here?', ko: '여기 세워 주시겠어요?', when: 'pull over는 "차를 길가에 세우다"라는 뜻이에요.' },
  { place: 'taxi', en: 'Keep the change.', ko: '잔돈은 가지세요.', when: '거스름돈을 팁으로 드릴 때 써요.' },
  { place: 'taxi', en: 'Could you turn the AC down a little?', ko: '에어컨 조금만 약하게 해 주시겠어요?', when: 'AC는 에어컨(air conditioner)이에요.' },
  { place: 'taxi', en: "I'm in a bit of a hurry.", ko: '제가 좀 급해서요.', when: '서둘러야 할 때 부드럽게 말해요.' },
  { place: 'taxi', en: 'Is it far from here?', ko: '여기서 멀어요?', when: '거리가 궁금할 때 물어봐요.' },
  { place: 'taxi', en: 'Can I pay by card?', ko: '카드로 결제해도 되나요?', when: '내리기 전에 결제 방법을 확인해요.' },

  // 🏨 호텔
  { place: 'hotel', en: 'Could I get a late check-out?', ko: '체크아웃을 늦게 해도 될까요?', when: '조금 더 쉬고 싶을 때 부탁해요.' },
  { place: 'hotel', en: 'Could you hold my luggage?', ko: '짐 좀 맡아 주실 수 있나요?', when: '체크인 전이나 체크아웃 후에 써요.' },
  { place: 'hotel', en: "The Wi-Fi isn't working.", ko: '와이파이가 안 돼요.', when: '방에서 문제가 생겼을 때 말해요.' },
  { place: 'hotel', en: 'Could I get some extra towels?', ko: '수건 좀 더 주실 수 있나요?', when: '필요한 물건을 부탁할 때 써요.' },
  { place: 'hotel', en: 'Is breakfast included?', ko: '조식 포함인가요?', when: '체크인할 때 꼭 물어봐요.' },
  { place: 'hotel', en: 'Could you recommend a good place to eat nearby?', ko: '근처에 괜찮은 식당 추천해 주실래요?', when: '프런트 직원에게 물어보면 좋아요.' },
  { place: 'hotel', en: 'I locked myself out.', ko: '문이 잠겨서 못 들어가요.', when: '카드 키를 방에 두고 나왔을 때 써요.' },
  { place: 'hotel', en: 'Could I get a wake-up call at seven?', ko: '7시에 모닝콜 해 주실래요?', when: '"모닝콜"은 영어로 wake-up call이에요.' },

  // 🍝 식당
  { place: 'food', en: 'Can I get this to go?', ko: '이거 포장해 주세요.', when: 'to go는 "포장"이라는 뜻이에요.' },
  { place: 'food', en: 'For here, please.', ko: '먹고 갈게요.', when: '"For here or to go?" 질문에 대답해요.' },
  { place: 'food', en: 'Could we get the check?', ko: '계산서 주시겠어요?', when: '미국에서는 bill보다 check를 많이 써요.' },
  { place: 'food', en: 'What do you recommend?', ko: '추천해 주실 만한 거 있어요?', when: '메뉴를 고르기 어려울 때 물어봐요.' },
  { place: 'food', en: "I'll have the same.", ko: '저도 같은 걸로 할게요.', when: '친구와 같은 메뉴를 시킬 때 써요.' },
  { place: 'food', en: 'Could I get it without onions?', ko: '양파 빼고 주실 수 있나요?', when: '빼고 싶은 재료를 바꿔 말하면 돼요.' },
  { place: 'food', en: 'Can we split the bill?', ko: '따로 계산할 수 있나요?', when: 'split은 "나누다"라는 뜻이에요.' },
  { place: 'food', en: 'Table for two, please.', ko: '두 명이요.', when: '식당에 들어가서 인원을 말해요.' },
  { place: 'food', en: "It's on me.", ko: '이건 제가 살게요.', when: '친구에게 한턱낼 때 써요.' },

  // 🛍️ 쇼핑
  { place: 'shop', en: "I'm just looking, thanks.", ko: '그냥 구경하는 중이에요.', when: '직원이 "도와드릴까요?" 하고 물을 때 써요.' },
  { place: 'shop', en: 'Do you have this in a smaller size?', ko: '이거 더 작은 사이즈 있어요?', when: 'smaller를 bigger로 바꾸면 더 큰 사이즈예요.' },
  { place: 'shop', en: 'Can I try this on?', ko: '이거 입어 봐도 돼요?', when: 'try on은 "입어 보다"라는 뜻이에요.' },
  { place: 'shop', en: 'Is this on sale?', ko: '이거 세일하는 거예요?', when: '할인 중인지 궁금할 때 물어봐요.' },
  { place: 'shop', en: "I'll take it.", ko: '이걸로 할게요.', when: '사기로 결정했을 때 써요.' },
  { place: 'shop', en: 'Could I get a receipt?', ko: '영수증 주실 수 있나요?', when: '계산할 때 부탁해요.' },
  { place: 'shop', en: 'Could I get a bag?', ko: '봉투 하나 주실 수 있나요?', when: '미국은 봉투가 유료인 곳도 많아요.' },
  { place: 'shop', en: 'Do you take credit cards?', ko: '신용카드 받나요?', when: '작은 가게에서 미리 확인해요.' },

  // 💬 스몰토크
  { place: 'talk', en: 'No worries!', ko: '괜찮아요!', when: '사과나 고맙다는 말에 가볍게 대답해요.' },
  { place: 'talk', en: 'That sounds great!', ko: '좋아요!', when: '제안을 기분 좋게 받아들일 때 써요.' },
  { place: 'talk', en: "I'm good, thanks.", ko: '괜찮아요, 고마워요.', when: '더 필요하냐는 말을 정중하게 사양할 때 써요.' },
  { place: 'talk', en: "How's it going?", ko: '잘 지내요?', when: 'How are you?보다 편한 인사예요.' },
  { place: 'talk', en: 'Sorry, could you say that again?', ko: '죄송한데, 다시 말해 주시겠어요?', when: '못 알아들었을 때 당황하지 말고 써요.' },
  { place: 'talk', en: 'My bad.', ko: '제 실수예요.', when: '가벼운 실수를 인정할 때 친구끼리 써요.' },
  { place: 'talk', en: 'Have a good one!', ko: '좋은 하루 보내요!', when: '헤어질 때 가볍게 하는 인사예요.' },
  { place: 'talk', en: 'It was nice talking to you.', ko: '이야기 나눠서 즐거웠어요.', when: '대화를 마무리할 때 써요.' },
  { place: 'talk', en: 'Sounds like a plan!', ko: '좋아, 그렇게 하자!', when: '약속이나 계획을 정할 때 써요.' },
];

export default ANGBO_TIPS;
