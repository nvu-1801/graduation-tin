# Kiến trúc và API

## Stack

Next.js App Router + React + TypeScript + CSS/Tailwind tokens.
CSS 3D cho hover, GSAP cho scroll khi cần; R3F/Three chỉ cho scene ảnh.
Supabase PostgreSQL/Auth/Storage; Supabase JS và @supabase/ssr.
Route Handlers chạy Node trên Vercel; không giữ SQLite/Turso/@libsql/client.
Vitest cho logic/API; Playwright cho luồng và fallback; DB tests bằng role thật.
Không cần React Router, Redis, backend riêng hoặc Edge Functions ở bản đầu.

## Cấu trúc sau khi build

~~~text
Graduation-Tin/
  AGENTS.md PLAN.md BACKLOG.md STATUS.md
  .agents/skills/
  docs/ toolkit/
  supabase/
    config.toml migrations/ tests/ seed.sql
  web/                         # Vercel Root Directory
    src/
      app/
        page.tsx layout.tsx globals.css
        admin/login/page.tsx
        admin/page.tsx
        api/rsvps/route.ts
        api/wishes/route.ts
      features/
        invitation/ motion/ rsvp/ guestbook/ admin/
      components/ui/
      lib/supabase/
        browser.ts server.ts database.types.ts
      server/
        supabase-admin.ts intake.ts
      shared/submission-schema.ts
      styles/tokens.css
    public/images/ public/audio/
    next.config.ts package.json vercel.json .env.example
~~~

Đã tạo trong `web/` (03/12/2026). Cấu trúc dưới đây là hiện trạng, không còn là dự kiến.
Server Components render nội dung/SEO; Client Components chỉ cho tương tác.
Module secret phải import server-only; không serialize key/service client cho browser.
Typecheck phải gồm Route Handlers/server, không chỉ component.
Admin session dùng SSR helpers và xác minh user/claims; không tin getSession() đơn lẻ.
Proxy/session refresh không thay authorization trên từng mutation và RLS.

## Luồng dữ liệu

~~~mermaid
flowchart LR
  G[Khách] --> W[Next.js trên Vercel]
  W -->|đọc published| S[Supabase API và RLS]
  G -->|POST RSVP hoặc wish| R[Route Handler]
  R -->|validate + quota + idempotency| T[RPC transaction]
  T --> D[(PostgreSQL)]
  A[Admin Supabase Auth] -->|JWT xác minh| S
  S --> D
~~~

Public reads dùng quyền public; admin dùng user JWT để giữ RLS.
Secret client chỉ cho intake/internal cần quyền đó. Không shared cache dữ liệu admin.
Public content có chiến lược revalidation sau cập nhật nội dung/duyệt wish.
Fixture JSON chỉ dùng mockup/dev; lỗi DB không âm thầm thay dữ liệu thật bằng demo.

## POST /api/rsvps

~~~json
{
  "clientSubmissionId": "UUID giữ nguyên khi retry",
  "guestName": "Tên khách",
  "attendance": "attending",
  "accompanyingGuests": 0,
  "privateMessage": "",
  "publicWish": null
}
~~~

publicWish tùy chọn: displayName, body, consentToPublish=true.
Không tự sao chép guestName/privateMessage ra guestbook.
Server chọn EVENT_ID cố định, không nhận event tùy ý từ input.
Tên/displayName 2–80 sau trim; message/body <=500; wish body không rỗng.
Attendance attending/declined; số đi cùng nguyên 0–max, declined =>0.
Giới hạn body 8KiB; không nhận approvalStatus/adminRole/timestamp tùy client.

201 khi tạo; 200 duplicate khi cùng ID + payload; 409 khi cùng ID khác payload.
400 validation; 403 nguồn request bị chặn; 405 method; 413 body lớn; 429 kèm Retry-After; 503 DB/env lỗi.
RSVP đóng trả 409 mã RSVP_CLOSED. Không trả row cũ, SQL hoặc secret khi lỗi.

Normalize payload trước hash; receipt/idempotency, quota và RSVP + wish phải trong transaction.
Retry receipt trước khi trừ quota; chống race bằng unique/locking.
Nếu wish lỗi thì rollback RSVP, không lưu một phần.

## POST /api/wishes

clientSubmissionId, displayName, body, consentToPublish=true.
Cùng validation/idempotency/quota. Lưu pending; câu thành công “Đã nhận lời chúc, đang chờ duyệt”.
Public chỉ thấy approved + consent. Không ép khách RSVP mới gửi wish.

## Giới hạn và request boundary

Mặc định đề xuất 5 lần gửi mới/10 phút/nguồn, dùng chung hai endpoint, cấu hình được.
Dùng private.intake_limits persistent và atomic; không dùng biến memory serverless.
Nguồn lấy từ địa chỉ hạ tầng Vercel đã kiểm tra header tin cậy, HMAC bằng INTAKE_HASH_SECRET.
Không tin header client tự đặt, không lưu IP thô; dọn bucket sau 24h.
Mạng chung có thể chịu quota chung: có UI retry rõ.
Kiểm method, Content-Type, payload, allowlist Origin; Origin không thay rate limit.
Render user text an toàn, không dùng dangerouslySetInnerHTML cho guest content.

## Local và metadata

npm run dev chạy cả Next.js UI/API. Kiểm bản production bằng npm run build rồi npm run start.
Metadata API/OG image phải có trong HTML server để bot chia sẻ đọc được.
metadataBase/canonical/QR dùng URL thật đúng môi trường.
Không output:export vì cần API/Auth. Revalidate public content sau mutation; admin/RSVP no-store.
