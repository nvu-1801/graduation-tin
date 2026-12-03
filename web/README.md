# web · Thiệp mời tốt nghiệp

Next.js 15 App Router + Supabase. Đây là Vercel Root Directory.

## Chạy local

```powershell
cd web
copy .env.example .env.local   # rồi điền key thật (không commit)
npm ci
npm run dev
```

Mở http://localhost:3000.

## Kiểm tra

```powershell
npm run typecheck
npm test
npm run build
npm start -- --port 3055
```

## Biến môi trường

Xem `.env.example`. Tóm tắt:

| Biến | Nơi dùng |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser + server đọc public |
| `NEXT_PUBLIC_SITE_URL` | canonical, OG, QR, share |
| `NEXT_PUBLIC_EVENT_ID` / `EVENT_ID` | event cố định cho intake |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | server-only, intake RPC |
| `INTAKE_HASH_SECRET` | HMAC nguồn gửi, không log |
| `ALLOWED_ORIGINS` | origin được phép POST |

## Admin

1. Chạy migration trong `../supabase` (hoặc `apply-all.sql`).
2. Tạo user trong Supabase Authentication.
3. Cấp quyền:

```powershell
npm run admin:add -- email@example.com
```

4. Đăng nhập tại `/admin/login`.

## Deploy Vercel

Root Directory = `web`, framework Next.js. Thêm toàn bộ biến môi trường ở trên (Production + Preview), rồi deploy. Sau deploy cập nhật `NEXT_PUBLIC_SITE_URL`/`ALLOWED_ORIGINS` bằng domain thật và rebuild.

## Ảnh

Bucket `graduation-public` (public read). Admin tải ảnh trong `/admin?tab=gallery` và ảnh chân dung trong `/admin?tab=content`. Ảnh placeholder có nhãn sẽ tự biến mất khi có ảnh thật.
