// ═══════════════════════════════════════════════════════════════
// 연구 참여 동의 안내문 (초안)
// ⚠ 최종 문구는 논문 팀 · IRB 확인 후 확정해요.
//   문구를 바꾸면 CONSENT_VERSION도 올려 주세요 → 모든 참여자가 새 안내문으로 다시 동의해요.
// ═══════════════════════════════════════════════════════════════

export const CONSENT_VERSION = '2026-12-01-draft';

export const STUDY_TITLE = '작은 성공 경험 기반 생성형 AI 영어 말하기 연습 서비스의 개발과 효과';

// TODO(논문 팀): 연구 책임자 이름 · 연락처 · 보관 기간을 확정해서 채워 주세요.
export const CONTACT = '연구 책임자 연락처는 확정 후 안내해 드려요.';
export const KEEP_PERIOD = '연구가 끝난 뒤 3년';

export const CONSENT_SECTIONS = [
  {
    title: '무엇을 하는 연구인가요?',
    body: '영어로 말할 때 느끼는 부담을 줄이는 말하기 연습 앱을 만들고, 앱이 실제로 도움이 되는지 알아보는 연구예요.',
  },
  {
    title: '어떤 기록이 남나요?',
    body:
      '· 닉네임과 이메일\n' +
      '· 대화에서 말하거나 입력한 영어 문장, 도움 받기·다시 듣기·재도전 횟수\n' +
      '· 앱을 연 시간, 머문 시간, 누른 버튼, 말한 시간\n' +
      '목소리 녹음 파일은 저장하지 않아요.',
  },
  {
    title: '목소리는 어떻게 처리되나요?',
    body:
      '마이크로 말하면 브라우저의 음성 인식 기능이 목소리를 글자로 바꿔요. 이때 목소리가 브라우저 회사(예: Google, Apple)의 서버로 보내질 수 있어요. 앱에는 바뀐 글자만 저장돼요.',
  },
  {
    title: '기록은 어떻게 쓰이나요?',
    body: `이름 대신 무작위 번호로 바꿔서 연구 분석에만 써요. 연구진만 볼 수 있고, ${KEEP_PERIOD} 동안 보관한 뒤 지워요.`,
  },
  {
    title: '언제든 그만둘 수 있어요',
    body:
      '참여는 자유예요. 언제든 그만둘 수 있고 아무런 불이익이 없어요. MY PAGE에서 동의를 철회할 수 있고, 원하면 지금까지의 기록도 지워 드려요.\n' +
      CONTACT,
  },
];

export const CONSENT_CHECKS = [
  { id: 'adult', label: '만 19세 이상이에요.' },
  { id: 'record', label: '위 내용을 읽고 연구 참여와 학습 기록 수집에 동의해요.' },
  { id: 'voice', label: '음성 인식 때문에 목소리가 외부 서버로 보내질 수 있다는 점을 확인했어요.' },
];

/** 이 프로필이 지금 안내문에 동의했는지 */
export const hasConsented = (profile) =>
  Boolean(profile?.consent_at && !profile?.consent_withdrawn_at && profile?.consent_version === CONSENT_VERSION);
