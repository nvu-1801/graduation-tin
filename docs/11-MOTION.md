# Motion, 3D và hover

Giữ Blue Elegance; hiệu ứng hỗ trợ thiệp/ảnh, không che ngày/CTA hoặc làm khó RSVP.

| Vị trí | Hiệu ứng |
| --- | --- |
| Envelope Hero | Click/Enter/Space mở; nắp perspective; text chrome fade; card trồi lên, không đè tên/ngày |
| Event ticket/ảnh chủ đạo | Pointer-follow tilt + shadow/glare nhẹ |
| Gallery | Tilt desktop, tap/click mở lightbox |
| Photo story | Một scene postcard 3D, góc đổi theo scroll; enhancement có poster |
| Section reveal | Opacity/translate ngắn, stagger chọn lọc |
| CTA | Hover/focus/press feedback |
| Form/admin | Chuyển trạng thái ngắn, không tilt form/bảng |

## TiltCard contract

Chạy khi (hover:hover) và (pointer:fine) và không reduced motion.
Perspective ~1100px, rotateX/Y tối đa ±6°, translateY khoảng -5px; ticket lớn dùng ±3°.
Hover thêm shadow mềm và scale ảnh nhẹ; không đổi layout. Tâm card góc 0; clamp; pointerleave/pointercancel/blur/unmount reset.
Pointer event + CSS variables; RAF nếu cần, không set React state mỗi pixel.
Outer wrapper hover, inner wrapper tilt, scroll reveal ở wrapper khác: không tranh ghi transform.
Glare pointer-events:none, không làm chữ thiếu tương phản.
Card có hành động là button/link có accessible name; focus rõ, không giấu thông tin sau hover.
Touch giữ card tĩnh và tap/lightbox bình thường; không bắt nghiêng điện thoại.
Reduced motion bỏ tilt/pan, vẫn có đổi viền/focus.
Không RAF vô hạn khi đứng yên hoặc tab ẩn.

## Photo scene

Tham khảo PhotoStage/GraduationPhotoScene theo docs/10-REFERENCE-REUSE.md.
HTML/poster hiển thị đến khi texture và frame đầu đúng, không xóa chỉ vì module import xong.
Lazy-load gần viewport, reserve chiều cao; tên/ngày/CTA nằm trong HTML semantic.
Một camera writer, một normalized scroll progress; refresh/restore/deep-link đúng.
DPR mobile đề xuất <=1.5; demand frame khi phù hợp, pause offscreen/tab ẩn.
Reduced motion/WebGL tắt/context lost/load lỗi => poster vẫn đủ nội dung.
Dispose texture/geometry/material; cleanup trigger/listener/RAF khi unmount.
Không hardcode vu-9516/vu-9505: texture là ảnh Tín.
Nền ivory, khung champagne/blue, màu ảnh tự nhiên.

## Ngân sách và QA

CSS 3D đủ cho hover/envelope; Three/R3F chỉ tải chunk scene, không chặn Hero/RSVP.
Không dùng GSAP và thư viện motion khác cho cùng một công việc.
Đo trên điện thoại thật; không báo 60fps nếu chưa đo.

- [ ] Click không lệch khi hover; reset đúng khi rời/cancel.
- [x] Envelope: click/Enter/Space mở, text fade, card không đè tiêu đề; ảnh `desktop-envelope-opening.png`.
- [x] Hero/ticket hover 3D: `desktop-hero-hover.png`, `desktop-event-hover.png`; transform matrix3d có rotate/lift.
- [x] Mobile: tắt tilt, ẩn dock, form 1 cột; ảnh `mobile-full.png`, `mobile-rsvp.png`.
- [ ] Touch/coarse pointer không tilt, tap và keyboard đủ chức năng.
- [ ] Đổi reduced motion lúc đang mở được.
- [ ] Tắt WebGL/context loss/texture lỗi vẫn hiện poster.
- [ ] Scroll xuôi/ngược, resize, back/forward không mất ảnh.
- [ ] Unmount/tab hidden không leak trigger/listener/GPU.
- [ ] Không canvas đen, hydration mismatch, CLS hoặc dock che bàn phím/form.
