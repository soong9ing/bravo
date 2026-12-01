import { useEffect, useState } from 'react';
import AngboAvatar from './AngboAvatar';
import { ANGBO_ITEMS, getWearing, nextTip, openGift, takeOff, takeOffAll, wear } from '../lib/angboCloset';
import { TIP_PLACES } from '../data/angboTips';
import { addNote, hasNote } from '../lib/studyNotes';
import { speak } from '../lib/speech';
import { logEvent } from '../lib/events';
import './AngboRoom.css';

/* ═════════ 앵보의 방: 받은 기념품을 입혀 보는 곳 ═════════ */
// 앵보가 혼자 있을 때 하는 말 (누르면 영어 표현을 알려 줘요)
const IDLE_LINES = [
  (n) => `얼른 ${n}에게\n알려 주고 싶은 게 있어요!`,
  () => '짹짹짹~\n오짹늘짹의짹표짹현짹!',
  () => '오늘의 표현은 뭘까요?\n저를 콕 눌러 보세요!',
  (n) => `${n}, 저 좀 눌러 주세요.\n좋은 표현이 있어요!`,
  () => '입이 근질근질해요…\n영어 표현 하나 알려 드릴까요?',
  () => '쉿! 다음 여행지에서\n꼭 쓸 표현이 있어요.',
  () => '짹! 새 표현이\n도착했어요!',
  () => '여행에서 바로 쓰는 영어,\n하나 들어 볼래요?',
  () => '오늘은 뭘 입어 볼까요?\n옷장에서 골라 주세요!',
];
const NO_GIFT_LINE = '하루 여행을 마치면 깜짝 선물이 와요!\n첫 기념품을 기다리고 있을게요.';
const WEAR_MS = 2800; // "잘 어울리죠?"를 보여 주는 시간
const IDLE_MS = 6000; // 혼잣말이 바뀌는 간격

function pickOther(prev, length) {
  if (length < 2) return 0;
  let i = prev;
  while (i === prev) i = Math.floor(Math.random() * length);
  return i;
}

export default function AngboRoom({ owned, nickname, onClose }) {
  const [wearing, setWearing] = useState(getWearing);
  const [closetOpen, setClosetOpen] = useState(false); // 옷장 열기/닫기
  const [motion, setMotion] = useState({ name: '', n: 0 }); // 앵보 움직임 (hop: 입을 때, shake: 벗을 때, tilt: 누를 때)
  const [tip, setTip] = useState(null); // 앵보를 누르면 나오는 영어 표현
  const [saved, setSaved] = useState(false);
  const [wearSay, setWearSay] = useState(''); // 입었을 때 잠깐 나오는 말
  const [idle, setIdle] = useState(() => Math.floor(Math.random() * IDLE_LINES.length));
  const move = (name) => setMotion((m) => ({ name, n: m.n + 1 }));
  const ownedIds = owned.map((i) => i.id);
  const visibleWearing = wearing.filter((id) => ownedIds.includes(id)); // 받은 것만

  function toggle(item) {
    const isOn = visibleWearing.includes(item.id);
    logEvent('angbo_wear', { item: item.id, on: !isOn });
    setWearing(isOn ? takeOff(item.id) : wear(item.id));
    setTip(null); // 옷을 바꾸면 말풍선은 옷 이야기로
    setWearSay(isOn ? '' : `${item.name}, 어때요?\n잘 어울리죠?`);
    if (isOn) setIdle((i) => pickOther(i, IDLE_LINES.length));
    move(isOn ? 'shake' : 'hop');
  }

  function tapAngbo() {
    const t = nextTip();
    logEvent('angbo_tip', { place: t.place, en: t.en });
    setTip(t);
    setSaved(hasNote(t.en));
    move('tilt');
  }

  function saveTip() {
    addNote({ kind: 'tip', sentence: tip.en, ko: tip.ko, when: tip.when, category: tip.place, place: '앵보 표현' });
    setSaved(true);
  }

  // "잘 어울리죠?"는 잠깐 보여 주고 다시 혼잣말로
  useEffect(() => {
    if (!wearSay) return undefined;
    const t = setTimeout(() => {
      setWearSay('');
      setIdle((i) => pickOther(i, IDLE_LINES.length));
    }, WEAR_MS);
    return () => clearTimeout(t);
  }, [wearSay]);

  // 아무것도 안 할 때는 혼잣말이 조금씩 바뀌어요
  useEffect(() => {
    if (tip || wearSay) return undefined;
    const t = setInterval(() => setIdle((i) => pickOther(i, IDLE_LINES.length)), IDLE_MS);
    return () => clearInterval(t);
  }, [tip, wearSay]);

  // 앵보의 한마디 (항상 두 줄 칸을 차지해서 화면이 움직이지 않아요)
  const callName = nickname ? `${nickname}님` : '여러분';
  const line = owned.length === 0 ? NO_GIFT_LINE : wearSay || IDLE_LINES[idle](callName);

  useEffect(() => {
    if (!onClose) return undefined; // 탭으로 열면 닫기가 없어요
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={`ar-screen${onClose ? '' : ' is-tab'}${closetOpen ? '' : ' is-closet-closed'}`} role={onClose ? 'dialog' : 'region'} aria-modal={onClose ? 'true' : undefined} aria-label="앵보의 방">
      {onClose && (
        <header className="ar-head">
          <button type="button" className="ar-close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </header>
      )}

      {/* 앵보 무대: 옷장을 닫으면 화면 가운데로 */}
      <section className="ar-stage">
        {/* 말풍선 자리: 높이를 미리 잡아 두어 표현이 길어도 앵보가 움직이지 않아요 */}
        <div className="ar-bubble-slot">
        {tip ? (
          <div className="ar-bubble ar-tip" key={tip.en}>
            <p className="ar-tip-place">
              {TIP_PLACES[tip.place]?.label} · 오늘의 표현
            </p>
            <div className="ar-tip-row">
              <p className="ar-tip-en">{tip.en}</p>
              <button type="button" className="ar-tip-play" onClick={() => { speak(tip.en); logEvent('angbo_tip_listen', { en: tip.en }); }} aria-label={`듣기: ${tip.en}`}>
                🔊
              </button>
            </div>
            <p className="ar-tip-ko">{tip.ko}</p>
            <p className="ar-tip-when">{tip.when}</p>
            <button type="button" className="ar-tip-save" onClick={saveTip} disabled={saved}>
              {saved ? '노트에 저장했어요 ✓' : '노트에 저장'}
            </button>
          </div>
        ) : (
          <p className="ar-bubble ar-say" key={line}>{line}</p>
        )}
        </div>
        <button type="button" className="ar-angbo-btn" onClick={tapAngbo} aria-label="앵보 누르기: 영어 표현 듣기">
          <span key={motion.n} className={`ar-motion${motion.name ? ` is-${motion.name}` : ''}`}>
            <AngboAvatar wearing={visibleWearing} size={200} className="ar-avatar" />
            {motion.name === 'hop' && (
              <span className="ar-sparkles" aria-hidden="true">
                <i>✦</i>
                <i>✦</i>
                <i>✦</i>
              </span>
            )}
          </span>
        </button>
      </section>

      {/* 옷장: 높이 고정, 아이템이 많아지면 안에서 스크롤 */}
      <section className="ar-closet" aria-label="옷장">
        <button
          type="button"
          className="ar-closet-toggle"
          onClick={() => setClosetOpen((v) => !v)}
          aria-expanded={closetOpen}
          aria-label={closetOpen ? '옷장 닫기' : '옷장 열기'}
        >
          <span className="ar-closet-handle" aria-hidden="true" />
        </button>

        {closetOpen && (
          <>
            <div className="ar-closet-head">
              <p className="ar-closet-title">
                기념품 <b>{owned.length}</b> / {ANGBO_ITEMS.length}
              </p>
              <button
                type="button"
                className="ar-reset"
                onClick={() => {
                  setWearing(takeOffAll());
                  setTip(null);
                  setWearSay('');
                  move('shake');
                }}
                style={{ visibility: visibleWearing.length ? 'visible' : 'hidden' }}
              >
                모두 벗기
              </button>
            </div>

            <ul className="ar-grid">
              {ANGBO_ITEMS.map((item) => {
                const have = ownedIds.includes(item.id);
                const on = visibleWearing.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`ar-item${on ? ' is-on' : ''}${have ? '' : ' is-locked'}`}
                      onClick={() => have && toggle(item)}
                      disabled={!have}
                      aria-pressed={have ? on : undefined}
                      aria-label={have ? `${item.name} ${on ? '벗기' : '입기'}` : `DAY ${item.day}을 마치면 받을 수 있어요`}
                    >
                      <span className="ar-item-day">DAY {item.day}</span>
                      {have ? (
                        <img className="ar-item-icon" src={item.icon} alt="" draggable="false" />
                      ) : (
                        <span className="ar-item-lock" aria-hidden="true">
                          ?
                        </span>
                      )}
                      <span className="ar-item-name">{have ? item.name : '깜짝 선물'}</span>
                      {on && <span className="ar-item-badge">착용 중</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

/* ═════════ DAY 완주 깜짝 선물 ═════════ */
export function AngboGift({ item, onClose, onGoRoom }) {
  // closed(상자) → shake(두근두근 흔들림) → burst(빛이 터짐) → reveal(짠!)
  const [phase, setPhase] = useState('closed');
  const [wearing, setWearing] = useState([]);

  function open() {
    if (phase !== 'closed') return;
    setWearing(openGift(item)); // 열었다고 기억하고, 바로 입혀 줘요
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return setPhase('reveal');
    setPhase('shake');
    setTimeout(() => setPhase('burst'), 1500);
    setTimeout(() => setPhase('reveal'), 2300);
  }

  if (phase === 'reveal' || phase === 'burst') {
    return (
      <div className={`ag2-get${phase === 'burst' ? ' is-burst' : ''}`} role="dialog" aria-modal="true" aria-label="깜짝 선물">
        <div className="ag2-stars" aria-hidden="true" />
        {phase === 'burst' && <div className="ag2-flash" aria-hidden="true" />}
        {phase === 'reveal' && (
          <div className="ag2-get-body">
            <p className="ag2-get-eyebrow">DAY {item.day} 여행 완주</p>
            <h2 className="ag2-get-title">새 기념품을 받았어요!</h2>
            <div className="ag2-pop">
              <span className="ag2-glow" aria-hidden="true" />
              <span className="ag2-twinkle t1" aria-hidden="true">✦</span>
              <span className="ag2-twinkle t2" aria-hidden="true">✦</span>
              <span className="ag2-twinkle t3" aria-hidden="true">✦</span>
              <AngboAvatar wearing={wearing} size={210} />
            </div>
            <p className="ag2-tag">
              <span className="ag2-tag-day">DAY {item.day}</span>
              {item.name}
            </p>
            <p className="ag2-get-line">우와, 고마워요!{'\n'}오늘 여행 정말 즐거웠어요.</p>
            <div className="ag2-get-actions">
              <button type="button" className="ag2-get-btn is-main" onClick={onGoRoom}>
                앵보의 방 가기
              </button>
              <button type="button" className="ag2-get-btn" onClick={onClose}>
                닫기
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="ag2-backdrop" role="dialog" aria-modal="true" aria-label="깜짝 선물">
      <div className="ag2-card">
        <p className="ag2-eyebrow">DAY {item.day} 완주</p>
        <h2 className="ag2-title">{phase === 'shake' ? '두근두근…' : '깜짝 선물이 도착했어요!'}</h2>
        <button
          type="button"
          className={`ag2-box${phase === 'shake' ? ' is-shaking' : ''}`}
          onClick={open}
          aria-label="선물 상자 열기"
        >
          🎁
        </button>
        <p className="ag2-hint">{phase === 'shake' ? '뭐가 나올까요?' : '상자를 눌러서 열어 보세요'}</p>
      </div>
    </div>
  );
}
