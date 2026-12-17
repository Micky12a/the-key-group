"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";
import ProductCard from "./ProductCard";
import { loc } from "@/lib/loc";
import type { ProductVM, Status } from "@/lib/types";

export type CatPole = { slug: string; icon: string; name: Record<string, string | undefined>; count: number };
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Bloc de filtre : replié par défaut sur mobile (avec le choix en cours), toujours déployé sur ordinateur. */
function FilterGroup({ label, summary, open, onToggle, children }: { label: string; summary: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="md:flex md:items-start md:gap-2">
      <button
        type="button" onClick={onToggle} aria-expanded={open}
        className="flex w-full items-center justify-between py-1 text-left md:pointer-events-none md:w-28 md:shrink-0 md:py-1.5"
      >
        <span className="text-sm font-semibold text-muted">{label}</span>
        <span className="flex items-center gap-1.5 md:hidden">
          {!open && <span className="text-sm font-medium text-brand-600">{summary}</span>}
          <Icon name="down" className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      <div className={`${open ? "flex" : "hidden"} flex-wrap gap-2 pb-1 pt-2 md:flex md:pt-0`}>{children}</div>
    </div>
  );
}

export default function CatalogBrowser({ products, poles, initialPole = "", waNumber, rate }: { products: ProductVM[]; poles: CatPole[]; initialPole?: string; waNumber: string; rate: number }) {
  const t = useTranslations("s");
  const locale = useLocale();
  const [q, setQ] = useState("");
  const [pole, setPole] = useState(initialPole);
  const [status, setStatus] = useState<"" | Status>("");
  const [buy, setBuy] = useState<"" | "retail" | "lot">("");
  // Sur mobile : seul le pôle est déployé au départ.
  const [open, setOpen] = useState({ pole: true, status: false, buy: false });
  const toggle = (k: keyof typeof open) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const list = useMemo(() => {
    const n = norm(q.trim());
    return products.filter((p) => {
      if (pole && p.pole?.slug !== pole) return false;
      if (status && p.status !== status) return false;
      if (buy && p.buy_mode !== "both" && p.buy_mode !== buy) return false;
      if (n && !norm(`${loc(p.name, locale)} ${p.name.fr ?? ""} ${p.ref}`).includes(n)) return false;
      return true;
    });
  }, [products, q, pole, status, buy, locale]);

  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white text-ink hover:border-brand-600 hover:text-brand-600"}`;
  const statusLabel = (s: Status) => t(s === "stock" ? "st_stock" : s === "arrival" ? "st_arr" : "st_req");
  const dirty = q || pole || status || buy;
  return (
    <div>
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label={t("search")} className="field h-12 pl-11" />
      </div>

      <div className="mt-4 space-y-2 border-y border-line py-3 md:space-y-3 md:py-4">
        <FilterGroup label={t("f_pole")} summary={pole ? loc(poles.find((p) => p.slug === pole)?.name, locale) : t("all")} open={open.pole} onToggle={() => toggle("pole")}>
          <button className={chip(!pole)} onClick={() => setPole("")} aria-pressed={!pole}>{t("all")}</button>
          {poles.map((p) => <button key={p.slug} className={chip(pole === p.slug)} onClick={() => setPole(p.slug)} aria-pressed={pole === p.slug}>{loc(p.name, locale)}</button>)}
        </FilterGroup>

        <div className="border-t border-line pt-2 md:border-0 md:pt-0">
          <FilterGroup label={t("f_status")} summary={status ? statusLabel(status) : t("all")} open={open.status} onToggle={() => toggle("status")}>
            <button className={chip(!status)} onClick={() => setStatus("")} aria-pressed={!status}>{t("all")}</button>
            {(["stock", "arrival", "request"] as const).map((s) => <button key={s} className={chip(status === s)} onClick={() => setStatus(s)} aria-pressed={status === s}>{statusLabel(s)}</button>)}
          </FilterGroup>
        </div>

        <div className="border-t border-line pt-2 md:border-0 md:pt-0">
          <FilterGroup label={t("f_buy")} summary={buy === "retail" ? t("buy_retail") : buy === "lot" ? t("buy_lot") : t("all")} open={open.buy} onToggle={() => toggle("buy")}>
            <button className={chip(!buy)} onClick={() => setBuy("")} aria-pressed={!buy}>{t("all")}</button>
            <button className={chip(buy === "retail")} onClick={() => setBuy("retail")} aria-pressed={buy === "retail"}>{t("buy_retail")}</button>
            <button className={chip(buy === "lot")} onClick={() => setBuy("lot")} aria-pressed={buy === "lot"}>{t("buy_lot")}</button>
          </FilterGroup>
        </div>
      </div>

      <div className="mb-4 mt-4 flex items-center justify-between text-sm text-muted" aria-live="polite">
        <span>{t("results", { n: list.length })}</span>
        {dirty && <button className="font-medium text-brand-600 hover:underline" onClick={() => { setQ(""); setPole(""); setStatus(""); setBuy(""); }}>{t("reset")}</button>}
      </div>

      {list.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
          {list.map((p) => <ProductCard key={p.id} p={p} locale={locale} t={t as never} raw={t.raw as never} waNumber={waNumber} rate={rate} />)}
        </div>
      )}

      <div className={`border border-dashed border-brand/50 bg-brand-50 p-6 text-center ${list.length ? "mt-10" : "mt-2"}`}>
        <h2 className="font-display text-xl font-semibold text-deep">{list.length ? t("nf_t") : t("nf")}</h2>
        <p className="mx-auto mt-1.5 max-w-md text-[15px] text-muted">{t("nf_p")}</p>
        <Link href="/sourcing" className="btn btn-primary mt-4">{t("ask")}</Link>
      </div>
    </div>
  );
}