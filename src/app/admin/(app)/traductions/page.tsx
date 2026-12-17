import Link from "next/link";
import { requireStaff } from "@/lib/admin/auth";
import { entityByTable } from "@/lib/admin/entities";
import { ReviewedButton } from "@/components/admin/RowControls";
import { TR_TABLES } from "@/lib/translate";
import type { L10n, TrMeta } from "@/lib/types";

export const dynamic = "force-dynamic";
const NAMES: Record<string, string> = { products: "Article", lots: "Arrivage", poles: "Pôle", faqs: "FAQ", testimonials: "Témoignage", slides: "Bannière", content_blocks: "Texte", legal_pages: "Page légale" };

export default async function TranslationsPage() {
  const { supabase } = await requireStaff();
  const todo: { table: string; id: string; title: string; langs: string[]; href: string }[] = [];
  for (const [table, cfg] of Object.entries(TR_TABLES)) {
    const { data } = await supabase.from(table).select("*").limit(500);
    for (const r of (data ?? []) as Record<string, any>[]) {
      const meta = (r.tr_meta ?? {}) as TrMeta;
      const pending = new Set<string>();
      for (const f of cfg.fields) {
        const v = (r[f] ?? {}) as L10n;
        if (!v.fr) continue;
        for (const l of ["en", "zh"] as const) { const st = meta[f]?.[l]?.status; if (!v[l] || st !== "reviewed") pending.add(`${l === "zh" ? "中文" : "EN"} ${!v[l] ? "manquant" : st === "stale" ? "à revoir" : "auto"}`); }
      }
      if (!pending.size) continue;
      const id = String(r[cfg.pk]);
      const ent = entityByTable(table);
      todo.push({ table, id, langs: [...pending], title: r.name?.fr || r.question?.fr || r.title?.fr || r.author || r.key || r.slug || id, href: ent ? `/admin/${ent.key}/${id}` : table === "legal_pages" ? "/admin/contenu/legal" : "/admin/contenu/textes" });
    }
  }
  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-bold">Traductions non relues</h1>
      <p className="mb-5 text-sm text-muted">{todo.length} éléments. Ouvrez-en un pour corriger, ou validez-le s’il est correct. Les traductions des articles et arrivages s’affichent tout de suite ; celles des pages légales restent masquées jusqu’à validation.</p>
      <ul className="divide-y divide-line border border-line bg-white">
        {todo.length === 0 && <li className="p-6 text-center text-muted">Tout est relu.</li>}
        {todo.map((t) => (
          <li key={t.table + t.id} className="flex flex-wrap items-center gap-3 p-3.5">
            <div className="min-w-0 flex-1"><Link href={t.href} className="block truncate font-medium hover:text-brand-600">{t.title}</Link><span className="text-xs text-muted">{NAMES[t.table]}, {t.langs.join(", ")}</span></div>
            <ReviewedButton table={t.table} id={t.id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
