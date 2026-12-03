# Skill toolkit

Đã đóng kèm ba gói tại .agents/skills/, lấy từ ui-motion-skills commit 48377973bd111a14f1fd5542bfecea1cf48ba5d1:

- ui-design: hierarchy, màu/chữ, bố cục.
- scroll-storytelling: reveal, sticky, progress, cleanup.
- web-3d-scenes: camera, render, GPU và static fallback.

Mỗi gói có SKILL.md và SHA256 manifest. Không cài dịch vụ hoặc chạy app nguồn.
Mockup dùng ui-design; scroll thêm scroll-storytelling; scene thêm web-3d-scenes.
Hover CSS không cần WebGL. Không nạp tất cả skill vì đã cài sẵn.
Có thể bổ sung backend-workflow/backend-api-contracts/backend-nextjs khi phase backend cần.

Nguồn và commit ở [source-references.json](source-references.json).
Cập nhật từ checkout đã pin, xem diff và installer -WhatIf trước; không ghi đè file đã chỉnh.
Nếu công cụ chưa nhận skill tự động, yêu cầu agent đọc SKILL.md theo đường dẫn.
