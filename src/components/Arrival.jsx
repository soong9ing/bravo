import { useEffect, useState } from 'react';
import { ANGBO, ANGBO_INTRO, preloadAngbo } from '../lib/angbo';
import './Arrival.css';

/**
 * 도착 화면 (샌프란시스코 DAY 1)
 * @param nickname   화면에 보여줄 닉네임
 * @param immigrationDone 입국 심사를 끝냈는지 ("입국 심사 완료 ✓" 표시)
 * @param onNext()   "입국 심사대로 가기" 클릭 시 호출
 * @param onLogout() "로그아웃" 클릭 시 호출
 */
export default function Arrival({ nickname, immigrationDone, onNext, onLogout }) {
  // 처음 도착했을 때는 앵보가 한 줄씩 인사하며 앱 사용법을 알려 줘요 (입국 심사를 마친 뒤엔 바로 버튼)
  const [line, setLine] = useState(immigrationDone ? ANGBO_INTRO.length : 0);
  const introDone = line >= ANGBO_INTRO.length;
  const current = ANGBO_INTRO[Math.min(line, ANGBO_INTRO.length - 1)];
  useEffect(() => preloadAngbo(), []);

  // ① 앵보 소개: 앵보 + 말풍선 + 건너뛰기만
  if (!introDone) {
    return (
      <div className="arr-screen">
        <div className="arr-content arr-intro">
          <div className="arr-angbo">
            <button
              type="button"
              key={line}
              className="arr-bubble"
              onClick={() => setLine((n) => n + 1)}
              aria-label={`${current.text} (눌러서 다음)`}
            >
              <span className="arr-bubble-text">{current.text}</span>
              <span className="arr-bubble-next">
                {line + 1} / {ANGBO_INTRO.length} · {line === ANGBO_INTRO.length - 1 ? '좋아!' : '다음 ▶'}
              </span>
            </button>
            <img className="arr-angbo-img" src={ANGBO[current.face]} alt="앵보" draggable="false" />
          </div>
          <button type="button" className="arr-skip" onClick={() => setLine(ANGBO_INTRO.length)}>
            건너뛰기
          </button>
        </div>
      </div>
    );
  }

  // ② 소개가 끝나면 원래 도착 화면
  return (
    <div className="arr-screen">
      <div className="arr-sun" aria-hidden="true" />
      <button type="button" className="arr-logout" onClick={onLogout}>
        로그아웃
      </button>

      <div className="arr-content">
        <p className="arr-eyebrow">DAY 1</p>
        <h1 className="arr-title">Welcome to San Francisco!</h1>
        <p className="arr-sub">{nickname}님, 첫 번째 여행이 시작됐어요.</p>
        {immigrationDone && <p className="arr-done">입국 심사 완료 ✓</p>}
        <button type="button" className="arr-button" onClick={onNext}>
          {immigrationDone ? '입국 심사 다시 해 보기' : '입국 심사대로 가기'}
        </button>
      </div>
    </div>
  );
}

/** 임시 화면: 아직 만들지 않은 단계 (준비 중) */
export function ComingSoon({ eyebrow, title, sub, backLabel = '← 돌아가기', onBack, onLogout }) {
  return (
    <div className="arr-screen">
      <button type="button" className="arr-logout" onClick={onLogout}>
        로그아웃
      </button>

      <div className="arr-content">
        <p className="arr-eyebrow">{eyebrow}</p>
        <h1 className="arr-title">{title}</h1>
        {sub && <p className="arr-sub">{sub}</p>}
        <button type="button" className="arr-button arr-button--ghost" onClick={onBack}>
          {backLabel}
        </button>
      </div>
    </div>
  );
}
