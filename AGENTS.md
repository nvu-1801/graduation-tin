# Hướng dẫn cho coding agent

## Mục tiêu và tài liệu

Làm việc tại `D:\backup\Graduation\Graduation-Tin`. Đọc README.md, PLAN.md, STATUS.md và task đang làm trước khi sửa code.
Tài liệu yêu cầu ở docs/01-PRODUCT.md; API ở docs/03-ARCHITECTURE.md; schema/quyền ở docs/04-DATABASE.md.
Yêu cầu trực tiếp mới nhất của người dùng ưu tiên hơn giả định trong toolkit.

## Cách làm

- Kiểm tra file/Git trước mỗi phase; giữ nguyên công việc có sẵn và thay đổi không liên quan.
- Hoàn thành từng task nhỏ, cập nhật BACKLOG.md và STATUS.md bằng bằng chứng.
- Không tick task chỉ vì đã tạo file; ghi rõ thứ gì chưa chạy hoặc đang mock.
- Tạo mockup desktop/mobile để review trước khi triển khai toàn bộ ứng dụng. Việc review không ngăn chuẩn bị code nền hoặc tài liệu độc lập.
- Next.js App Router/React/TypeScript; Vercel project root dự kiến là web/. Không tự đổi framework vì tiện.
- Tái sử dụng component có sẵn. Tránh thêm dịch vụ hoặc dependency lớn khi chưa cần.
- Chưa có app/package.json thì không báo build/test pass. Thiết lập lệnh kiểm tra cùng phần code có liên quan.
- Chạy kiểm tra phù hợp với thay đổi; không bỏ kiểm tra hoặc làm yếu kiểm tra để có kết quả xanh.
- Chỉ dùng subagent nếu người dùng hoặc hướng dẫn áp dụng yêu cầu.

## Dữ liệu và bảo mật

- Không đoán trường, ngành, lịch sử, ảnh chân dung, địa chỉ, tọa độ hoặc giờ kết thúc.
- Không thêm dress code, seating/gửi đồ, shared memories hoặc lịch trình giả.
- Không ghi secrets vào Git, prompt, log, STATUS.md hay CONTINUE.md.
- Chỉ biến NEXT_PUBLIC_* mới được dùng ở browser và mọi giá trị đó là công khai. Secret Supabase ở server.
- Mọi bảng exposed bật RLS; authenticated không đồng nghĩa admin.
- Admin dựa trên danh sách auth user UUID được cấp qua thao tác quản trị tin cậy; không dựa vào user_metadata hoặc tên/email do form gửi.
- Ghi RSVP/wish từ public qua API xác thực input và hạn chế gửi; không mở anonymous direct INSERT để bỏ qua API.
- Migration SQL là nguồn lịch sử schema; thay đổi qua MCP phải có file tương ứng trong repo và kiểm tra ledger.
- Không chạy reset trên remote. Remote dev đã xác định có thể thao tác trong phạm vi user cho phép; production cần đúng quyền đã được cấp, không tự suy ra từ kế hoạch này.
- Lần làm toolkit hiện tại chưa cấp nhiệm vụ tạo cloud resource, push hoặc deploy thực tế.

## Quota-aware handoff

Theo ưu tiên người dùng: kiểm tra quota tài khoản Codex thật lúc bắt đầu công việc lớn, trước phase lớn và khoảng mỗi 15 phút khi làm lâu. Discover get_usage_limits nếu có; remaining = 100 - usedPercent cho từng primary/secondary window áp dụng.
Không nhầm quota với context, goal budget hoặc credits.

Nếu bất kỳ window nào còn dưới 5%, không bắt đầu việc mới. Chỉ kết thúc thao tác nhỏ đang chạy một cách an toàn, giữ nguyên công việc khác, viết/cập nhật CONTINUE.md ở repo này.
Checkpoint phải có: mục tiêu/ràng buộc, path/repo/branch/commit chính xác (hoặc chưa có Git), file đã sửa, việc xong/chưa xong, lệnh và kết quả thật, blocker, process/session ID còn chạy, bước tiếp theo cụ thể. Không chứa secrets hoặc định danh tài khoản riêng tư.
Báo quota ngắn gọn và prompt tiếp tục tham chiếu CONTINUE.md; không nói vẫn giám sát sau khi chat kết thúc. Không push/merge/deploy, bỏ thay đổi hoặc nới kiểm tra để chạy đua quota.
Tiếp tục khi quota có lại hoặc người dùng rõ ràng yêu cầu dùng phần allowance còn lại.
Nếu tool không có hoặc lỗi: nói không xác minh được quota chính xác, không bịa phần trăm; tiếp tục việc đã được phép nếu không có blocker khác.

## Nguồn tham khảo và motion

Đọc docs/10-REFERENCE-REUSE.md, docs/11-MOTION.md và toolkit/SKILLS.md. Giữ UI Blue Elegance, thay backend mẫu bằng Supabase; không copy dữ liệu cá nhân, ảnh hoặc QR thanh toán của Vũ. Hover chỉ cho pointer phù hợp; mobile/keyboard và WebGL fallback phải hoạt động. Route Handlers và module server-only kiểm quyền thật, không chỉ ẩn UI.
