# Kế hoạch triển khai

> Cập nhật 03/12/2026: app + admin + DB đã chạy thật; RSVP production 201; UI đã cập nhật theo Master Prompt.
> Site: https://graduation-tin.vercel.app. Bằng chứng và việc còn lại ở [STATUS.md](STATUS.md).

## Cách tiếp cận

Dùng cấu trúc/tính năng repo graduation mẫu và skill UI/motion do người dùng cung cấp; giữ UI Blue Elegance trong hội thoại.
Dựng mockup desktop/mobile trước, sau đó hoàn thiện một luồng khách gửi RSVP → admin nhận/duyệt, rồi bổ sung ảnh và motion.

## Phạm vi

- Có: 8 section, mở thiệp, countdown, nhạc tùy chọn, gallery/lightbox, RSVP, guestbook có duyệt, Maps thật, ICS, share và QR link thiệp.
- Có: admin Auth, thống kê, quản lý nội dung/ảnh; Supabase migrations/RLS; hover 3D và một scene ảnh có fallback.
- Ngoài phạm vi: dress code, seating/gửi đồ, shared memories do khách upload, lịch trình ngoài giờ bắt đầu, thanh toán và app mobile riêng.

## Các bước

- [x] **1. Kiểm tra nguồn/nội dung:** đọc docs/10-REFERENCE-REUSE.md; mapping xong; còn thiếu ảnh/trường/ngành/Maps.
- [x] **2. Dựng mockup:** desktop 1440px, mobile 390px; ảnh chụp thật trong `docs/mockups/`.
- [x] **3. Khởi tạo Next.js:** web/, scripts lint/typecheck/unit/build, lockfile; không copy backend SQLite.
- [x] **4. Xây frontend:** tokens, responsive, envelope, countdown, gallery; placeholder có nhãn.
- [x] **5. Xây Supabase:** 5 migration + seed đã apply; RLS/role matrix pass; admin membership hoạt động.
- [x] **6. Nối luồng chính:** Route Handler + RPC + admin; RSVP thật 201 local + production.
- [x] **7. Hoàn thiện:** hover/ICS/share/QR/SEO/UI Master Prompt xong; còn ảnh, Maps, nhạc, photo scene WebGL.
- [~] **8. Kiểm thử:** unit/build/HTTP/DB/RSVP/admin pass; còn mobile thật, wish thật, upload ảnh.
- [x] **9. Deploy:** production https://graduation-tin.vercel.app, auto-deploy từ GitHub.
- [~] **10. Bàn giao:** STATUS/README/BACKLOG/docs/12 đã cập nhật; còn ảnh thật/nội dung.

## Ước lượng một người có AI hỗ trợ

| Phase | Công dự kiến | Đầu ra |
| --- | --- | --- |
| Nội dung + mockup/motion prototype | 0,5–1 ngày | Desktop/mobile review được |
| Frontend + hover/envelope | 1,5–2 ngày | Thiệp responsive chạy fixture |
| Supabase + RSVP/admin | 1,5–2 ngày | Luồng thật, RLS/transaction qua test |
| Photo 3D + QA + deploy | 1,5–3 ngày | Fallback, preview/production đạt |

Tổng khoảng **5–8 ngày làm tập trung**, phụ thuộc nội dung, tài khoản và vòng sửa; không phải cam kết ngày hoàn thành.
Sự kiện 20/12/2026: nên phát hành sớm để khách phản hồi và giữ ít nhất một ngày dự phòng sửa lỗi.

## Khi thiếu thời gian

Ưu tiên thông tin thật, RSVP, guestbook/admin, ảnh và CSS hover 3D.
Scene WebGL nâng cao, nhạc và chỉnh sửa nội dung mở rộng có thể làm sau.
Ẩn section chưa có nội dung thật, không dựng tiểu sử/địa điểm giả; không bỏ RLS hoặc kiểm thử quan trọng.

## Điều kiện ra mắt

Không lộ RSVP, không tự duyệt wish từ client, retry không tạo trùng, đúng múi giờ Việt Nam.
Hover/touch/keyboard và WebGL fallback hoạt động; thông tin địa điểm không bịa.
Mọi kết quả kiểm chứng ghi bằng lệnh/kết quả thật trong STATUS.md.
