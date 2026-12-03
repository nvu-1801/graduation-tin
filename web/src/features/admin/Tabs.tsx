import {
  deleteRsvpAction,
  deleteWishAction,
  setWishStatusAction,
  toggleRsvpOpenAction,
} from "@/app/admin/actions";
import {
  PendingWishesList,
  RecentRsvps,
  StatGrid,
  type AdminTab,
} from "@/features/admin/AdminShell";
import { formatAdminDate, type AdminData } from "@/features/admin/data";

export function OverviewTab({ data, eventId }: { data: AdminData; eventId: string | null }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <StatGrid stats={data.stats} />

      <div className="admin-grid admin-grid--2">
        <div className="admin-card">
          <h2>Trạng thái RSVP</h2>
          <p>
            Hiện tại RSVP đang {data.event?.rsvpOpen ? "mở" : "đóng"}. Việc đóng RSVP
            không ẩn lời chúc.
          </p>
          <form action={toggleRsvpOpenAction} className="admin-form admin-form--inline">
            <input type="hidden" name="open" value={data.event?.rsvpOpen ? "false" : "true"} />
            <button className="btn btn--sm" type="submit">
              {data.event?.rsvpOpen ? "Đóng RSVP" : "Mở RSVP"}
            </button>
          </form>
          <p className="admin-help" style={{ marginTop: 10 }}>
            Tổng người dự = số phản hồi “Có” + tổng số người đi cùng.
          </p>
        </div>

        <div className="admin-card">
          <h2>Trạng thái nội dung</h2>
          <p>
            {data.event
              ? `Đã có event_info · ${data.gallery.length} ảnh · ${data.journey.length} mốc hành trình.`
              : "Chưa có event_info. Hãy sang tab Nội dung để tạo bản ghi đầu tiên."}
          </p>
          {eventId ? (
            <p className="admin-help" style={{ marginTop: 10 }}>
              EVENT_ID: <code>{eventId}</code>
            </p>
          ) : null}
          <div className="admin-actions" style={{ marginTop: 14 }}>
            <a className="btn btn--ghost btn--sm" href="/admin?tab=content">
              Sửa nội dung
            </a>
            <a className="btn btn--ghost btn--sm" href="/admin?tab=gallery">
              Quản lý ảnh
            </a>
          </div>
        </div>
      </div>

      <div className="admin-grid admin-grid--2">
        <RecentRsvps data={data} />
        <PendingWishesList data={data} />
      </div>

      <div className="admin-card">
        <h2>Dữ liệu riêng tư</h2>
        <p>
          Lời nhắn riêng và danh sách RSVP chỉ hiển thị cho admin. Không chia sẻ ảnh
          chụp màn hình chứa thông tin khách ra ngoài.
        </p>
      </div>
    </div>
  );
}

export function RsvpTab({ data }: { data: AdminData }) {
  return (
    <div className="admin-card">
      <h2>Danh sách phản hồi</h2>
      <p>
        {data.stats.total} phản hồi · {data.stats.attending} tham dự ·{" "}
        {data.stats.declined} không tham dự · {data.stats.companions} người đi cùng.
      </p>

      {data.rsvps.length === 0 ? (
        <p className="admin-empty">Chưa có phản hồi nào.</p>
      ) : (
        <div className="admin-table-wrap" style={{ marginTop: 16 }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Khách</th>
                <th>Tham dự</th>
                <th>Đi cùng</th>
                <th>Lời nhắn riêng</th>
                <th>Thời gian</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.rsvps.map((rsvp) => (
                <tr key={rsvp.id}>
                  <td>
                    <strong>{rsvp.guestName}</strong>
                  </td>
                  <td>
                    <span className={rsvp.attendance === "attending" ? "chip chip--ok" : "chip chip--muted"}>
                      {rsvp.attendance === "attending" ? "Có" : "Không"}
                    </span>
                  </td>
                  <td>{rsvp.accompanyingGuests}</td>
                  <td style={{ maxWidth: 280 }}>
                    {rsvp.privateMessage ? (
                      <details>
                        <summary style={{ cursor: "pointer", fontSize: 12.5 }}>
                          Xem lời nhắn
                        </summary>
                        <p style={{ marginTop: 6, whiteSpace: "pre-line", fontSize: 13 }}>
                          {rsvp.privateMessage}
                        </p>
                      </details>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="muted">{formatAdminDate(rsvp.createdAt)}</td>
                  <td>
                    <form action={deleteRsvpAction}>
                      <input type="hidden" name="id" value={rsvp.id} />
                      <button className="btn btn--danger btn--sm" type="submit">
                        Xóa
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function WishesTab({ data }: { data: AdminData }) {
  const sorted = [...data.wishes].sort((a, b) => {
    const order = { pending: 0, approved: 1, rejected: 2 } as const;
    return order[a.status] - order[b.status];
  });

  return (
    <div className="admin-card">
      <h2>Kiểm duyệt lời chúc</h2>
      <p>
        Chỉ lời chúc <strong>đã duyệt</strong> và có consent mới hiển thị công khai.
        {data.stats.approvedWishes} đang hiển thị · {data.stats.pendingWishes} chờ duyệt.
      </p>

      {sorted.length === 0 ? (
        <p className="admin-empty">Chưa có lời chúc nào.</p>
      ) : (
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          {sorted.map((wish) => (
            <article
              key={wish.id}
              style={{
                padding: "16px 18px",
                borderRadius: 10,
                border: "1px solid var(--line)",
                background: "rgba(255,255,255,0.8)",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <strong style={{ color: "var(--ink)" }}>{wish.displayName}</strong>
                <span
                  className={
                    wish.status === "approved"
                      ? "chip chip--ok"
                      : wish.status === "rejected"
                        ? "chip chip--error"
                        : "chip chip--warn"
                  }
                >
                  {wish.status === "approved"
                    ? "Đã duyệt"
                    : wish.status === "rejected"
                      ? "Từ chối"
                      : "Chờ duyệt"}
                </span>
                <span className={wish.consent ? "chip chip--muted" : "chip chip--error"}>
                  {wish.consent ? "Có consent" : "Không consent"}
                </span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {formatAdminDate(wish.createdAt)}
                </span>
              </div>
              <p style={{ marginTop: 8, color: "var(--ink-soft)", whiteSpace: "pre-line" }}>
                {wish.body}
              </p>
              <div className="admin-actions" style={{ marginTop: 10 }}>
                {wish.status !== "approved" ? (
                  <form action={setWishStatusAction}>
                    <input type="hidden" name="id" value={wish.id} />
                    <input type="hidden" name="status" value="approved" />
                    <button className="btn btn--sm" type="submit">
                      Duyệt
                    </button>
                  </form>
                ) : null}
                {wish.status !== "rejected" ? (
                  <form action={setWishStatusAction}>
                    <input type="hidden" name="id" value={wish.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button className="btn btn--ghost btn--sm" type="submit">
                      Từ chối
                    </button>
                  </form>
                ) : null}
                <form action={deleteWishAction}>
                  <input type="hidden" name="id" value={wish.id} />
                  <button className="btn btn--danger btn--sm" type="submit">
                    Xóa
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export type { AdminTab };
