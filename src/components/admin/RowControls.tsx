"use client";
import { useTransition } from "react";
import { deleteEntity, deleteLead, markReviewed, saveLeadNote, setLeadStatus, setProductStatus, setVisible } from "@/app/admin/actions";
import { LEAD_STATUS } from "@/lib/admin/entities";

export function StatusButtons({ id, status, visible }: { id: string; status: string; visible: boolean }) {
  const [pending, start] = useTransition();
  const opts = [["stock", "Stock"], ["arrival", "Arrivage"], ["request", "Demande"]];
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${pending ? "opacity-60" : ""}`}>
      {opts.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={status === v} onClick={() => start(() => setProductStatus(id, v))}
          className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${status === v ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white hover:border-brand-600"}`}>{l}</button>
      ))}
      <button type="button" onClick={() => start(() => setVisible("products", id, !visible))} className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${visible ? "border-line bg-white" : "border-alert bg-alert-50 text-alert"}`}>{visible ? "Visible" : "Masqué"}</button>
    </div>
  );
}

export function VisibleToggle({ table, id, visible }: { table: "products" | "lots"; id: string; visible: boolean }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={pending} onClick={() => start(() => setVisible(table, id, !visible))} className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${visible ? "border-line bg-white" : "border-alert bg-alert-50 text-alert"}`}>{visible ? "Publié" : "Masqué"}</button>;
}

export function DeleteButton({ entityKey, id, label = "Supprimer" }: { entityKey: string; id: string; label?: string }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={pending} className="btn btn-ghost btn-sm text-alert" onClick={() => { if (confirm("Supprimer définitivement ?")) start(() => deleteEntity(entityKey, id)); }}>{label}</button>;
}

export function ReviewedButton({ table, id }: { table: string; id: string }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={pending} onClick={() => start(() => markReviewed(table, id))} className="btn btn-ghost btn-sm">{pending ? "…" : "Marquer tout comme relu"}</button>;
}

export function LeadControls({ id, status, note, owner }: { id: string; status: string; note: string; owner: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className={`space-y-3 ${pending ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap gap-1.5">
        {LEAD_STATUS.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={status === v} onClick={() => start(() => setLeadStatus(id, v))}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${status === v ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white hover:border-brand-600"}`}>{l}</button>
        ))}
      </div>
      <form action={(fd) => start(() => saveLeadNote(id, String(fd.get("note") ?? "")))} className="flex gap-2">
        <textarea name="note" defaultValue={note} rows={2} placeholder="Note interne (non visible par le client)" className="field text-sm" />
        <button className="btn btn-ghost btn-sm self-start">Noter</button>
      </form>
      {owner && <button type="button" className="text-xs text-alert hover:underline" onClick={() => { if (confirm("Supprimer cette demande ?")) start(() => deleteLead(id)); }}>Supprimer la demande</button>}
    </div>
  );
}
