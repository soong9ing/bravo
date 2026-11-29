import { useEffect, useRef, useState } from 'react';
import { PROLOGUE_IMAGES, preloadPrologueImages } from '../lib/prologueAssets';
import { preloadSfx, playSfx, stopAllSfx } from '../lib/sfx';
import './FlightPrologue.css';

// 장면 순서와 길이 (총 약 19초) — 이륙·착륙은 짧게, 창문 장면은 길게
const SCENES = [
  { key: 'takeoff', duration: 3500 }, // 밖에서 본 이륙 (문구·소리 없음)
  { key: 'cruise', duration: 12000 }, // 창문으로 본 비행: 기내 소리 + 문구 3개
  { key: 'landing', duration: 3800 }, // 밖에서 본 착륙 (문구·소리 없음)
];

// 창문 장면 문구: 차례로 나타났다 사라져요 (ms, 창문 장면이 시작된 때부터)
const CAPTIONS = [
  { text: 'BraVo에 탑승하신 걸 환영합니다', in: 900, out: 4200 },
  { text: '낯선 도시에서의 7일, 영어로 하나씩 열어 가요', in: 4700, out: 8200 },
  { text: '곧 착륙합니다', in: 8700, out: 10600 },
];
const CAPTION_FADE_MS = 600; // 사라지는 데 걸리는 시간
// 첫 문구가 나타날 때 "띵", 마지막 문구가 다 사라졌을 때 다시 "띵"
const CAPTION_IN_MS = CAPTIONS[0].in;
const CAPTION_OUT_MS = CAPTIONS[CAPTIONS.length - 1].out + CAPTION_FADE_MS;


// 장면이 바뀔 때 앞 장면과 겹쳐 보이는 시간 (크로스페이드)
const OVERLAP_MS = 800;

/**
 * 프롤로그 비행 애니메이션
 * @param onFinish() 애니메이션이 끝나거나 "건너뛰기"를 누르면 호출 → 도착 화면으로
 */
export default function FlightPrologue({ onFinish }) {
  const [loaded, setLoaded] = useState(false); // 이미지 4장을 다 불러왔는지
  const [scene, setScene] = useState(0); // 지금 장면
  const [prevScene, setPrevScene] = useState(null); // 사라지는 중인 앞 장면 (겹치는 동안만)

  // onFinish가 바뀌어도 타이머가 다시 시작되지 않도록 최신 값을 따로 보관해요
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // 이미지를 다 불러온 뒤에 애니메이션을 시작해요 (보통은 이미 미리 불러와 있어요)
  useEffect(() => {
    let cancelled = false;
    preloadPrologueImages().then(() => {
      if (!cancelled) setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 효과음: 창문 장면 내내 기내 소리, 문구가 나올 때와 사라질 때 안전벨트 "띵"
  useEffect(() => {
    preloadSfx();
    return () => stopAllSfx(300); // 화면을 떠나면 소리도 멈춰요
  }, []);
  useEffect(() => {
    if (!loaded || SCENES[scene].key !== 'cruise') return undefined;
    const cabin = playSfx('airplane', { volume: 0.55 });
    const timers = [
      setTimeout(() => playSfx('seatbelt', { volume: 0.5 }), CAPTION_IN_MS),
      setTimeout(() => playSfx('seatbelt', { volume: 0.5 }), CAPTION_OUT_MS),
    ];
    return () => {
      timers.forEach(clearTimeout);
      cabin.then((h) => h.stop(900)); // 착륙 장면으로 넘어가며 기내 소리는 서서히 작아져요
    };
  }, [scene, loaded]);

  // 장면마다 정해진 시간이 지나면 다음 장면으로 (마지막 장면 뒤에는 onFinish)
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      if (scene === SCENES.length - 1) {
        stopAllSfx(800);
        onFinishRef.current?.();
      } else {
        setPrevScene(scene); // 앞 장면은 서서히 사라지고
        setScene(scene + 1); // 새 장면은 서서히 나타나요
      }
    }, SCENES[scene].duration);
    return () => clearTimeout(timer);
  }, [scene, loaded]);

  // 겹치는 시간이 지나면 앞 장면을 치워요
  useEffect(() => {
    if (prevScene === null) return;
    const timer = setTimeout(() => setPrevScene(null), OVERLAP_MS);
    return () => clearTimeout(timer);
  }, [prevScene]);

  const current = SCENES[scene].key;
  // 화면에 그릴 장면들: [사라지는 앞 장면(아래), 지금 장면(위)]
  const stages = [
    ...(prevScene !== null ? [{ key: SCENES[prevScene].key, leaving: true }] : []),
    { key: current, leaving: false },
  ];

  return (
    <div className="fp-screen" data-scene={loaded ? current : 'loading'}>
      {/* 화면 전체 배경: 장면에 맞춰 서서히 바뀌어요 (비행 중에는 밤 남색 → 새벽 분홍) */}
      <div className="fp-bg fp-bg--cruise-night" aria-hidden="true" />
      <div className="fp-bg fp-bg--cruise-dawn" aria-hidden="true" />

      {loaded &&
        stages.map(({ key, leaving }) => (
          <div key={key} className={`fp-stage fp-stage--${key}${leaving ? ' is-leaving' : ''}`}>
            {key === 'takeoff' && <TakeoffStage />}
            {key === 'cruise' && <CruiseStage />}
            {key === 'landing' && <LandingStage />}
          </div>
        ))}

      <button
        type="button"
        className="fp-skip"
        onClick={() => {
          stopAllSfx(300);
          onFinish?.();
        }}
      >
        건너뛰기
      </button>
    </div>
  );
}

/* ═════════ ① 이륙 ═════════ */
function TakeoffStage() {
  return (
    <>
      <img className="fp-bgimg fp-bgimg--takeoff" src={PROLOGUE_IMAGES.takeoff} alt="" draggable="false" />
      <img className="fp-plane fp-plane--takeoff" src={PROLOGUE_IMAGES.plane} alt="" draggable="false" />
    </>
  );
}

/* ═════════ ② 비행 (창문 안) ═════════ */
function CruiseStage() {
  return (
    <>
      {/* 창틀은 고정, 안쪽 하늘 그림만 밤(왼쪽) → 일출(오른쪽)으로 흘러가요 */}
      <div className="fp-window" aria-hidden="true">
        <img className="fp-flightimg" src={PROLOGUE_IMAGES.flight} alt="" draggable="false" />
      </div>
      <div className="fp-scrim" aria-hidden="true" />
      {CAPTIONS.map((c) => (
        <p
          key={c.text}
          className="fp-caption"
          role="status"
          style={{ '--in': `${c.in}ms`, '--out': `${c.out}ms`, '--fade': `${CAPTION_FADE_MS}ms` }}
        >
          <span className="fp-caption-title">{c.text}</span>
        </p>
      ))}
    </>
  );
}

/* ═════════ ③ 착륙 ═════════ */
function LandingStage() {
  return (
    <>
      <img className="fp-bgimg fp-bgimg--landing" src={PROLOGUE_IMAGES.landing} alt="" draggable="false" />
      <img className="fp-plane fp-plane--landing" src={PROLOGUE_IMAGES.plane} alt="" draggable="false" />
    </>
  );
}
