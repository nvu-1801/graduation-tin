# Nội dung và asset

Đã biết: Nguyễn Trọng Tín; 20/12/2026 lúc 08:00; Trung tâm hội nghị · Quy Nhơn, Bình Định; Blue Elegance.
Giữ địa danh theo người dùng; không tự suy ra trung tâm từ website Vũ.

## Cần bổ sung

| Mục | Khi chưa có |
| --- | --- |
| Trường, ngành, khóa học | null, ẩn trên public |
| Chân dung/ảnh tốt nghiệp | Placeholder có nhãn trong mockup; không giả ảnh Tín |
| Tên trung tâm đầy đủ/địa chỉ/Maps | Giữ nhãn đã biết, ẩn nút đường đi đến khi URL thật được xác nhận |
| 3–5 mốc hành trình thật | Danh sách rỗng, không seed năm mẫu thành sự thật |
| Quote/giới thiệu/cảm ơn | Copy đề xuất cần chủ website review |
| Nhạc có quyền sử dụng | Chưa có thì ẩn control |
| Max người đi cùng/hạn RSVP | Mặc định max=5 đề xuất, chưa có deadline |
| Domain/Git/Vercel project | Chưa tạo |
| Supabase dev/prod ref, admin UUID | Chưa cung cấp/kết nối |

Thông tin thiếu không chặn mockup; địa điểm và ảnh cần hoàn thiện trước gửi thiệp rộng rãi.
Không gửi secret qua chat; nhập bằng dashboard/env hỗ trợ.

## Copy đề xuất

Hero: “Một chương mới bắt đầu” · “Trân trọng mời bạn đến dự lễ tốt nghiệp của Nguyễn Trọng Tín”.
CTA: “Mở thiệp mời” · “Xác nhận tham dự”.
Event: “08:00 · 20/12/2026” · “Trung tâm hội nghị · Quy Nhơn, Bình Định”.
About: “Mỗi chặng đường đều có những bài học và sự đồng hành đáng quý. Mình rất vui được chia sẻ cột mốc này cùng bạn.”
RSVP: Họ và tên; Tham dự/Không thể tham dự; Số người đi cùng; Lời nhắn riêng.
Checkbox không chọn sẵn: “Cho phép công khai lời chúc sau khi được duyệt”.
Success: “Mình đã nhận được phản hồi của bạn. Cảm ơn bạn nhé!”
Error: “Chưa gửi được. Thông tin bạn nhập vẫn được giữ để thử lại.”
Guestbook: “Gửi một lời chúc đến Tín”; pending: “Đã nhận lời chúc, đang chờ duyệt.”
Footer: “Cảm ơn bạn đã là một phần trong hành trình của mình. Hẹn gặp bạn trong ngày đặc biệt này.”

## Asset plan

Portrait 1200×1500 (4:5); gallery 1200–1600px cạnh dài; OG 1200×630.
WebP/AVIF ảnh thường khoảng 100–300KB; lazy-load dưới fold, reserve kích thước.
Đồ họa hero là giấy/viền/original illustration, không tạo chân dung giả.
Nhạc load sau thao tác bật, có nguồn/quyền sử dụng.
Ghi source/rights/alt trong manifest thực tế theo toolkit/assets.example.json.
Không hotlink ảnh Etsy/Canva của hội thoại, không copy ảnh Vũ/QR thanh toán/số liên hệ từ repo mẫu.
