# Backlog

P0: cần để ra mắt an toàn. P1: bản hoàn chỉnh.
Trạng thái chỉ được tick khi có bằng chứng thật; chi tiết ở [STATUS.md](STATUS.md).

| ID | P | Việc | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- |
| T00 | P0 | Mapping nguồn và nội dung | ✅ | docs/10 + source-references |
| T01 | P0 | Thu thập ảnh/địa điểm/nội dung Tín | 🟡 | Thiếu ảnh thật, trường/ngành, Maps |
| T02 | P0 | Mockup desktop/mobile + motion prototype | ✅ | `docs/mockups/` |
| T03 | P0 | Scaffold Next.js + check scripts | ✅ | typecheck/test/build pass |
| T04 | P0 | Tokens/layout/envelope | ✅ | Blue Elegance, phong bì CSS 3D |
| T05 | P0 | Event/countdown | ✅ | Unit test timezone/UTC pass |
| T06 | P0 | Kết nối Supabase dev/MCP | 🟡 | DB + key hoạt động; MCP OAuth chưa hoàn tất |
| T07 | P0 | Migrations/RLS/Auth/admin membership | ✅ | Apply thật; `am_i_admin = true`; RLS PGlite + anon 401 |
| T08 | P0 | RPC transaction/idempotency/quota | ✅ | PGlite pass; RSVP thật 201 |
| T09 | P0 | Form RSVP + Route Handler | ✅ | Local + production POST 201; đã xóa row test |
| T10 | P0 | Login/admin RSVP/stats | ✅ | Đăng nhập admin, dashboard 4 stat cards |
| T11 | P0 | Guestbook consent/moderation | 🟡 | UI/action xong; chưa gửi/duyệt wish thật |
| T12 | P1 | Journey/gallery/lightbox | ✅* | Gallery/lightbox + placeholder; Journey ẩn khi trống |
| T13 | P1 | Admin sửa nội dung/ảnh/Storage | 🟡 | Bucket tồn tại; upload ảnh thật chưa test |
| T14 | P1 | TiltCard/hover 3D | ✅ | Pointer fine + reduced-motion/touch fallback |
| T15 | P1 | PhotoStage 3D duy nhất | 🟡 | Poster/khung CSS + SVG; chưa dựng scene Three/R3F |
| T16 | P1 | Nhạc/Maps/ICS/share/QR | ✅* | ICS/share/QR chạy; Maps ẩn khi thiếu URL; nhạc ẩn khi thiếu file |
| T17 | P0 | Metadata/OG/tối ưu ảnh | ✅ | OG PNG 200, JSON-LD, next/image |
| T18 | P0 | QA data/permission/motion | 🟡 | RLS/RSVP/admin pass; mobile thật/ảnh chưa test |
| T19 | P0 | Preview + smoke test | ✅ | Production health ok, RSVP 201, admin login |
| T20 | P0 | Production + vận hành | ✅* | https://graduation-tin.vercel.app; auto-deploy; DB live |
| T21 | P1 | UI update theo Master Prompt | ✅ | Cormorant, hero SVG, About, Thank You navy, mobile nav, texture |
| T22 | P1 | Fix envelope UX + click-to-open | ✅ | Fade text khi mở, card không đè title, stage click/Enter/Space, liner/band/hint |
| T23 | P1 | Soft UI + 3D hover + mobile | ✅ | Shadow/radius mềm, tilt hero/ticket/gallery, dock mobile ẩn, form 1 cột ≤420 |

## Hiện tại

- [x] Mockup desktop/mobile (xem `docs/mockups/`).
- [x] App frontend + admin UI + Route Handler + SQL migrations.
- [x] Apply migration + test RLS/RSVP/admin trên Supabase thật.
- [x] Push Git (nvu-1801) + deploy Vercel + auto-deploy.
- [x] UI update theo brief Master Prompt.
- [ ] Ảnh thật, trường/ngành, Maps.
- [ ] Gửi/duyệt wish thật và test upload ảnh Storage.

Task kế tiếp: upload ảnh thật, gửi thử một wish rồi duyệt trong Admin.
