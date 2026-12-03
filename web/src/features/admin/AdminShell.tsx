import { signOutAction } from "@/app/admin/actions";
import type { AdminData, AdminStats } from "@/features/admin/data";
import { formatAdminDate } from "@/features/admin/data";

const TABS = [
  { key: "overview", label: "Tổng quan" },
  { key: "rsvps", label: "RSVP" },
  { key: "wishes", label: "Lời chúc" },
  { key: "content", label: "Nội dung" },
  { key: "gallery", label: "Hình ảnh" },
  { key: "journey", label: "Hành trình" },
] as const;

export type AdminTab = (typeof TABS)[number]["key"];

export function AdminHeader({ email }: { email: string }) {
  return (
    <header className="admin-topbar">
      <div className="container admin-topbar__inner">
        <div className="admin-brand">
          <span className="monogram__seal" aria-hidden="true" style={{ width: 34, height: 34 }}>
            T
          </span>
          <span>
            Quản trị thiệp
            <small>The Golden Chapter</small>
          </span>
        </div>
        <div className="admin-user">
          <span className="visually-hidden">Đang đăng nhập:</span>
          <span>{email}</span>
          <form action={signOutAction}>
            <button className="btn btn--ghost btn--sm" type="submit">
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

export function AdminTabs({ active }: { active: AdminTab }) {
  return (
    <nav className="admin-tabs" aria-label="Mục quản trị">
      {TABS.map((tab) => (
        <a
          key={tab.key}
          href={`/admin?tab=${tab.key}`}
          className={active === tab.key ? "is-active" : undefined}
          aria-current={active === tab.key ? "page" : undefined}
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}

export function StatGrid({ stats }: { stats: AdminStats }) {
  return (
    <div className="stat-grid">
      <div className="stat stat--accent">
        <span className="stat__value">{stats.headcount}</span>
        <span className="stat__label">Tổng người dự</span>
      </div>
      <div className="stat">
        <span className="stat__value">{stats.attending}</span>
        <span className="stat__label">Phản hồi tham dự</span>
      </div>
      <div className="stat">
        <span className="stat__value">{stats.declined}</span>
        <span className="stat__label">Không tham dự</span>
      </div>
      <div className="stat">
        <span className="stat__value">{stats.pendingWishes}</span>
        <span className="stat__label">Lời chúc chờ duyệt</span>
      </div>
    </div>
  );
}

export function SetupCard({ message }: { message: string }) {
  return (
    <div className="admin-card">
      <h2>Cần hoàn tất kết nối Supabase</h2>
      <p>{message}</p>
      <div className="admin-note" style={{ marginTop: 16 }}>
        <strong>Checklist nhanh</strong>
        <ol style={{ margin: "8px 0 0 18px", padding: 0, display: "grid", gap: 6 }}>
          <li>
            Chạy SQL trong <code>supabase/migrations</code> trên Supabase SQL Editor
            (theo đúng thứ tự file).
          </li>
          <li>
            Kiểm tra <code>SUPABASE_SECRET_KEY</code> còn hiệu lực; key sai sẽ khiến
            API RSVP trả 401/503.
          </li>
          <li>
            Tạo user admin trong Authentication, sau đó chạy{" "}
            <code>npm run admin:add -- email@example.com</code> trong thư mục{" "}
            <code>web/</code>.
          </li>
          <li>
            Đặt <code>NEXT_PUBLIC_EVENT_ID</code> và <code>EVENT_ID</code> trùng ID
            event_info đã seed.
          </li>
        </ol>
      </div>
    </div>
  );
}

export function RecentRsvps({ data }: { data: AdminData }) {
  const recent = data.rsvps.slice(0, 6);
  return (
    <div className="admin-card">
      <h2>Phản hồi mới nhất</h2>
      {recent.length === 0 ? (
        <p className="admin-empty">Chưa có phản hồi nào.</p>
      ) : (
        <div className="admin-table-wrap" style={{ marginTop: 14 }}>
          <table className="admin-table" style={{ minWidth: 520 }}>
            <thead>
              <tr>
                <th>Khách</th>
                <th>Tham dự</th>
                <th>Đi cùng</th>
                <th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((rsvp) => (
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
                  <td className="muted">{formatAdminDate(rsvp.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function PendingWishesList({ data }: { data: AdminData }) {
  const pending = data.wishes.filter((wish) => wish.status === "pending").slice(0, 5);
  return (
    <div className="admin-card">
      <h2>Lời chúc chờ duyệt</h2>
      {pending.length === 0 ? (
        <p className="admin-empty">Không có lời chúc nào đang chờ.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: "14px 0 0", display: "grid", gap: 12 }}>
          {pending.map((wish) => (
            <li
              key={wish.id}
              style={{
                padding: "12px 14px",
                borderRadius: 8,
                border: "1px solid var(--line)",
                background: "#fff",
              }}
            >
              <strong style={{ fontSize: 13 }}>{wish.displayName}</strong>
              <p style={{ marginTop: 4, fontSize: 13.5, color: "var(--ink-soft)", whiteSpace: "pre-line" }}>
                {wish.body}
              </p>
              <a
                href="/admin?tab=wishes"
                className="text-link"
                style={{ fontSize: 12.5, marginTop: 6 }}
              >
                Duyệt trong tab Lời chúc →
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
