-- Cấp quyền admin cho Auth user đã tạo trong project này.
-- Chạy SAU apply-all.sql (hoặc sau migration security).
-- Không chứa mật khẩu; chỉ ánh xạ email -> UUID trong auth.users.

insert into private.admin_members (user_id)
select u.id
from auth.users u
where lower(u.email) = lower('admin@graduation-tin.vercel.app')
limit 1
on conflict (user_id) do nothing;

-- Nếu muốn cấp cho email khác, dùng:
--   cd web
--   npm run admin:add -- email@example.com
