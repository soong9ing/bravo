import { userKey } from './userStore'; // 계정마다 따로
// 학습 노트: 지금 말할 수 없을 때 저장해 두고, 나중에 HOME에서 다시 연습하는 문장들
// 이 기기(브라우저)에만 저장돼요.
const KEY = () => userKey('bravo.studyNotes');

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY()) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY(), JSON.stringify(list));
  } catch {
    /* 저장 공간을 못 쓰는 브라우저면 조용히 넘어가요 */
  }
}

/** 저장된 문장 목록 (최근 것이 위) */
export function listNotes() {
  return read();
}

// 대화 장면 → 노트의 장소 분류
import { logEvent } from './events';

const STEP_CATEGORY = {
  ch1_step1_immigration: 'airport',
  ch1_step2_baggage: 'airport',
  ch1_step3_taxi: 'taxi',
  ch1_step4_hotel: 'hotel',
  ch1_step5_room: 'hotel',
};
export const categoryOf = (note) => note.category ?? STEP_CATEGORY[note.stepId] ?? 'talk';

/**
 * 문장 하나 저장 (같은 문장은 한 번만)
 * kind: 'retry' (대화 중 말할 수 없어서 저장) | 'tip' (앵보의 방에서 저장한 표현)
 * retry: { sentence, stepId, place, situation, question, questionKo, partnerName }
 * tip:   { sentence, ko, when, category }
 */
export function addNote({ kind = 'retry', sentence, stepId, place = '', situation = '', question = '', questionKo = '', partnerName = '', ko = '', when = '', category }) {
  const list = read().filter((n) => n.sentence !== sentence);
  list.unshift({
    id: `${Date.now()}`,
    kind,
    sentence,
    stepId,
    place,
    situation,
    question,
    questionKo,
    partnerName,
    ko,
    when,
    category: category ?? STEP_CATEGORY[stepId] ?? 'talk',
    savedAt: new Date().toISOString(),
    practiced: false,
  });
  write(list);
  logEvent('note_save', { kind, stepId, category: category ?? STEP_CATEGORY[stepId] ?? 'talk', sentence });
}

/** 이미 저장한 문장인지 */
export function hasNote(sentence) {
  return read().some((n) => n.sentence === sentence);
}

/** 연습을 마친 문장 표시 */
export function markPracticed(id) {
  const note = read().find((n) => n.id === id);
  write(read().map((n) => (n.id === id ? { ...n, practiced: true } : n)));
  logEvent('note_practiced', { kind: note?.kind ?? 'retry', sentence: note?.sentence });
}

/** 노트에서 지우기 */
export function removeNote(id) {
  const note = read().find((n) => n.id === id);
  write(read().filter((n) => n.id !== id));
  logEvent('note_delete', { kind: note?.kind ?? 'retry', practiced: Boolean(note?.practiced) });
}
