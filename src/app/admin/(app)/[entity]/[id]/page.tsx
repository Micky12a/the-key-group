import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner, requireStaff } from "@/lib/admin/auth";
import { ENTITIES } from "@/lib/admin/entities";
import EntityForm from "@/components/admin/EntityForm";
import { DeleteButton } from "@/components/admin/RowControls";

export const dynamic = "force-dynamic";

export default async function EntityEdit({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { entity, id } = await params;
  const { saved } = await searchParams;
  const ent = ENTITIES[entity];
  if (!ent) notFound();
  const { supabase } = ent.owner ? await requireOwner() : await requireStaff();
  let row: Record<string, unknown> | null = null;
  if (id !== "new") {
    const { data } = await supabase.from(ent.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  const [{ data: poles }, { data: products }, { data: items }] = await Promise.all([
    ent.fields.some((f) => f.optionsFrom === "poles") ? supabase.from("poles").select("id,name").order("sort") : Promise.resolve({ data: [] as { id: string; name: { fr?: string } }[] }),
    ent.key === "arrivages" ? supabase.from("products").select("id,ref,name").order("ref", { ascending: false }) : Promise.resolve({ data: [] as { id: string; ref: number; name: { fr?: string } }[] }),
    ent.key === "arrivages" && id !== "new" ? supabase.from("lot_items").select("product_id").eq("lot_id", id) : Promise.resolve({ data: [] as { product_id: string }[] }),
  ]);
  const title = id === "new" ? `Nouveau : ${ent.singular}` : String((row as Record<string, any>)?.name?.fr ?? (row as Record<string, any>)?.question?.fr ?? (row as Record<string, any>)?.title?.fr ?? (row as Record<string, any>)?.code ?? (row as Record<string, any>)?.author ?? ent.singular);
  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${ent.key}`} className="text-sm text-muted hover:text-brand-600">&lt; {ent.label}</Link>
      <div className="mb-5 mt-2 flex items-center justify-between gap-3"><h1 className="font-display text-2xl font-bold">{title}</h1>{id !== "new" && <DeleteButton entityKey={ent.key} id={id} />}</div>
      {saved && <p role="status" className="mb-4 border-l-4 border-brand bg-brand-50 p-3 text-sm">Enregistré. Les traductions se mettent à jour en arrière-plan.</p>}
      <EntityForm
        entity={ent} id={id} row={row}
        options={{
          poles: (poles ?? []).map((p) => ({ value: p.id, label: p.name?.fr ?? "" })),
          products: (products ?? []).map((p) => ({ value: p.id, label: `#${p.ref} ${p.name?.fr ?? ""}` })),
          selected: (items ?? []).map((i) => i.product_id),
        }}
      />
    </div>
  );
}
