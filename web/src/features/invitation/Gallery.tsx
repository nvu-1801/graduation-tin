import GalleryGrid from "@/components/GalleryGrid";
import type { GalleryItem } from "@/content/types";

export default function Gallery({ items }: { items: GalleryItem[] }) {
  return (
    <section id="gallery" className="section">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">Moments to Remember · Thư viện ảnh</p>
          <h2 className="section-title">Những khoảnh khắc được giữ lại</h2>
          <p className="section-lede">
            {items.length > 0
              ? "Chạm vào ảnh để xem lớn hơn. Trên máy tính, ảnh có thể nghiêng nhẹ theo con trỏ."
              : "Các khung ảnh đang chờ được cập nhật từ trang quản trị. Bạn sẽ sớm thấy những khoảnh khắc của ngày đặc biệt này."}
          </p>
        </div>

        <div data-reveal>
          <GalleryGrid items={items} />
        </div>
      </div>
    </section>
  );
}
