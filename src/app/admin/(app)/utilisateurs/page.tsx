import { requireOwner } from "@/lib/admin/auth";
import { adminClient } from "@/lib/supabase/admin";
import { NewUserForm, UserRow } from "@/components/admin/UserForms";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const s = await requireOwner();
  let users: { id: string; email: string; name: string; role: string }[] = [];
  let note = "";
  try {
    const db = adminClient();
    const [{ data: profiles }, { data: list }] = await Promise.all([db.from("profiles").select("id,full_name,role"), db.auth.admin.listUsers({ perPage: 200 })]);
    users = (profiles ?? []).map((p) => ({ id: p.id, name: p.full_name ?? "", role: p.role, email: list?.users.find((u) => u.id === p.id)?.email ?? "" }));
  } catch { note = "La clé SUPABASE_SERVICE_ROLE_KEY est nécessaire pour gérer les utilisateurs."; }
  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="font-display text-2xl font-bold">Utilisateurs</h1>
      {note && <p className="border-l-4 border-alert bg-alert-50 p-3 text-sm">{note}</p>}
      <p className="text-sm text-muted">Le propriétaire gère tout. L’employé gère les articles, les arrivages et les demandes.</p>
      <ul className="divide-y divide-line border border-line bg-white">
        {users.map((u) => (<li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{u.name || u.email}</p><p className="text-sm text-muted">{u.email}</p></div><UserRow id={u.id} name={u.name || u.email} role={u.role} self={u.id === s.user.id} /></li>))}
      </ul>
      <section><h2 className="mb-3 font-display text-lg font-semibold">Ajouter un compte</h2><NewUserForm /></section>
    </div>
  );
}
