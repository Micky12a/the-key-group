"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { retranslate } from "@/app/admin/actions";
import type { L10n, TrMeta } from "@/lib/types";

type Target = { table: string; id: string; field: string };
const LANGS = [["fr", "Français"], ["en", "English"], ["zh", "中文"]] as const;

function badge(status: string | undefined, has: boolean) {
  if (!has) return ["Manquant", "bg-[#eef2f6] text-slate-tag"];
  if (status === "reviewed") return ["Relu", "bg-brand-50 text-brand-700"];
  if (status === "stale") return ["À revoir", "bg-alert-50 text-alert"];
  return ["Auto", "bg-[#fff7d6] text-[#7a5d00]"];
}

/** Champ à trois onglets FR / EN / 中文. Le français se saisit ; EN et 中文 sont traduits automatiquement et corrigeables. */
export default function TrField({ name, label, multiline, value, meta, target, required, help }: { name: string; label: string; multiline?: boolean; value?: L10n; meta?: TrMeta[string]; target?: Target; required?: boolean; help?: string }) {
  const [tab, setTab] = useState<"fr" | "en" | "zh">("fr");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const router = useRouter();
  const Input = multiline ? "textarea" : "input";
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">{label}{required && " *"}</span>
        <div role="tablist" className="flex gap-1">
          {LANGS.map(([l, n]) => {
            const has = Boolean(value?.[l]);
            const [txt, cls] = l === "fr" ? ["", ""] : badge(meta?.[l as "en"]?.status, has);
            return (
              <button key={l} type="button" role="tab" aria-selected={tab === l} onClick={() => setTab(l)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[13px] font-medium ${tab === l ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"}`}>
                {n}{txt && <span className={`rounded px-1 text-[10.5px] ${tab === l ? "bg-white/20 text-white" : cls}`}>{txt}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {LANGS.map(([l]) => (
        <div key={l} hidden={tab !== l}>
          <Input
            key={`${l}-${value?.[l] ?? ""}`} name={`${name}__${l}`} defaultValue={value?.[l] ?? ""} lang={l === "zh" ? "zh-Hans" : l}
            {...(multiline ? { rows: 4 } : { type: "text" })} className="field"
            placeholder={l === "fr" ? "" : "Laisser vide pour traduction automatique"}
          />
          {l !== "fr" && (
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
              {value?.[l] && meta?.[l]?.status !== "reviewed" && (
                <label className="flex items-center gap-2"><input type="checkbox" name={`${name}__ok_${l}`} className="size-4 accent-[#17794a]" /> Marquer comme relu</label>
              )}
              {target && (
                <button type="button" disabled={pending} className="font-semibold text-brand-600 hover:underline"
                  onClick={() => start(async () => { const r = await retranslate(target.table, target.id, target.field); setMsg(r.error ?? r.message ?? ""); router.refresh(); })}>
                  {pending ? "Traduction…" : "Retraduire"}
                </button>
              )}
              {msg && <span className="text-muted">{msg}</span>}
            </div>
          )}
        </div>
      ))}
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}
    </div>
  );
}
