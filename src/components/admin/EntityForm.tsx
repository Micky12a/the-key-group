"use client";
import { useActionState } from "react";
import { saveEntity, type FormState } from "@/app/admin/actions";
import type { Entity } from "@/lib/admin/entities";
import type { L10n, TrMeta } from "@/lib/types";
import PhotoUploader from "./PhotoUploader";
import TrField from "./TrField";

type Opt = { value: string; label: string };
type Props = { entity: Entity; id: string; row: Record<string, unknown> | null; options: { poles: Opt[]; products: Opt[]; selected: string[] } };

/** Formulaire généré à partir de la configuration de l'entité (articles, arrivages, pôles, FAQ…). */
export default function EntityForm({ entity, id, row, options }: Props) {
  const [state, run, pending] = useActionState(saveEntity.bind(null, entity.key, id), {} as FormState);
  const meta = ((row?.tr_meta as TrMeta) ?? {}) as TrMeta;
  const val = (n: string) => row?.[n];
  return (
    <form action={run} className="pb-24">
      <div className="grid gap-5 sm:grid-cols-2">
        {entity.fields.map((f) => {
          const span = f.half ? "" : "sm:col-span-2";
          const common = { id: `f-${f.name}`, name: f.name, className: "field" };
          return (
            <div key={f.name} className={span}>
              {(f.type === "tr-text" || f.type === "tr-textarea") ? (
                <TrField name={f.name} label={f.label} multiline={f.type === "tr-textarea"} required={f.required} help={f.help}
                  value={val(f.name) as L10n} meta={meta[f.name]} target={id !== "new" ? { table: entity.table, id, field: f.name } : undefined} />
              ) : f.type === "bool" ? (
                <label className="flex items-center gap-2.5 text-[15px] font-medium"><input type="checkbox" name={f.name} defaultChecked={row ? Boolean(val(f.name)) : true} className="size-5 accent-[#17794a]" /> {f.label}</label>
              ) : f.type === "photos" || f.type === "photo" ? (
                <div><span className="label">{f.label}</span><PhotoUploader name={f.name} single={f.type === "photo"} folder={entity.key}
                  initial={f.type === "photo" ? (val(f.name) ? [String(val(f.name))] : []) : ((val(f.name) as string[]) ?? [])} />{f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}</div>
              ) : f.type === "lotitems" ? (
                <fieldset><legend className="label">{f.label}</legend>
                  <div className="max-h-64 divide-y divide-line overflow-y-auto border border-line bg-white">
                    {options.products.length === 0 && <p className="p-3 text-sm text-muted">Aucun article pour le moment.</p>}
                    {options.products.map((p) => (
                      <label key={p.value} className="flex items-center gap-3 px-3 py-2.5 text-sm"><input type="checkbox" name="product_ids" value={p.value} defaultChecked={options.selected.includes(p.value)} className="size-4 accent-[#17794a]" />{p.label}</label>
                    ))}
                  </div></fieldset>
              ) : (
                <div>
                  <label htmlFor={common.id} className="label">{f.label}{f.required && " *"}</label>
                  {f.type === "select" ? (
                    <select {...common} defaultValue={String(val(f.name) ?? (f.options?.[0]?.value ?? ""))}>
                      {f.optionsFrom === "poles" && <option value="">Aucun</option>}
                      {(f.optionsFrom === "poles" ? options.poles : f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea {...common} rows={4} defaultValue={String(val(f.name) ?? "")} />
                  ) : (
                    <input {...common} type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "url" ? "url" : "text"} inputMode={f.type === "number" ? "numeric" : undefined}
                      defaultValue={String(val(f.name) ?? "")} placeholder={f.placeholder} required={f.required} />
                  )}
                  {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button type="submit" disabled={pending} className="btn btn-primary min-w-40">{pending ? "Enregistrement…" : id === "new" ? "Publier" : "Enregistrer"}</button>
          <p role="status" className={`text-sm ${state.error ? "font-medium text-alert" : "text-brand-700"}`}>{state.error ?? state.message}</p>
        </div>
      </div>
    </form>
  );
}
