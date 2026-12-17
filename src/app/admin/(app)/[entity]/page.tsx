import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner, requireStaff } from "@/lib/admin/auth";
import { ENTITIES } from "@/lib/admin/entities";
import Icon from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

export default async function EntityList({ params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const ent = ENTITIES[entity];
  if (!ent) notFound();
  const { supabase } = ent.owner ? await requireOwner() : await requireStaff();
  const { data } = await supabase.from(ent.table).select("*").order(ent.order.col, { ascending: ent.order.asc });
  const title = (r: Record<string, any>) => r.name?.fr || r.question?.fr || r.title?.fr || r.author || r.code || "Sans titre";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between"><h1 className="font-display text-2xl font-bold">{ent.label}</h1><Link href={`/admin/${ent.key}/new`} className="btn btn-primary btn-sm"><Icon name="plus" className="size-4" /> Ajouter</Link></div>
      {ent.hint && <p className="mb-4 text-sm text-muted">{ent.hint}</p>}
      <ul className="divide-y divide-line border border-line bg-white">
        {(data ?? []).length === 0 && <li className="p-6 text-center text-muted">Rien pour le moment.</li>}
        {(data ?? []).map((r: Record<string, any>) => (
          <li key={r.id}><Link href={`/admin/${ent.key}/${r.id}`} className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-paper"><span className="truncate font-medium">{title(r)}</span>{r.visible === false && <span className="tag tag-plain">Masqué</span>}</Link></li>
        ))}
      </ul>
    </div>
  );
}
