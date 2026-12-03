# Acceptance và kiểm thử

Đây là kế hoạch kiểm thử, chưa phải kết quả pass.

## Lệnh cần thiết lập khi có ứng dụng

Từ web/: npm ci, npm run lint, npm run typecheck, npm run test:unit, npm run build, npm run test:e2e.
Scaffold Next.js chưa có đầy đủ scripts; agent phải tạo chúng và ghi test env/base URL.
DB tests chạy dev/local có role thật; không dùng production chứa RSVP làm sandbox.

| Ca | Kết quả cần đạt |
| --- | --- |
| UI 360/390/768/1440px, chữ Việt dài | Không overflow/cắt chữ; focus/hit target rõ |
| Envelope skip, keyboard, reduced motion | Nội dung và RSVP luôn truy cập được |
| Lightbox | Trap focus, Escape đóng, trả focus về ảnh gốc |
| Countdown browser múi giờ khác | Luôn 08:00 Việt Nam; đúng trước/đúng/sau boundary, không âm |
| RSVP attending + 2 companions | Một row, thống kê 3 người |
| Declined + companions >0 / tên thiếu / số âm/lẻ/quá max | API/DB từ chối, không row |
| Double click / timeout rồi retry cùng ID | Một row, receipt idempotent |
| Cùng ID đổi payload | 409, không ghi đè hoặc lộ row cũ |
| Wish lỗi giữa transaction | RSVP/wish/receipt không lưu một phần |
| RSVP đóng | Gửi mới bị chặn; retry receipt theo hợp đồng |
| Private message không opt-in | Không tạo public wish |
| Wish mới/approved/rejected | Pending ẩn, approved+consent hiện, reject ẩn |
| Wish độc lập | Không ép đăng nhập/RSVP |
| Anonymous/user thường SELECT RSVP | Không đọc được |
| Anonymous INSERT/EXECUTE intake RPC trực tiếp | Bị chặn, không bypass API |
| User thường đổi metadata thành admin hoặc gọi mutation | Không được quyền |
| Payload HTML/XSS | Render text, không chạy JS |
| Concurrent/rate limit | Quota atomic, 429/Retry-After đúng |
| JS client/log/API response | Không có server secret hoặc RSVP riêng tư |
| Storage upload guest / MIME sai | Bị chặn |
| Missing Maps/nhạc/ảnh | Empty/hidden state đúng, không dữ liệu bịa |
| ICS import | DTSTART:20261220T010000Z, không DTEND/DURATION giả |
| Share API không có / QR scan | Copy fallback, mở đúng URL thật |
| Refresh admin, API method, DB mất kết nối | Đúng route, JSON/status thật, retry giữ input |
| Bot đọc HTML server | Có title/description/OG absolute URL |
| Preview/prod | Đúng DB/env, preview không ghi DB production |

ICS cần UID ổn định, DTSTAMP, SUMMARY/LOCATION escape/fold đúng RFC. Dùng UTC không cần VTIMEZONE.
Import thử bằng ít nhất một app lịch; không thêm giờ kết thúc chỉ để thỏa thư viện.

## Motion bổ sung

Hover pointer fine mới tilt; pointerleave/cancel reset; touch tap/keyboard không mất chức năng.
Reduced-motion đổi lúc đang mở, WebGL tắt/context lost/texture lỗi đều còn poster.
Scroll xuôi/ngược, deep link, resize, unmount, ẩn/hiện tab không leak RAF/listener/trigger.
Không blank canvas, hydration mismatch hoặc dock che form/bàn phím.
Chi tiết: [docs/11-MOTION.md](11-MOTION.md).

## Hiệu năng và báo cáo

Mục tiêu LCP <=2.5s, CLS <=0.1 trên mobile với điều kiện đo rõ; chưa phải kết quả đạt.
Kiểm trên điện thoại thật và production build; Lighthouse không thay kiểm form/RLS.
Báo mỗi check bằng command/URL, môi trường, pass/fail/not-run, evidence và blocker.
Không báo app build pass khi mới chạy checker tài liệu.

## Kết quả chạy thực tế · 03/12/2026

| Hạng mục | Kết quả | Ghi chú |
| --- | --- | --- |
| Typecheck | PASS (exit 0) | `npm run typecheck` |
| Unit test | PASS 12/12 | countdown/timezone + schema validation |
| Production build | PASS | Next.js 15.5.29, 8 route |
| Trang chủ desktop/mobile | PASS | Ảnh tại docs/mockups |
| Envelope mở/skip | PASS thủ công qua Playwright | Chưa test screen reader thật |
| Countdown boundary | PASS unit test | Chưa test trên Safari/iOS thật |
| ICS | PASS 200 text/calendar | Chưa import thử Google/Apple Calendar |
| QR/OG | PASS 200 PNG | Chưa quét QR bằng điện thoại thật |
| API method/validation | PASS 405/400 | POST hợp lệ trả 503 vì DB chưa có bảng |
| Admin redirect | PASS 307 → login | Chưa test đăng nhập vì chưa có Auth user/DB |
| RLS/role matrix | NOT RUN | Cần apply migration + JWT thật |
| Idempotency/race/rate limit | NOT RUN | SQL đã viết, chưa chạy DB |
| Storage upload | NOT RUN | Cần bucket/migration |
| Lighthouse/mobile thật | NOT RUN | Chưa deploy |
| Vercel preview/production | NOT RUN | Chưa có quyền |

Không tick các ca NOT RUN. Sau khi apply migration, chạy lại các ca DB bằng publishable key/anon và admin JWT, không dùng SQL Editor (quyền postgres bỏ qua RLS).
## Cập nhật sau khi apply DB · 03/12/2026

| Ca | Kết quả | Ghi chú |
| --- | --- | --- |
| Apply 5 migration + seed | PASS | event_info published |
| m_i_admin với admin@gmail.com | PASS (true) | allowlist UUID hoạt động |
| Admin login + dashboard | PASS | h1 Tổng quan, 4 stat cards |
| RSVP local | PASS 201 | row đọc được bằng admin; đã xóa row test |
| RSVP production | PASS 201 | qua https://graduation-tin.vercel.app |
| Anon đọc rsvps | PASS (401) | permission denied đúng |
| Health local + production | PASS | database ok, publishedEvent true |
| Storage bucket | PASS | graduation-public, public, 5MB |
| PGlite SQL suite | PASS | 5 migration, idempotency, rollback, rate limit, RLS |
| Gửi/duyệt wish thật | NOT RUN | dùng Admin → Lời chúc để test |
| Upload ảnh thật | NOT RUN | dùng Admin → Hình ảnh |
| Mobile/Safari thật | NOT RUN | chưa có thiết bị test |