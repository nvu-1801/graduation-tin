# Vercel deployment runbook

Trạng thái 03/12/2026: **chưa deploy**. `web/` đã build production thành công local; `vercel.json` sẵn sàng.
Chưa có Vercel CLI/token trên máy và chưa tạo project.

## Deploy nhanh khi có quyền

```powershell
# 1. Push repo (Root Directory = web khi import)
git push -u origin main

# 2. Hoặc CLI
npx vercel login
cd web
npx vercel link
npx vercel env add NEXT_PUBLIC_SUPABASE_URL production
# ... thêm các biến còn lại cho production + preview
npx vercel --prod
```

Không đưa secret vào `vercel.json` hay commit. `NEXT_PUBLIC_*` là công khai.

## Cấu hình

Root Directory = **web**. Framework = **Next.js**.
Install npm ci sau khi có package-lock.json; build npm run build; output mặc định Next.js.
Route Handlers ở web/src/app/api/*/route.ts. Không rewrite SPA về index.html, không output:export.
Node 24 LTS theo .node-version; lock dependency trước release. Chọn Functions region phù hợp DB sau khi biết region thật.

## Env

| Biến | Scope | Chú ý |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Browser/build | Public URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Browser/build | Public, quyền nhờ RLS |
| NEXT_PUBLIC_SITE_URL | Browser/build | Canonical/share/QR theo môi trường |
| NEXT_PUBLIC_EVENT_ID | Browser/build | Cùng event ở server |
| SUPABASE_URL | Server | DB đúng môi trường |
| SUPABASE_SECRET_KEY | Server | Secret; legacy service-role nếu dự án còn dùng |
| EVENT_ID | Server | Event cố định cho intake |
| INTAKE_HASH_SECRET | Server | HMAC secret ngẫu nhiên, không log |
| ALLOWED_ORIGINS | Server | Exact origins được phép, không * |

Không prefix NEXT_PUBLIC_ cho secret. Không đặt secret trong vercel.json/src/fixture.
Development/Preview/Production phải cấu hình riêng; public build vars đổi cần rebuild.
Preview trỏ DB dev và URL preview được kiểm soát; không mở allowlist toàn bộ *.vercel.app.
Production canonical dùng URL thật; không tạo QR chính thức từ localhost/placeholder.

## Preview gate

- [ ] Có scripts lint/typecheck/test:unit/test:e2e/build thật và lockfile.
- [ ] Lint/typecheck/unit/build pass, gồm Route Handlers/server.
- [ ] Migrations/RLS/intake đã test dev; secret đúng scope.
- [ ] Asset thật hoặc tính năng được ẩn có chủ đích.
- [ ] Deploy preview qua Git/CLI khi được giao; CLI từ web/ để đúng app root.

## Smoke test

1. Trang và refresh /admin/login, /admin đúng; anonymous bị chặn admin.
2. API trả JSON, GET sai method 405; /api/khong-co không trả HTML thiệp.
3. Gửi RSVP dev, admin thấy; retry không trùng; wish pending ẩn và duyệt mới hiện.
4. User thường không đọc RSVP hoặc sửa nội dung; Storage upload đúng role.
5. ICS import đúng giờ, Maps thật, share/QR đúng URL.
6. OG có trong HTML server; không secret trong JS client/log/response.
7. Mobile/coarse pointer/reduced motion/WebGL lỗi đều dùng được.

## Production và rollback

Xác nhận domain/env/DB/event/ảnh/ngày giờ; áp migration tương thích bản web cũ có kiểm soát.
Deploy bản đã kiểm chứng, smoke test và ghi URL/commit/migration/thời điểm/kết quả vào STATUS.md.
Rollback ứng dụng bằng deployment tốt trước đó; rollback web không rollback DB.
Schema lỗi dùng forward-fix/backup theo khả năng tài khoản thực tế; không xóa RSVP để sửa UI.
Không giữ SQLite file trên filesystem Vercel; Supabase là DB persistent.

Nguồn: [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs), [Vercel Functions](https://vercel.com/docs/functions/quickstart).
