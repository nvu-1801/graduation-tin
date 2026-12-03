# Supabase và MCP

Cập nhật 03/12/2026, sau khi kiểm tra project thật.

## Trạng thái project

| Mục | Kết quả thật |
| --- | --- |
| Project ref | `iruayxmbfxyvtvaainvc` |
| URL | `https://iruayxmbfxyvtvaainvc.supabase.co` |
| Publishable key | Hoạt động (đọc Auth health 200; query bảng thiếu trả `PGRST205`) |
| Secret key trong `.env` | Hoạt động: `/auth/v1/admin/users` trả 200 với curl (kiểm tra lại 03/12/2026) |
| Bảng public | **Đã apply** 5 migration + seed; `event_info` published |
| Admin | **admin@gmail.com** đã tạo, `am_i_admin = true` |
| MCP | Đã khai báo trong `opencode.json`; chưa hoàn tất OAuth trong phiên này |
| service_role | Migration `20261203100000_service_role_grants.sql` chưa chạy trên DB hiện tại; app không cần quyền này |

Secret key đúng không chặn việc đọc public, nhưng chặn intake RSVP/wish và script cấp admin **cho tới khi bảng/functions được tạo**.
Không cần tạo key mới nếu `/api/health` trả `serviceKeyValid: true`; nếu trả `false`, tạo key mới tại Supabase Dashboard → Project Settings → API Keys → Secret keys rồi cập nhật `SUPABASE_SECRET_KEY` trong `web/.env.local` và Vercel.

## Cấu hình MCP

`opencode.json` ở repo root:

```json
{
  "mcp": {
    "supabase": {
      "type": "remote",
      "url": "https://mcp.supabase.com/mcp?project_ref=iruayxmbfxyvtvaainvc&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks",
      "enabled": true
    }
  }
}
```

Sau khi khởi động lại OpenCode, mở luồng xác thực MCP của client và đăng nhập Supabase trong browser. Lệnh tương đương cho Claude Code:

```powershell
claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=iruayxmbfxyvtvaainvc&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks"
```

MCP chỉ là công cụ phát triển. Web runtime dùng Supabase JS/Route Handler.

## Áp schema

Database hiện tại **đã được apply**. Với project mới, cách nhanh: mở Supabase SQL Editor, dán toàn bộ [`supabase/apply-all.sql`](../supabase/apply-all.sql) và chạy.

Hoặc chạy lần lượt:

1. `20261203082300_init.sql`
2. `20261203082400_security.sql`
3. `20261203082500_intake.sql`
4. `20261203082600_storage.sql`
5. `20261203100000_service_role_grants.sql`
6. `seed.sql`

`seed.sql` tạo event ID `0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f` (đã khớp `.env.local`). Không seed khách, RSVP, lời chúc hay ảnh.

## Cấp admin

Auth user `admin@gmail.com` đã được tạo sẵn trong project này (email đã xác nhận) và đã có quyền admin. `apply-all.sql` cũng bao gồm bước cuối cấp UUID của user này vào `private.admin_members`.

Nếu muốn dùng email khác:

1. Supabase → Authentication → Users → tạo user email/password.
2. Trong `web/`:

```powershell
npm run admin:add -- email@example.com
```

Script gọi RPC `grant_admin` bằng secret key. Nếu báo `USER_NOT_FOUND`, tạo user trước. Nếu báo function không tồn tại, chạy migration security trước.

## Kiểm tra sau setup

```powershell
curl http://localhost:3000/api/health
```

Kỳ vọng: `database: "ok"`, `publishedEvent: true`, `serviceKeyValid: true`.

Sau đó:

- `/` hiển thị nội dung thật từ `event_info`.
- `/admin/login` đăng nhập được.
- Gửi thử RSVP; retry cùng payload không tạo trùng.
- Wish mới ở trạng thái pending, chỉ hiện sau khi duyệt.
- Ảnh upload vào bucket `graduation-public`.

RLS phải được kiểm bằng key publishable/anon, không chỉ bằng SQL Editor (SQL Editor chạy quyền postgres nên bỏ qua RLS).
