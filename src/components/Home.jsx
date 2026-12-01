import { useCallback, useEffect, useRef, useState } from 'react';
import defaultJourney from '../data/journey';
import { listMySessions } from '../lib/stepSessions';
import { computeProgress } from '../lib/journeyProgress';
import { listNotes } from '../lib/studyNotes';
import StudyNotes from './StudyNotes';
import AngboRoom, { AngboGift } from './AngboRoom';
import { ownedItems, pendingGift } from '../lib/angboCloset';
import MyPage from './MyPage';
import Growth from './Growth';
import { markVisit, isGrowthDemo, demoSessions } from '../lib/growth';
import { logEvent } from '../lib/events';
import './Home.css';

const shortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
};
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * HOME: 나의 여권 (하루 = 여권 한 면, 세로로 한 장씩 넘기기 · 에피소드를 끝내면 도장)
 * @param nickname
 * @param initialDay 처음 보여줄 날 (없으면 지금 진행 중인 날)
 * @param onOpenStep(stepId, mode) mode: 'start'(시작하기) | 'resume'(이어하기) | 'replay'(다시 하기)
 * @param onLogout()
 */
export default function Home({ journey = defaultJourney, nickname, initialDay, onOpenStep, onLogout, onWithdraw }) {
  const [progress, setProgress] = useState(null);
  const [active, setActive] = useState(0); // 지금 보고 있는 장 (0 = DAY 1)
  const [tab, setTab] = useState(() => (isGrowthDemo() ? 'growth' : 'home')); // 아래 탭: angbo · home · note · growth · my
  const [noteCount, setNoteCount] = useState(() => listNotes().filter((n) => !n.practiced).length);
  const [gift, setGift] = useState(null); // 아직 열지 않은 DAY 완주 선물
  const [sessions, setSessions] = useState(null); // 대화 기록 (GROWTH용)
  const scroller = useRef(null);
  const wheelLock = useRef(false);
  const placed = useRef(false);
  const pageCount = journey.days.length;

  // 진행 상태 불러오기
  useEffect(() => {
    let cancelled = false;
    markVisit(); // 연속 출석
    listMySessions().then((sessions) => {
      if (cancelled) return;
      setSessions(sessions);
      const p = computeProgress(journey, sessions);
      setProgress(p);
      setGift(pendingGift(p)); // DAY를 완주했는데 아직 선물을 안 열었으면 상자가 나와요
    });
    return () => {
      cancelled = true;
    };
  }, [journey]);

  // 한 장으로 이동
  const goTo = useCallback(
    (index, smooth = true) => {
      const el = scroller.current;
      if (!el) return;
      const i = Math.max(0, Math.min(pageCount - 1, index));
      el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
    },
    [pageCount]
  );

  // 처음 들어오면 진행 중인 날(또는 돌아온 에피소드의 날)에서 시작
  useEffect(() => {
    if (!progress || placed.current) return;
    placed.current = true;
    const day = initialDay ?? progress.currentDay ?? 1;
    const index = Math.max(0, journey.days.findIndex((d) => d.day === day));
    goTo(index, false);
    setActive(index); // 스크롤 알림이 늦게 와도 점·종이 표시가 바로 맞게
  }, [progress, initialDay, journey, goTo]);

  // 스크롤 위치로 지금 장 알아내기
  function handleScroll() {
    const el = scroller.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  }

  // 노트북: 마우스 휠 한 번 = 한 장
  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; // 휠·트랙패드 모두
      if (Math.abs(delta) < 4) return;
      e.preventDefault();
      if (wheelLock.current) return;
      wheelLock.current = true;
      const current = Math.round(el.scrollLeft / el.clientWidth);
      goTo(current + (delta > 0 ? 1 : -1));
      setTimeout(() => {
        wheelLock.current = false;
      }, 650);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [goTo]);

  // 노트북: 방향키 ↑↓ (PageUp/PageDown, 스페이스)도 한 장씩
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      const el = scroller.current;
      if (!el) return;
      const current = Math.round(el.scrollLeft / el.clientWidth);
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        goTo(current + 1);
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        goTo(current - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  function openTab(next) {
    if (next !== tab) logEvent('tab_view', { tab: next });
    setTab(next);
    setNoteCount(listNotes().filter((n) => !n.practiced).length);
  }

  return (
    <div className={`hm-root is-tab-${tab}`}>
      {/* 맨 위 작은 고정 바 */}
      <header className="hm-bar">
        <span className="hm-bar-name">{nickname}님의 여행</span>
      </header>

      {/* 달력 7장 (세로로 한 장씩) */}
      <div className="hm-pages" ref={scroller} onScroll={handleScroll}>
        {journey.days.map((day, index) => (
          <PassportPage
            key={day.day}
            day={day}
            progress={progress}
            isActive={index === active}
            side={index < active ? 'prev' : index > active ? 'next' : ''}
            onOpenStep={onOpenStep}
            nickname={nickname}
          />
        ))}
      </div>

      {tab === 'angbo' && <AngboRoom owned={ownedItems(progress)} nickname={nickname} />}
      {tab === 'note' && <StudyNotes asPage onChange={() => setNoteCount(listNotes().filter((n) => !n.practiced).length)} />}
      {tab === 'growth' && <Growth sessions={isGrowthDemo() ? demoSessions() : sessions} demo={isGrowthDemo()} />}
      {tab === 'my' && <MyPage nickname={nickname} progress={progress} onLogout={onLogout} onWithdraw={onWithdraw} />}
      {gift && (
        <AngboGift
          item={gift}
          onClose={() => {
            logEvent('gift_open', { item: gift.id, goRoom: false });
            setGift(null);
          }}
          onGoRoom={() => {
            logEvent('gift_open', { item: gift.id, goRoom: true });
            setGift(null);
            openTab('angbo');
          }}
        />
      )}

      {/* 아래 탭 바 */}
      <TabBar tab={tab} onChange={openTab} noteCount={noteCount} />

      {/* 아래 가운데 점 7개: 지금 몇째 장인지 표시만 (넘기기는 옆으로 밀어서) */}
      {tab === 'home' && (
        <>
      <nav className="hm-dots" aria-label="지금 보고 있는 날">
        {journey.days.map((day, index) => (
          <span
            key={day.day}
            className={`hm-dot${index === active ? ' is-active' : ''}`}
            aria-label={`DAY ${day.day}`}
            aria-current={index === active ? 'page' : undefined}
          />
        ))}
      </nav>
        </>
      )}
    </div>
  );
}

/* ═════════ 아래 탭 바 (AngVo · HOME · NOTE · MY PAGE) ═════════ */
const TABS = [
  {
    id: 'angbo',
    label: 'AngVo',
    icon: (
      <>
        <path d="M12 3.5c-.6 1-.6 2 0 3M9.5 4.5c.4.9 1 1.6 1.8 2.1M14.5 4.5c-.4.9-1 1.6-1.8 2.1" />
        <path d="M5.5 14a6.5 6.5 0 0 1 13 0v1.5a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5Z" />
        <circle cx="9.5" cy="12.5" r=".6" fill="currentColor" />
        <circle cx="14.5" cy="12.5" r=".6" fill="currentColor" />
        <path d="M11 14.5h2l-1 1.6Z" />
      </>
    ),
  },
  {
    id: 'home',
    label: 'HOME',
    icon: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2.5" />
        <circle cx="12" cy="10.5" r="3.2" />
        <path d="M8.8 10.5h6.4M12 7.3c-1 1-1.4 2-1.4 3.2s.4 2.2 1.4 3.2c1-1 1.4-2 1.4-3.2S13 8.3 12 7.3M9 17h6" />
      </>
    ),
  },
  {
    id: 'note',
    label: 'NOTE',
    icon: (
      <>
        <path d="M6 3.5h10.5A2.5 2.5 0 0 1 19 6v12.5a2.5 2.5 0 0 1-2.5 2.5H6Z" />
        <path d="M6 3.5v17.5M9.5 8.5h6M9.5 12h6M9.5 15.5h3.5" />
      </>
    ),
  },
  {
    id: 'growth',
    label: 'GROWTH',
    icon: (
      <>
        <path d="M4 17.5l5-5 3.5 3 7-7" />
        <path d="M14.5 8.5h5v5" />
      </>
    ),
  },
  {
    id: 'my',
    label: 'MY PAGE',
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.8" />
        <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
      </>
    ),
  },
];

function TabBar({ tab, onChange, noteCount }) {
  return (
    <nav className="hm-tabbar" aria-label="메뉴">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`hm-tab${tab === t.id ? ' is-on' : ''}`}
          onClick={() => onChange(t.id)}
          aria-current={tab === t.id ? 'page' : undefined}
        >
          <span className="hm-tab-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {t.icon}
            </svg>
            {t.id === 'note' && noteCount > 0 && <b className="hm-tab-count">{noteCount}</b>}
          </span>
          <span className="hm-tab-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ═════════ 여권 한 면 (하루 = 한 면, 에피소드를 끝내면 도장) ═════════ */
const KOREAN_ORDINALS = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'];
const two = (n) => String(n).padStart(2, '0');
const INKS = ['#e8553d', '#1f4275', '#2b8a5e']; // 도장 잉크 색 (주황 · 남색 · 초록 번갈아)
const TILTS = [-8, 6, -4, 9, -6, 4]; // 도장마다 조금씩 다르게 기울이기

// 여권 맨 아래 기계 판독 줄 (예: P<BRAVO<<SOO<<<<<<<<<<<<<<<)
function mrzLine(nickname, day) {
  const name = (nickname || 'TRAVELER').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'TRAVELER';
  const first = `P<BRAVO<<${name}`.padEnd(30, '<').slice(0, 30);
  const second = `DAY${two(day)}<SFO<<MYFIRSTJOURNEY`.padEnd(30, '<').slice(0, 30);
  return [first, second];
}

function PassportPage({ day, progress, isActive, side, onOpenStep, nickname }) {
  const status = progress?.days[day.day]?.status ?? 'loading'; // done | current | locked | loading
  const locked = status === 'locked';
  const nextStepId = progress?.days[day.day]?.nextStepId;
  const [mrz1, mrz2] = mrzLine(nickname, day.day);

  return (
    <section className="hm-page" aria-label={`DAY ${day.day}`}>
      <article className={`hm-pass${isActive ? ' is-active' : ''}${side ? ` is-${side}` : ''}${locked ? ' is-locked' : ''}`}>
        {/* 머리: 여권 표시 + 쪽 번호 */}
        <header className="hm-pass-head">
          <span className="hm-pass-brand">BraVo PASSPORT</span>
          <span className="hm-pass-page">P. {two(day.day)}</span>
        </header>

        {/* 날짜 */}
        <div className="hm-pass-day">
          <p className="hm-pass-daynum">
            <small>DAY</small>
            {two(day.day)}
          </p>
          <div className="hm-pass-daytext">
            <p className="hm-pass-dayword">{KOREAN_ORDINALS[day.day - 1] ?? day.day} 날</p>
            <h2 className="hm-pass-title">{day.titleKo ?? day.title}</h2>
          </div>
        </div>

        <p className="hm-pass-label">
          VISAS · STAMPS
          {locked && (
            <span className="hm-pass-lock">
              <span aria-hidden="true">🔒</span> {KOREAN_ORDINALS[day.day - 2] ?? '앞'} 날 도장을 모두 모으면 열려요
            </span>
          )}
        </p>

        {/* 도장 칸: 에피소드 하나 = 한 칸 */}
        {day.steps.length === 0 ? (
          <div className="hm-slots-empty">
            <span aria-hidden="true">✈</span>
            곧 새로운 에피소드가 열려요
          </div>
        ) : (
          <ol className="hm-slots">
            {day.steps.map((step, i) => {
              const s = progress?.steps[step.id];
              let state = 'soon';
              if (step.available && s) {
                if (s.inProgress) state = 'progress';
                else if (s.completed) state = 'done';
                else if (step.id === nextStepId) state = 'next';
                else state = 'wait';
              }
              const disabled = locked || !progress;
              const ink = INKS[i % INKS.length];
              return (
                <li key={step.id} className={`hm-slot is-${state}`}>
                  {state === 'done' ? (
                    <>
                      <div className="hm-stampmark" style={{ '--ink': ink, '--tilt': `${TILTS[i % TILTS.length]}deg` }}>
                        <span className="hm-stampmark-top">EP.{two(i + 1)} · SFO</span>
                        <b className="hm-stampmark-title">{step.title}</b>
                        <span className="hm-stampmark-date">
                          {s.lastCompletedAt ? shortDate(s.lastCompletedAt) : ''} ✓
                        </span>
                      </div>
                      <button type="button" className="hm-slot-again" disabled={disabled} onClick={() => onOpenStep(step.id, 'replay')}>
                        다시 하기
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="hm-slot-num">EP.{two(i + 1)}</span>
                      <span className="hm-slot-title">{step.title}</span>
                      {state === 'progress' && (
                        <button type="button" className="hm-slot-btn" disabled={disabled} onClick={() => onOpenStep(step.id, 'resume')}>
                          이어하기
                        </button>
                      )}
                      {state === 'next' && (
                        <button type="button" className="hm-slot-btn is-next" disabled={disabled} onClick={() => onOpenStep(step.id, 'start')}>
                          시작하기
                        </button>
                      )}
                      {(state === 'soon' || state === 'wait') && <span className="hm-slot-soon">준비 중</span>}
                    </>
                  )}
                </li>
              );
            })}
            {/* 마지막 칸: 그날을 다 끝내면 큰 도장 */}
            <li className={`hm-slot hm-slot--day${status === 'done' ? ' is-done' : ''}`}>
              {status === 'done' ? (
                <div className="hm-daystamp">
                  <span>DAY {two(day.day)}</span>
                  <b>CLEAR</b>
                </div>
              ) : (
                <span className="hm-slot-daywait">
                  DAY {two(day.day)}
                  <br />
                  완주 도장
                </span>
              )}
            </li>
          </ol>
        )}

        {/* 여권 맨 아래 기계 판독 줄 (장식) */}
        <div className="hm-mrz" aria-hidden="true">
          <span>{mrz1}</span>
          <span>{mrz2}</span>
        </div>
      </article>
    </section>
  );
}
