import { useState } from 'react';
import { speak, isUnclear } from '../lib/speech';
import { isCloseEnough } from '../lib/judgeAnswer';
import { listNotes, markPracticed, removeNote } from '../lib/studyNotes';
import useSpeechInput from '../hooks/useSpeechInput';
import './StudyNotes.css';

const PASS = 0.7; // 재도전과 같은 기준: 문장 단어의 70% 이상

/** HOME의 학습 노트: 저장해 둔 문장을 듣고 다시 말해 보기 */
export default function StudyNotes({ onClose }) {
  const [notes, setNotes] = useState(listNotes);
  const refresh = () => setNotes(listNotes());

  return (
    <div className="sn-backdrop" onClick={onClose}>
      <section className="sn-sheet" role="dialog" aria-label="학습 노트" onClick={(e) => e.stopPropagation()}>
        <header className="sn-head">
          <h2 className="sn-title">📒 학습 노트</h2>
          <button type="button" className="sn-close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </header>
        <p className="sn-lead">말할 수 없을 때 저장한 문장이에요. 조용한 곳에서 다시 말해 보세요.</p>

        {notes.length === 0 ? (
          <p className="sn-empty">아직 저장한 문장이 없어요.</p>
        ) : (
          <ul className="sn-list">
            {notes.map((n) => (
              <NoteItem key={n.id} note={n} onChange={refresh} />
            ))}
          </ul>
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
      if (isUnclear(r)) return setMsg('잘 안 들렸어요. 한 번 더 말해 볼까요?');
      if (isCloseEnough(note.sentence, r.text, PASS)) {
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
    <li className={`sn-item${note.practiced ? ' is-done' : ''}`}>
      <p className="sn-place">
        {note.place}
        {note.practiced && <span className="sn-badge">말해 봤어요 ✓</span>}
      </p>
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
      <p className="sn-sentence">{note.sentence}</p>
      {(mic.listening || msg) && (
        <p className="sn-msg" aria-live="polite">
          {mic.listening ? mic.interim || '듣고 있어요… 다 말했으면 ■를 눌러 주세요' : msg}
        </p>
      )}
      <div className="sn-actions">
        <button type="button" className="sn-btn" onClick={() => speak(note.sentence)} disabled={mic.listening}>
          🔊 대답 듣기
        </button>
        {mic.supported && (
          <button type="button" className={`sn-btn is-main${mic.listening ? ' is-listening' : ''}`} onClick={toggleMic}>
            {mic.listening ? '■ 끝내기' : '🎤 말해 보기'}
          </button>
        )}
        <button
          type="button"
          className="sn-btn sn-btn--del"
          onClick={() => {
            mic.cancel();
            removeNote(note.id);
            onChange();
          }}
          aria-label={`지우기: ${note.sentence}`}
        >
          지우기
        </button>
      </div>
    </li>
  );
}
