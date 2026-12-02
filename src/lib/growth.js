// ═══════════════════════════════════════════════════════════════
// 성장 기록 (GROWTH 탭)
// 대화 기록(Supabase step_sessions)과 이 기기에 남긴 말하기 기록으로
// 학습자의 말하기 능력을 6가지로 나눠 0~100점으로 보여 줘요.
// ※ 정해진 규칙으로 계산한 "추정값"이에요 (AI 채점이 아니에요).
// ═══════════════════════════════════════════════════════════════

import { countKeywordHits, tokenize, wordCount } from './judgeAnswer';
import { userKey } from './userStore'; // 계정마다 따로
import step1 from '../data/ch1_step1_immigration';
import step2 from '../data/ch1_step2_baggage';
import step3 from '../data/ch1_step3_taxi';
import step4 from '../data/ch1_step4_hotel';
import step5 from '../data/ch1_step5_room';

const SCENES = Object.fromEntries([step1, step2, step3, step4, step5].map((s) => [s.id, s]));
const VOICE_KEY = () => userKey('bravo.growth.voice'); // 마이크로 말한 기록 (발음·유창성용)
const DAYS_KEY = () => userKey('bravo.growth.days'); // 앱을 연 날
const MAX_VOICE = 400;

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장이 막혀도 학습은 계속 */
  }
};
const dayKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

/** 마이크로 한 번 말할 때마다 (에피소드 대화 중) */
export function recordVoice({ text = '', confidence = null, durationMs = 0 }) {
  if (!text.trim()) return;
  const list = readJson(VOICE_KEY(), []);
  list.push({ at: Date.now(), words: wordCount(text), confidence: confidence > 0 ? confidence : null, durationMs });
  writeJson(VOICE_KEY(), list.slice(-MAX_VOICE));
}

/** 앱을 연 날 기록 (연속 출석용) */
export function markVisit() {
  const days = readJson(DAYS_KEY(), []);
  const today = dayKey(Date.now());
  if (!days.includes(today)) writeJson(DAYS_KEY(), [...days, today].slice(-400));
}

// ── 6가지 능력 ──
export const SKILLS = [
  { id: 'sentence', label: '문장 능력', desc: '질문에 맞는 대답을 충분한 길이의 문장으로 말했는지 봐요.' },
  { id: 'word', label: '단어 선택', desc: '상황에 꼭 필요한 핵심 단어를 골라 썼는지 봐요.' },
  { id: 'pron', label: '발음', desc: '말한 영어를 음성 인식이 얼마나 또렷하게 알아들었는지 봐요.' },
  { id: 'fluency', label: '유창성', desc: '마이크를 켠 시간 동안 얼마나 이어서 말했는지 봐요.' },
  { id: 'listen', label: '듣기', desc: '다시 듣기·해석 보기 없이 질문을 알아들었는지 봐요.' },
  { id: 'solo', label: '자립도', desc: '도움 받기 없이 스스로 대답했는지 봐요.' },
];

// 세션 하나 → 질문별 점수 재료
function turnScores(session) {
  const scene = SCENES[session.step_id];
  const out = { sentence: [], word: [], listen: [], solo: [] };
  for (const log of session.turns ?? []) {
    const attempts = log.attempts ?? [];
    if (!attempts.length) continue;
    const turn = scene?.turns.find((t) => t.id === log.id);
    const passed = attempts.some((a) => a.passed);
    const best = Math.max(...attempts.map((a) => wordCount(a.text ?? '')));
    out.sentence.push(Math.min(best / 7, 1) * 60 + (passed ? 40 : 0));
    if (turn?.keywords) {
      for (const a of attempts) {
        const hits = countKeywordHits(turn, a.text ?? '');
        out.word.push(hits ? Math.min(100, 70 + 15 * (hits - 1)) : 20);
      }
    }
    const listenHelp = (log.replays ?? 0) + (log.translations ?? 0) + (log.repeatRequests?.length ?? 0);
    out.listen.push(100 - 25 * listenHelp);
    out.solo.push(passed ? (log.hintsUsed ? 55 : 100) : log.hintsUsed ? 15 : 30);
  }
  return out;
}

function voiceScores(list) {
  const conf = list.map((v) => v.confidence).filter((c) => c != null);
  const wpm = list
    .filter((v) => v.durationMs > 800 && v.words > 0)
    .map((v) => Math.min((v.words / (v.durationMs / 60000)) / 70, 1) * 100);
  return { pron: conf.map((c) => c * 100), fluency: wpm };
}

function scoreFrom(sessions, voice) {
  const parts = { sentence: [], word: [], listen: [], solo: [] };
  for (const s of sessions) {
    const t = turnScores(s);
    for (const k of Object.keys(parts)) parts[k].push(...t[k]);
  }
  const v = voiceScores(voice);
  const raw = { ...parts, ...v };
  return Object.fromEntries(SKILLS.map((s) => [s.id, raw[s.id].length ? clamp(avg(raw[s.id])) : null]));
}

/**
 * 성장 기록 계산
 * @param sessions listMySessions() 결과
 * @returns { skills: [{id,label,desc,score,delta}], streak, week: [{day,label,on,today}], total }
 */
export function computeGrowth(sessions = []) {
  const done = sessions.filter((s) => (s.turns ?? []).some((l) => l.attempts?.length));
  const voice = readJson(VOICE_KEY(), []);

  // 지금 = 전체, 지난번 = 가장 최근 세션(과 그때 이후 말한 기록)을 빼고
  const now = scoreFrom(done, voice);
  const last = done.at(-1);
  const since = last ? new Date(last.started_at).getTime() : Infinity;
  const before = done.length > 1 ? scoreFrom(done.slice(0, -1), voice.filter((v) => v.at < since)) : null;

  const skills = SKILLS.map((s) => ({
    ...s,
    score: now[s.id],
    before: before?.[s.id] ?? null, // 지난번(가장 최근 대화 전) 모습
    delta: before && now[s.id] != null && before[s.id] != null ? now[s.id] - before[s.id] : null,
  }));

  // 연속 출석: 앱을 연 날 + 대화한 날
  const days = new Set([...readJson(DAYS_KEY(), []), ...sessions.map((s) => dayKey(s.started_at))]);
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1); // 오늘 아직 안 했으면 어제부터
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // 이번 주 (월~일)
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week = ['월', '화', '수', '목', '금', '토', '일'].map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { label, on: days.has(dayKey(d)), today: dayKey(d) === dayKey(today) };
  });

  return { skills, streak, week, total: days.size, answered: done.length, wins: smallWins(done) };
}

// ── 작은 성공 기록 (이전보다 나아진 것만 보여 줘요) ──
const COPIED = ['repeat', 'choice']; // 보고 따라 말한 질문은 "내 문장"에서 빼요
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function smallWins(done) {
  let longest = null;
  const firstSeen = new Map(); // 단어 → 처음 말한 때
  const lengths = []; // 대화마다 내 대답 평균 길이 (따라 말하기 제외)
  for (const s of done) {
    const at = new Date(s.started_at).getTime();
    const own = [];
    for (const log of s.turns ?? []) {
      for (const a of log.attempts ?? []) {
        const text = (a.text ?? '').trim();
        if (!text) continue;
        for (const w of tokenize(text)) if (!/\d/.test(w) && !firstSeen.has(w)) firstSeen.set(w, at);
        if (COPIED.includes(log.level)) continue;
        const words = wordCount(text);
        own.push(words);
        if (a.passed && (!longest || words > longest.words)) longest = { text, words };
      }
    }
    if (own.length) lengths.push(own.reduce((x, y) => x + y, 0) / own.length);
  }
  const weekAgo = Date.now() - WEEK_MS;
  const firstAvg = lengths[0];
  const recentAvg = lengths.at(-1);
  return {
    longest, // 가장 길게 말한 내 문장
    vocab: firstSeen.size, // 지금까지 말해 본 영어 단어 수
    newThisWeek: [...firstSeen.values()].filter((t) => t >= weekAgo).length,
    // 첫 대화보다 최근 대화에서 문장이 길어졌을 때만 (줄었으면 보여 주지 않아요)
    longer: lengths.length > 1 && recentAvg - firstAvg >= 0.5 ? { from: Math.round(firstAvg * 10) / 10, to: Math.round(recentAvg * 10) / 10 } : null,
  };
}

// ── 시연용 예시 기록 (주소 끝에 ?growth=demo) ──
// 실제 기록은 건드리지 않고, 예시로만 차트를 그려요. 지난번보다 자란 모습(흰 선)을 볼 수 있어요.
export const isGrowthDemo = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('growth') === 'demo';

export function demoSessions() {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const t = (text, passed) => ({ text, passed });
  const L = (id, level, attempts, hintsUsed = 0, replays = 0, translations = 0) => ({ id, level, attempts, hintsUsed, replays, translations, repeatRequests: [] });
  return [
    {
      step_id: 'ch1_step1_immigration',
      started_at: new Date(now - 9 * day).toISOString(),
      turns: [
        L('purpose', 'repeat', [t('vacation', true)], 1, 2, 1),
        L('duration', 'choice', [t('five', false), t('five days', true)], 1, 1),
        L('first', 'hint', [t('no', false), t('yes', true)], 1, 2, 1),
        L('stay', 'free', [t('hotel', true)], 1, 1),
        L('money', 'surprise', [t('card', false), t('card', false)], 1, 2, 1),
      ],
    },
    {
      step_id: 'ch1_step1_immigration',
      started_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      turns: [
        L('purpose', 'repeat', [t("I'm here for vacation", true)]),
        L('duration', 'choice', [t("I'll stay for five days", true)]),
        L('first', 'hint', [t('Yes, this is my first time', true)]),
        L('stay', 'free', [t("I'm staying at a hotel downtown near the bridge", true)]),
        L('money', 'surprise', [t('I have about five hundred dollars and a card', true)], 0, 1),
      ],
    },
  ];
}
