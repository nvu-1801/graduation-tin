import { redirect } from "next/navigation";
import LoginForm from "@/features/admin/LoginForm";
import { getAdminContext } from "@/server/admin-auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Đăng nhập quản trị",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const context = await getAdminContext();

  if (context.user && context.isAdmin) {
    redirect("/admin");
  }

  return <LoginForm notAdmin={Boolean(context.user && !context.isAdmin)} />;
}
