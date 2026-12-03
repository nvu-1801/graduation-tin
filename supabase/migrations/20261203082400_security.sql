-- 02 · Quyền, helper admin, RLS
-- Nguyên tắc: authenticated KHÔNG đồng nghĩa admin; quyền admin dựa trên
-- UUID trong private.admin_members, được cấp qua thao tác quản trị tin cậy.

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admin_members m
    where m.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

create or replace function public.am_i_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin();
$$;

revoke all on function public.am_i_admin() from public, anon;
grant execute on function public.am_i_admin() to authenticated, service_role;

-- Chỉ service_role gọi được. Script admin:add dùng key server để chạy.
create or replace function public.grant_admin(p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if v_email = '' then
    raise exception 'EMAIL_REQUIRED';
  end if;

  select u.id into v_user_id
  from auth.users u
  where lower(u.email) = v_email
  limit 1;

  if v_user_id is null then
    raise exception 'USER_NOT_FOUND';
  end if;

  insert into private.admin_members (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  return v_user_id;
end;
$$;

revoke all on function public.grant_admin(text) from public, anon, authenticated;
grant execute on function public.grant_admin(text) to service_role;

-- Bật RLS trên mọi bảng exposed và bảng private.
alter table public.event_info enable row level security;
alter table public.journey enable row level security;
alter table public.gallery enable row level security;
alter table public.wishes enable row level security;
alter table public.rsvps enable row level security;
alter table private.admin_members enable row level security;
alter table private.submissions enable row level security;
alter table private.intake_limits enable row level security;

-- event_info
drop policy if exists event_info_public_read on public.event_info;
create policy event_info_public_read
  on public.event_info for select
  to anon, authenticated
  using (is_published);

drop policy if exists event_info_admin_all on public.event_info;
create policy event_info_admin_all
  on public.event_info for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- journey
drop policy if exists journey_public_read on public.journey;
create policy journey_public_read
  on public.journey for select
  to anon, authenticated
  using (
    is_published
    and exists (
      select 1 from public.event_info e
      where e.id = journey.event_id and e.is_published
    )
  );

drop policy if exists journey_admin_all on public.journey;
create policy journey_admin_all
  on public.journey for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- gallery
drop policy if exists gallery_public_read on public.gallery;
create policy gallery_public_read
  on public.gallery for select
  to anon, authenticated
  using (
    is_published
    and exists (
      select 1 from public.event_info e
      where e.id = gallery.event_id and e.is_published
    )
  );

drop policy if exists gallery_admin_all on public.gallery;
create policy gallery_admin_all
  on public.gallery for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- wishes: public chỉ thấy approved + consent + event published.
drop policy if exists wishes_public_read on public.wishes;
create policy wishes_public_read
  on public.wishes for select
  to anon, authenticated
  using (
    approval_status = 'approved'
    and consent_to_publish
    and exists (
      select 1 from public.event_info e
      where e.id = wishes.event_id and e.is_published
    )
  );

drop policy if exists wishes_admin_all on public.wishes;
create policy wishes_admin_all
  on public.wishes for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- rsvps: không có policy public. Chỉ admin đọc/sửa/xóa.
drop policy if exists rsvps_admin_all on public.rsvps;
create policy rsvps_admin_all
  on public.rsvps for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- private tables: không policy, revoke grant. service_role bypass RLS.
drop policy if exists admin_members_deny on private.admin_members;
drop policy if exists submissions_deny on private.submissions;
drop policy if exists intake_limits_deny on private.intake_limits;

-- Grants tối thiểu.
revoke all on all tables in schema public from anon, authenticated;

grant select on public.event_info, public.journey, public.gallery, public.wishes
  to anon, authenticated;
grant insert, update, delete on
  public.event_info, public.journey, public.gallery, public.wishes
  to authenticated;
grant select, update, delete on public.rsvps to authenticated;

revoke all on private.admin_members, private.submissions, private.intake_limits
  from anon, authenticated;
