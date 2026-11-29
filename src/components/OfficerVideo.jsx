import { useEffect, useRef, useState } from 'react';

// 반복 재생하는 상태와 1번만 재생하는 상태
const LOOPING = ['idle', 'talk', 'smile'];
const STATES = ['idle', 'talk', 'check', 'pass', 'smile'];

/**
 * 대화 상대 화면
 * - 영상: 여러 개를 미리 불러 겹쳐 놓고, 보이는 것만 바꿔요 (약 80ms 페이드)
 * - 사진(media.photo): 영상 대신 사진 한 장 (예: 나의 첫 호텔 — 방 사진)
 * - 영상 파일이 아직 없으면: "영상 준비 중" 자리 표시 (앱은 그대로 동작해요)
 * @param media        { poster, idle, talk, check, pass, smile, photo } 경로
 * @param state        'idle' | 'talk' | 'check' | 'pass' | 'smile'
 * @param partnerName  자리 표시에 보여줄 이름
 * @param speaking     상대가 말하는 중인지 (사진·자리 표시일 때 소리 표시)
 * @param children     위에 겹쳐 보여줄 것 (예: 도장)
 */
export default function OfficerVideo({ media, state, partnerName, speaking = false, children }) {
  const refs = useRef({});
  const [missing, setMissing] = useState(false); // 대기 영상 파일이 없으면 true

  useEffect(() => {
    STATES.forEach((name) => {
      const video = refs.current[name];
      if (!video) return;

      if (name === state) {
        // 1번만 재생하는 영상(check, pass)과 말하기 영상은 처음부터
        if (name !== 'idle') video.currentTime = 0;
        video.play().catch(() => {}); // 자동 재생이 막혀도 멈추지 않게
      } else if (name !== 'idle') {
        // 대기 영상은 뒤에서 계속 돌려 두고, 나머지는 쉬게 해요
        video.pause();
      }
    });
  }, [state]);

  // 사진 장면 (영상 통화처럼 보이게)
  if (media.photo) {
    return (
      <div className="im-video im-video--photo">
        <img className="im-photo" src={media.photo} alt="" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
        {speaking && <SpeakingDots />}
        {children}
      </div>
    );
  }

  const hasVideo = STATES.some((name) => media[name]);

  return (
    <div className="im-video">
      {hasVideo &&
        !missing &&
        STATES.filter((name) => media[name]).map((name) => (
          <video
            key={name}
            ref={(el) => {
              refs.current[name] = el;
            }}
            className={`im-video-layer${name === state ? ' is-active' : ''}`}
            src={media[name]}
            poster={media.poster}
            preload="auto"
            muted
            playsInline
            loop={LOOPING.includes(name)}
            autoPlay={name === 'idle'}
            onError={name === 'idle' ? () => setMissing(true) : undefined}
            aria-hidden="true"
          />
        ))}

      {/* 영상 파일이 아직 없을 때 */}
      {(!hasVideo || missing) && (
        <div className="im-video-placeholder">
          <span className="im-video-placeholder-icon" aria-hidden="true">
            🎬
          </span>
          <p className="im-video-placeholder-name">{partnerName}</p>
          <p className="im-video-placeholder-note">영상 준비 중</p>
          {speaking && <SpeakingDots />}
        </div>
      )}
      {children}
    </div>
  );
}

// 말하는 중 표시 (점 3개가 통통)
function SpeakingDots() {
  return (
    <span className="im-speaking-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
