import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { VisibleToggle } from "@/components/admin/RowControls";
import Icon from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

export default async function LotsPage() {
  const { supabase } = await requireStaff();
  const [{ data: lots }, { data: items }] = await Promise.all([
    supabase.from("lots").select("id,code,state,arrival_date,visible,title").order("arrival_date", { ascending: false }),
    supabase.from("lot_items").select("lot_id"),
  ]);
  const count = (id: string) => (items ?? []).filter((i) => i.lot_id === id).length;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h1 className="font-display text-2xl font-bold">Arrivages</h1><Link href="/admin/arrivages/new" className="btn btn-primary btn-sm"><Icon name="plus" className="size-4" /> Publier un arrivage</Link></div>
      <ul className="divide-y divide-line border border-line bg-white">
        {(lots ?? []).length === 0 && <li className="p-6 text-center text-muted">Aucun arrivage.</li>}
        {(lots ?? []).map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 p-4">
            <Link href={`/admin/arrivages/${l.id}`} className="min-w-0 flex-1"><span className="block font-medium">Lot {l.code}{l.title?.fr ? `, ${l.title.fr}` : ""}</span>
              <span className="text-sm text-muted">{l.arrival_date ? new Date(l.arrival_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "date à fixer"}, {count(l.id)} articles</span></Link>
            <span className={`tag ${l.state === "arrived" ? "tag-stock" : "tag-arrival"}`}>{l.state === "arrived" ? "Arrivé" : "En route"}</span>
            <VisibleToggle table="lots" id={l.id} visible={l.visible} />
          </li>
        ))}
      </ul>
    </div>
  );
}
