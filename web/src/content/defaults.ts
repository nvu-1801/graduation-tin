import type { EventContent } from "./types";

/**
 * Chỉ chứa dữ kiện đã được chủ dự án xác nhận.
 * Không thêm trường/ngành, địa chỉ chi tiết, ảnh hoặc tiểu sử khi chưa có.
 */
export const DEFAULT_EVENT: EventContent = {
  id: null,
  graduateName: "Nguyễn Trọng Tín",
  university: null,
  major: null,
  introduction:
    "Mỗi chặng đường đều có những bài học và sự đồng hành đáng quý. Mình rất vui được chia sẻ cột mốc này cùng bạn.",
  quote: "Mỗi kết thúc chỉ là khởi đầu của một điều mới.",
  portraitUrl: null,
  startsAt: "2026-12-20T08:00:00+07:00",
  timezone: "Asia/Ho_Chi_Minh",
  venueLabel: "Trung tâm hội nghị",
  venueAddress: "Quy Nhơn, Bình Định",
  mapsUrl: null,
  rsvpOpen: true,
  maxCompanions: 5,
  musicUrl: null,
  updatedAt: null,
};

export const DEFAULT_MAX_COMPANIONS = 5;

export const GALLERY_PLACEHOLDERS = [
  {
    key: "portrait",
    title: "Ảnh tốt nghiệp",
    note: "Khung ảnh · cập nhật sau",
    wide: true,
  },
  {
    key: "ceremony",
    title: "Lễ tốt nghiệp",
    note: "Khung ảnh · cập nhật sau",
    wide: false,
  },
  {
    key: "friends",
    title: "Bạn bè & gia đình",
    note: "Khung ảnh · cập nhật sau",
    wide: false,
  },
  {
    key: "moment",
    title: "Khoảnh khắc",
    note: "Khung ảnh · cập nhật sau",
    wide: true,
  },
] as const;
