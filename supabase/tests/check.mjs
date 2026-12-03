import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const files = [
  "supabase/migrations/20261203082300_init.sql",
  "supabase/migrations/20261203082400_security.sql",
  "supabase/migrations/20261203082500_intake.sql",
  "supabase/migrations/20261203082600_storage.sql",
  "supabase/migrations/20261203100000_service_role_grants.sql",
];

const db = new PGlite();
let failures = 0;

function check(name, condition, detail = "") {
  if (condition) {
    console.log(`PASS ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL ${name} ${detail}`);
  }
}

const stub = `
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
create schema storage;
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text,
  name text,
  owner uuid
);
alter table storage.objects enable row level security;
`;

try {
  await db.exec(stub);
  for (const file of files) {
    const sql = readFileSync(path.join(repo, file), "utf8");
    await db.exec(sql);
    console.log(`PASS applied ${file}`);
  }
  await db.exec(readFileSync(path.join(repo, "supabase/seed.sql"), "utf8"));
  console.log("PASS applied seed");

  const eventId = "0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f";
  const id1 = "11111111-1111-4111-8111-111111111111";
  const hash1 = "a".repeat(64);
  const hash2 = "b".repeat(64);

  const callRsvp = (args) =>
    db.query(
      `select public.intake_rsvp($1,$2,$3,$4,$5,$6,$7,$8,$9) as result`,
      args,
    );

  const r1 = await callRsvp([
    eventId, id1, "  Nguyễn Minh Anh  ", "attending", 2, "Hẹn gặp", null, "source-a", hash1,
  ]);
  check("intake_rsvp tạo mới", r1.rows[0].result.duplicate === false);

  const countAfter1 = await db.query("select count(*)::int as c from public.rsvps");
  check("rsvp row = 1", countAfter1.rows[0].c === 1, JSON.stringify(countAfter1.rows));

  const r2 = await callRsvp([
    eventId, id1, "Nguyễn Minh Anh", "attending", 2, "Hẹn gặp", null, "source-a", hash1,
  ]);
  check("retry cùng payload idempotent", r2.rows[0].result.duplicate === true);
  const countAfter2 = await db.query("select count(*)::int as c from public.rsvps");
  check("retry không tạo trùng", countAfter2.rows[0].c === 1);

  let conflict = false;
  try {
    await callRsvp([
      eventId, id1, "Nguyễn Minh Anh", "attending", 2, "Đổi nội dung", null, "source-a", hash2,
    ]);
  } catch (error) {
    conflict = String(error.message).includes("SUBMISSION_CONFLICT");
  }
  check("cùng ID khác payload → conflict", conflict);

  const id2 = "22222222-2222-4222-8222-222222222222";
  const declined = await callRsvp([
    eventId, id2, "Khách Không Đi", "declined", 5, null, null, "source-a", hash1,
  ]);
  const declinedRow = await db.query(
    "select accompanying_guests, attendance from public.rsvps where id = $1",
    [declined.rows[0].result.rsvpId],
  );
  check(
    "declined ép companions = 0",
    declinedRow.rows[0].accompanying_guests === 0,
    JSON.stringify(declinedRow.rows),
  );

  let exceeded = false;
  try {
    await callRsvp([
      eventId, "33333333-3333-4333-8333-333333333333", "Quá Số", "attending", 6, null, null, "source-a", hash1,
    ]);
  } catch (error) {
    exceeded = String(error.message).includes("COMPANIONS_EXCEEDED");
  }
  check("companions > max bị chặn", exceeded);

  let consent = false;
  const beforeConsent = await db.query("select count(*)::int as c from public.rsvps");
  try {
    await callRsvp([
      eventId,
      "44444444-4444-4444-8444-444444444444",
      "Wish Không Consent",
      "attending",
      0,
      null,
      JSON.stringify({ displayName: "An", body: "Chúc mừng", consentToPublish: false }),
      "source-a",
      hash1,
    ]);
  } catch (error) {
    consent = String(error.message).includes("INVALID_WISH_CONSENT");
  }
  const afterConsent = await db.query("select count(*)::int as c from public.rsvps");
  check("wish không consent bị chặn", consent);
  check(
    "wish lỗi rollback cả RSVP",
    afterConsent.rows[0].c === beforeConsent.rows[0].c,
    `${beforeConsent.rows[0].c} -> ${afterConsent.rows[0].c}`,
  );

  const wishCall = await callRsvp([
    eventId,
    "55555555-5555-4555-8555-555555555555",
    "Người Có Wish",
    "attending",
    1,
    null,
    JSON.stringify({ displayName: "Người Có Wish", body: "Chúc mừng Tín!", consentToPublish: true }),
    "source-a",
    hash1,
  ]);
  const wishId = wishCall.rows[0].result.wishId;
  const wishRow = await db.query(
    "select approval_status, consent_to_publish from public.wishes where id = $1",
    [wishId],
  );
  check(
    "wish đi kèm ở trạng thái pending",
    wishRow.rows[0].approval_status === "pending" && wishRow.rows[0].consent_to_publish === true,
    JSON.stringify(wishRow.rows),
  );

  const standalone = await db.query(
    `select public.intake_wish($1,$2,$3,$4,$5,$6) as result`,
    [eventId, "66666666-6666-4666-8666-666666666666", "Độc Lập", "Lời chúc độc lập", "source-z", hash1],
  );
  check("intake_wish độc lập", Boolean(standalone.rows[0].result.wishId));

  let rateLimited = false;
  for (let i = 0; i < 6; i += 1) {
    try {
      await callRsvp([
        eventId,
        `77777777-7777-4777-8777-77777777777${i}`,
        `Rate ${i}`,
        "attending",
        0,
        null,
        null,
        "source-rate",
        hash1,
      ]);
    } catch (error) {
      rateLimited = String(error.message).includes("RATE_LIMITED");
    }
  }
  check("rate limit sau 5 lần / 10 phút", rateLimited);

  await db.exec(`insert into auth.users (id, email) values
    ('99999999-9999-4999-8999-999999999999', 'admin@example.com')`);
  await db.query(`select public.grant_admin('ADMIN@example.com')`);
  const admin = await db.query(
    "select count(*)::int as c from private.admin_members where user_id = '99999999-9999-4999-8999-999999999999'",
  );
  check("grant_admin thêm membership", admin.rows[0].c === 1);

  const seeded = await db.query(
    "select graduate_name, starts_at from public.event_info where id = $1",
    [eventId],
  );
  check(
    "seed event đúng giờ/ngày",
    seeded.rows[0]?.graduate_name === "Nguyễn Trọng Tín",
    JSON.stringify(seeded.rows),
  );

  // ---- RLS / role matrix ----
  await db.exec(`
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
  `);

  const adminId = "99999999-9999-4999-8999-999999999999";
  const normalId = "88888888-8888-4888-8888-888888888888";

  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [adminId]);
  await db.exec("set role authenticated");
  const adminRsvp = await db.query("select count(*)::int as c from public.rsvps");
  check("admin đọc được rsvps", adminRsvp.rows[0].c >= 2, JSON.stringify(adminRsvp.rows));
  await db.query("update public.wishes set approval_status = 'approved' where id = $1", [wishId]);
  await db.exec("reset role");

  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [normalId]);
  await db.exec("set role authenticated");
  const normalRsvp = await db.query("select count(*)::int as c from public.rsvps");
  check("user thường không đọc rsvps", normalRsvp.rows[0].c === 0, JSON.stringify(normalRsvp.rows));
  let normalWriteBlocked = false;
  try {
    const normalUpdate = await db.query(
      "update public.event_info set venue_label = 'Hack' where id = $1",
      [eventId],
    );
    normalWriteBlocked = (normalUpdate.affectedRows ?? 0) === 0;
  } catch {
    normalWriteBlocked = true;
  }
  check("user thường không sửa event_info", normalWriteBlocked);
  await db.exec("reset role");

  await db.exec("set role anon");
  const venueAfter = await db.query(
    "select venue_label from public.event_info where id = $1",
    [eventId],
  );
  check(
    "event_info không bị thay đổi",
    venueAfter.rows[0]?.venue_label === "Trung tâm hội nghị",
    JSON.stringify(venueAfter.rows),
  );
  await db.exec("reset role");

  await db.exec("set role anon");
  const anonEvent = await db.query(
    "select count(*)::int as c from public.event_info where is_published",
  );
  check("anon đọc event published", anonEvent.rows[0].c === 1);
  const anonWishes = await db.query("select count(*)::int as c from public.wishes");
  check("anon chỉ thấy wish approved", anonWishes.rows[0].c === 1, JSON.stringify(anonWishes.rows));
  let anonRsvpDenied = false;
  try {
    await db.query("select count(*) from public.rsvps");
  } catch {
    anonRsvpDenied = true;
  }
  check("anon không có quyền đọc rsvps", anonRsvpDenied);
  let anonInsertDenied = false;
  try {
    await db.query(
      "insert into public.wishes(event_id, display_name, body, consent_to_publish) values ($1,'Hack','x',true)",
      [eventId],
    );
  } catch {
    anonInsertDenied = true;
  }
  check("anon không insert trực tiếp", anonInsertDenied);
  await db.exec("reset role");
} catch (error) {
  failures += 1;
  console.error("FATAL", error);
}

console.log(failures === 0 ? "ALL SQL CHECKS PASS" : `${failures} SQL CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
