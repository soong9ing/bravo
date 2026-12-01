import { useState } from 'react';
import { CONSENT_CHECKS, CONSENT_SECTIONS, STUDY_TITLE } from '../lib/consent';
import './ResearchConsent.css';

/**
 * 연구 참여 동의 화면 (로그인 뒤, 여행을 시작하기 전에 한 번)
 * @param onAgree()   모두 체크하고 "동의하고 시작하기"
 * @param onDecline() "동의하지 않을래요" → 로그아웃
 */
export default function ResearchConsent({ nickname, onAgree, onDecline, error }) {
  const [checked, setChecked] = useState({});
  const [saving, setSaving] = useState(false);
  const allChecked = CONSENT_CHECKS.every((c) => checked[c.id]);

  async function agree() {
    if (!allChecked || saving) return;
    setSaving(true);
    await onAgree();
    setSaving(false);
  }

  return (
    <div className="rc-screen">
      <section className="rc-card" aria-labelledby="rc-title">
        <p className="rc-eyebrow">RESEARCH CONSENT</p>
        <h1 id="rc-title" className="rc-title">
          {nickname ? `${nickname}님, ` : ''}여행을 시작하기 전에{'\n'}꼭 읽어 주세요
        </h1>
        <p className="rc-study">{STUDY_TITLE}</p>

        <div className="rc-body">
          {CONSENT_SECTIONS.map((s) => (
            <div key={s.title} className="rc-section">
              <h2 className="rc-h">{s.title}</h2>
              <p className="rc-p">{s.body}</p>
            </div>
          ))}
        </div>

        <ul className="rc-checks">
          {CONSENT_CHECKS.map((c) => (
            <li key={c.id}>
              <label className={`rc-check${checked[c.id] ? ' is-on' : ''}`}>
                <input
                  type="checkbox"
                  checked={Boolean(checked[c.id])}
                  onChange={(e) => setChecked((v) => ({ ...v, [c.id]: e.target.checked }))}
                />
                <span className="rc-box" aria-hidden="true" />
                <span className="rc-check-label">
                  <b>필수</b> {c.label}
                </span>
              </label>
            </li>
          ))}
        </ul>

        {error && <p className="rc-error">{error}</p>}

        <button type="button" className="rc-agree" onClick={agree} disabled={!allChecked || saving}>
          {saving ? '저장하는 중…' : '동의하고 시작하기'}
        </button>
        <button type="button" className="rc-decline" onClick={onDecline}>
          동의하지 않을래요
        </button>
      </section>
    </div>
  );
}
