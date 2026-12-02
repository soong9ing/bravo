// ═══════════════════════════════════════════════════════════════
// 시연 모드 (발표용) — 주소 끝에 ?demo=1 로 한 번 열면 켜지고, ?demo=0 이면 꺼져요.
// 켜진 동안:
//   · 연구용 사용 기록(app_events)을 남기지 않아요
//   · MY PAGE에 "시연 도구"가 나와요
//       1) 처음 상태로      — 가입 직후처럼 (동의 → 프롤로그 → 입국 심사 + 앵보 안내)
//       2) DAY 1 완주 상태로 — 여권 도장 · 선물 상자 · 학습 노트 · GROWTH(초록 성장)까지
//       3) 선물 상자 다시 받기
// ⚠ 시연 계정의 기록은 논문 분석에서 빼 주세요.
// ═══════════════════════════════════════════════════════════════

import { supabase } from './supabase';
import { userKey, forgetGuidesOnAccount, setGuidesSeen } from './userStore';
import { addNote } from './studyNotes';
import ANGBO_TIPS from '../data/angboTips';
import step1 from '../data/ch1_step1_immigration';
import step2 from '../data/ch1_step2_baggage';
import step3 from '../data/ch1_step3_taxi';
import step4 from '../data/ch1_step4_hotel';
import step5 from '../data/ch1_step5_room';

const FLAG = 'bravo.demo';
const DAY1 = [step1, step2, step3, step4, step5];
const GIFTS = [1, 2, 3, 4, 5, 6, 7].map((d) => `gift-${d}`);
const GUIDES = ['prep', 'talk', 'review'];

// 주소로 켜고 끄기
if (typeof window !== 'undefined') {
  const v = new URLSearchParams(window.location.search).get('demo');
  try {
    if (v === '1') localStorage.setItem(FLAG, '1');
    if (v === '0') localStorage.removeItem(FLAG);
  } catch {
    /* 무시 */
  }
}

export const isDemo = () => {
  try {
    return localStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
};

const myId = async () => (await supabase.auth.getUser()).data.user?.id ?? null;

// 이 계정의 기기 저장(노트·옷·선물·성장·안내) 지우기
function clearLocal() {
  const names = [
    'bravo.studyNotes',
    'bravo.angbo.openedGifts',
    'bravo.angbo.wearing',
    'bravo.angbo.tipQueue',
    'bravo.growth.voice',
    'bravo.growth.days',
    ...GUIDES.map((g) => `bravo.guide.${g}`),
  ];
  names.forEach((n) => {
    try {
      localStorage.removeItem(userKey(n));
    } catch {
      /* 무시 */
    }
  });
}

/** 1) 처음 상태로: 학습 기록 · 동의 · 프롤로그 · 안내 · 선물을 모두 처음으로 */
export async function demoRestart() {
  const id = await myId();
  if (!id) return '로그인이 필요해요.';
  const s = await supabase.from('step_sessions').delete().eq('user_id', id);
  if (s.error) return `학습 기록을 지우지 못했어요: ${s.error.message} (supabase/demo_reset.sql을 먼저 실행해 주세요)`;
  await supabase.from('app_events').delete().eq('user_id', id);
  const p = await supabase
    .from('profiles')
    .update({ prologue_seen_at: null, consent_at: null, consent_version: null, consent_withdrawn_at: null, guides_seen: [] })
    .eq('id', id);
  if (p.error) return `프로필을 되돌리지 못했어요: ${p.error.message}`;
  clearLocal();
  setGuidesSeen([]);
  return null;
}

// 장면 하나의 기록 (strong: 잘한 날 / 아니면 처음 날)
function turnsOf(scene, strong) {
  return scene.turns.map((t, i) => {
    const model = t.model ?? '';
    const words = model.split(/\s+/);
    const short = words.slice(0, Math.max(1, Math.min(2, words.length - 1))).join(' ').replace(/[.,!?]$/, '');
    const attempts = strong
      ? [{ text: model, passed: true }]
      : i === scene.turns.length - 1
        ? [{ text: short, passed: false }, { text: model, passed: true }] // 돌발 질문은 처음엔 한 번 놓쳐요
        : [{ text: short, passed: true }];
    return {
      id: t.id,
      level: t.level,
      attempts,
      hintsUsed: strong ? 0 : t.level === 'free' || t.level === 'surprise' ? 1 : 0,
      helpShownAt: null,
      replays: strong ? 0 : 1,
      translations: strong ? 0 : i % 2,
      repeatRequests: strong || i !== 0 ? [] : ['sorry?'],
    };
  });
}

function rowOf(scene, startedAt, strong) {
  const turns = turnsOf(scene, strong);
  const utter = turns.reduce((n, t) => n + t.attempts.length, 0);
  return {
    step_id: scene.id,
    started_at: new Date(startedAt).toISOString(),
    completed_at: new Date(startedAt + 9 * 60 * 1000).toISOString(),
    last_stage: 'achievement',
    memo: '',
    turns,
    new_expressions: [],
    hint_count: turns.reduce((n, t) => n + t.hintsUsed, 0),
    retry_count: 1,
    utterance_count: utter,
    speaking_ms: utter * 4000,
  };
}

/** 2) DAY 1 완주 상태로: 5개 에피소드를 모두 끝낸 기록 + 입국 심사 다시 하기(더 잘한 날) */
export async function demoSeedDay1() {
  const id = await myId();
  if (!id) return '로그인이 필요해요.';
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  // 4일 전부터 하루에 1~2개씩 → 어제 입국 심사를 다시 해서 더 잘함 (GROWTH 초록)
  const rows = [
    rowOf(step1, now - 4 * day, false),
    rowOf(step2, now - 3 * day, false),
    rowOf(step3, now - 3 * day + 30 * 60 * 1000, false),
    rowOf(step4, now - 2 * day, false),
    rowOf(step5, now - 2 * day + 30 * 60 * 1000, false),
    rowOf(step1, now - 1 * day, true),
  ];
  const { error } = await supabase.from('step_sessions').insert(rows);
  if (error) return `기록을 만들지 못했어요: ${error.message}`;

  // 이 기기: 출석 4일 연속 · 발음/유창성 기록(어제 더 좋아짐)
  const days = [3, 2, 1, 0].map((n) => {
    const d = new Date(now - n * day);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const voice = [
    ...[0, 1, 2, 3].map((i) => ({ at: now - 4 * day + i * 60000, words: 2, confidence: 0.6 + i * 0.02, durationMs: 4200 })),
    ...[0, 1, 2, 3].map((i) => ({ at: now - 1 * day + 5 * 60000 + i * 60000, words: 7, confidence: 0.86 + i * 0.02, durationMs: 4000 })),
  ];
  try {
    localStorage.setItem(userKey('bravo.growth.days'), JSON.stringify(days));
    localStorage.setItem(userKey('bravo.growth.voice'), JSON.stringify(voice));
  } catch {
    /* 무시 */
  }

  // 학습 노트: 다시 말해 보기 2개 + 앵보 표현 2개
  [step3, step5].forEach((scene) => {
    const t = scene.turns.at(-1);
    addNote({
      sentence: t.model,
      stepId: scene.id,
      place: `${scene.chapterLabel} · ${scene.title}`,
      situation: t.hints?.[0] ?? '',
      question: t.question ?? '',
      questionKo: t.questionKo ?? '',
      partnerName: scene.partner?.name ?? '',
    });
  });
  ANGBO_TIPS.filter((t) => t.place === 'food').slice(0, 2).forEach((tip) =>
    addNote({ kind: 'tip', sentence: tip.en, ko: tip.ko, when: tip.when, category: tip.place, place: '앵보 표현' })
  );
  return null;
}

/** 3) 선물 상자 다시 받기 */
export function demoResetGift() {
  forgetGuidesOnAccount(GIFTS);
  try {
    localStorage.removeItem(userKey('bravo.angbo.openedGifts'));
    localStorage.removeItem(userKey('bravo.angbo.wearing'));
  } catch {
    /* 무시 */
  }
}
