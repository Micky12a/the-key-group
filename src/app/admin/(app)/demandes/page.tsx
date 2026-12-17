import { requireStaff } from "@/lib/admin/auth";
import { LEAD_KIND, LEAD_STATUS } from "@/lib/admin/entities";
import { LeadControls } from "@/components/admin/RowControls";

export const dynamic = "force-dynamic";
const fmt = (d: string) => new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ s?: string; q?: string }> }) {
  const { s = "", q = "" } = await searchParams;
  const { supabase, role } = await requireStaff();
  let query = supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(100);
  if (s) query = query.eq("status", s);
  const { data } = await query;
  const needle = q.trim().toLowerCase();
  const leads = (data ?? []).filter((l) => !needle || [l.code, l.name, l.product, l.whatsapp].join(" ").toLowerCase().includes(needle));
  const signed = new Map<string, string>();
  for (const l of leads) if (l.photo_path) { const r = await supabase.storage.from("requests").createSignedUrl(l.photo_path, 3600); if (r.data) signed.set(l.id, r.data.signedUrl); }
  const label = Object.fromEntries(LEAD_STATUS);
  return (
    <div>
      <h1 className="mb-4 font-display text-2xl font-bold">Demandes</h1>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Dossier, nom, produit, numéro" className="field max-w-xs" />
        <select name="s" defaultValue={s} className="field w-auto"><option value="">Tous les statuts</option>{LEAD_STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="btn btn-ghost">Filtrer</button>
      </form>
      <div className="space-y-3">
        {leads.length === 0 && <p className="border border-line bg-white p-6 text-center text-muted">Aucune demande.</p>}
        {leads.map((l) => (
          <details key={l.id} open={Boolean(q)} className="group border border-line bg-white">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4">
              <span className={`size-2.5 rounded-full ${l.status === "new" ? "bg-alert" : "bg-line"}`} />
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{l.product || l.name || LEAD_KIND[l.kind]}</span><span className="text-xs text-muted">{LEAD_KIND[l.kind]}, {l.code}, {fmt(l.created_at)}{l.lang ? `, ${l.lang.toUpperCase()}` : ""}</span></span>
              <span className="tag tag-plain">{label[l.status]}</span>
            </summary>
            <div className="space-y-4 border-t border-line p-4 text-[15px]">
              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {[["Nom", l.name], ["WhatsApp", l.whatsapp], ["Pays", l.country], ["Quantité", l.quantity], ["Budget", l.budget], ["Référence", l.reference_url]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="break-words">{k === "WhatsApp" ? <a className="font-medium text-brand-600 underline" href={`https://wa.me/${String(v).replace(/\D/g, "")}`}>{v}</a> : k === "Référence" ? <a className="text-brand-600 underline" href={String(v)} target="_blank" rel="noopener noreferrer">{v}</a> : v}</dd></div>
                ))}
              </dl>
              {l.message && <p className="whitespace-pre-line border-l-4 border-line pl-3">{l.message}</p>}
              {signed.get(l.id) && <a href={signed.get(l.id)} target="_blank" rel="noopener noreferrer">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={signed.get(l.id)} alt="Photo jointe" className="max-h-60 border border-line" /></a>}
              <LeadControls id={l.id} status={l.status} note={l.internal_note ?? ""} owner={role === "owner"} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
