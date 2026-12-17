import { Link } from "@/i18n/navigation";
import { WhatsAppIcon } from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import StatusTag, { statusKey } from "@/components/ui/StatusTag";
import { fmtDate, isRecent, priceLabel, productPath } from "@/lib/format";
import { loc } from "@/lib/loc";
import type { ProductVM } from "@/lib/types";
import { fill, waLink } from "@/lib/whatsapp";

type T = (k: string) => string;
type Raw = (k: string) => unknown;

/** Carte produit dense : photo carrée, statut, nom sur 2 lignes, prix en gras, bouton WhatsApp. */
export default function ProductCard({ p, locale, t, raw, waNumber, rate, template }: { p: ProductVM; locale: string; t: T; raw: Raw; waNumber: string; rate: number; template?: string }) {
  const name = loc(p.name, locale);
  const date = p.status === "arrival" && p.lot?.arrival_date ? fmtDate(p.lot.arrival_date, locale, "short") : undefined;
  const msg = fill(template || (raw("msg_card") as string), { p: name, id: p.ref, s: t(statusKey[p.status]) });
  const fresh = isRecent(p.created_at);
  return (
    <article className="group relative flex flex-col border border-line bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-paper">
        <Photo src={p.photos?.[0]} alt={name} icon={p.pole?.icon} className="transition-transform duration-300 group-hover:scale-[1.03]" />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <StatusTag status={p.status} t={t} date={date} />
        </div>
        {(fresh || p.buy_mode === "lot") && (
          <div className="absolute bottom-2 left-2 flex gap-1">
            {fresh && <span className="tag tag-new">{t("new")}</span>}
            {p.buy_mode === "lot" && <span className="tag tag-plain">{t("lot")}</span>}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14.5px] font-medium leading-[1.3] text-ink">
          <Link href={productPath(p)} className="after:absolute after:inset-0 after:content-['']">{name}</Link>
        </h3>
        <p className="mt-1.5 font-display text-[17px] font-bold text-ink">{priceLabel(p, locale, rate, t)}</p>
        {p.moq && p.moq > 1 && <p className="mt-0.5 text-xs text-muted">{t("moq")} : {p.moq}</p>}
        <a href={waLink(waNumber, msg)} className="btn btn-ghost btn-sm relative z-10 mt-3 w-full gap-1.5 text-brand-600" aria-label={`${t("order")} : ${name}`}>
          <WhatsAppIcon className="size-4" /> WhatsApp
        </a>
      </div>
    </article>
  );
}
