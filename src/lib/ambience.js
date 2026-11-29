// ═══════════════════════════════════════════════════════════════
// 배경음 — 에피소드마다 장소 소리를 아주 작게 반복해서 틀어요.
//   startAmbience(url)        배경음 시작 (같은 파일이면 이어서)
//   setAmbienceMode(mode)     'normal' 보통 | 'speaking' 캐릭터가 말할 때 작게 | 'listening' 내가 말할 때 멈춤
//   setAmbienceMuted(bool)    배경음 끄기/켜기 (기기에 기억해 둬요)
//   isAmbienceMuted()
//   stopAmbience()            화면을 나갈 때
// 아이폰은 audio.volume을 바꿀 수 없어서, Web Audio(GainNode)로 소리 크기를 조절해요.
// 파일이 없거나 재생이 막혀도 앱은 그대로 동작해요.
// ═══════════════════════════════════════════════════════════════

const LEVELS = { normal: 0.12, speaking: 0.04, listening: 0 }; // 대화가 잘 들리도록 작게
const MUTE_KEY = 'bravo.ambienceMuted';

let ctx = null;
let gain = null;
let source = null;
let player = null;
let currentUrl = null;
let mode = 'normal';
let muted = readMuted();

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function apply() {
  if (!player) return;
  const level = muted ? 0 : LEVELS[mode] ?? LEVELS.normal;
  if (gain && ctx) gain.gain.setTargetAtTime(level, ctx.currentTime, 0.15);
  else player.volume = level;
  // 소리가 0이면 아예 멈춰요 (내가 말할 때 마이크 인식을 방해하지 않게)
  if (level === 0) player.pause();
  else if (player.paused) {
    ctx?.resume?.();
    player.play().catch(() => {});
  }
}

export function startAmbience(url) {
  if (!url || typeof Audio === 'undefined') return;
  if (player && currentUrl === url) {
    apply();
    return;
  }
  stopAmbience();
  currentUrl = url;
  player = new Audio(url);
  player.loop = true;
  player.preload = 'auto';
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx ??= AC ? new AC() : null;
    if (ctx) {
      source = ctx.createMediaElementSource(player);
      gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(ctx.destination);
    }
  } catch {
    gain = null;
    source = null;
  }
  mode = 'normal';
  apply();
}

export function setAmbienceMode(next) {
  mode = next;
  apply();
}

export function setAmbienceMuted(value) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    /* 저장이 막혀도 괜찮아요 */
  }
  apply();
}

export const isAmbienceMuted = () => muted;

export function stopAmbience() {
  if (player) player.pause();
  try {
    source?.disconnect();
    gain?.disconnect();
  } catch {
    /* 이미 끊겨 있으면 무시 */
  }
  player = null;
  source = null;
  gain = null;
  currentUrl = null;
}
