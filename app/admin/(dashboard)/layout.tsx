import { AdminSidebar } from "@/components/admin/AdminSidebar";

/** 后台内容随时会改，必须每次请求都重新查库，不能静态化 */
export const dynamic = "force-dynamic";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
