import Image from "next/image";
import { saveEventAction, uploadPortraitAction } from "@/app/admin/actions";
import { DEFAULT_EVENT } from "@/content/defaults";
import type { AdminData } from "@/features/admin/data";
import { toDateTimeLocal } from "@/features/admin/data";

export function ContentTab({ data }: { data: AdminData }) {
  const event = data.event;
  const source = event
    ? {
        graduateName: event.graduateName,
        university: event.university,
        major: event.major,
        introduction: event.introduction,
        quote: event.quote,
        startsAt: event.startsAt,
        venueLabel: event.venueLabel,
        venueAddress: event.venueAddress,
        mapsUrl: event.mapsUrl,
        maxCompanions: event.maxCompanions,
        rsvpOpen: event.rsvpOpen,
        isPublished: event.isPublished,
      }
    : {
        graduateName: DEFAULT_EVENT.graduateName,
        university: DEFAULT_EVENT.university,
        major: DEFAULT_EVENT.major,
        introduction: DEFAULT_EVENT.introduction,
        quote: DEFAULT_EVENT.quote,
        startsAt: DEFAULT_EVENT.startsAt,
        venueLabel: DEFAULT_EVENT.venueLabel,
        venueAddress: DEFAULT_EVENT.venueAddress,
        mapsUrl: DEFAULT_EVENT.mapsUrl,
        maxCompanions: DEFAULT_EVENT.maxCompanions,
        rsvpOpen: DEFAULT_EVENT.rsvpOpen,
        isPublished: true,
      };

  return (
    <div className="admin-grid admin-grid--sidebar">
      <div style={{ display: "grid", gap: 18 }}>
        <div className="admin-card">
          <h2>{event ? "Thông tin sự kiện" : "Tạo nội dung sự kiện"}</h2>
          <p>
            Các trường để trống sẽ ẩn khỏi thiệp. Không tự thêm trường/ngành hoặc địa
            chỉ khi chưa xác nhận.
          </p>

          <form action={saveEventAction} className="admin-form">
            <div className="admin-field">
              <label htmlFor="graduateName">Tên người tốt nghiệp</label>
              <input
                id="graduateName"
                name="graduateName"
                className="input"
                defaultValue={source.graduateName}
                maxLength={120}
                required
              />
            </div>

            <div className="admin-form__row admin-form__row--2">
              <div className="admin-field">
                <label htmlFor="university">Trường (tùy chọn)</label>
                <input
                  id="university"
                  name="university"
                  className="input"
                  defaultValue={source.university ?? ""}
                  maxLength={160}
                  placeholder="Để trống nếu chưa xác nhận"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="major">Ngành (tùy chọn)</label>
                <input
                  id="major"
                  name="major"
                  className="input"
                  defaultValue={source.major ?? ""}
                  maxLength={160}
                  placeholder="Để trống nếu chưa xác nhận"
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="introduction">Giới thiệu ngắn</label>
              <textarea
                id="introduction"
                name="introduction"
                className="textarea"
                defaultValue={source.introduction ?? ""}
                maxLength={500}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="quote">Câu trích dẫn (tùy chọn)</label>
              <input
                id="quote"
                name="quote"
                className="input"
                defaultValue={source.quote ?? ""}
                maxLength={240}
              />
            </div>

            <div className="admin-form__row admin-form__row--2">
              <div className="admin-field">
                <label htmlFor="startsAt">Bắt đầu (giờ Việt Nam)</label>
                <input
                  id="startsAt"
                  name="startsAt"
                  className="input"
                  type="datetime-local"
                  defaultValue={toDateTimeLocal(source.startsAt)}
                  required
                />
              </div>
              <div className="admin-field">
                <label htmlFor="maxCompanions">Số người đi cùng tối đa</label>
                <input
                  id="maxCompanions"
                  name="maxCompanions"
                  className="input"
                  type="number"
                  min={0}
                  max={20}
                  defaultValue={source.maxCompanions}
                />
              </div>
            </div>

            <div className="admin-form__row admin-form__row--2">
              <div className="admin-field">
                <label htmlFor="venueLabel">Tên địa điểm</label>
                <input
                  id="venueLabel"
                  name="venueLabel"
                  className="input"
                  defaultValue={source.venueLabel}
                  maxLength={160}
                  required
                />
              </div>
              <div className="admin-field">
                <label htmlFor="venueAddress">Địa chỉ</label>
                <input
                  id="venueAddress"
                  name="venueAddress"
                  className="input"
                  defaultValue={source.venueAddress ?? ""}
                  maxLength={240}
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="mapsUrl">Link Google Maps (tùy chọn)</label>
              <input
                id="mapsUrl"
                name="mapsUrl"
                className="input"
                type="url"
                defaultValue={source.mapsUrl ?? ""}
                placeholder="https://maps.app.goo.gl/..."
              />
              <p className="admin-help">
                Chỉ dán link đã xác nhận. Thiệp sẽ ẩn nút “Xem đường đi” nếu trống.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
              <label className="admin-check">
                <input type="checkbox" name="rsvpOpen" defaultChecked={source.rsvpOpen} />
                Mở nhận RSVP
              </label>
              <label className="admin-check">
                <input type="checkbox" name="isPublished" defaultChecked={source.isPublished} />
                Publish thiệp
              </label>
            </div>

            <div>
              <button className="btn" type="submit">
                {event ? "Lưu thay đổi" : "Tạo nội dung"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div style={{ display: "grid", gap: 18 }}>
        <div className="admin-card">
          <h2>Ảnh chân dung</h2>
          <p>Ảnh 4:5, tối đa 5MB. JPEG/PNG/WebP/AVIF.</p>

          <div
            style={{
              position: "relative",
              aspectRatio: "4 / 5",
              marginTop: 14,
              borderRadius: 8,
              overflow: "hidden",
              border: "1px solid var(--line)",
              background: "var(--ivory-deep)",
            }}
          >
            {event?.portraitUrl ? (
              <Image
                src={event.portraitUrl}
                alt="Ảnh chân dung hiện tại"
                fill
                sizes="320px"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeContent: "center",
                  textAlign: "center",
                  color: "var(--ink-muted)",
                  gap: 6,
                  fontSize: 12,
                }}
              >
                <span style={{ fontFamily: "var(--font-display)", fontSize: 34, color: "var(--navy)" }}>
                  T
                </span>
                Chưa có ảnh
              </div>
            )}
          </div>

          <form action={uploadPortraitAction} className="admin-form">
            <div className="admin-field">
              <label htmlFor="portrait">Chọn ảnh mới</label>
              <input
                id="portrait"
                name="portrait"
                className="input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
              />
            </div>
            <button className="btn btn--ghost" type="submit">
              Tải ảnh chân dung
            </button>
          </form>
        </div>

        <div className="admin-note">
          <strong>Bucket:</strong> <code>graduation-public</code>
          <br />
          Ảnh upload sẽ công khai ngay khi đã publish. Chỉ thêm ảnh bạn có quyền sử
          dụng.
        </div>
      </div>
    </div>
  );
}
