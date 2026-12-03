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
