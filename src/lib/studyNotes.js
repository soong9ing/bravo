// 학습 노트: 지금 말할 수 없을 때 저장해 두고, 나중에 HOME에서 다시 연습하는 문장들
// 이 기기(브라우저)에만 저장돼요.
const KEY = 'bravo.studyNotes';

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* 저장 공간을 못 쓰는 브라우저면 조용히 넘어가요 */
  }
}

/** 저장된 문장 목록 (최근 것이 위) */
export function listNotes() {
  return read();
}

/**
 * 문장 하나 저장 (같은 문장은 한 번만)
 * @param note { sentence, stepId, place, situation, question, questionKo, partnerName }
 *   place 예: "CHAPTER 1 · STEP 2 · 수하물 찾기" / situation: 상황 설명(한국어) / question: 상대가 한 질문
 */
export function addNote({ sentence, stepId, place, situation = '', question = '', questionKo = '', partnerName = '' }) {
  const list = read().filter((n) => n.sentence !== sentence);
  list.unshift({
    id: `${Date.now()}`,
    sentence,
    stepId,
    place,
    situation,
    question,
    questionKo,
    partnerName,
    savedAt: new Date().toISOString(),
    practiced: false,
  });
  write(list);
}

/** 연습을 마친 문장 표시 */
export function markPracticed(id) {
  write(read().map((n) => (n.id === id ? { ...n, practiced: true } : n)));
}

/** 노트에서 지우기 */
export function removeNote(id) {
  write(read().filter((n) => n.id !== id));
}
