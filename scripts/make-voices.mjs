// ═══════════════════════════════════════════════════════════════
// AI 음성 파일 한 번에 만들기 (ElevenLabs)
//
// 사용법 (BraVo 폴더에서):   node scripts/make-voices.mjs
//
// - .env.local 의 ELEVENLABS_API_KEY 를 써요. (키는 GitHub에 올라가지 않아요)
// - src/data/ 의 장면 데이터에서 대사를 모아 public/voices/ 에 mp3로 저장하고,
//   public/voices/manifest.json 에 "문장 → 파일" 목록을 적어요. 앱은 이 목록을 보고 음성을 틀어요.
// - 이미 만든 파일은 건너뛰어요. 대사를 고치거나 장면을 추가한 뒤 다시 실행하면 새 문장만 만들어요.
// - 캐릭터 목소리는 scripts/voices.config.json 에서 바꿔요.
//   목소리를 바꾼 뒤 다시 만들고 싶으면: node scripts/make-voices.mjs --force
// ═══════════════════════════════════════════════════════════════

import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'voices');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');
const FORCE = process.argv.includes('--force');

// 음성을 만들 장면들 (새 장면을 만들면 여기에 추가)
const SCENES = [
  'ch1_step1_immigration',
  'ch1_step2_baggage',
  'ch1_step3_taxi',
  'ch1_step4_hotel',
  'ch1_step5_room',
];

async function readApiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  try {
    const env = await readFile(path.join(ROOT, '.env.local'), 'utf8');
    const line = env.split(/\r?\n/).find((l) => l.trim().startsWith('ELEVENLABS_API_KEY='));
    return line?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '');
  } catch {
    return undefined;
  }
}

const exists = (p) => access(p).then(() => true, () => false);

async function main() {
  const apiKey = await readApiKey();
  if (!apiKey) {
    console.error('❌ .env.local 에 ELEVENLABS_API_KEY=... 한 줄을 넣어 주세요.');
    process.exit(1);
  }
  const config = JSON.parse(await readFile(path.join(ROOT, 'scripts', 'voices.config.json'), 'utf8'));
  const manifest = (await exists(MANIFEST)) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {};

  // 1) 장면 데이터에서 대사 모으기: [문장, 목소리, 장면]
  const jobs = [];
  const seen = new Set();
  const add = (text, voice, sceneId) => {
    const t = text?.trim();
    if (!t || seen.has(t)) return;
    seen.add(t);
    jobs.push({ text: t, voice, sceneId });
  };
  for (const id of SCENES) {
    const scene = (await import(pathToFileURL(path.join(ROOT, 'src', 'data', `${id}.js`)).href)).default;
    const partner = scene.partner?.voice ?? 'officer';
    // 상대 캐릭터가 하는 말
    scene.turns.forEach((t) => add(t.question, partner, id));
    [scene.slowLine, scene.repeatLine, scene.moveOnLine, scene.closing].forEach((t) => add(t, partner, id));
    // 대답에 맞춘 반응 (질문에 답하기 · 고른 것에 한마디)
    scene.turns.forEach((t) => [...(t.reactions ?? []), t.reactionOther].forEach((r) => add(r?.line, partner, id)));
    // 학습자가 따라 할 문장 (핵심 표현, 모범 문장, 선택지)
    scene.keyExpressions.forEach((k) => add(k.en, 'coach', id));
    scene.turns.forEach((t) => {
      add(t.model, 'coach', id);
      (t.choices ?? []).forEach((c) => add(c, 'coach', id));
    });
  }

  // 앵보의 방: 앵보를 누르면 나오는 영어 표현
  const tips = (await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'angboTips.js')).href)).default;
  tips.forEach((t) => add(t.en, 'coach', 'angbo-tips'));

  const totalChars = jobs.reduce((n, j) => n + j.text.length, 0);
  console.log(`🎙  대사 ${jobs.length}개 (${totalChars}자)`);

  // 2) 하나씩 만들기
  let made = 0;
  let skipped = 0;
  for (const [i, job] of jobs.entries()) {
    const voice = config.voices[job.voice];
    if (!voice) {
      console.error(`❌ voices.config.json 에 "${job.voice}" 목소리가 없어요.`);
      process.exit(1);
    }
    const hash = createHash('sha1').update(`${voice.voiceId}|${config.model}|${job.text}`).digest('hex').slice(0, 10);
    const rel = `/voices/${job.sceneId}/${job.voice}-${hash}.mp3`;
    const file = path.join(ROOT, 'public', rel);

    if (!FORCE && manifest[job.text] === rel && (await exists(file))) {
      skipped++;
      continue;
    }

    process.stdout.write(`  (${i + 1}/${jobs.length}) [${voice.name}] ${job.text.slice(0, 60)} … `);
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voice.voiceId}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({
          text: job.text,
          model_id: config.model,
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );
    if (!res.ok) {
      const detail = await res.text();
      console.log('실패');
      console.error(`❌ ElevenLabs 오류 ${res.status}: ${detail.slice(0, 300)}`);
      if (res.status === 401) console.error('   → API 키가 맞는지, 키에 Text to Speech 권한이 있는지 확인해 주세요.');
      if (res.status === 404 || detail.includes('voice_not_found'))
        console.error(`   → "${job.voice}" 목소리 ID가 없어요. elevenlabs.io → Voices 에서 목소리를 골라 voices.config.json 의 voiceId 를 바꿔 주세요.`);
      if (detail.includes('quota')) console.error('   → 이번 달 무료 글자 수를 다 썼어요. 다음 달에 이어서 실행하면 남은 문장만 만들어요.');
      if (detail.includes('api_key_id_used_as_api_key'))
        console.error('   → 키 "ID"를 넣었어요. sk_ 로 시작하는 진짜 키를 넣어 주세요. (키는 만들 때 한 번만 보여요)');
      await mkdir(OUT_DIR, { recursive: true });
      await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
      process.exit(1);
    }
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    manifest[job.text] = rel;
    await writeFile(MANIFEST, JSON.stringify(manifest, null, 2)); // 중간에 멈춰도 만든 건 남게
    made++;
    console.log('완료');
  }

  // 대본에서 빠진 문장은 목록에서 지워요
  for (const text of Object.keys(manifest)) if (!seen.has(text)) delete manifest[text];
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log(`✅ 끝! 새로 만든 파일 ${made}개, 이미 있어서 건너뛴 파일 ${skipped}개`);
}

main().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
