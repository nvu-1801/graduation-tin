# Design system · Blue Elegance

Thiệp giấy sang trọng, ấm áp, cá nhân; typography serif, ảnh có khoảng thở, viền mảnh.
Cấu trúc/tính năng tham khảo repo Vũ nhưng UI theo link chat.

## Màu

| Token | Hex | Vai trò |
| --- | --- | --- |
| ivory | #F7F3EA | Nền chính ~65% |
| champagne | #D8C39A | Viền/trang trí ~10% |
| soft-blue | #9BB9D3 | Mảng phụ |
| dusty-blue | #54799B | Nhấn/icon; cùng soft-blue ~20% |
| navy | #263D56 | Chữ/CTA/footer |
| white | #FFFFFF | Bề mặt ~5% |

Navy/ivory là cặp chữ chính. Gold/soft-blue không dùng chữ nhỏ trên nền trắng.
Đo contrast: chữ thường >=4.5:1, chữ lớn >=3:1. Nếu cần thêm token chức năng tối hơn, ghi rõ và giữ palette trang trí.
CTA navy/trắng; focus rõ và thông báo lỗi không chỉ dựa vào màu.

## Typography và layout

Playfair Display cho heading; Inter cho body. Cormorant Garamond chỉ tùy chọn cho quote.
Kiểm tra glyph tiếng Việt và font fallback. Body 16–18px, line-height 1.6; label >=14px.
Hero clamp(2.5rem,7vw,6rem), không cắt tên có dấu.
Container ~1120px; gutter 20px mobile/32px desktop; section 64px/104px.
Spacing 4/8/12/16/24/32/48/64; radius 4–20px (card lớn 18–20px); hit area >=44×44px.
Shadow mềm, blur lớn, opacity thấp; hover tăng nhẹ depth, không đổi layout.

Hero typography lớn, phong bì tinh tế và tên/ngày rõ.
About hai cột ảnh/chữ, mobile xếp một cột.
Event trình bày ngày/giờ/địa điểm rõ, một CTA RSVP chính.
Gallery editorial có ảnh chủ đạo; form một cột trên mobile; footer navy/ivory.
Không sao chép màu/chân dung/campus/QR của mẫu Vũ.

## Animation

Envelope khoảng 600–900ms, reveal 200–400ms, ưu tiên opacity/transform.
Hover 3D và scene ảnh theo [docs/11-MOTION.md](11-MOTION.md).
Không tilt form/admin, particle liên tục, cuộn bị chiếm quyền hoặc hiệu ứng che thông tin.
Reduced motion bỏ chuyển động lớn, nội dung vẫn truy cập được.
Nhạc chỉ phát sau thao tác bật; không có file thì ẩn control.

## Mockup phải có

Desktop 1440px, mobile 390px, đủ 8 section.
Chi tiết envelope đóng/mở, card thường/hover/touch/fallback và form empty/loading/error/success.
Một màn admin; inventory ảnh có nhãn placeholder.
Review giao diện trước triển khai đầy đủ; lưu kết quả thực tế ở docs/mockups/ khi tạo.
