import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { LEAD_KIND, LEAD_STATUS } from "@/lib/admin/entities";
import Icon from "@/components/ui/Icon";

export const dynamic = "force-dynamic";
const fmt = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  const { supabase, name } = await requireStaff();
  const [leads, lots, check] = await Promise.all([
    supabase.from("leads").select("id,code,kind,name,product,status,created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("lots").select("id,code,arrival_date,state").eq("state", "enroute").order("arrival_date").limit(4),
    supabase.from("products").select("id,ref,name,photos,visible,status,price_fcfa").or("visible.eq.false,photos.eq.{}").limit(8),
  ]);
  const label = Object.fromEntries(LEAD_STATUS);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Bonjour {name?.split(" ")[0]}</h1>
        {denied && <p className="mt-2 border-l-4 border-alert bg-alert-50 p-3 text-sm">Cette section est réservée au propriétaire.</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/articles/new" className="btn btn-primary h-14 justify-start text-base"><Icon name="plus" /> Nouvel article</Link>
        <Link href="/admin/arrivages/new" className="btn btn-primary h-14 justify-start text-base"><Icon name="truck" /> Publier un arrivage</Link>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-semibold">Demandes récentes</h2><Link href="/admin/demandes" className="text-sm font-medium text-brand-600">Tout voir</Link></div>
        <div className="divide-y divide-line border border-line bg-white">
          {(leads.data ?? []).length === 0 && <p className="p-4 text-sm text-muted">Aucune demande pour le moment.</p>}
          {(leads.data ?? []).map((l) => (
            <Link key={l.id} href={`/admin/demandes?q=${l.code}`} className="flex items-center gap-3 px-4 py-3 hover:bg-paper">
              <span className={`size-2.5 shrink-0 rounded-full ${l.status === "new" ? "bg-alert" : "bg-line"}`} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-medium">{l.product || l.name || LEAD_KIND[l.kind]}</span><span className="text-xs text-muted">{LEAD_KIND[l.kind]}, {l.code}, {fmt(l.created_at)}</span></span>
              <span className="tag tag-plain">{label[l.status]}</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold">Prochains arrivages</h2>
          <div className="divide-y divide-line border border-line bg-white">
            {(lots.data ?? []).length === 0 && <p className="p-4 text-sm text-muted">Aucun lot en route.</p>}
            {(lots.data ?? []).map((l) => <Link key={l.id} href={`/admin/arrivages/${l.id}`} className="flex justify-between px-4 py-3 text-[15px] hover:bg-paper"><span>Lot {l.code}</span><span className="text-muted">{l.arrival_date ? new Date(l.arrival_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "date à fixer"}</span></Link>)}
          </div>
        </section>
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold">Articles à vérifier</h2>
          <div className="divide-y divide-line border border-line bg-white">
            {(check.data ?? []).length === 0 && <p className="p-4 text-sm text-muted">Tout est en ordre.</p>}
            {(check.data ?? []).map((p) => <Link key={p.id} href={`/admin/articles/${p.id}`} className="flex items-center justify-between gap-2 px-4 py-3 text-[15px] hover:bg-paper"><span className="truncate">{p.name?.fr}</span><span className="shrink-0 text-xs text-alert">{!p.visible ? "Masqué" : "Sans photo"}</span></Link>)}
          </div>
        </section>
      </div>
    </div>
  );
}
