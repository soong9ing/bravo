// ═══════════════════════════════════════════════════════════════
// 이 기기에 저장하는 것(localStorage)을 계정마다 따로 나눠요.
// 같은 폰·브라우저에서 다른 계정으로 로그인해도
// 앵보 안내, 학습 노트, 기념품, 성장 기록이 섞이지 않게.
// + 앵보 안내를 "본 적 있음"은 계정(Supabase profiles.guides_seen)에도 남겨서
//   다른 폰·브라우저에서도 다시 나오지 않게 해요.
// ═══════════════════════════════════════════════════════════════

import { supabase } from './supabase';

let uid = 'guest';
let guidesSeen = new Set(); // 계정에 저장된, 이미 본 안내

/** 로그인한 계정 (App.jsx에서 알려 줘요) */
export function setStorageUser(id) {
  uid = id || 'guest';
}

/** 'bravo.studyNotes' → 'bravo.studyNotes:<계정 id>' */
export const userKey = (name) => `${name}:${uid}`;

/** 프로필을 불러오면 계정에 저장된 "본 안내" 목록을 알려 줘요 */
let resetDone = false;
let loadedFor = null; // 어느 계정의 기록을 불러왔는지
export function setGuidesSeen(list) {
  // 주소에 ?guide=reset 이 있으면 계정 기록도 한 번 비워요 (확인·시연용)
  if (!resetDone && uid !== 'guest' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('guide') === 'reset') {
    resetDone = true;
    guidesSeen = new Set();
    saveGuides();
    return;
  }
  if (resetDone) return;
  const fromAccount = Array.isArray(list) ? list : [];
  if (loadedFor !== uid) {
    // 계정이 바뀌면 그 계정 기록으로 새로
    loadedFor = uid;
    guidesSeen = new Set(fromAccount);
  } else {
    // 같은 계정이면 합치기만 (방금 본 안내를 덮어쓰지 않게)
    fromAccount.forEach((id) => guidesSeen.add(id));
  }
}
export const guideSeenOnAccount = (id) => guidesSeen.has(id);

async function saveGuides() {
  if (uid === 'guest') return;
  const { error } = await supabase.from('profiles').update({ guides_seen: [...guidesSeen] }).eq('id', uid);
  if (error) console.warn('[guides_seen] 계정에 저장하지 못했어요:', error.message);
}

/** 안내를 끝까지 보거나 건너뛰면 계정에도 기록 */
export function rememberGuideOnAccount(id) {
  if (guidesSeen.has(id)) return;
  guidesSeen.add(id);
  saveGuides();
}

/** MY PAGE "앱 사용법 다시 보기" */
export function forgetGuidesOnAccount(ids) {
  ids.forEach((id) => guidesSeen.delete(id));
  saveGuides();
}
