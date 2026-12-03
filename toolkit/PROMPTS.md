# Prompt theo phase

Mở đúng workspace D:\backup\Graduation\Graduation-Tin. Giao từng phase, dùng STATUS.md để tiếp tục.

## Mockup trước

~~~text
Làm việc tại D:\backup\Graduation\Graduation-Tin.
Đọc AGENTS.md, PLAN.md, STATUS.md, docs/01-PRODUCT.md, docs/02-DESIGN.md,
docs/10-REFERENCE-REUSE.md, docs/11-MOTION.md và toolkit/SKILLS.md.
Kiểm tra Git/file/quota, giữ mọi công việc có sẵn.
Làm T02: mockup desktop 1440px và mobile 390px với 8 section Blue Elegance.
Cấu trúc/feature tham khảo repo graduation đã pin, UI theo link chat.
Tên Nguyễn Trọng Tín, 20/12/2026 08:00 Asia/Ho_Chi_Minh.
Có mẫu envelope, hover nghiêng ảnh/thiệp, photo 3D/poster và form states.
Không đoán trường/ngành/ảnh/địa chỉ/Maps, không thêm dress code/seating/shared memories.
Có thể tạo HTML preview hoặc prototype local. Ghi đó là mockup, chưa nối DB.
Lưu mockup, inventory asset và cách xem; cập nhật STATUS.md bằng kết quả thật.
Dừng ở mốc review mockup trước triển khai toàn bộ app.
~~~

## Frontend và motion

~~~text
Đọc AGENTS.md, STATUS.md và mockup đã review. Làm T03–T05,T12,T14 theo phạm vi.
Dùng Next.js App Router/React/TypeScript trong web/; docs/supabase ở repo root.
Nếu web/ chưa có, dùng toolkit/Initialize-Web.ps1; không overwrite app hiện hữu.
Thiết lập lint/typecheck/test:unit/test:e2e/build và lockfile.
Dùng tokens Blue Elegance; envelope skip/reduced motion, countdown đúng Việt Nam.
Ảnh/tiểu sử thiếu dùng fixture có nhãn, không báo đã lưu khi backend chưa có.
Đọc ui-design, scroll-storytelling và web-3d-scenes khi phase cần.
Hover CSS chỉ pointer fine; một scene R3F lazy-load có poster đến first-ready-frame.
Touch/keyboard/reduced motion/WebGL lỗi vẫn dùng gallery/RSVP được.
Không copy dữ liệu cá nhân/ảnh/QR/SQLite backend từ Vũ.
Chạy checks phù hợp, ghi file/lệnh/kết quả thật trong STATUS.md.
~~~

## Supabase và API

~~~text
Đọc docs/03-ARCHITECTURE.md, docs/04-DATABASE.md, docs/05-SUPABASE-MCP.md.
Làm T06–T11 trên DEV project đã xác định, discover MCP tool thật và đọc ledger trước.
Viết SQL timestamped ở supabase/migrations/ trước khi apply, giữ RLS/grants cùng schema.
Xây constraints, admin UUID membership, Auth/Storage policies, intake transaction,
idempotency và quota persistent. Không dùng process memory hoặc SQLite.
Route Handlers rsvps/wishes trong web/src/app/api/, server-only Supabase secret client.
privateMessage không public, publicWish opt-in và pending trước admin approve.
Không public signup admin; authenticated chưa đủ quyền.
Test qua anon/user thường/admin/server, gồm retry/race/rollback.
Nếu MCP chưa kết nối, chuẩn bị SQL/test và báo đúng blocker, không báo đã có DB.
Không ghi secret vào chat/Git/log.
~~~

## Deploy khi được giao

~~~text
Đọc docs/06-DEPLOY-VERCEL.md và docs/08-ACCEPTANCE.md.
Hoàn thiện task release, chạy lint/typecheck/unit/build/E2E và kiểm RLS/motion fallback.
Vercel Root Directory web/, Next.js preset; preview dùng Supabase dev.
Kiểm route admin/API, OG HTML, ảnh/nhạc, QR/Maps thật, ICS không bịa giờ kết thúc.
Chuẩn bị release reviewable với commit/migration/check results rồi deploy trong quyền được giao.
Ghi URL thật, commit, migration và smoke test; không báo deploy khi chỉ build local.
~~~

## Tiếp tục chat mới

~~~text
Tiếp tục dự án Graduation-Tin tại D:\backup\Graduation\Graduation-Tin.
Đọc AGENTS.md, STATUS.md, BACKLOG.md và CONTINUE.md nếu có.
Mục tiêu: thiệp Nguyễn Trọng Tín theo Blue Elegance; cấu trúc/features repo mẫu,
hover/3D, Next.js + Supabase + Vercel.
Kiểm tra Git/file/quota thật, giữ công việc chưa commit. Chọn task chưa xong có đủ phụ thuộc.
Triển khai và kiểm chứng, không làm lại việc đã có bằng chứng; ghi rõ blocker/not-run.
~~~
