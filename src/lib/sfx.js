// ═══════════════════════════════════════════════════════════════
// 효과음 (프롤로그 창문 장면의 기내 소리 · 안전벨트 "띵")
//   preloadSfx()              미리 불러오기
//   playSfx(name, { volume }) 재생 → { stop(fadeMs) }
//   stopAllSfx(fadeMs)        모두 멈추기 (건너뛰기·화면을 나갈 때)
// 아이폰에서도 소리가 나도록 Web Audio로 재생하고, 첫 터치 때 소리를 깨워 둬요.
// 파일이 없거나 재생이 막혀도 앱은 그대로 동작해요.
// ═══════════════════════════════════════════════════════════════

const base = import.meta.env.BASE_URL;
export const SFX = {
  airplane: `${base}audio/sfx/airplane.mp3`,
  seatbelt: `${base}audio/sfx/seatbelt.mp3`,
};

let ctx = null;
const buffers = {};
const playing = new Set();

function getCtx() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  ctx = AC ? new AC() : null;
  return ctx;
}

// 첫 터치/클릭 때 소리 깨우기 (브라우저는 사용자가 한 번 누르기 전엔 소리를 막아요)
if (typeof window !== 'undefined') {
  const unlock = () => getCtx()?.resume?.().catch(() => {});
  window.addEventListener('pointerdown', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
}

async function load(name) {
  if (buffers[name] !== undefined) return buffers[name];
  const c = getCtx();
  if (!c) return (buffers[name] = null);
  buffers[name] = (async () => {
    try {
      const res = await fetch(SFX[name]);
      if (!res.ok) return null;
      const data = await res.arrayBuffer();
      return await new Promise((resolve) => c.decodeAudioData(data, resolve, () => resolve(null)));
    } catch {
      return null;
    }
  })();
  return buffers[name];
}

export function preloadSfx() {
  Object.keys(SFX).forEach(load);
}

export async function playSfx(name, { volume = 0.6 } = {}) {
  const c = getCtx();
  const buffer = await load(name);
  if (!c || !buffer) return { stop() {} };
  c.resume?.().catch(() => {});
  const src = c.createBufferSource();
  const gain = c.createGain();
  src.buffer = buffer;
  gain.gain.value = volume;
  src.connect(gain).connect(c.destination);
  const handle = {
    stop(fadeMs = 600) {
      if (!playing.has(handle)) return;
      playing.delete(handle);
      const t = c.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
      try {
        src.stop(t + fadeMs / 1000 + 0.05);
      } catch {
        /* 이미 멈춤 */
      }
    },
  };
  src.onended = () => playing.delete(handle);
  playing.add(handle);
  src.start();
  return handle;
}

export function stopAllSfx(fadeMs = 400) {
  [...playing].forEach((h) => h.stop(fadeMs));
}
