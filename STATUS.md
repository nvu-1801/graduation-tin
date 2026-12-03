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
- Git: public repo **https://github.com/vupn-sdt-ai/graduation-tin**, branch `main`, commit `0fd5a13`.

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
| Ảnh mockup | `docs/mockups/desktop-full.png`, `mobile-full.png`, envelope, event, rsvp, gallery, admin-login |

## Blocker còn lại

1. **Database chưa áp migration.** Không có kênh chạy DDL trong phiên: MCP cần OAuth browser; Management API cần PAT `sbp_`; không có DB password. Cần dán `supabase/apply-all.sql` vào SQL Editor hoặc hoàn tất OAuth MCP.
2. **Chưa deploy Vercel.** Máy không có Vercel CLI/token và chưa đăng nhập.
3. **Repo đã push nhưng khác tài khoản yêu cầu.** `gh` đang đăng nhập `vupn-sdt-ai`; tài khoản `nvu-1801` (không phải `ncu-1801`) có token invalid. Repo public đã tạo dưới `vupn-sdt-ai`. Cần `gh auth login -h github.com -u nvu-1801` rồi transfer hoặc đổi remote nếu muốn đúng account.
4. **Ảnh thật chưa có.** Đang dùng khung placeholder có nhãn; thay trong Admin.
5. **Quota Codex** không xác minh được trong phiên (không có tool usage); không bịa phần trăm.

## Bước tiếp theo

1. Dán `supabase/apply-all.sql` vào Supabase SQL Editor.
2. Tạo Auth user admin → `cd web; npm run admin:add -- email`.
3. `npm run dev`, kiểm tra `/api/health` và gửi thử RSVP/wish.
4. Upload ảnh thật + điền trường/ngành/Maps nếu có.
5. Import repo vào Vercel (Root Directory `web`): https://vercel.com/new/clone?repository-url=https://github.com/vupn-sdt-ai/graduation-tin&root-directory=web — thêm env Production/Preview, deploy.
6. Cập nhật `NEXT_PUBLIC_SITE_URL`, `ALLOWED_ORIGINS` bằng domain thật và rebuild.
7. Chạy smoke test theo `docs/06-DEPLOY-VERCEL.md` rồi ghi URL/commit vào STATUS.

## Ghi chú an toàn

- Đã sửa `date_trunc('10 minutes')` → `date_bin('10 minutes', …)` sau khi PGlite phát hiện lỗi; đã chạy lại toàn bộ check.
- `.env` và `web/.env.local` đã nằm trong `.gitignore`; không commit secret.
- Public chỉ đọc dữ liệu published/approved; RSVP chỉ admin.
- Intake RPC chỉ `service_role` EXECUTE; web gọi qua Route Handler.
- Ảnh upload giới hạn 5MB, chỉ JPEG/PNG/WebP/AVIF, chỉ admin.
