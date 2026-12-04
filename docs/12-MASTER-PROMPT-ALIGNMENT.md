# Đối chiếu Master Prompt · UI update

Nguồn: chat chia sẻ ngày 03/12/2026
`https://chatgpt.com/share/6b111ec2-70f0-83ec-8807-4f0ba8f05137`
Brief: **The Golden Chapter – Blue Elegance**, Master Prompt cho website thiệp mời tốt nghiệp cá nhân.

Tài liệu này ghi phần đã khớp, phần lệch và phạm vi cập nhật UI. Không thay đổi dữ kiện:
Nguyễn Trọng Tín · 20/12/2026 · 08:00 · Trung tâm hội nghị · Quy Nhơn, Bình Định.
Không bịa tên trung tâm, địa chỉ, Maps, trường, ngành, lịch trình hay ảnh chân dung.

## Đã khớp brief

- 8 section: Hero/Invitation, About, Event, Journey, Gallery, Schedule/Start, RSVP & Wishes, Thank You.
- Palette Ivory `#F7F3EA`, Champagne `#D8C39A`, Soft Blue `#9BB9D3`, Dusty Blue `#54799B`, Navy `#263D56`, White.
- Playfair Display + Inter; envelope mở, countdown, lightbox, RSVP, guestbook có duyệt, ICS, share, QR, Maps có điều kiện, responsive.
- Admin: RSVP/stats, duyệt lời chúc, sửa nội dung, ảnh, hành trình; Supabase Auth + RLS.
- Không dress code, seating, shared memories hay lịch trình giả.

## Khoảng lệch cần cập nhật

| Hạng mục | Brief | Hiện tại | Cập nhật |
| --- | --- | --- | --- |
| Hero | Label “You are warmly invited”, title “A New Chapter Begins”, subtitle “Graduation Celebration” | Tên là title lớn, kicker “The Graduation Invitation” | Thêm label/subtitle editorial, giữ tên là điểm nhấn |
| Typography | Cormorant Garamond cho quote/caption | Chỉ Playfair + Inter | Thêm Cormorant Garamond self-host |
| About | Heading “A Journey Worth Celebrating”, name, school/major, Class of 2026, quote | Chỉ eyebrow + tên | Thêm heading, class year, quote mặc định có thể sửa |
| Event | Heading “Join Me for the Celebration”, card ngày/giờ/địa điểm | Ticket hiện tại | Tinh chỉnh label/heading, giữ ticket |
| Thank You | Nền navy, chữ champagne/ivory, lời cảm ơn + chữ ký | Nền ivory, chữ navy | Đổi thành band navy full-bleed |
| Navigation | Compact mobile, active-section indicator | Ẩn nav mobile, không active | Thêm menu mobile + active state |
| Texture | Giấy ivory tinh tế | Gradient nhẹ | Thêm noise/paper texture rất nhẹ |
| Hero art | Ảnh decorative stationery, không người | CSS monogram | Thêm ảnh still-life generated, fallback CSS |
| Section labels | Editorial, có nhịp | Đã có eyebrow | Chuẩn hoá label Anh – Việt |

## Quyết định giữ nguyên

- **Next.js App Router** thay vì Vite/Tailwind/Framer Motion trong brief: repo đã chốt Next.js + Supabase + Vercel; không đổi framework.
- **Không dùng ảnh stock/người thật**: hero chỉ dùng still-life stationery generated; portrait/gallery vẫn là khung chờ ảnh thật.
- **Không seed journey 2022–2026**: brief ghi rõ đây là gợi ý, không phải lịch sử thật. Section tự ẩn.
- **RSVP mặc định 5 người đi cùng**, admin chỉnh được.
- **Không thêm dress code / seating / shared memories / lịch trình chi tiết**.

## Checklist triển khai

- [x] Thêm Cormorant Garamond (woff2 self-host) + token `--font-quote`.
- [x] Hero: label “You are warmly invited”, subtitle “Graduation Celebration · Class of 2026”, vẫn giữ tên/ngày/địa điểm.
- [x] Hero art: still-life SVG ivory/champagne/blue (generated ảnh bị lỗi credential, dùng SVG gốc), overlay + fallback CSS.
- [x] About: heading, Class of 2026, quote mặc định, placeholder trường/ngành có nhãn.
- [x] Event: label/heading theo brief, giữ countdown/ticket/QR.
- [x] Thank You: band navy, chữ ivory/champagne, chữ ký “With gratitude, Nguyễn Trọng Tín”.
- [x] Header: menu mobile, active section, focus/Escape.
- [x] Paper texture nhẹ, không giảm contrast.
- [x] Build/typecheck/test, screenshot desktop/mobile, deploy.

## Round 2 · Envelope UX (04/12/2026)

Bug từ ảnh review:

- Card `translateY(-34%)` đè lên tên/ngày phía trên.
- Dòng “Trân trọng kính mời” trên card bị mép phong bì che.
- Chỉ nút mới mở được; bấm vào phong bì không có tác dụng.
- Nút “Mở thiệp mời” bị focus ring tối, trông như viền đôi.

Đã sửa:

- Fade kicker/tên/ngày/hint/actions khi `is-opening`; card không còn tranh chữ.
- Nội dung card dồn lên đầu (brand, monogram, note) để nhìn thấy khi trồi lên.
- Thêm blue liner, gold band, hint “Nhấn để mở”, seal có viền champagne.
- Toàn bộ `.envelope-stage` là `role="button"`, click/Enter/Space đều mở; focus ring champagne.
- Giảm translate còn `-31%`, thêm shadow/paper depth; overlay biến mất sau ~950ms.
- Mobile ẩn dòng note trên card để mép V của phong bì không cắt chữ.
- Sau khi mở, focus chuyển vào `#main` (tabIndex -1) để keyboard không bị mất ngữ cảnh.
- Playwright xác nhận click phong bì → overlay count 0.

Ảnh: `docs/mockups/desktop-envelope.png`, `desktop-envelope-opening.png`, `mobile-envelope.png`, `mobile-envelope-opening.png`.

## Round 3 · Soft UI + 3D hover + mobile (04/12/2026)

Mục tiêu: mềm mại hơn, có chiều sâu 3D khi hover, và gọn hơn trên điện thoại.

Đã làm:

- Tokens: shadow mềm hơn, radius card 12–20px, thêm `--shadow-hover`, `--ease-soft`.
- Nền: thêm hai lớp radial blue/champagne rất nhẹ + paper grain; giữ contrast.
- 3D hover:
  - TiltCard: perspective 1100px, tối đa ±6°, lift -5px, glare.
  - Hero postcard, About portrait, gallery: shadow + scale ảnh khi hover.
  - Event ticket: TiltCard riêng ±3°, shadow lớn hơn.
  - Envelope: hover nhấc + rotateX nhẹ.
  - Tất cả hiệu ứng hover nằm trong `(hover:hover) and (pointer:fine)`; touch/reduced-motion tắt.
- Responsive:
  - Ẩn floating dock trên mobile để không che form/nút.
  - Dock desktop chỉ hiện sau khi scroll >220px.
  - Choice RSVP xếp 1 cột ở ≤420px.
  - Giảm padding section/panel/ticket, thu gọn countdown, QR, portrait, gallery ở ≤600px.
  - Giữ scroll-margin cho anchor và focus `#main`.
- QA:
  - Playwright hover hero → `matrix3d` có rotate/lift.
  - Playwright hover ticket → `matrix3d` có rotate/lift.
  - Production: desktop tilt `true`, mobile dock `none`, mobile choice 1 cột, mobile tilt `none`.
  - Ảnh: `desktop-hero-hover.png`, `desktop-event-hover.png`, mobile full/rsvp.

## Ghi chú nội dung

- Quote mặc định: “Mỗi kết thúc chỉ là khởi đầu của một điều mới.” — nội dung gợi ý, admin sửa/xóa được.
- “Class of 2026” là năm tốt nghiệp suy ra từ ngày sự kiện 20/12/2026, không phải tiểu sử.
- Các label tiếng Anh chỉ là nhãn editorial; nội dung chính vẫn tiếng Việt.
