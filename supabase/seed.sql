-- Seed nội dung đã xác nhận. KHÔNG seed khách, RSVP, lời chúc hoặc ảnh giả.
-- Event ID cố định để đặt NEXT_PUBLIC_EVENT_ID và EVENT_ID trong env.

insert into public.event_info (
  id,
  singleton_key,
  graduate_name,
  introduction,
  quote,
  starts_at,
  timezone,
  venue_label,
  venue_address,
  rsvp_open,
  max_companions,
  is_published
)
values (
  '0f5a7d2e-3b41-4c8a-9d6e-1a2b3c4d5e6f',
  'main',
  'Nguyễn Trọng Tín',
  'Mỗi chặng đường đều có những bài học và sự đồng hành đáng quý. Mình rất vui được chia sẻ cột mốc này cùng bạn.',
  'Mỗi kết thúc chỉ là khởi đầu của một điều mới.',
  '2026-12-20T08:00:00+07:00',
  'Asia/Ho_Chi_Minh',
  'Trung tâm hội nghị',
  'Quy Nhơn, Bình Định',
  true,
  5,
  true
)
on conflict (singleton_key) do nothing;
