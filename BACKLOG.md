# Backlog

P0: cần để ra mắt an toàn. P1: bản hoàn chỉnh.
Trạng thái chỉ được tick khi có bằng chứng thật; chi tiết ở [STATUS.md](STATUS.md).

| ID | P | Việc | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- |
| T00 | P0 | Mapping nguồn và nội dung | ✅ | docs/10 + source-references |
| T01 | P0 | Thu thập ảnh/địa điểm/nội dung Tín | 🟡 | Có khung placeholder; thiếu ảnh, trường/ngành, Maps |
| T02 | P0 | Mockup desktop/mobile + motion prototype | ✅ | Ảnh thật trong `docs/mockups/` |
| T03 | P0 | Scaffold Next.js + check scripts | ✅ | typecheck/test/build pass |
| T04 | P0 | Tokens/layout/envelope | ✅ | Blue Elegance, phong bì CSS 3D |
| T05 | P0 | Event/countdown | ✅ | Unit test timezone/UTC pass |
| T06 | P0 | Kết nối Supabase dev/MCP | 🟡 | Key publishable/secret hoạt động; MCP đã khai báo, chưa OAuth |
| T07 | P0 | Migrations/RLS/Auth/admin membership | 🟡 | SQL viết xong, RLS matrix pass trên PGlite; **chưa apply Supabase thật** |
| T08 | P0 | RPC transaction/idempotency/quota | 🟡 | Pass PGlite (retry/conflict/rollback/rate limit); chưa chạy Supabase thật |
| T09 | P0 | Form RSVP + Route Handler | 🟡 | UI/API/build OK; POST trả 503 do DB trống |
| T10 | P0 | Login/admin RSVP/stats | 🟡 | UI/action xong; chưa đăng nhập được vì DB |
| T11 | P0 | Guestbook consent/moderation | 🟡 | UI/action xong; chưa test DB |
| T12 | P1 | Journey/gallery/lightbox | ✅* | Gallery/lightbox + placeholder; Journey ẩn khi trống |
| T13 | P1 | Admin sửa nội dung/ảnh/Storage | 🟡 | Upload/thay/xóa đã code; chưa test Storage |
| T14 | P1 | TiltCard/hover 3D | ✅ | Pointer fine + reduced-motion/touch fallback |
| T15 | P1 | PhotoStage 3D duy nhất | 🟡 | Poster/khung CSS có; chưa dựng scene Three/R3F |
| T16 | P1 | Nhạc/Maps/ICS/share/QR | ✅* | ICS/share/QR chạy; Maps ẩn khi thiếu URL; nhạc ẩn khi thiếu file |
| T17 | P0 | Metadata/OG/tối ưu ảnh | ✅ | OG PNG 200, JSON-LD, next/image |
| T18 | P0 | QA data/permission/motion | 🟡 | Unit/build/HTTP pass; DB/RLS/mobile thật chưa test |
| T19 | P0 | Preview + smoke test | 🟡 | Production smoke test pass; chưa test DB/RSVP vì chưa apply migration |
| T20 | P0 | Production + vận hành | 🟡 | Đã deploy https://graduation-tin.vercel.app; chờ DB + ảnh thật |

## Hiện tại

- [x] Mockup desktop/mobile (xem `docs/mockups/`).
- [x] App frontend + admin UI + Route Handler + SQL migrations.
- [x] Typecheck, unit test, production build, HTTP smoke test local.
- [ ] Apply migration + test RLS/RSVP/wish trên Supabase thật (RLS/RPC đã pass PGlite).
- [ ] Ảnh thật và nội dung còn thiếu.
- [ ] Push Git + deploy Vercel.

Task kế tiếp: chạy `supabase/apply-all.sql`, cấp admin, rồi kiểm tra `/api/health` và luồng RSVP.
