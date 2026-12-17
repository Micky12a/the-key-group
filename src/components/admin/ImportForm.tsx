"use client";
import { useState, useTransition } from "react";
import Papa from "papaparse";
import { importProducts, type ImportRow } from "@/app/admin/actions";

const TEMPLATE = "nom,pole,statut,prix,achat,moq,description,visible\nSac à main femme,mode,stock,6500,les deux,,Sac en simili cuir,oui\nTable pliante 180 cm,evenementiel,arrivage,18000,lot,10,,oui\n";

export default function ImportForm() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  function onFile(f: File | undefined) {
    if (!f) return;
    Papa.parse<ImportRow>(f, { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase(), complete: (r) => { setRows(r.data); setMsg(null); } });
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob(["\ufeff" + TEMPLATE], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "modele-articles.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={download} className="btn btn-ghost btn-sm">Télécharger le modèle CSV</button>
        <input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} className="text-sm" />
      </div>
      <p className="text-sm text-muted">Colonnes : nom (obligatoire), pole (identifiant ou nom français), statut (stock, arrivage, demande), prix, achat (détail, lot, les deux), moq, description, visible (oui/non). Les photos s’ajoutent ensuite article par article.</p>
      {rows.length > 0 && (
        <>
          <div className="max-h-80 overflow-auto border border-line bg-white">
            <table className="w-full text-left text-sm"><thead className="sticky top-0 bg-paper"><tr>{["nom", "pole", "statut", "prix", "achat", "moq"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{rows.slice(0, 100).map((r, i) => <tr key={i}><td className="px-3 py-1.5">{r.nom}</td><td className="px-3">{r.pole}</td><td className="px-3">{r.statut}</td><td className="px-3">{r.prix}</td><td className="px-3">{r.achat}</td><td className="px-3">{r.moq}</td></tr>)}</tbody></table>
          </div>
          <button type="button" disabled={pending} className="btn btn-primary" onClick={() => start(async () => { const r = await importProducts(rows); setMsg({ ok: !!r.ok, text: r.error ?? r.message ?? "" }); if (r.ok) setRows([]); })}>{pending ? "Import…" : `Importer ${rows.length} lignes`}</button>
        </>
      )}
      {msg && <p role="status" className={msg.ok ? "text-brand-700" : "text-alert"}>{msg.text}</p>}
    </div>
  );
}
