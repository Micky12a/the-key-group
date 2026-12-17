import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { StatusButtons } from "@/components/admin/RowControls";
import Icon from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ q?: string; s?: string }> }) {
  const { q = "", s = "" } = await searchParams;
  const { supabase } = await requireStaff();
  let query = supabase.from("products").select("id,ref,name,photos,status,visible,price_fcfa,poles(name)").order("created_at", { ascending: false }).limit(300);
  if (s) query = query.eq("status", s);
  const { data } = await query;
  const needle = q.trim().toLowerCase();
  const rows = (data ?? []).filter((p) => !needle || `${p.name?.fr} ${p.ref}`.toLowerCase().includes(needle));
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Articles</h1>
        <div className="flex gap-2"><Link href="/admin/articles/import" className="btn btn-ghost btn-sm">Importer un CSV</Link><Link href="/admin/articles/new" className="btn btn-primary btn-sm"><Icon name="plus" className="size-4" /> Nouvel article</Link></div>
      </div>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Rechercher un article" className="field max-w-xs" />
        <select name="s" defaultValue={s} className="field w-auto"><option value="">Tous les statuts</option><option value="stock">En stock</option><option value="arrival">En arrivage</option><option value="request">Sur demande</option></select>
        <button className="btn btn-ghost">Filtrer</button>
      </form>
      <ul className="divide-y divide-line border border-line bg-white">
        {rows.length === 0 && <li className="p-6 text-center text-muted">Aucun article. <Link href="/admin/articles/new" className="font-medium text-brand-600">Créer le premier</Link></li>}
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
            <Link href={`/admin/articles/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <span className="size-14 shrink-0 overflow-hidden bg-paper">{/* eslint-disable-next-line @next/next/no-img-element */}{p.photos?.[0] ? <img src={p.photos[0]} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center text-brand/60"><Icon name="camera" /></span>}</span>
              <span className="min-w-0"><span className="block truncate font-medium">{p.name?.fr || "Sans nom"}</span><span className="text-xs text-muted">#{p.ref}{p.price_fcfa ? `, ${p.price_fcfa.toLocaleString("fr-FR")} FCFA` : ", sur devis"}</span></span>
            </Link>
            <StatusButtons id={p.id} status={p.status} visible={p.visible} />
          </li>
        ))}
      </ul>
    </div>
  );
}
