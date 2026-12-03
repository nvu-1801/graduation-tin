# Mapping repo mẫu

## Kết luận

**Cấu trúc/feature theo repo mẫu; UI theo link chat; thêm hover/3D.**
Next.js giúp tái sử dụng pattern component/Route Handler, Supabase thay backend SQLite/Turso.

| Source tại repo graduation mẫu | Áp dụng cho Tín |
| --- | --- |
| src/app/page.tsx, layout.tsx | Tham khảo Server/Client Components, bố cục lại 8 section Blue Elegance |
| src/content/event.ts, copy.ts | Dùng pattern cấu hình, thay toàn bộ dữ kiện/copy cá nhân |
| src/components/PhotoStage.tsx | Tham khảo lazy scene, poster giữ đến ready, error boundary/reduced motion |
| src/components/GraduationPhotoScene.tsx | Tham khảo postcard R3F, camera keyframes, demand render, context-loss fallback |
| src/components/ScrollEffects.tsx | Tham khảo GSAP context/matchMedia, reveal/cleanup; đổi selector |
| vendor/motion-kit/camera.ts, types.ts, MotionPreferences.tsx | Chỉ nhập module cần, giữ nguồn/hash, kiểm dependency |
| src/components/ResponseBook.tsx | Tham khảo loading/error/flow; đổi contract và thêm companions/moderation |
| src/components/AdminPanel.tsx | Tham khảo thao tác, thay auth/data access bằng Supabase |
| BackgroundMusic.tsx | Tham khảo play/pause opt-in; nhạc do chủ dự án cho phép |
| EventActions.tsx, FloatingActions.tsx | Maps/calendar/dock theo dữ liệu Tín; QR link thiệp |
| src/lib/db.ts, api.ts, admin-auth.ts | Viết lại PostgreSQL/Supabase/RLS/Auth, bỏ @libsql và shared password |
| db/migrations/ | Migration mới ở supabase/migrations/, không chạy SQLite SQL trên PostgreSQL |
| tests/ | Tham khảo tình huống, viết assertion cho Tín và DB mới |

## Khác biệt phải giữ

Mẫu cho công khai RSVP theo consent; Tín MVP giữ RSVP riêng tư.
Mẫu hiện auto-approve wish theo consent; Tín pending trước duyệt.
Tín có số người đi cùng; không chỉ copy yes/no.
Không kế thừa trường/địa chỉ/ảnh Vũ dù cùng Quy Nhơn; không copy nhãn “ngày dự kiến/giờ sẽ cập nhật”.
Ngày/giờ Tín đã chốt. QR payment trong mẫu không thành QR thiệp của Tín.
Hover pointer-follow là tính năng bổ sung: chưa thấy handler pointer-follow trong các file đã đọc, không khẳng định có sẵn để chỉ bật cờ.

## Quy trình nhập khi build

Pin commit theo toolkit/source-references.json, chọn file cần, kiểm dependencies.
Tạo skeleton sạch trong web/; không clone toàn bộ repo để đổi tên hàng loạt.
Giữ ghi nguồn/tác giả/điều kiện sử dụng đi kèm; chưa thấy LICENSE cấp repo ở checkout đã đọc, không tự gắn license khác.
Ghi source path/commit/hash cho code nhập, đổi texture/content/imports theo Tín.
Không mang secrets/env/DB thật/ảnh gốc/QR cũ.
Thay API/auth, áp RLS trước ghi public; chạy test của Tín.
Hiện toolkit chỉ đóng kèm ba skill, chưa nhập app/motion source.
