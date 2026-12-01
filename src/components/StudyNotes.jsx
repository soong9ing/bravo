import { useState } from 'react';
import { speak, isUnclear } from '../lib/speech';
import { isCloseEnough } from '../lib/judgeAnswer';
import { categoryOf, listNotes, markPracticed, removeNote } from '../lib/studyNotes';
import { TIP_PLACES } from '../data/angboTips';
import useSpeechInput from '../hooks/useSpeechInput';
import { logEvent } from '../lib/events';
import './StudyNotes.css';

const PASS = 0.7; // 재도전과 같은 기준: 문장 단어의 70% 이상

const KINDS = [
  { id: 'all', label: '전체' },
  { id: 'retry', label: '다시 말해 보기' },
  { id: 'tip', label: '오늘의 표현' },
];
const kindOf = (n) => n.kind ?? 'retry';

/** HOME의 학습 노트: 저장해 둔 문장을 듣고 다시 말해 보기 */
export default function StudyNotes({ onClose, asPage = false, onChange }) {
  const [notes, setNotes] = useState(listNotes);
  const [kind, setKind] = useState('all'); // 위쪽 탭: 어디서 온 문장인지
  const [place, setPlace] = useState('all'); // 장소 칩
  const [doneOpen, setDoneOpen] = useState(false); // 연습 완료 묶음 펼치기
  const refresh = () => {
    setNotes(listNotes());
    onChange?.();
  };

  const byKind = notes.filter((n) => kind === 'all' || kindOf(n) === kind);
  const places = Object.keys(TIP_PLACES).filter((p) => byKind.some((n) => categoryOf(n) === p)); // 문장이 있는 장소만
  const shown = byKind.filter((n) => place === 'all' || categoryOf(n) === place);
  const todo = shown.filter((n) => !n.practiced);
  const done = shown.filter((n) => n.practiced);

  return (
    <div className={asPage ? 'sn-page' : 'sn-backdrop'} onClick={asPage ? undefined : onClose}>
      <section className="sn-sheet" role={asPage ? 'region' : 'dialog'} aria-label="학습 노트" onClick={(e) => e.stopPropagation()}>
        <header className="sn-head">
          <h2 className="sn-title">학습 노트</h2>
          {onClose && (
            <button type="button" className="sn-close" onClick={onClose} aria-label="닫기">
              ✕
            </button>
          )}
        </header>

        {/* 어디서 저장한 문장인지 */}
        <div className="sn-tabs" role="tablist">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={kind === k.id}
              className={`sn-tab${kind === k.id ? ' is-on' : ''}`}
              onClick={() => {
                setKind(k.id);
                setPlace('all');
              }}
            >
              {k.label}
            </button>
          ))}
        </div>

        {/* 장소별로 보기 */}
        {places.length > 1 && (
          <div className="sn-chips">
            <button type="button" className={`sn-chip${place === 'all' ? ' is-on' : ''}`} onClick={() => setPlace('all')}>
              전체
            </button>
            {places.map((p) => (
              <button key={p} type="button" className={`sn-chip${place === p ? ' is-on' : ''}`} onClick={() => setPlace(p)}>
                {TIP_PLACES[p].label}
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <p className="sn-empty">
            {kind === 'tip'
              ? '앵보의 방에서 앵보를 누르고\n마음에 드는 표현을 저장해 보세요.'
              : kind === 'retry'
                ? '말할 수 없는 상황에서 저장한 문장이\n여기에 모여요.'
                : '아직 저장한 문장이 없어요.'}
          </p>
        ) : (
          <>
            {todo.length === 0 && <p className="sn-empty">모두 연습했어요! 🎉</p>}
            <ul className="sn-list">
              {todo.map((n) => (
                <NoteItem key={n.id} note={n} onChange={refresh} />
              ))}
            </ul>

            {/* 말해 본 문장은 아래로 접어 둬요 */}
            {done.length > 0 && (
              <div className="sn-done">
                <button type="button" className="sn-done-toggle" onClick={() => setDoneOpen((v) => !v)} aria-expanded={doneOpen}>
                  {doneOpen ? '▾' : '▸'} 연습 완료 ({done.length})
                </button>
                {doneOpen && (
                  <ul className="sn-list">
                    {done.map((n) => (
                      <NoteItem key={n.id} note={n} onChange={refresh} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function NoteItem({ note, onChange }) {
  const mic = useSpeechInput();
  const [msg, setMsg] = useState('');
  const [koOpen, setKoOpen] = useState(false);

  async function toggleMic() {
    if (mic.listening) {
      const r = await mic.stop();
      const passed = !isUnclear(r) && isCloseEnough(note.sentence, r.text, PASS);
      logEvent('note_try', { kind: kindOf(note), sentence: note.sentence, text: r.text, confidence: r.confidence, durationMs: r.durationMs, unclear: isUnclear(r), passed });
      if (isUnclear(r)) return setMsg('잘 안 들렸어요. 한 번 더 말해 볼까요?');
      if (passed) {
        markPracticed(note.id);
        setMsg('좋아요! 잘 말했어요. 🎉');
        onChange();
      } else {
        setMsg(`“${r.text}” — 🔊로 듣고 한 번 더 해 볼까요?`);
      }
      return;
    }
    setMsg('');
    mic.start();
  }

  return (
    <li className={`sn-item sn-item--${kindOf(note)}${note.practiced ? ' is-done' : ''}`}>
      <p className="sn-place">
        <span className="sn-cat">
          {TIP_PLACES[categoryOf(note)]?.label}
        </span>
        {kindOf(note) === 'retry' && note.place && <span className="sn-from">· {note.place.split(' · ').at(-1)}</span>}
        {note.practiced && <span className="sn-badge">말해 봤어요 ✓</span>}
      </p>
      <button
        type="button"
        className="sn-del"
        onClick={() => {
          mic.cancel();
          removeNote(note.id);
          onChange();
        }}
        aria-label={`지우기: ${note.sentence}`}
      >
        ✕
      </button>
      {note.situation && <p className="sn-situation">📍 {note.situation}</p>}
      {note.question && (
        <div className="sn-question">
          <div>
            <p className="sn-question-who">{note.partnerName || '상대방'}</p>
            <p className="sn-question-text">{note.question}</p>
          </div>
          <button
            type="button"
            className="sn-round"
            onClick={() => speak(note.question)}
            disabled={mic.listening}
            aria-label={`질문 듣기: ${note.question}`}
          >
            🔊
          </button>
        </div>
      )}
      {note.questionKo && (
        <>
          <button type="button" className={`sn-ko-btn${koOpen ? ' is-on' : ''}`} onClick={() => setKoOpen((v) => !v)} aria-expanded={koOpen}>
            {koOpen ? '해석 닫기' : '해석 보기'}
          </button>
          {koOpen && <p className="sn-ko">{note.questionKo}</p>}
        </>
      )}
      {note.question && <p className="sn-answer-label">내 대답</p>}
      <div className="sn-sentence-row">
        <div className="sn-sentence-text">
          <p className="sn-sentence">{note.sentence}</p>
          {kindOf(note) === 'tip' && note.ko && <p className="sn-tip-ko">{note.ko}</p>}
        </div>
        <div className="sn-icons">
          <button
            type="button"
            className="sn-icon"
            onClick={() => speak(note.sentence)}
            disabled={mic.listening}
            aria-label={kindOf(note) === 'tip' ? '듣기' : '대답 듣기'}
          >
            🔊
          </button>
          {mic.supported && (
            <button
              type="button"
              className={`sn-icon is-mic${mic.listening ? ' is-listening' : ''}`}
              onClick={toggleMic}
              aria-label={mic.listening ? '끝내기' : '말해 보기'}
            >
              {mic.listening ? '■' : '🎤'}
            </button>
          )}
        </div>
      </div>
      {(mic.listening || msg) && (
        <p className="sn-msg" aria-live="polite">
          {mic.listening ? mic.interim || '듣고 있어요… 다 말했으면 ■를 눌러 주세요' : msg}
        </p>
      )}
      {kindOf(note) === 'tip' && note.when && <p className="sn-tip-when">{note.when}</p>}
    </li>
  );
}
