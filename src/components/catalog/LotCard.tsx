import { Link } from "@/i18n/navigation";
import Photo from "@/components/ui/Photo";
import { fmtDate } from "@/lib/format";
import { loc } from "@/lib/loc";
import type { LotVM } from "@/lib/types";

type T = (k: string) => string;

export default function LotCard({ lot, locale, t }: { lot: LotVM; locale: string; t: T }) {
  const cover = lot.photos?.[0] ?? lot.items.find((i) => i.photos?.[0])?.photos[0];
  const arrived = lot.state === "arrived";
  const title = loc(lot.title, locale);
  return (
    <article className="group relative border border-line bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        <Photo src={cover} alt={`${t("lot")} ${lot.code}`} icon="truck" className="transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className={`tag absolute left-2 top-2 ${arrived ? "tag-stock" : "tag-arrival"}`}>{arrived ? t("arrived") : t("route")}</span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-[17px] font-semibold leading-snug">
          <Link href={`/arrivages/${lot.code}`} className="after:absolute after:inset-0 after:content-['']">{t("lot")} {lot.code}{title ? `, ${title}` : ""}</Link>
        </h3>
        <p className="mt-1.5 text-sm text-muted">{lot.arrival_date ? `${arrived ? t("arrived_on") : t("expected")} ${fmtDate(lot.arrival_date, locale)}` : ""}</p>
        <p className="mt-0.5 text-sm text-muted">{lot.items.length} {t("items")}</p>
      </div>
    </article>
  );
}
