import Image from "next/image";
import {
  deleteGalleryAction,
  updateGalleryAction,
  uploadGalleryAction,
} from "@/app/admin/actions";
import type { AdminData } from "@/features/admin/data";

export function GalleryTab({ data }: { data: AdminData }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="admin-card">
        <h2>Thêm ảnh vào thư viện</h2>
        <p>
          Ảnh JPEG/PNG/WebP/AVIF, tối đa 5MB. Ảnh đầu tiên cũng được dùng làm ảnh
          chủ đạo ở đầu thiệp.
        </p>

        <form action={uploadGalleryAction} className="admin-form">
          <div className="admin-form__row admin-form__row--2">
            <div className="admin-field">
              <label htmlFor="image">Tệp ảnh</label>
              <input
                id="image"
                name="image"
                className="input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
              />
            </div>
            <div className="admin-field">
              <label htmlFor="alt">Mô tả ảnh (alt)</label>
              <input
                id="alt"
                name="alt"
                className="input"
                placeholder="Ví dụ: Tín trong lễ tốt nghiệp"
                maxLength={160}
              />
            </div>
          </div>
          <div className="admin-field">
            <label htmlFor="caption">Chú thích (tùy chọn)</label>
            <input id="caption" name="caption" className="input" maxLength={200} />
          </div>
          <div>
            <button className="btn" type="submit" disabled={!data.event}>
              Tải ảnh lên
            </button>
            {!data.event ? (
              <p className="admin-help" style={{ marginTop: 8 }}>
                Hãy tạo nội dung sự kiện trước khi thêm ảnh.
              </p>
            ) : null}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h2>Thư viện hiện tại ({data.gallery.length})</h2>
        <p>Kéo thứ tự bằng “Thứ tự” (số nhỏ hiển thị trước). Bỏ publish để ẩn ảnh.</p>

        {data.gallery.length === 0 ? (
          <p className="admin-empty">
            Chưa có ảnh nào. Thiệp đang hiển thị khung placeholder có nhãn.
          </p>
        ) : (
          <div className="gallery-admin-grid">
            {data.gallery.map((item) => (
              <div className="gallery-admin-card" key={item.id}>
                <div className="gallery-admin-card__image">
                  <Image
                    src={item.url}
                    alt={item.alt || "Ảnh thư viện"}
                    fill
                    sizes="(max-width: 700px) 90vw, 300px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div className="gallery-admin-card__body">
                  <form action={updateGalleryAction} style={{ display: "grid", gap: 8 }}>
                    <input type="hidden" name="id" value={item.id} />
                    <div className="admin-field">
                      <label htmlFor={`alt-${item.id}`}>Alt</label>
                      <input
                        id={`alt-${item.id}`}
                        name="alt"
                        className="input"
                        defaultValue={item.alt}
                        maxLength={160}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`caption-${item.id}`}>Chú thích</label>
                      <input
                        id={`caption-${item.id}`}
                        name="caption"
                        className="input"
                        defaultValue={item.caption ?? ""}
                        maxLength={200}
                      />
                    </div>
                    <div className="admin-form__row admin-form__row--2">
                      <div className="admin-field">
                        <label htmlFor={`order-${item.id}`}>Thứ tự</label>
                        <input
                          id={`order-${item.id}`}
                          name="displayOrder"
                          className="input"
                          type="number"
                          defaultValue={item.displayOrder}
                        />
                      </div>
                      <label className="admin-check" style={{ alignSelf: "end" }}>
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked={item.isPublished}
                        />
                        Công khai
                      </label>
                    </div>
                    <button className="btn btn--ghost btn--sm" type="submit">
                      Lưu thông tin
                    </button>
                  </form>

                  <details>
                    <summary>Xóa ảnh này</summary>
                    <form action={deleteGalleryAction} style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={item.id} />
                      <button className="btn btn--danger btn--sm" type="submit">
                        Xác nhận xóa vĩnh viễn
                      </button>
                    </form>
                  </details>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
