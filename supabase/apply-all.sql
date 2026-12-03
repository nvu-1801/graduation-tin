-- Graduation-Tin · Supabase apply-all
-- Dán toàn bộ file này vào Supabase SQL Editor của project iruayxmbfxyvtvaainvc.
-- Bao gồm schema, RLS, intake RPC, Storage, quyền service_role, seed và cấp admin cho admin@gmail.com.

-- ============================================================
-- FILE: supabase/migrations/20261203082300_init.sql
-- ============================================================
-- 01 · Bảng dữ liệu, ràng buộc và index
-- Chạy trong Supabase SQL Editor theo đúng thứ tự file migration.

create table if not exists public.event_info (
  id uuid primary key default gen_random_uuid(),
  singleton_key text not null default 'main',
  graduate_name text not null,
  university text,
  major text,
  introduction text,
  quote text,
  portrait_path text,
  starts_at timestamptz not null,
  timezone text not null default 'Asia/Ho_Chi_Minh',
  venue_label text not null,
  venue_address text,
  maps_url text,
  rsvp_open boolean not null default true,
  max_companions integer not null default 5,
  is_published boolean not null default true,
  music_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint event_info_singleton_key_key unique (singleton_key),
  constraint event_info_singleton_key_check check (singleton_key = 'main'),
  constraint event_info_graduate_name_check
    check (char_length(btrim(graduate_name)) between 2 and 120),
  constraint event_info_venue_label_check
    check (char_length(btrim(venue_label)) between 1 and 160),
  constraint event_info_max_companions_check check (max_companions between 0 and 20),
  constraint event_info_timezone_check check (timezone = 'Asia/Ho_Chi_Minh')
);

create table if not exists public.journey (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_info(id) on delete restrict,
  year_label text not null default '',
  title text not null,
  description text not null default '',
  image_path text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint journey_title_check check (char_length(btrim(title)) between 1 and 160),
  constraint journey_description_check check (char_length(description) <= 500)
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_info(id) on delete restrict,
  storage_path text not null,
  alt_text text not null default '',
  caption text,
  width integer not null default 0,
  height integer not null default 0,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gallery_alt_text_check check (char_length(alt_text) <= 160),
  constraint gallery_caption_check check (caption is null or char_length(caption) <= 200),
  constraint gallery_width_check check (width >= 0),
  constraint gallery_height_check check (height >= 0)
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_info(id) on delete restrict,
  display_name text not null,
  body text not null,
  consent_to_publish boolean not null default false,
  approval_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wishes_display_name_check
    check (char_length(btrim(display_name)) between 2 and 80),
  constraint wishes_body_check check (char_length(btrim(body)) between 1 and 500),
  constraint wishes_status_check
    check (approval_status in ('pending', 'approved', 'rejected'))
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_info(id) on delete restrict,
  guest_name text not null,
  attendance text not null,
  accompanying_guests integer not null default 0,
  private_message text,
  wish_id uuid references public.wishes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvps_guest_name_check
    check (char_length(btrim(guest_name)) between 2 and 80),
  constraint rsvps_attendance_check check (attendance in ('attending', 'declined')),
  constraint rsvps_accompanying_guests_check
    check (accompanying_guests between 0 and 20),
  constraint rsvps_declined_zero_check
    check (attendance = 'attending' or accompanying_guests = 0),
  constraint rsvps_private_message_check
    check (private_message is null or char_length(private_message) <= 500)
);

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table if not exists private.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists private.submissions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_info(id) on delete restrict,
  kind text not null,
  client_submission_id uuid not null,
  payload_hash text not null,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint submissions_kind_check check (kind in ('rsvp', 'wish')),
  constraint submissions_payload_hash_check check (char_length(payload_hash) = 64),
  constraint submissions_unique unique (event_id, kind, client_submission_id)
);

create table if not exists private.intake_limits (
  source_hash text not null,
  bucket_start timestamptz not null,
  counter integer not null default 0,
  primary key (source_hash, bucket_start)
);

create index if not exists rsvps_event_created_idx
  on public.rsvps (event_id, created_at desc);
create index if not exists rsvps_event_attendance_idx
  on public.rsvps (event_id, attendance);
create index if not exists wishes_event_status_created_idx
  on public.wishes (event_id, approval_status, created_at desc);
create index if not exists gallery_event_order_idx
  on public.gallery (event_id, display_order);
create index if not exists journey_event_order_idx
  on public.journey (event_id, display_order);
create index if not exists submissions_created_idx
  on private.submissions (created_at);
create index if not exists intake_limits_bucket_idx
  on private.intake_limits (bucket_start);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists event_info_updated_at on public.event_info;
create trigger event_info_updated_at
  before update on public.event_info
  for each row execute function private.set_updated_at();

drop trigger if exists journey_updated_at on public.journey;
create trigger journey_updated_at
  before update on public.journey
  for each row execute function private.set_updated_at();

drop trigger if exists gallery_updated_at on public.gallery;
create trigger gallery_updated_at
  before update on public.gallery
  for each row execute function private.set_updated_at();

drop trigger if exists wishes_updated_at on public.wishes;
create trigger wishes_updated_at
  before update on public.wishes
  for each row execute function private.set_updated_at();

drop trigger if exists rsvps_updated_at on public.rsvps;
create trigger rsvps_updated_at
  before update on public.rsvps
  for each row execute function private.set_updated_at();


-- ============================================================
-- FILE: supabase/migrations/20261203082400_security.sql
-- ============================================================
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


-- ============================================================
-- FILE: supabase/migrations/20261203082500_intake.sql
-- ============================================================
-- 03 · Intake RPC (RSVP + wish) trong một transaction
-- Chỉ service_role được EXECUTE. Web gọi qua Route Handler server.
-- Receipt/idempotency được kiểm trước khi trừ quota.

create or replace function public.intake_rsvp(
  p_event_id uuid,
  p_client_submission_id uuid,
  p_guest_name text,
  p_attendance text,
  p_accompanying_guests integer,
  p_private_message text,
  p_public_wish jsonb,
  p_source_hash text,
  p_payload_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.event_info%rowtype;
  v_existing private.submissions%rowtype;
  v_result jsonb;
  v_wish_id uuid;
  v_rsvp_id uuid;
  v_name text := btrim(coalesce(p_guest_name, ''));
  v_message text := nullif(btrim(coalesce(p_private_message, '')), '');
  v_companions integer;
  v_source text := coalesce(nullif(btrim(p_source_hash), ''), 'unknown');
  v_counter integer;
  v_wish_name text;
  v_wish_body text;
begin
  if p_client_submission_id is null then
    raise exception 'INVALID_SUBMISSION_ID';
  end if;
  if p_payload_hash is null or char_length(p_payload_hash) <> 64 then
    raise exception 'INVALID_PAYLOAD_HASH';
  end if;

  select * into v_event
  from public.event_info
  where id = p_event_id;

  if not found then
    raise exception 'INVALID_EVENT';
  end if;
  if not v_event.is_published then
    raise exception 'EVENT_NOT_PUBLISHED';
  end if;
  if not v_event.rsvp_open then
    raise exception 'RSVP_CLOSED';
  end if;

  -- Serialize các request cùng clientSubmissionId để tránh race.
  perform pg_advisory_xact_lock(
    hashtextextended(p_event_id::text || p_client_submission_id::text, 0)
  );

  select * into v_existing
  from private.submissions
  where event_id = p_event_id
    and kind = 'rsvp'
    and client_submission_id = p_client_submission_id;

  if found then
    if v_existing.payload_hash = p_payload_hash then
      return v_existing.result || jsonb_build_object('duplicate', true);
    end if;
    raise exception 'SUBMISSION_CONFLICT';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'INVALID_GUEST_NAME';
  end if;
  if p_attendance is null or p_attendance not in ('attending', 'declined') then
    raise exception 'INVALID_ATTENDANCE';
  end if;

  v_companions := case
    when p_attendance = 'declined' then 0
    else coalesce(p_accompanying_guests, 0)
  end;

  if v_companions < 0 or v_companions > v_event.max_companions then
    raise exception 'COMPANIONS_EXCEEDED';
  end if;
  if v_message is not null and char_length(v_message) > 500 then
    raise exception 'INVALID_MESSAGE';
  end if;

  -- Fixed-window quota dùng chung cho RSVP và wish: 5 lần / 10 phút / nguồn.
  insert into private.intake_limits (source_hash, bucket_start, counter)
  values (v_source, date_bin('10 minutes', now(), timestamptz '2000-01-01 00:00:00+00'), 1)
  on conflict (source_hash, bucket_start)
    do update set counter = private.intake_limits.counter + 1
  returning counter into v_counter;

  if v_counter > 5 then
    raise exception 'RATE_LIMITED';
  end if;

  if p_public_wish is not null and jsonb_typeof(p_public_wish) = 'object' then
    v_wish_name := btrim(coalesce(p_public_wish ->> 'displayName', ''));
    v_wish_body := btrim(coalesce(p_public_wish ->> 'body', ''));

    if coalesce((p_public_wish ->> 'consentToPublish')::boolean, false) is not true then
      raise exception 'INVALID_WISH_CONSENT';
    end if;
    if char_length(v_wish_name) < 2 or char_length(v_wish_name) > 80 then
      raise exception 'INVALID_WISH_NAME';
    end if;
    if char_length(v_wish_body) < 1 or char_length(v_wish_body) > 500 then
      raise exception 'INVALID_WISH_BODY';
    end if;

    insert into public.wishes (
      event_id, display_name, body, consent_to_publish, approval_status
    )
    values (p_event_id, v_wish_name, v_wish_body, true, 'pending')
    returning id into v_wish_id;
  end if;

  insert into public.rsvps (
    event_id, guest_name, attendance, accompanying_guests, private_message, wish_id
  )
  values (p_event_id, v_name, p_attendance, v_companions, v_message, v_wish_id)
  returning id into v_rsvp_id;

  v_result := jsonb_build_object(
    'status', 'created',
    'rsvpId', v_rsvp_id,
    'wishId', v_wish_id
  );

  insert into private.submissions (
    event_id, kind, client_submission_id, payload_hash, result
  )
  values (
    p_event_id, 'rsvp', p_client_submission_id, p_payload_hash, v_result
  );

  return v_result || jsonb_build_object('duplicate', false);
end;
$$;

revoke all on function public.intake_rsvp(
  uuid, uuid, text, text, integer, text, jsonb, text, text
) from public, anon, authenticated;
grant execute on function public.intake_rsvp(
  uuid, uuid, text, text, integer, text, jsonb, text, text
) to service_role;

create or replace function public.intake_wish(
  p_event_id uuid,
  p_client_submission_id uuid,
  p_display_name text,
  p_body text,
  p_source_hash text,
  p_payload_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.event_info%rowtype;
  v_existing private.submissions%rowtype;
  v_wish_id uuid;
  v_result jsonb;
  v_name text := btrim(coalesce(p_display_name, ''));
  v_body text := btrim(coalesce(p_body, ''));
  v_source text := coalesce(nullif(btrim(p_source_hash), ''), 'unknown');
  v_counter integer;
begin
  if p_client_submission_id is null then
    raise exception 'INVALID_SUBMISSION_ID';
  end if;
  if p_payload_hash is null or char_length(p_payload_hash) <> 64 then
    raise exception 'INVALID_PAYLOAD_HASH';
  end if;

  select * into v_event
  from public.event_info
  where id = p_event_id;

  if not found then
    raise exception 'INVALID_EVENT';
  end if;
  if not v_event.is_published then
    raise exception 'EVENT_NOT_PUBLISHED';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(p_event_id::text || p_client_submission_id::text, 0)
  );

  select * into v_existing
  from private.submissions
  where event_id = p_event_id
    and kind = 'wish'
    and client_submission_id = p_client_submission_id;

  if found then
    if v_existing.payload_hash = p_payload_hash then
      return v_existing.result || jsonb_build_object('duplicate', true);
    end if;
    raise exception 'SUBMISSION_CONFLICT';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'INVALID_WISH_NAME';
  end if;
  if char_length(v_body) < 1 or char_length(v_body) > 500 then
    raise exception 'INVALID_WISH_BODY';
  end if;

  insert into private.intake_limits (source_hash, bucket_start, counter)
  values (v_source, date_bin('10 minutes', now(), timestamptz '2000-01-01 00:00:00+00'), 1)
  on conflict (source_hash, bucket_start)
    do update set counter = private.intake_limits.counter + 1
  returning counter into v_counter;

  if v_counter > 5 then
    raise exception 'RATE_LIMITED';
  end if;

  insert into public.wishes (
    event_id, display_name, body, consent_to_publish, approval_status
  )
  values (p_event_id, v_name, v_body, true, 'pending')
  returning id into v_wish_id;

  v_result := jsonb_build_object('status', 'created', 'wishId', v_wish_id);

  insert into private.submissions (
    event_id, kind, client_submission_id, payload_hash, result
  )
  values (
    p_event_id, 'wish', p_client_submission_id, p_payload_hash, v_result
  );

  return v_result || jsonb_build_object('duplicate', false);
end;
$$;

revoke all on function public.intake_wish(
  uuid, uuid, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.intake_wish(
  uuid, uuid, text, text, text, text
) to service_role;


-- ============================================================
-- FILE: supabase/migrations/20261203082600_storage.sql
-- ============================================================
-- 04 · Storage bucket công khai cho ảnh thiệp
-- Chỉ admin được upload/update/delete. Khách không upload.

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'graduation-public',
  'graduation-public',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists graduation_public_read on storage.objects;
create policy graduation_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'graduation-public');

drop policy if exists graduation_public_admin_insert on storage.objects;
create policy graduation_public_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'graduation-public' and private.is_admin());

drop policy if exists graduation_public_admin_update on storage.objects;
create policy graduation_public_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'graduation-public' and private.is_admin())
  with check (bucket_id = 'graduation-public' and private.is_admin());

drop policy if exists graduation_public_admin_delete on storage.objects;
create policy graduation_public_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'graduation-public' and private.is_admin());


-- ============================================================
-- FILE: supabase/migrations/20261203100000_service_role_grants.sql
-- ============================================================
-- 05 · Bổ sung quyền cho service_role sau khi revoke grants
-- service_role là key server tin cậy, dùng cho intake RPC/script/admin tooling.
-- Grant tường minh để không phụ thuộc default privileges hoặc role inheritance.

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;

grant usage on schema storage to service_role;


-- ============================================================
-- FILE: supabase/seed.sql
-- ============================================================
-- Seed nội dung đã xác nhận. KHÔNG seed khách, RSVP, lời chúc hoặc ảnh giả.
-- Event ID cố định để đặt NEXT_PUBLIC_EVENT_ID và EVENT_ID trong env.

insert into public.event_info (
  id,
  singleton_key,
  graduate_name,
  introduction,
  quote,
  starts_at,
  timezone,
  venue_label,
  venue_address,
  rsvp_open,
  max_companions,
  is_published
)
values (
  '0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f',
  'main',
  'Nguyễn Trọng Tín',
  'Mỗi chặng đường đều có những bài học và sự đồng hành đáng quý. Mình rất vui được chia sẻ cột mốc này cùng bạn.',
  'Mỗi kết thúc chỉ là khởi đầu của một điều mới.',
  '2026-12-20T08:00:00+07:00',
  'Asia/Ho_Chi_Minh',
  'Trung tâm hội nghị',
  'Quy Nhơn, Bình Định',
  true,
  5,
  true
)
on conflict (singleton_key) do nothing;


