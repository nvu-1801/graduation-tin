# Trạng thái

Cập nhật 03/12/2026 (Asia/Ho_Chi_Minh).
Workspace: `D:\backup\Graduation\Graduation-Tin`.

## Đã hoàn thành

- App Next.js 15 trong `web/` (App Router, TypeScript, font self-host Playfair + Inter + Cormorant).
- 8 section, envelope, countdown, gallery lightbox, tilt 3D, reduced-motion fallback.
- UI cập nhật theo Master Prompt: hero editorial, About có heading/quote/Class of 2026, Thank You nền navy, mobile menu, active nav, paper texture, hero still-life SVG.
- Envelope UX round 2: click/Enter/Space mở, fade tên/ngày khi mở, card không đè tiêu đề, liner/band/hint, mobile ẩn note bị cắt, focus chuyển vào `#main`.
- Soft UI round 3: shadow/radius mềm, nền radial nhẹ, 3D hover hero/About/gallery/ticket, envelope hover; mobile ẩn dock, form 1 cột ≤420, giảm spacing.
- Form RSVP/lời chúc + Route Handler validate/idempotency/rate limit; RPC transaction.
- Admin: đăng nhập Supabase Auth, allowlist UUID, thống kê RSVP, duyệt lời chúc, sửa nội dung, upload/thay/xóa ảnh, quản lý hành trình.
- **Database đã apply** (5 migration + seed): bảng, RLS, intake RPC, Storage bucket, quyền service_role.
- Auth user admin `admin@gmail.com` đã tạo và đã có quyền admin (`am_i_admin = true`).
- Quote “Mỗi kết thúc chỉ là khởi đầu của một điều mới.” đã PATCH vào event_info qua admin API.
- ICS, QR, OG image, JSON-LD, health check.
- MCP Supabase khai báo trong `opencode.json` (chưa OAuth).
- CI GitHub Actions: typecheck + test + build.
- Git public: **https://github.com/nvu-1801/graduation-tin** · branch `main` · commit soft UI `326dc2e`.
- Vercel production: **https://graduation-tin.vercel.app** · project `graduation-tin` · Root Directory `web` · auto-deploy từ `main`.
- Deployment mới: `graduation-ayv70pz4w…` Ready ~46s; production health ok.
- `NEXT_PUBLIC_SITE_URL` = production URL; env Supabase đã cấu hình Production.

## Kiểm chứng đã chạy

| Lệnh / kiểm tra | Kết quả |
| --- | --- |
| `npm run typecheck` | Exit 0 |
| `npm test` | 12/12 test pass |
| `npm run build` | Thành công, 8 route |
| SQL engine (PGlite/Postgres 17) | **ALL SQL CHECKS PASS** — 5 migration + seed; idempotency; conflict; rollback; rate limit; grant_admin; RLS admin/user/anon |
| Supabase `event_info` | 1 row published, đúng event ID `0f5a7d2e…` |
| `/api/health` local + production | `ok: true`, `database: "ok"`, `publishedEvent: true`, `serviceKeyValid: true` |
| Admin login | PASS, vào `/admin`, h1 “Tổng quan”, 4 stat cards, không còn setup card |
| Admin `am_i_admin` | `true` |
| RSVP end-to-end local | POST 201, row xuất hiện trong admin; đã xóa row test |
| RSVP end-to-end production | POST 201 qua `https://graduation-tin.vercel.app/api/rsvps`; đã xóa row test |
| Anonymous đọc `rsvps` | 401 permission denied (đúng) |
| Storage bucket | `graduation-public` tồn tại, public, 5MB, MIME ảnh |
| `GET /api/calendar` | 200 `text/calendar` |
| `GET /api/qr` | 200 PNG |
| `GET /opengraph-image` | 200 PNG |
| `/admin` khi chưa login | 307 → `/admin/login` |
| Vercel auto-deploy | Ready sau ~48s; alias production 200; HTML có quote + thanks-band + hero SVG |
| Admin login production | PASS, vào `/admin`, h1 “Tổng quan”, 4 stat cards |
| Envelope click-to-open | PASS: click `.envelope-stage` → overlay count 0 sau ~950ms; focus vào `#main` |
| Envelope production | PASS: overlay 1 → 0, `is-opening` xuất hiện, focus `main` |
| Envelope opening layout | PASS: ảnh `desktop-envelope-opening.png`, `mobile-envelope-opening.png`; tên/ngày fade, card không đè |
| 3D hover hero | PASS: hover postcard → `matrix3d` có rotate/lift; ảnh `desktop-hero-hover.png` |
| 3D hover ticket | PASS: hover ticket → `matrix3d` có rotate/lift; ảnh `desktop-event-hover.png` |
| Mobile responsive | PASS: dock ẩn, choice 1 cột ≤420, spacing/countdown/QR gọn; ảnh `mobile-full.png`, `mobile-rsvp.png` |
| Production UI | PASS: desktop hero tilt `true`, mobile dock `none`, mobile choice 1 cột, mobile tilt `none` |
| Ảnh mockup | `docs/mockups/` gồm desktop/mobile/event/rsvp/gallery/admin-login/admin-dashboard |

## Còn lại / khuyến nghị

1. **Ảnh thật chưa có.** Portrait/gallery vẫn là khung placeholder có nhãn; upload trong Admin → Hình ảnh/Nội dung.
2. **Trường/ngành, địa chỉ chi tiết, Google Maps URL** chưa có; điền trong Admin khi xác nhận.
3. **service_role grant**: DB hiện tại được apply trước migration `20261203100000_service_role_grants.sql`, nên service_role chưa có SELECT trực tiếp trên bảng. App không cần quyền này (intake dùng RPC security definer). Nếu muốn đủ quyền cho script/tool, chạy file migration đó một lần.
4. **MCP OAuth** chưa hoàn tất; cần khởi động lại OpenCode và đăng nhập Supabase trong browser.
5. **Mật khẩu admin**: Supabase từ chối mật khẩu 5 ký tự, nên tài khoản dùng mật khẩu tạm 6+ ký tự (gửi riêng, không commit); nên đổi sang mật khẩu mạnh hơn trong Supabase Dashboard.
6. **Quota Codex** không xác minh được trong phiên (không có tool usage).

## Bước tiếp theo

1. Upload ảnh thật + điền trường/ngành/Maps.
2. Kiểm tra giao diện production sau deploy UI mới.
3. Gửi thử một lời chúc thật, duyệt trong Admin, kiểm tra guestbook.
4. (Tùy chọn) chạy migration service_role và cấu hình domain riêng.
5. Ghi URL/commit/deployment vào STATUS sau lần deploy cuối.

## Ghi chú an toàn

- `.env` và `web/.env.local` nằm trong `.gitignore`; không commit secret.
- Public chỉ đọc dữ liệu published/approved; RSVP chỉ admin.
- Intake RPC chỉ `service_role` EXECUTE; web gọi qua Route Handler.
- Ảnh upload giới hạn 5MB, chỉ JPEG/PNG/WebP/AVIF, chỉ admin.
- Đã sửa `date_trunc('10 minutes')` → `date_bin(...)`; PGlite pass lại toàn bộ.
