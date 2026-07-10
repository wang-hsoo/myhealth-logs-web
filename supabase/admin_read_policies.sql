-- logs-dashboard 웹에서 admin 로그인 후 조회용
-- Supabase Auth에 admin 계정 생성 후 SQL Editor에서 1회 실행
-- allowed_emails 배열에 허용 이메일 추가

create or replace function public.is_log_dashboard_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (auth.jwt() ->> 'email') = any (
      array[
        'admin@example.com'
      ]::text[]
    ),
    false
  );
$$;

revoke all on function public.is_log_dashboard_admin() from public;
grant execute on function public.is_log_dashboard_admin() to authenticated;

drop policy if exists "admin_read_client_devices" on public.client_devices;
create policy "admin_read_client_devices"
  on public.client_devices for select to authenticated
  using (public.is_log_dashboard_admin());

drop policy if exists "admin_read_client_sessions" on public.client_sessions;
create policy "admin_read_client_sessions"
  on public.client_sessions for select to authenticated
  using (public.is_log_dashboard_admin());

drop policy if exists "admin_read_client_events" on public.client_events;
create policy "admin_read_client_events"
  on public.client_events for select to authenticated
  using (public.is_log_dashboard_admin());

-- RLS만으로는 부족 — insert SQL에서 revoke select 했으므로 authenticated에 SELECT 권한 복구
-- (실제 접근 범위는 위 admin policy가 제한)
grant select on public.client_devices to authenticated;
grant select on public.client_sessions to authenticated;
grant select on public.client_events to authenticated;

grant select on public.client_events_enriched to authenticated;
grant select on public.client_api_error_by_os_app to authenticated;
grant select on public.client_error_by_device to authenticated;
