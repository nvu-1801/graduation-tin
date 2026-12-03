# Schema và quyền Supabase

**Đã áp dụng 5 migration + seed** trên project `iruayxmbfxyvtvaainvc` (03/12/2026). Một sự kiện, một chủ website.
UUID cho ID, timestamptz cho thời điểm, updated_at do server/trigger quản lý.

## Bảng

| Bảng | Trường/ràng buộc |
| --- | --- |
| public.event_info | id, singleton_key unique, graduate_name, university/major/introduction/quote/portrait_path nullable, starts_at, timezone, venue_label, venue_address/maps_url nullable, rsvp_open, max_companions 0–20, is_published, updated_at |
| public.journey | id, event_id FK, year_label, title, description, image_path nullable, display_order, is_published |
| public.gallery | id, event_id FK, storage_path, alt_text, caption nullable, width, height, display_order, is_published |
| public.rsvps | id, event_id FK, guest_name, attendance attending/declined, accompanying_guests, private_message nullable, wish_id nullable FK, created_at, updated_at |
| public.wishes | id, event_id FK, display_name, body, consent_to_publish, approval_status pending/approved/rejected, created_at |
| private.admin_members | user_id PK FK auth.users, created_at |
| private.submissions | event_id, kind rsvp/wish, client_submission_id, payload_hash, created_at; unique(event_id,kind,client_submission_id) |
| private.intake_limits | source_hash, bucket_start, counter; unique(source_hash,bucket_start) |

EVENT_ID server và NEXT_PUBLIC_EVENT_ID phải cùng event; không query “dòng đầu tiên” không điều kiện.
starts_at = **2026-12-20T08:00:00+07:00**, UTC **2026-12-20T01:00:00Z**; timezone Asia/Ho_Chi_Minh.
venue_label = Trung tâm hội nghị; địa chỉ/Maps/trường/ngành null. Không seed giờ kết thúc.
max_companions=5 là mặc định đề xuất cần xác nhận.
Không cần guests table khi chưa có danh sách định danh; không thu email/điện thoại nếu không cần.

## Constraints và atomicity

Tên/displayName 2–80, privateMessage/body <=500; body không rỗng. CHECK status/count và declined=>0.
Giới hạn động max_companions/rsvp_open kiểm tra cả API và DB function/trigger.
FK đầy đủ, không cascade xóa cả sự kiện từ UI sửa nội dung.
Index rsvps(event_id,created_at), rsvps(event_id,attendance), wishes(event_id,status,created_at), gallery/journey(event_id,display_order).

Transaction: kiểm receipt → event/quota → pending wish nếu có → RSVP → receipt.
Cùng ID/payload trả kết quả idempotent; khác payload 409, không ghi đè hoặc trả dữ liệu cũ.
Unique constraint/locking bảo vệ concurrent requests; không dùng tên khách làm unique key.
Receipt không cho quyền đọc/sửa RSVP. Retention receipt phải đủ cho retry, không dọn tùy tiện.
wishes chỉ chứa dữ liệu có thể public; liên kết wish_id nằm ở rsvps riêng tư.

## Ma trận RLS

| Dữ liệu | anon / user thường | Admin UUID được cấp |
| --- | --- | --- |
| event_info published | SELECT | Đọc/thêm/sửa |
| journey/gallery published + event published | SELECT | CRUD |
| wishes approved + consent + event published | SELECT | Đọc/duyệt/reject/xóa |
| wishes pending/rejected | Không đọc/ghi | Đọc/duyệt |
| rsvps | Không đọc/ghi | Đọc/sửa/xóa theo UI có xác nhận |
| private tables | Không truy cập browser | Không sửa membership qua public UI |

Bật RLS mọi bảng public và revoke grants không dùng. Policies public SELECT tách admin policies.
Authenticated không đồng nghĩa admin; membership UUID cấp bằng thao tác quản trị tin cậy, không từ user_metadata/email form.
private schema ngoài exposed schemas; helper is_admin trả boolean, owner tin cậy, SECURITY DEFINER khi cần, search_path cố định và tên schema đầy đủ.
Tránh policy đệ quy trên membership, chỉ grant helper/schema tối thiểu.
Intake RPC có thể đặt trong schema exposed để PostgREST gọi, nhưng REVOKE EXECUTE FROM PUBLIC/anon/authenticated và chỉ GRANT service_role.
Function mặc định có thể EXECUTE cho PUBLIC: revoke trong cùng migration.
Service key bypass RLS; input validation và quyền RPC là ranh giới bắt buộc.

## Storage

Bucket graduation-public chỉ chứa ảnh chủ dự án đồng ý công khai.
Public bucket đọc được bằng URL, RLS không làm ảnh đó riêng tư.
Ảnh draft/private cần bucket private riêng và signed URL cho admin.
storage.objects policies chỉ cho admin upload/update/delete; khách không upload.
MIME JPEG/PNG/WebP/AVIF, giới hạn đề xuất 5MB; không nhận HTML/SVG tùy ý.
Dùng path mới/UUID thay overwrite để tránh cache cũ; cập nhật DB trước khi xóa ảnh tham chiếu cũ.

## Migration order

1. Tables private/public và constraints.
2. Membership/helper + RLS/grants.
3. Intake RPC, receipt/rate limit, index/trigger.
4. Storage policies và seed dev riêng.
Tên thật dùng timestamp CLI; SQL là lịch sử chính, không chỉ thao tác dashboard/MCP.
Kiểm bằng anon/user thường/admin qua Data API. SQL Editor/service_role thành công không chứng minh RLS đúng.
