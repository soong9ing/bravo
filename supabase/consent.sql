-- BraVo · 연구 참여 동의 기록 (논문 4.8절 연구 윤리)
-- Supabase 대시보드 → SQL Editor에 붙여넣고 Run 한 번이면 끝나요.
-- profiles 표에 칸 3개만 더해요. 이미 있는 정보는 그대로예요.

alter table public.profiles add column if not exists consent_at timestamptz;            -- 동의한 때
alter table public.profiles add column if not exists consent_version text;              -- 동의한 안내문 버전
alter table public.profiles add column if not exists consent_withdrawn_at timestamptz;  -- 동의를 철회한 때
