import { requireOwner } from "@/lib/admin/auth";
import { saveLegal } from "@/app/admin/actions";
import FormShell from "@/components/admin/FormShell";
import TrField from "@/components/admin/TrField";
import { legalSlugs } from "@/lib/data";
import type { TrMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LegalAdmin() {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("legal_pages").select("*");
  const by = new Map((data ?? []).map((r) => [r.slug as string, r]));
  return (
    <div className="max-w-3xl">
      <h1 className="mb-2 font-display text-2xl font-bold">Pages légales</h1>
      <p className="mb-2 text-sm text-muted">Ces textes sont des brouillons à faire valider par un juriste avant la mise en ligne.</p>
      <p className="mb-5 border-l-4 border-alert bg-alert-50 p-3 text-sm">Sur le site, l’anglais et le chinois ne s’affichent qu’une fois marqués « Relu » (cochez la case après relecture par une personne compétente). Sinon, la version française est montrée.</p>
      <div className="space-y-6">
        {legalSlugs.map((slug) => {
          const r = by.get(slug);
          const meta = (r?.tr_meta ?? {}) as TrMeta;
          return (
            <details key={slug} className="border border-line bg-white">
              <summary className="cursor-pointer px-5 py-3.5 font-display text-lg font-semibold">{r?.title?.fr ?? slug}</summary>
              <div className="border-t border-line p-5">
                <FormShell action={saveLegal}>
                  <input type="hidden" name="slug" value={slug} />
                  <TrField name="title" label="Titre" value={r?.title} meta={meta.title} target={r ? { table: "legal_pages", id: slug, field: "title" } : undefined} />
                  <TrField name="body" label="Contenu" multiline value={r?.body} meta={meta.body} target={r ? { table: "legal_pages", id: slug, field: "body" } : undefined} help="Titre de section : ## Titre. Liste : une ligne par puce commençant par « - »." />
                </FormShell>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
