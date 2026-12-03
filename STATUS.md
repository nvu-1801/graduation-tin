# Trạng thái

Cập nhật 03/12/2026 (Asia/Ho_Chi_Minh).
Workspace: `D:\backup\Graduation\Graduation-Tin`.

## Đã hoàn thành trong phiên này

- Tạo app Next.js 15 trong `web/` (App Router, TypeScript, CSS tokens, font self-host).
- 8 section + phong bì mở, countdown, gallery lightbox, tilt 3D, reduced-motion fallback.
- Form RSVP/lời chúc + Route Handler validate/idempotency/rate limit; RPC transaction trong SQL.
- Admin: đăng nhập Supabase Auth, allowlist UUID, thống kê RSVP, duyệt lời chúc, sửa nội dung, upload/thay/xóa ảnh, quản lý hành trình.
- 4 migration Supabase + seed + `supabase/apply-all.sql`.
- ICS, QR, OG image, JSON-LD, health check.
- Mockup chụp thật bằng Chrome headless tại `docs/mockups/`.
- MCP Supabase khai báo trong `opencode.json` (chưa OAuth).
- CI GitHub Actions: typecheck + test + build.
- Git: public repo **https://github.com/nvu-1801/graduation-tin**, branch `main`.
- Vercel: **https://graduation-tin.vercel.app** (production, đã kết nối GitHub repo để auto-deploy).
- Vercel project `graduation-tin`, team `nguyen-vus-projects-0643d880`, Root Directory `web`; env Production đã thêm.
- Auth user admin `admin@graduation-tin.vercel.app` đã tạo (email confirmed). Quyền admin nằm ở cuối `supabase/apply-all.sql`; chưa có hiệu lực đến khi apply DB.
- `NEXT_PUBLIC_SITE_URL` = production URL.

## Kiểm chứng đã chạy (kết quả thật)

| Lệnh / kiểm tra | Kết quả |
| --- | --- |
| `cd web; npm install` | Thành công, cài dependency + fontsource + playwright-core |
| `npm run typecheck` | Exit 0, không lỗi |
| `npm test` | 2 test files, **12/12 test pass** |
| `npm run build` | Thành công; 8 route tĩnh/động, First Load JS 103 kB shared |
| `npm start -- --port 3055` | “Ready”, phục vụ production build |
| `GET /` | 200, HTML chứa “Nguyễn Trọng Tín”, “Một chương mới bắt đầu” |
| `GET /api/calendar` | 200, `text/calendar; charset=utf-8` |
| `GET /api/qr?size=200` | 200, PNG 1.444 bytes |
| `GET /opengraph-image` | 200, PNG 124.804 bytes |
| `GET /api/rsvps` | 405 đúng contract |
| `POST /api/rsvps` (JSON hợp lệ) | 503 `DB_ERROR` — đúng vì chưa có bảng |
| `GET /admin` | 307 → `/admin/login` |
| `GET /admin/login` | 200, form hiển thị |
| `GET /api/health` | `database: "unreachable"`, `serviceKeyValid: true`, `eventIdConfigured: true` |
| Supabase Auth health | 200 (project hoạt động) |
| Query `event_info` bằng publishable key | 404 `PGRST205` — bảng chưa tồn tại |
| Secret key → `/auth/v1/admin/users` | 200 — key hợp lệ |
| Supabase MCP `initialize` | 401 — cần OAuth access token/PAT, không dùng secret key |
| **SQL engine check (PGlite/Postgres 17)** | **ALL SQL CHECKS PASS**: apply 4 migration + seed; idempotent retry; conflict; rollback; rate limit; grant_admin; RLS admin/user/anon |
| **Production home** | 200, HTML có tên/OG; CSS chunk 200 (35.239 bytes) |
| **Production health** | 200; `database: "unreachable"` (chưa apply migration), `serviceKeyValid: true`, `siteUrl` đúng |
| **Production calendar/qr/og** | lần lượt 200 (659 bytes ICS), 200 (1.814 bytes PNG), 200 (124.804 bytes PNG) |
| **Production API** | GET `/api/rsvps` 405; POST hợp lệ 503 `DB_ERROR` (đúng vì chưa có bảng) |
| **Production admin** | `/admin` 307 → `/admin/login`; login 200 |
| **Vercel auto-deploy từ GitHub** | PASS: deployment `graduation-daoa8vjmb…` Ready sau 52s, production alias 200 (sau khi đặt Root Directory `web`) |
| Ảnh mockup | `docs/mockups/desktop-full.png`, `mobile-full.png`, envelope, event, rsvp, gallery, admin-login (chụp từ production) |

## Blocker còn lại

1. **Database chưa áp migration.** Không có kênh chạy DDL trong phiên: MCP cần OAuth browser; Management API cần PAT `sbp_`; không có DB password. Cần dán `supabase/apply-all.sql` vào SQL Editor hoặc hoàn tất OAuth MCP.
2. **Vercel: đã deploy production.** Site public tại https://graduation-tin.vercel.app, đã nối GitHub `nvu-1801/graduation-tin` để auto-deploy khi push `main`. Còn cần domain riêng nếu muốn.
3. **RSVP/admin chưa chạy dữ liệu thật** vì migration chưa apply; xem blocker 1.
4. **Ảnh thật chưa có.** Đang dùng khung placeholder có nhãn; thay trong Admin.
5. **Quota Codex** không xác minh được trong phiên (không có tool usage); không bịa phần trăm.

## Bước tiếp theo

1. Dán `supabase/apply-all.sql` vào Supabase SQL Editor.
2. Tạo Auth user admin → `cd web; npm run admin:add -- email`.
3. `npm run dev`, kiểm tra `/api/health` và gửi thử RSVP/wish.
4. Upload ảnh thật + điền trường/ngành/Maps nếu có.
5. Site đã deploy: https://graduation-tin.vercel.app — sau khi apply DB, kiểm tra lại health và smoke test production.
6. (Tùy chọn) gắn domain riêng, cập nhật `NEXT_PUBLIC_SITE_URL`/`ALLOWED_ORIGINS` và redeploy.

## Ghi chú an toàn

- Đã sửa `date_trunc('10 minutes')` → `date_bin('10 minutes', …)` sau khi PGlite phát hiện lỗi; đã chạy lại toàn bộ check.
- Lần auto-deploy đầu từ Git lỗi vì Root Directory mặc định là repo root; đã đặt `vercel project update --root-directory web`.
- `.env` và `web/.env.local` đã nằm trong `.gitignore`; không commit secret.
- Public chỉ đọc dữ liệu published/approved; RSVP chỉ admin.
- Intake RPC chỉ `service_role` EXECUTE; web gọi qua Route Handler.
- Ảnh upload giới hạn 5MB, chỉ JPEG/PNG/WebP/AVIF, chỉ admin.
