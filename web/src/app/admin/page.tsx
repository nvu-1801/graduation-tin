import { redirect } from "next/navigation";
import { signOutAction } from "@/app/admin/actions";
import {
  AdminHeader,
  AdminTabs,
  SetupCard,
  type AdminTab,
} from "@/features/admin/AdminShell";
import { ContentTab } from "@/features/admin/ContentTab";
import { GalleryTab } from "@/features/admin/GalleryTab";
import { JourneyTab } from "@/features/admin/JourneyTab";
import { OverviewTab, RsvpTab, WishesTab } from "@/features/admin/Tabs";
import { loadAdminData } from "@/features/admin/data";
import { getAdminContext } from "@/server/admin-auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quản trị thiệp",
  robots: { index: false, follow: false },
};

const VALID_TABS: AdminTab[] = [
  "overview",
  "rsvps",
  "wishes",
  "content",
  "gallery",
  "journey",
];

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Tổng quan",
    subtitle: "Số liệu RSVP, lời chúc chờ duyệt và trạng thái nội dung.",
  },
  rsvps: {
    title: "Phản hồi RSVP",
    subtitle: "Danh sách riêng tư, chỉ admin đọc được.",
  },
  wishes: {
    title: "Lời chúc",
    subtitle: "Duyệt lời chúc trước khi hiển thị công khai.",
  },
  content: {
    title: "Nội dung sự kiện",
    subtitle: "Thông tin hiển thị trên thiệp và ảnh chân dung.",
  },
  gallery: {
    title: "Hình ảnh",
    subtitle: "Tải lên, thay ảnh và sắp thứ tự thư viện.",
  },
  journey: {
    title: "Hành trình",
    subtitle: "Các mốc cá nhân có thật, tự ẩn nếu chưa publish.",
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function resolveTab(raw: string): AdminTab {
  return (VALID_TABS as string[]).includes(raw) ? (raw as AdminTab) : "overview";
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const context = await getAdminContext();

  if (!context.user) {
    redirect("/admin/login");
  }

  const email = context.user.email ?? context.user.id;
  const tab = resolveTab(pick(params.tab));
  const notice = pick(params.notice);
  const error = pick(params.error);

  if (!context.supabase || context.error) {
    return (
      <>
        <AdminHeader email={email} />
        <main className="admin-main">
          <div className="container">
            <SetupCard message={context.error ?? "Supabase chưa được cấu hình."} />
          </div>
        </main>
      </>
    );
  }

  if (!context.isAdmin) {
    return (
      <>
        <AdminHeader email={email} />
        <main className="admin-main">
          <div className="container">
            <div className="admin-card">
              <h2>Tài khoản chưa có quyền admin</h2>
              <p>
                Bạn đã đăng nhập nhưng UUID tài khoản chưa nằm trong{" "}
                <code>private.admin_members</code>. Hãy chạy lệnh cấp quyền từ máy
                tin cậy:
              </p>
              <p className="admin-note" style={{ marginTop: 12 }}>
                <code>cd web</code> → <code>npm run admin:add -- {email}</code>
              </p>
              <form action={signOutAction} style={{ marginTop: 16 }}>
                <button className="btn btn--ghost btn--sm" type="submit">
                  Đăng xuất
                </button>
              </form>
            </div>
          </div>
        </main>
      </>
    );
  }

  const data = await loadAdminData(context.supabase);
  const meta = TAB_TITLES[tab];

  return (
    <>
      <AdminHeader email={email} />
      <main className="admin-main">
        <div className="container">
          <div className="admin-head">
            <div>
              <h1>{meta.title}</h1>
              <p>{meta.subtitle}</p>
            </div>
            <a className="btn btn--ghost btn--sm" href="/" target="_blank" rel="noreferrer">
              Xem thiệp ↗
            </a>
          </div>

          <AdminTabs active={tab} />

          {notice ? (
            <div className="admin-banner admin-banner--success" role="status">
              {notice}
            </div>
          ) : null}
          {error ? (
            <div className="admin-banner admin-banner--error" role="alert">
              {error}
            </div>
          ) : null}

          {data.error ? <SetupCard message={data.error} /> : null}

          {!data.error ? (
            <>
              {tab === "overview" ? (
                <OverviewTab data={data} eventId={data.event?.id ?? null} />
              ) : null}
              {tab === "rsvps" ? <RsvpTab data={data} /> : null}
              {tab === "wishes" ? <WishesTab data={data} /> : null}
              {tab === "content" ? <ContentTab data={data} /> : null}
              {tab === "gallery" ? <GalleryTab data={data} /> : null}
              {tab === "journey" ? <JourneyTab data={data} /> : null}
            </>
          ) : null}
        </div>
      </main>
    </>
  );
}
