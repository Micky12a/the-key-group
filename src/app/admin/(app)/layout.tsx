import { requireStaff } from "@/lib/admin/auth";
import AdminNav from "@/components/admin/AdminNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await requireStaff();
  const { count } = await s.supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new");
  return (
    <div className="lg:pl-60">
      <AdminNav role={s.role} name={s.name ?? s.user.email ?? ""} newLeads={count ?? 0} />
      <main className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
