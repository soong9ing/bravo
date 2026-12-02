import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { userKey, guideSeenOnAccount, rememberGuideOnAccount, forgetGuidesOnAccount } from '../lib/userStore';
import { createPortal } from 'react-dom';
import { ANGBO } from '../lib/angbo';
import './AngboGuide.css';

const SEEN_KEY = (id) => userKey(`bravo.guide.${id}`); // 계정마다 따로
const PAD = 6; // 강조 테두리 여유

// 앵보 안내는 첫 에피소드(입국 심사)에서만 보여요
export const GUIDE_SCENE = 'ch1_step1_immigration';

function wasSeen(id) {
  try {
    return guideSeenOnAccount(id) || localStorage.getItem(SEEN_KEY(id)) === '1';
  } catch {
    return guideSeenOnAccount(id);
  }
}
function markSeen(id) {
  rememberGuideOnAccount(id); // 다른 기기에서도 다시 안 나오게
  try {
    localStorage.setItem(SEEN_KEY(id), '1');
  } catch {
    /* 저장이 막혀도 괜찮아요 */
  }
}

/** 처음 쓰는 사람을 위해 저장된 "본 적 있음" 기록을 지워요 (다시 보기용) */
export function resetGuides() {
  forgetGuidesOnAccount(['prep', 'talk', 'review']);
  ['prep', 'talk', 'review'].forEach((id) => {
    try {
      localStorage.removeItem(SEEN_KEY(id));
    } catch {
      /* 무시 */
    }
  });
}

// 주소 끝에 ?guide=reset 을 붙여 열면 가이드를 처음부터 다시 볼 수 있어요 (확인·시연용)
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('guide') === 'reset') {
  resetGuides();
}

function findTarget(step) {
  const list = document.querySelectorAll(step.target);
  return list[step.index ?? 0] ?? null;
}

/**
 * 앵보 앱 가이드: 화면의 버튼을 하나씩 밝게 비추며 앵보가 설명해요. (처음 한 번만)
 * @param id     가이드 이름 ('prep' | 'talk' | 'review') — 이 이름으로 본 적 있는지 기억해요
 * @param steps  [{ target: CSS 선택자, index?, face: 앵보 표정, text }]
 * @param active 지금 보여도 되는지 (예: 내 차례가 됐을 때)
 */
export default function AngboGuide({ id, steps, active = true }) {
  const [index, setIndex] = useState(() => (wasSeen(id) ? -1 : 0));
  const [spot, setSpot] = useState(null); // { index, rect } — 지금 단계의 버튼 위치를 다 잰 뒤에만 보여요
  const running = active && index >= 0 && index < steps.length;
  const step = running ? steps[index] : null;

  const finish = useCallback(() => {
    markSeen(id);
    setIndex(-1);
  }, [id]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i + 1 >= steps.length) {
        markSeen(id);
        return -1;
      }
      return i + 1;
    });
  }, [id, steps.length]);

  // 비출 버튼을 찾아서 화면 안으로 옮기고(바로, 미끄러지지 않게) 위치를 재요. 없는 버튼이면 건너뛰기
  useLayoutEffect(() => {
    if (!step) return undefined;
    const el = findTarget(step);
    if (!el) {
      next();
      return undefined;
    }
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const measure = () => setSpot({ index, rect: el.getBoundingClientRect() });
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [step, index, next]);

  useEffect(() => {
    if (!step) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, next, finish]);

  if (!step) return null;

  // 버튼 위치를 다 재기 전에는 어둡게만 (앵보와 테두리는 제자리를 찾은 뒤 한 번에 나타나요)
  const rect = spot?.index === index ? spot.rect : null;
  const vh = window.innerHeight;
  const below = rect ? rect.top + rect.height / 2 < vh / 2 : true;
  const cardStyle = rect
    ? below
      ? { top: Math.min(rect.bottom + PAD + 12, vh - 230) }
      : { bottom: Math.min(vh - rect.top + PAD + 12, vh - 230) }
    : null;
  const last = index === steps.length - 1;

  return createPortal(
    <div className="ag-layer" role="dialog" aria-modal="true" aria-label="앵보의 안내">
      {/* 클릭이 아래 화면으로 가지 않게 막는 판 */}
      <div className="ag-block" onClick={next} />
      {/* 밝게 비추는 테두리: 하나만 두고 위치만 바꿔요 (이전 테두리가 남지 않게) */}
      <div
        className={`ag-spot${rect ? '' : ' is-measuring'}`}
        style={
          rect
            ? { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 }
            : { top: '50%', left: '50%', width: 0, height: 0 }
        }
        aria-hidden="true"
      />

      {rect && (
        <div className={`ag-card${below ? ' is-below' : ' is-above'}`} style={cardStyle} key={index}>
          <img className="ag-angbo" src={ANGBO[step.face] ?? ANGBO.default} alt="앵보" draggable="false" />
          <div className="ag-bubble">
            <p className="ag-text">{step.text}</p>
            <div className="ag-actions">
              <button type="button" className="ag-skip" onClick={finish}>
                건너뛰기
              </button>
              <span className="ag-count">
                {index + 1} / {steps.length}
              </span>
              <button type="button" className="ag-next" onClick={next} autoFocus>
                {last ? '알겠어!' : '다음'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

/* ───────── 화면별 안내 내용 ─────────
   한 줄에 한 문장. 길면 자연스러운 곳에서 \n으로 줄을 나눠요 (짧은 두 문장은 한 줄도 괜찮아요) */

export const PREP_GUIDE = [
  { target: '[data-guide="phrase-listen"]', face: 'talk', text: '여기는 오늘 쓸 핵심 표현이에요.\n🔊를 누르면 들어 볼 수 있어요.' },
  { target: '[data-guide="phrase-mic"]', face: 'listen', text: '🎤를 누르면 따라 말해 볼 수 있어요.\n연습이니까 틀려도 괜찮아요!' },
  { target: '.im-memo', face: 'think', text: '대화 전에 할 말을 단어로 적어 두면\n덜 떨려요. 안 써도 괜찮아요!' },
  { target: '.im-start', face: 'cheer', text: '준비가 되면 출발해요!\n시간 제한이 없으니 천천히 하세요.' },
];

export const TALK_GUIDE = [
  { target: '[data-guide="mic"]', face: 'talk', text: '마이크를 누르고 영어로 말해 보세요.\n다 말했으면 한 번 더 누르면 돼요.' },
  { target: '.im-msg-tools', face: 'listen', text: '질문을 놓쳤다면 🔊 다시 듣기,\n뜻이 궁금하면 해석 보기를 누르세요.' },
  { target: '[data-guide="help"]', face: 'default', text: '막히면 💡 도움 받기!\n먼저 스스로 말해 보고 눌러 주세요.' },
  { target: '[data-guide="keyboard"]', face: 'think', text: '소리 내기 어려운 곳이라면\n⌨️ 키보드로 써도 돼요.' },
];

export const REVIEW_GUIDE = [
  { target: '.rv-card--praise', face: 'cheer', text: '대화가 끝나면\n잘한 점을 알려 드릴게요!' },
  { target: '[data-guide="improve"]', face: 'think', text: '그리고 다음에 해 보면 좋을 점 하나!' },
  { target: '.rv-retry', face: 'listen', text: '마지막으로 한 번 더 말해 보면 끝!\n막히면 🔊로 먼저 들어 보세요.' },
];
