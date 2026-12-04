# Graduation-Tin · Thiệp mời tốt nghiệp

Website thiệp mời tốt nghiệp của **Nguyễn Trọng Tín**, concept **The Golden Chapter – Blue Elegance**.
Workspace: `D:\backup\Graduation\Graduation-Tin`. Ngày lập: 03/12/2026.

**Trạng thái 03/12/2026:** site đã deploy production tại **https://graduation-tin.vercel.app**.
Supabase đã apply migration; RSVP và admin đã chạy thật. Repo public **https://github.com/nvu-1801/graduation-tin**.
Ảnh thật và trường/ngành/Maps vẫn đang chờ bổ sung trong Admin.
Chi tiết bằng chứng ở [STATUS.md](STATUS.md).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nvu-1801/graduation-tin&root-directory=web)

## Chạy nhanh

```powershell
cd web
copy .env.example .env.local   # điền key thật, không commit
npm ci
npm run dev
```

Mở http://localhost:3000. Trang admin: http://localhost:3000/admin/login.

Kiểm tra:

```powershell
cd web
npm run typecheck
npm test
npm run build
npm start -- --port 3055
```

## Việc cần làm để chạy dữ liệu thật

Database đã được apply và admin đã hoạt động. Việc còn lại:

1. Đăng nhập https://graduation-tin.vercel.app/admin/login.
2. Upload ảnh chân dung/gallery, điền trường/ngành/Maps nếu có.
3. Duyệt lời chúc và kiểm tra RSVP trong dashboard.

Nếu dựng lại project mới: chạy [supabase/apply-all.sql](supabase/apply-all.sql), tạo Auth user, rồi `npm run admin:add -- email`.

Hướng dẫn chi tiết: [docs/05-SUPABASE-MCP.md](docs/05-SUPABASE-MCP.md).

## Đã có gì

- 8 section: Hero/phong bì, About, Event + countdown, Journey (ẩn nếu trống), Gallery + lightbox, Start, RSVP + guestbook, Thanks.
- Phong bì mở 3D bằng CSS, click/Enter/Space hoặc nút đều mở; tilt card theo pointer, reduced-motion fallback, ảnh placeholder có nhãn.
- Form RSVP + lời chúc gọi Route Handler, validate, idempotency, rate limit, transaction qua RPC Supabase.
- Admin: đăng nhập Supabase Auth + allowlist UUID; xem/thống kê RSVP; duyệt/xóa lời chúc; sửa event_info; upload/thay/xóa ảnh; quản lý mốc hành trình.
- Supabase: 5 migration (schema, RLS/helper, intake RPC, Storage, service_role), seed nội dung thật, file `apply-all.sql`.
- Database đã apply; admin `admin@gmail.com` và RSVP end-to-end đã chạy thật.
- UI cập nhật theo Master Prompt: Cormorant, hero still-life SVG, About quote/Class of 2026, Thank You navy, mobile menu, active nav.
- ICS, QR, OG image, JSON-LD, sitemap metadata cơ bản.
- Mockup chụp thật ở [docs/mockups](docs/mockups).

## Chưa có / cần bổ sung

- Ảnh thật của Tín (đang là khung placeholder có nhãn; thay trong Admin → Hình ảnh/Nội dung).
- Trường/ngành, địa chỉ chi tiết, Google Maps URL (để trống và tự ẩn).
- Nhạc nền có quyền sử dụng (control tự ẩn khi chưa có file).
- Domain riêng (tùy chọn).

## Tài liệu

| File | Mục đích |
| --- | --- |
| [PLAN.md](PLAN.md) | Phase và điều kiện ra mắt |
| [BACKLOG.md](BACKLOG.md) | Task và trạng thái thật |
| [STATUS.md](STATUS.md) | Bằng chứng kiểm tra, blocker, bước tiếp theo |
| [docs/01-PRODUCT.md](docs/01-PRODUCT.md) | Phạm vi và luồng người dùng |
| [docs/02-DESIGN.md](docs/02-DESIGN.md) | Màu/chữ/bố cục |
| [docs/03-ARCHITECTURE.md](docs/03-ARCHITECTURE.md) | Cấu trúc code và API |
| [docs/04-DATABASE.md](docs/04-DATABASE.md) | Schema, RLS và transaction |
| [docs/05-SUPABASE-MCP.md](docs/05-SUPABASE-MCP.md) | Kết nối MCP, apply migration, cấp admin |
| [docs/06-DEPLOY-VERCEL.md](docs/06-DEPLOY-VERCEL.md) | Env, preview, production, rollback |
| [docs/08-ACCEPTANCE.md](docs/08-ACCEPTANCE.md) | Kiểm thử và kết quả đã chạy |
| [docs/10-REFERENCE-REUSE.md](docs/10-REFERENCE-REUSE.md) | Component tham khảo/thay thế |
| [docs/11-MOTION.md](docs/11-MOTION.md) | Hover 3D, WebGL và fallback |
| [docs/12-MASTER-PROMPT-ALIGNMENT.md](docs/12-MASTER-PROMPT-ALIGNMENT.md) | Đối chiếu Master Prompt và UI update |
| [web/README.md](web/README.md) | Lệnh dev/build/admin/deploy |

Toolkit gốc vẫn ở `toolkit/`; chạy `node .\toolkit\check-toolkit.mjs` để kiểm tài liệu.

## Thông tin đã chốt

20/12/2026 lúc **08:00**, timezone **Asia/Ho_Chi_Minh**.
Nơi hiển thị: **Trung tâm hội nghị · Quy Nhơn, Bình Định**.
Chưa có tên trung tâm đầy đủ, địa chỉ/Maps, trường/ngành và ảnh thật: không tự đoán.
Không dress code, seating/gửi đồ, khách upload shared memories hoặc lịch trình giả.
