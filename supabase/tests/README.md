# Kiểm SQL bằng Postgres WASM

Script `check.mjs` dựng Postgres 17 trong WASM (PGlite), tạo stub `auth`/`storage`/roles, chạy toàn bộ migration + seed, rồi kiểm:

- intake RSVP: tạo, idempotent retry, conflict cùng ID khác payload
- declined ép companions = 0, companions vượt max bị chặn
- wish thiếu consent bị chặn và **rollback cả RSVP**
- wish pending, wish độc lập
- rate limit 5 lần/10 phút
- `grant_admin`
- RLS: admin đọc RSVP, user thường không đọc/không sửa, anon chỉ thấy wish approved, anon không insert trực tiếp

Chạy:

```powershell
cd supabase/tests
npm install
npm run check
```

Đây là kiểm bổ sung, không thay thế kiểm trên Supabase thật. PGlite chạy một session postgres và stub auth; vẫn cần smoke test với JWT/anon thật sau khi apply migration.
