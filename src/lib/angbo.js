// 앵보 (AngVo) — 7일 동안 함께 여행하는 앵무새 짝꿍
// 표정 그림: public/angbo/*.png (배경 투명)
const base = import.meta.env.BASE_URL;

export const ANGBO = {
  default: `${base}angbo/default.png`, // 편안한 미소
  cheer: `${base}angbo/cheer.png`, // 응원 (날개 번쩍)
  think: `${base}angbo/think.png`, // 생각
  wow: `${base}angbo/wow.png`, // 반짝반짝 놀람
  listen: `${base}angbo/listen.png`, // 귀 기울이기
  talk: `${base}angbo/talk.png`, // 말하기
  icon: `${base}angbo/icon.png`, // 얼굴 아이콘
};

// 도착 화면에서 앵보가 하는 첫 인사 (사용법은 화면마다 AngboGuide가 알려 줘요)
export const ANGBO_INTRO = [
  { face: 'cheer', text: '안녕하세요! 저는 앵보예요.\n7일 동안 함께 여행할 짝꿍이에요!' },
  { face: 'talk', text: '처음 가는 곳마다\n제가 옆에서 하나씩 알려 드릴게요.' },
  { face: 'wow', text: '하루 여행을 마치면 깜짝 선물을 준대요!\n뭐가 나올까요? 얼른 출발해 봐요!' },
];

// 표정 그림 미리 불러오기 (바뀔 때 깜빡이지 않게)
export function preloadAngbo() {
  Object.values(ANGBO).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}
