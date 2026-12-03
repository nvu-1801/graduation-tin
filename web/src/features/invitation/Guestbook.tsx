import type { WishItem } from "@/content/types";

function formatWishDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export default function Guestbook({ wishes }: { wishes: WishItem[] }) {
  return (
    <div className="guestbook" data-reveal>
      <div className="guestbook__head">
        <div>
          <p className="eyebrow">Sổ lưu bút</p>
          <h3 style={{ marginTop: 10 }}>Lời chúc đã được duyệt</h3>
        </div>
        <p className="field-hint">
          {wishes.length > 0
            ? `${wishes.length} lời chúc đã được duyệt`
            : "Chưa có lời chúc nào được duyệt"}
        </p>
      </div>

      {wishes.length === 0 ? (
        <p className="empty-note">
          Những lời chúc đầu tiên sẽ xuất hiện ở đây sau khi chủ thiệp duyệt. Bạn có
          thể là người đầu tiên gửi một lời chúc.
        </p>
      ) : (
        <div className="wish-grid">
          {wishes.map((wish) => (
            <article className="wish-card" key={wish.id}>
              <p>{wish.body}</p>
              <footer>
                {wish.displayName}
                {wish.createdAt ? (
                  <span style={{ opacity: 0.6 }}> · {formatWishDate(wish.createdAt)}</span>
                ) : null}
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
