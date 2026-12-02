-- BraVo · 앵보 안내를 "본 적 있음"을 계정에 저장 (다른 폰·브라우저에서도 다시 안 나오게)
-- Supabase 대시보드 → SQL Editor에 붙여넣고 Run 한 번이면 끝나요.
alter table public.profiles add column if not exists guides_seen text[] not null default '{}';
