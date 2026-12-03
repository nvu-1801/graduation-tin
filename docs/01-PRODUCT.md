# Đặc tả sản phẩm

## Dữ kiện và mặc định

| Mục | Giá trị | Mức xác nhận |
| --- | --- | --- |
| Người tốt nghiệp | Nguyễn Trọng Tín | Master prompt cuối của hội thoại |
| Ngày/giờ | 20/12/2026, 08:00 | Người dùng xác nhận |
| Timezone | Asia/Ho_Chi_Minh, UTC+07:00 | Theo địa điểm và prompt cuối |
| Địa điểm | Trung tâm hội nghị · Quy Nhơn, Bình Định | Chưa định danh trung tâm cụ thể |
| Concept | The Golden Chapter – Blue Elegance | Theo hội thoại |
| Ngôn ngữ | Tiếng Việt chính, nhãn Anh chọn lọc | Đề xuất có thể đổi |
| RSVP | Ai có link tự nhập tên, không cần tài khoản | Theo master prompt |
| Số người đi cùng | 0–5, không gồm người xác nhận | Mặc định đề xuất, cần chủ dự án xác nhận |
| Hạn RSVP | Chưa có | Không tự đặt deadline |

## 8 section

| Section | Nội dung |
| --- | --- |
| Hero / #home | Tên/ngày, phong bì tương tác, CTA mở thiệp; có thể vào nội dung ngay |
| About / #about | Chân dung, tên, trường/ngành nếu có; ẩn trường thông tin trống |
| Event / #event | Ngày/giờ/địa điểm, countdown, Maps khi có URL thật |
| Journey / #journey | Mốc cá nhân thật; không biến năm mẫu 2022–2025 thành tiểu sử |
| Gallery / #gallery | Ảnh admin quản lý, lightbox và hover/ảnh 3D |
| Start / #start | Một mốc duy nhất: 08:00 · 20/12/2026; không dựng lịch trình khác |
| RSVP & Wishes / #rsvp | Xác nhận, lời nhắn riêng và guestbook có consent + kiểm duyệt |
| Thank You / #thanks | Lời cảm ơn, chia sẻ, về đầu trang |

Countdown/calendar/share/QR nằm cạnh Event; guestbook thuộc RSVP.
Journey/gallery trống dùng placeholder có nhãn ở mockup; public ẩn section trống.
Không có dress code, seating/gửi đồ, guest upload shared memories, quà/thanh toán tự thêm.

## Luồng khách

1. Đọc thiệp bằng touch/keyboard, không phải đợi animation; nhạc mặc định tắt.
2. Xem thông tin/ảnh, mở Maps thật, thêm lịch hoặc chia sẻ.
3. Nhập tên 2–80 ký tự, attending/declined và số người đi cùng nguyên trong giới hạn cấu hình.
4. Declined buộc số đi cùng = 0. privateMessage tối đa 500 ký tự, chỉ admin đọc.
5. Gửi publicWish phải chọn riêng consent không tick sẵn, nhập displayName/body.
6. Thành công chỉ sau server commit; lỗi giữ nội dung và submission ID để retry.
7. Có thể gửi wish độc lập, không bắt RSVP hoặc đăng ký.

Chống retry trùng không xác minh danh tính: không ghép người chỉ vì trùng tên.
MVP không cho public sửa phản hồi đã gửi; admin xử lý yêu cầu điều chỉnh.

## Admin

/admin/login dùng Supabase Auth, tài khoản có UUID trong allowlist; không đăng ký admin công khai.
Dashboard: số phản hồi, attending/declined, số người đi cùng; tổng người dự = SUM(1 + accompanying_guests) của attending.
Quản lý RSVP, duyệt/reject wishes, sửa event/graduate/journey và quản lý ảnh.
User authenticated thường không được có quyền admin.
CSV là bổ sung; nếu làm phải chống formula injection và kiểm quyền.

## Sau giờ bắt đầu

Countdown dừng 0, hiện “Đã đến giờ bắt đầu buổi lễ”; không khẳng định đã kết thúc.
Admin quản lý cờ rsvp_open, không tự xóa dữ liệu sau sự kiện.
