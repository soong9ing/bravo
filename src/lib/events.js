// ═══════════════════════════════════════════════════════════════
// 연구용 사용 기록 — Supabase public.app_events 테이블
// (논문 4.5절: 사용 횟수 · 학습 시간 · 발화 시간·횟수 · 완료율 · 재도전 · 중단과 복귀)
// - 기록은 잠깐 모아 두었다가 몇 초에 한 번씩 한꺼번에 보내요.
// - 저장이 실패해도 학습은 멈추지 않아요 (콘솔에만 남겨요).
// - 테이블 만드는 법: supabase/app_events.sql
// ═══════════════════════════════════════════════════════════════

import { supabase } from './supabase';

const TABLE = 'app_events';
const FLUSH_MS = 4000;

let userId = null;
let sessionId = null; // 앱을 한 번 열 때마다 새 번호
let queue = [];
let timer = null;
let shownAt = null; // 화면을 보고 있기 시작한 때
let disabled = false; // 테이블이 아직 없으면 더 보내지 않아요

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

async function flush() {
  clearTimeout(timer);
  timer = null;
  if (!queue.length || disabled) return;
  const batch = queue;
  queue = [];
  const { error } = await supabase.from(TABLE).insert(batch);
  if (error) {
    console.error('[app_events] 저장 실패:', error.message);
    if (/relation .* does not exist|could not find the table/i.test(error.message)) disabled = true;
  }
}

/** 기록 하나 남기기 */
// 시연 모드(?demo=1)에서는 연구 기록을 남기지 않아요 (src/lib/demo.js)
const demoOn = () => {
  try {
    return localStorage.getItem('bravo.demo') === '1';
  } catch {
    return false;
  }
};

export function logEvent(type, data = {}) {
  if (!userId || disabled || demoOn()) return;
  queue.push({ user_id: userId, session_id: sessionId, type, data, at: new Date().toISOString() });
  if (!timer) timer = setTimeout(flush, FLUSH_MS);
}

// 다른 앱·탭으로 갔다 오기 (머문 시간 = app_hide의 visibleMs를 모두 더한 값)
function onVisibility() {
  if (document.visibilityState === 'hidden') {
    if (shownAt) logEvent('app_hide', { visibleMs: Date.now() - shownAt });
    shownAt = null;
    flush();
  } else {
    shownAt = Date.now();
    logEvent('app_show');
  }
}
function onPageHide() {
  if (shownAt) logEvent('app_hide', { visibleMs: Date.now() - shownAt, closing: true });
  shownAt = null;
  flush();
}

/** 로그인하면 시작 (같은 사람이면 한 번만) */
export function startAppSession(uid) {
  if (!uid || uid === userId) return;
  userId = uid;
  sessionId = newId();
  shownAt = document.visibilityState === 'hidden' ? null : Date.now();
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);
  logEvent('app_open', {
    width: window.innerWidth,
    height: window.innerHeight,
    touch: navigator.maxTouchPoints > 0,
    lang: navigator.language,
  });
}

/** 로그아웃할 때: 남은 기록을 보내고 멈춰요 */
export async function endAppSession() {
  if (!userId) return;
  if (shownAt) logEvent('app_hide', { visibleMs: Date.now() - shownAt, logout: true });
  shownAt = null;
  await flush();
  document.removeEventListener('visibilitychange', onVisibility);
  window.removeEventListener('pagehide', onPageHide);
  userId = null;
  sessionId = null;
}
