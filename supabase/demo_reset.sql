-- BraVo · 시연 계정용: 내 학습 기록을 내가 지울 수 있게 (MY PAGE › 시연 도구 › "처음 상태로")
-- Supabase 대시보드 → SQL Editor에 붙여넣고 Run 한 번이면 끝나요.
-- 본인 기록만 지울 수 있어요. 다른 사람 기록은 지울 수 없어요.

drop policy if exists "Users can delete own sessions" on public.step_sessions;
create policy "Users can delete own sessions"
  on public.step_sessions for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own events" on public.app_events;
create policy "Users can delete own events"
  on public.app_events for delete
  using (auth.uid() = user_id);
