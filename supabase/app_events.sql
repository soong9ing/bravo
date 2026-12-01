-- BraVo · 연구용 사용 기록 테이블 (논문 4.5절 "서비스 사용 기록")
-- Supabase 대시보드 → SQL Editor에 붙여넣고 Run 한 번이면 끝나요.
--
-- 한 줄 = 앱에서 일어난 일 하나
--   type 예시: app_open(앱 열기) · app_hide/app_show(다른 앱으로 갔다 오기) · tab_view(아래 탭)
--              episode_open/episode/episode_leave(에피소드 진행) · utterance(말하기 한 번)
--              angbo_tip/angbo_wear(앵보) · note_save/note_try/note_practiced/note_delete(학습 노트)
--              growth_view/growth_pick(성장 기록) · gift_open(기념품)
--   data: 그 일의 자세한 내용 (JSON)

create table if not exists public.app_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id  text not null,           -- 앱을 한 번 열 때마다 새로 만드는 번호 (접속 1회)
  type        text not null,
  data        jsonb not null default '{}'::jsonb,
  at          timestamptz not null default now()
);

create index if not exists app_events_user_at on public.app_events (user_id, at);
create index if not exists app_events_type on public.app_events (type);

-- 보안: 본인 기록만 쓰고 볼 수 있게 (연구자는 대시보드에서 전체를 봐요)
alter table public.app_events enable row level security;

drop policy if exists "Users can insert own events" on public.app_events;
create policy "Users can insert own events"
  on public.app_events for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own events" on public.app_events;
create policy "Users can view own events"
  on public.app_events for select
  using (auth.uid() = user_id);
