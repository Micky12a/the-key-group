import { requireOwner } from "@/lib/admin/auth";
import { BLOCKS, BLOCK_LABELS } from "@/lib/admin/entities";
import { saveBlocks } from "@/app/admin/actions";
import FormShell from "@/components/admin/FormShell";
import TrField from "@/components/admin/TrField";
import type { L10n, TrMeta } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TextsPage() {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("content_blocks").select("*");
  const by = new Map((data ?? []).map((r) => [r.key as string, r]));
  return (
    <div className="max-w-3xl">
      <h1 className="mb-2 font-display text-2xl font-bold">Textes et coordonnées</h1>
      <p className="mb-5 text-sm text-muted">Saisissez en français : l’anglais et le chinois se génèrent seuls. Corrigez-les si besoin, ils passent alors en « Relu ».</p>
      <FormShell action={saveBlocks}>
        {BLOCKS.map((k) => (
          <div key={k} className="border border-line bg-white p-5">
            <TrField name={k} label={BLOCK_LABELS[k].label} multiline help={BLOCK_LABELS[k].help} value={by.get(k)?.value as L10n} meta={(by.get(k)?.tr_meta as TrMeta)?.value} target={by.get(k) ? { table: "content_blocks", id: k, field: "value" } : undefined} />
          </div>
        ))}
      </FormShell>
    </div>
  );
}
