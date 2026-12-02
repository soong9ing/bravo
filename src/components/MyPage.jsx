import { useState } from 'react';
import { CONSENT_SECTIONS } from '../lib/consent';
import { isDemo, demoRestart, demoSeedDay1, demoResetGift } from '../lib/demo';
import { ANGBO_ITEMS, ownedItems } from '../lib/angboCloset';
import { listNotes } from '../lib/studyNotes';
import { resetGuides } from './AngboGuide';
import './MyPage.css';

/** MY PAGE: 내 여행 기록 한눈에 보기 + 설정 */
export default function MyPage({ nickname, progress, onLogout, onWithdraw }) {
  const [guideReset, setGuideReset] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false); // 연구 참여 안내 다시 보기
  const days = progress ? Object.values(progress.days) : [];
  const doneDays = days.filter((d) => d.status === 'done').length;
  const notes = listNotes();
  const practiced = notes.filter((n) => n.practiced).length;

  const stats = [
    { label: '완주한 DAY', value: doneDays, total: days.length || 7 },
    { label: '모은 기념품', value: ownedItems(progress).length, total: ANGBO_ITEMS.length },
    { label: '노트 연습 완료', value: practiced, total: notes.length },
  ];

  return (
    <section className="mp-page" aria-label="마이 페이지">
      <div className="mp-inner">
        <h2 className="mp-title">MY PAGE</h2>

        <div className="mp-profile">
          <span className="mp-avatar" aria-hidden="true">
            {(nickname || 'B').slice(0, 1)}
          </span>
          <div>
            <p className="mp-name">{nickname}님</p>
            <p className="mp-sub">BraVo 여행자</p>
          </div>
        </div>

        <h3 className="mp-section">나의 여행 기록</h3>
        <ul className="mp-stats">
          {stats.map((s) => (
            <li key={s.label} className="mp-stat">
              <p className="mp-stat-value">
                {s.value}
                <span> / {s.total}</span>
              </p>
              <p className="mp-stat-label">{s.label}</p>
            </li>
          ))}
        </ul>

        <h3 className="mp-section">설정</h3>
        {isDemo() && <DemoTools />}

        <div className="mp-menu">
          <button
            type="button"
            className="mp-row"
            onClick={() => {
              resetGuides();
              setGuideReset(true);
            }}
            disabled={guideReset}
          >
            <span>앱 사용법 다시 보기</span>
            <span className="mp-row-sub">{guideReset ? '다음 화면부터 다시 보여요' : '›'}</span>
          </button>
          <button type="button" className="mp-row" onClick={() => setConsentOpen(true)}>
            <span>연구 참여 안내 · 동의 철회</span>
            <span className="mp-row-sub">›</span>
          </button>
          <button type="button" className="mp-row mp-row--logout" onClick={onLogout}>
            <span>로그아웃</span>
            <span className="mp-row-sub">›</span>
          </button>
        </div>
      </div>

      {consentOpen && <ConsentSheet onClose={() => setConsentOpen(false)} onWithdraw={onWithdraw} />}
    </section>
  );
}

/* 연구 참여 안내 다시 보기 + 동의 철회 */
function ConsentSheet({ onClose, onWithdraw }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="mp-dim" onClick={onClose} role="presentation">
      <div className="mp-sheet" role="dialog" aria-label="연구 참여 안내" onClick={(e) => e.stopPropagation()}>
        <div className="mp-sheet-head">
          <p className="mp-sheet-title">연구 참여 안내</p>
          <button type="button" className="mp-sheet-close" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="mp-sheet-body">
          {CONSENT_SECTIONS.map((s) => (
            <div key={s.title} className="mp-sheet-sec">
              <p className="mp-sheet-h">{s.title}</p>
              <p className="mp-sheet-p">{s.body}</p>
            </div>
          ))}
        </div>
        {onWithdraw &&
          (confirm ? (
            <div className="mp-withdraw-box">
              <p>동의를 철회하면 이제부터 기록이 남지 않고, 다시 동의하기 전까지 여행을 이어갈 수 없어요. 지금까지의 기록을 지우고 싶다면 연구진에게 알려 주세요.</p>
              <div className="mp-withdraw-actions">
                <button type="button" className="mp-btn" onClick={() => setConfirm(false)}>
                  그대로 둘래요
                </button>
                <button type="button" className="mp-btn is-danger" onClick={onWithdraw}>
                  철회할게요
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="mp-withdraw" onClick={() => setConfirm(true)}>
              연구 참여 동의 철회하기
            </button>
          ))}
      </div>
    </div>
  );
}

/* ── 시연 도구 (?demo=1 로 연 기기에서만 보여요) ── */
function DemoTools() {
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState(false);

  async function run(name, fn) {
    setBusy(name);
    setMsg('');
    const err = await fn();
    setBusy('');
    if (err) return setMsg(err);
    window.location.href = window.location.pathname; // 새로 불러와서 바로 보여 줘요
  }

  return (
    <div className="mp-demo">
      <p className="mp-demo-title">시연 도구</p>
      <p className="mp-demo-sub">발표용이에요. 이 계정의 기록은 연구 분석에서 빼 주세요.</p>
      {confirm ? (
        <div className="mp-withdraw-box">
          <p>이 계정의 학습 기록·노트·선물·안내를 모두 지우고 가입 직후 상태로 돌아가요.</p>
          <div className="mp-withdraw-actions">
            <button type="button" className="mp-btn" onClick={() => setConfirm(false)}>
              취소
            </button>
            <button type="button" className="mp-btn is-danger" disabled={Boolean(busy)} onClick={() => run('restart', demoRestart)}>
              {busy === 'restart' ? '지우는 중…' : '처음 상태로'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mp-menu">
          <button type="button" className="mp-row" onClick={() => setConfirm(true)} disabled={Boolean(busy)}>
            <span>1. 처음 상태로</span>
            <span className="mp-row-sub">동의 → 프롤로그 → 입국 심사</span>
          </button>
          <button type="button" className="mp-row" onClick={() => run('seed', demoSeedDay1)} disabled={Boolean(busy)}>
            <span>2. DAY 1 완주 상태로</span>
            <span className="mp-row-sub">{busy === 'seed' ? '만드는 중…' : '도장 · 선물 · 노트 · 성장'}</span>
          </button>
          <button
            type="button"
            className="mp-row"
            onClick={() => run('gift', async () => demoResetGift())}
            disabled={Boolean(busy)}
          >
            <span>3. 선물 상자 다시 받기</span>
            <span className="mp-row-sub">HOME에서 다시 열기</span>
          </button>
        </div>
      )}
      {msg && <p className="mp-demo-err">{msg}</p>}
    </div>
  );
}
