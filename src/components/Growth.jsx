import { useEffect, useMemo, useState } from 'react';
import { computeGrowth } from '../lib/growth';
import { logEvent } from '../lib/events';
import './Growth.css';

/* ═════════ GROWTH: 연속 출석 + 말하기 능력 꽃잎 차트 ═════════
   점수 숫자는 보여 주지 않아요. "아, 이 정도구나" 하고 모양으로만 느끼게. */
export default function Growth({ sessions, demo = false }) {
  const g = useMemo(() => computeGrowth(sessions ?? []), [sessions]);
  const hasData = g.skills.some((s) => s.score != null);
  const grown = g.skills.some(isGrown);
  const [picked, setPicked] = useState(null); // 누른 칸 (설명 보기)
  useEffect(() => {
    if (demo) return; // 시연용 예시는 연구 기록에 남기지 않아요
    logEvent('growth_view', { streak: g.streak, scores: Object.fromEntries(g.skills.map((s) => [s.id, s.score])) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function pick(s) {
    if (!demo) logEvent('growth_pick', { skill: s.id });
    setPicked(s);
  }

  return (
    <section className="gr-page" aria-label="성장 기록">
      <div className="gr-inner">
        <h2 className="gr-title">
          GROWTH{demo && <span className="gr-demo">예시 기록</span>}
        </h2>

        {/* 연속 출석 */}
        <div className="gr-streak">
          <div>
            <p className="gr-streak-label">연속 출석</p>
            <p className="gr-streak-num">
              {g.streak}
              <span>일</span>
            </p>
          </div>
          <ol className="gr-week" aria-label="이번 주 출석">
            {g.week.map((d) => (
              <li key={d.label} className={`gr-day${d.on ? ' is-on' : ''}${d.today ? ' is-today' : ''}`}>
                <span className="gr-day-dot" />
                <span className="gr-day-label">{d.label}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 능력 차트 */}
        <div className="gr-card">
          <p className="gr-card-title">나의 말하기 능력</p>
          <PetalChart skills={g.skills} onPick={pick} />
          <p className="gr-hint">
            {hasData
              ? grown
                ? '초록색은 지난번보다 이번에 더 자란 만큼이에요.'
                : '칸을 누르면 무엇을 보는지 알려 드려요.'
              : '에피소드에서 대화를 하면\n여기에 나의 능력이 자라요.'}
          </p>
          {hasData && <SmallWins wins={g.wins} />}
        </div>
      </div>

      {/* 누른 칸 설명: 뒤는 어둡게, 설명은 밝게 */}
      {picked && (
        <div className="gr-dim" onClick={() => setPicked(null)} role="presentation">
          <div className="gr-pop" role="dialog" aria-label={picked.label}>
            <p className="gr-pop-label">{picked.label}</p>
            <p className="gr-pop-desc">{picked.desc}</p>
            <p className="gr-pop-close">화면을 누르면 닫혀요</p>
          </div>
        </div>
      )}
    </section>
  );
}

/* ── 작은 성공 기록: 늘어난 것만 짧게 ── */
function SmallWins({ wins }) {
  const items = [];
  if (wins.longer) items.push({ k: '문장 길이', v: `처음 ${wins.longer.from}단어 → 요즘 ${wins.longer.to}단어` });
  if (wins.vocab) items.push({ k: '말해 본 단어', v: `${wins.vocab}개${wins.newThisWeek ? ` · 이번 주 +${wins.newThisWeek}` : ''}` });
  if (wins.longest) items.push({ k: '가장 긴 내 문장', v: `“${wins.longest.text}”`, quote: true });
  if (!items.length) return null;
  return (
    <ul className="gr-wins" aria-label="나의 작은 성공">
      {items.map((it) => (
        <li key={it.k} className="gr-win">
          <span className="gr-win-k">{it.k}</span>
          <span className={`gr-win-v${it.quote ? ' is-quote' : ''}`}>{it.v}</span>
        </li>
      ))}
    </ul>
  );
}

// 지난번보다 자란 칸
const isGrown = (s) => s.score != null && s.before != null && s.score > s.before;

/* ── 꽃잎 차트 (6칸) ── */
const R_IN = 30; // 가운데 빈 원
const R_OUT = 156; // 바깥 칸 끝
const R_LABEL = 138; // 이름 글씨
const R_FULL = 120; // 100점일 때 꽃잎 끝 (이름 글씨 바로 안쪽)
const SLOT = 60;
const GAP = 3.2; // 칸 사이 간격 (도)
const CORNER = 12; // 칸·꽃잎 모서리 둥글기 (같은 값이라 가장자리가 딱 맞물려요)
const rad = (a) => (a * Math.PI) / 180;
const xy = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const pt = (r, a) => xy(r, a).map((n) => n.toFixed(2)).join(' ');

// 모서리가 둥근 부채꼴 (라운드 c만큼)
function roundSector(r0, r1, a0, a1, c) {
  const k0 = (c / r0) * (180 / Math.PI); // 안쪽 호에서 c만큼 각도
  const k1 = (c / r1) * (180 / Math.PI);
  return [
    `M ${pt(r0 + c, a0)}`,
    `L ${pt(r1 - c, a0)}`,
    `Q ${pt(r1, a0)} ${pt(r1, a0 + k1)}`,
    `A ${r1} ${r1} 0 0 1 ${pt(r1, a1 - k1)}`,
    `Q ${pt(r1, a1)} ${pt(r1 - c, a1)}`,
    `L ${pt(r0 + c, a1)}`,
    `Q ${pt(r0, a1)} ${pt(r0, a1 - k0)}`,
    `A ${r0} ${r0} 0 0 0 ${pt(r0, a0 + k0)}`,
    `Q ${pt(r0, a0)} ${pt(r0 + c, a0)}`,
    'Z',
  ].join(' ');
}
// 글자가 거꾸로 서지 않게: 아래쪽 칸은 반대 방향 호 위에 써요
const labelArc = (r, a0, a1, flip) =>
  flip ? `M ${pt(r, a1)} A ${r} ${r} 0 0 0 ${pt(r, a0)}` : `M ${pt(r, a0)} A ${r} ${r} 0 0 1 ${pt(r, a1)}`;

// 꽃잎이 가운데에서 바깥으로 물 차오르듯 채워지는 시간
const FILL_MS = 1000;
const STAGGER_MS = 90;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useFillClock(key) {
  const total = FILL_MS + STAGGER_MS * 5;
  const [elapsed, setElapsed] = useState(() => (reducedMotion() ? total : 0));
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const e = Math.min(now - start, total);
      setElapsed(e);
      if (e < total) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key, total]);
  return elapsed;
}

// 점수 → 꽃잎 끝 반지름
const radiusOf = (score) => R_IN + 18 + (R_FULL - R_IN - 18) * (score / 100);

function PetalChart({ skills, onPick }) {
  const elapsed = useFillClock(skills.map((s) => s.score).join(','));
  return (
    <svg className="gr-chart" viewBox="-162 -162 324 324" role="img" aria-label="말하기 능력 차트">
      <defs>
        {/* 안쪽은 아주 연하게 → 바깥으로 갈수록 진하게 */}
        <radialGradient id="gr-fill" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R_FULL}>
          <stop offset="0" stopColor="#fff6f2" />
          <stop offset="0.45" stopColor="#fdd8ca" />
          <stop offset="0.8" stopColor="#f7a68f" />
          <stop offset="1" stopColor="#f08a6f" />
        </radialGradient>
        {/* 이번에 자란 부분: 앵보의 피스타치오 초록 */}
        <radialGradient id="gr-grow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R_FULL}>
          <stop offset="0.3" stopColor="#eef6d3" />
          <stop offset="0.7" stopColor="#cfe39b" />
          <stop offset="1" stopColor="#a9c85c" />
        </radialGradient>
      </defs>
      {skills.map((s, i) => {
        const mid = -90 + i * SLOT;
        const a0 = mid - SLOT / 2 + GAP / 2;
        const a1 = mid + SLOT / 2 - GAP / 2;
        const flip = Math.sin(rad(mid)) > 0.1;
        const target = s.score == null ? 0 : radiusOf(s.score);
        const progress = easeOut(Math.max(0, Math.min(1, (elapsed - i * STAGGER_MS) / FILL_MS)));
        const r1 = target ? R_IN + (target - R_IN) * progress : 0;
        const petal = r1 > R_IN + 1 ? roundSector(R_IN, r1, a0, a1, Math.min(CORNER, (r1 - R_IN) / 2.2)) : '';
        return (
          <g key={s.id} className="gr-slot" onClick={() => onPick(s)} role="button" tabIndex={0} aria-label={`${s.label} 설명 보기`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick(s)}>
            <path className="gr-track" d={roundSector(R_IN, R_OUT, a0, a1, CORNER)} />
            {r1 > R_IN + 1 &&
              (isGrown(s) ? (
                <>
                  {/* 자란 칸: 꽃잎 전체를 초록으로 깔고, 지난번 높이까지만 코랄로 덮어요 */}
                  <clipPath id={`gr-before-${s.id}`}>
                    <circle cx="0" cy="0" r={radiusOf(s.before)} />
                  </clipPath>
                  <path className="gr-petal is-grow" d={petal} />
                  <path className="gr-petal" d={petal} clipPath={`url(#gr-before-${s.id})`} />
                </>
              ) : (
                <path className="gr-petal" d={petal} />
              ))}
            <path id={`gr-arc-${s.id}`} d={labelArc(R_LABEL, a0, a1, flip)} fill="none" />
            <text className="gr-label" dy={flip ? '0.8em' : '-0.1em'}>
              <textPath href={`#gr-arc-${s.id}`} startOffset="50%">
                {s.label}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
}
