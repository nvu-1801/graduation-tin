-- 05 · Bổ sung quyền cho service_role sau khi revoke grants
-- service_role là key server tin cậy, dùng cho intake RPC/script/admin tooling.
-- Grant tường minh để không phụ thuộc default privileges hoặc role inheritance.

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;

grant usage on schema storage to service_role;
