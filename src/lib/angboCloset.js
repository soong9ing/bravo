// ═══════════════════════════════════════════════════════════════
// 앵보의 옷장: DAY를 완주하면 그날의 기념품(아이템)을 받아요
//   - 받은 아이템 = 완주한 DAY의 아이템 (진행 기록으로 계산)
//   - 선물 상자를 열었는지, 지금 무엇을 입고 있는지는 이 기기에 저장해요
// 그림: public/angbo/wardrobe/
// ═══════════════════════════════════════════════════════════════
import ANGBO_TIPS from '../data/angboTips';
import { userKey, guideSeenOnAccount, rememberGuideOnAccount } from './userStore'; // 계정마다 따로

const base = import.meta.env.BASE_URL;
const W = (f) => `${base}angbo/wardrobe/${f}`;

export const ANGBO_BASE = W('base.png'); // 기본 앵보
export const ANGBO_BASE_NOFEATHER = W('base-nofeather.png'); // 머리 깃털 없는 앵보 (머리 아이템용)

/**
 * slot: 'head' | 'neck' | 'face' | 'body' — 같은 자리 아이템은 하나만
 * hidesFeather: 머리 깃털을 숨기는 아이템 (깃털 없는 앵보 위에 얹어요)
 * behind: 앵보 뒤에 그려요 (셰프 모자: 둥근 머리가 띠 아래를 가려 줘야 자연스러워요)
 * outfit: 앵보 그림을 통째로 바꿔요 (망토 우비)
 */
export const ANGBO_ITEMS = [
  { id: 'ribbon', day: 1, name: '금문교 머리끈', slot: 'head', hidesFeather: true, layer: W('item-ribbon.png'), icon: W('icon-ribbon.png') },
  { id: 'chefhat', day: 2, name: '셰프 모자', slot: 'head', hidesFeather: true, behind: true, layer: W('item-chefhat.png'), icon: W('icon-chefhat.png') },
  { id: 'compass', day: 3, name: '나침반 목걸이', slot: 'neck', layer: W('item-compass.png'), icon: W('icon-compass.png') },
  { id: 'scarf', day: 4, name: '우정 스카프', slot: 'neck', layer: W('item-scarf.png'), icon: W('icon-scarf.png') },
  { id: 'sunglasses', day: 5, name: 'I♥SF 선글라스', slot: 'face', layer: W('item-sunglasses.png'), icon: W('icon-sunglasses.png') },
  { id: 'raincoat', day: 6, name: '망토 우비', slot: 'body', outfit: W('outfit-raincoat.png'), icon: W('icon-raincoat.png') },
  { id: 'crown', day: 7, name: '작은 왕관', slot: 'head', hidesFeather: true, layer: W('item-crown.png'), icon: W('icon-crown.png') },
];

export const itemById = (id) => ANGBO_ITEMS.find((i) => i.id === id);
export const itemForDay = (day) => ANGBO_ITEMS.find((i) => i.day === day);

/* ───────── 저장 (이 기기) ───────── */
const OPENED_KEY = () => userKey('bravo.angbo.openedGifts'); // 연 선물 상자 (DAY 번호)
const WEARING_KEY = () => userKey('bravo.angbo.wearing'); // 입고 있는 아이템 id

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장이 막혀도 앱은 그대로 */
  }
}

// 주소 끝에 ?gift=reset 을 붙여 열면 선물 상자를 다시 볼 수 있어요 (확인·시연용)
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('gift') === 'reset') {
  try {
    localStorage.removeItem(OPENED_KEY());
    localStorage.removeItem(WEARING_KEY());
  } catch {
    /* 무시 */
  }
}

/** 받은 아이템: 완주한 DAY의 아이템 (progress = computeProgress 결과) */
export function ownedItems(progress) {
  if (!progress) return [];
  return ANGBO_ITEMS.filter((i) => progress.days[i.day]?.status === 'done');
}

/** 아직 열지 않은 선물 (가장 이른 DAY 하나) */
export function pendingGift(progress) {
  const opened = read(OPENED_KEY());
  // 이 기기 기록 + 계정 기록(다른 폰·브라우저에서 연 것도) 둘 다 봐요
  return ownedItems(progress).find((i) => !opened.includes(i.day) && !guideSeenOnAccount(`gift-${i.day}`)) ?? null;
}

/** 선물을 열면: 열었다고 기억하고 바로 입혀 줘요 */
export function openGift(item) {
  write(OPENED_KEY(), [...new Set([...read(OPENED_KEY()), item.day])]);
  rememberGuideOnAccount(`gift-${item.day}`); // 계정에도: 다시는 상자가 안 나오게
  return wear(item.id);
}

/* ───────── 입기 · 벗기 ───────── */
export function getWearing() {
  return read(WEARING_KEY()).filter((id) => itemById(id));
}

/**
 * 입기: 같은 자리의 아이템은 바꿔 입어요.
 * 망토 우비는 몸 전체라 머리·목 아이템과 함께 입을 수 없어요 (선글라스만 같이).
 */
export function wear(id) {
  const item = itemById(id);
  let list = getWearing().filter((w) => itemById(w).slot !== item.slot);
  if (item.slot === 'body') list = list.filter((w) => itemById(w).slot === 'face');
  if (item.slot === 'head' || item.slot === 'neck') list = list.filter((w) => itemById(w).slot !== 'body');
  list.push(id);
  write(WEARING_KEY(), list);
  return list;
}

export function takeOff(id) {
  const list = getWearing().filter((w) => w !== id);
  write(WEARING_KEY(), list);
  return list;
}

export function takeOffAll() {
  write(WEARING_KEY(), []);
  return [];
}

/* ───────── 앵보를 누르면 나오는 영어 표현 ─────────
   한 번 나온 표현은 전부 다 볼 때까지 다시 나오지 않아요 (순서는 섞어서 기억) */
const TIP_KEY = () => userKey('bravo.angbo.tipQueue');
export function nextTip() {
  let queue = read(TIP_KEY()).filter((i) => Number.isInteger(i) && i < ANGBO_TIPS.length);
  if (queue.length === 0) {
    queue = ANGBO_TIPS.map((_, i) => i);
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
  }
  const [index, ...rest] = queue;
  write(TIP_KEY(), rest);
  return ANGBO_TIPS[index];
}
