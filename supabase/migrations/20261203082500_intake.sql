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
