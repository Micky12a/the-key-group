import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ProductCard from "@/components/catalog/ProductCard";
import LeadLink from "@/components/forms/LeadLink";
import Photo from "@/components/ui/Photo";
import { WhatsAppIcon } from "@/components/ui/Icon";
import SectionHead from "@/components/ui/SectionHead";
import { Link } from "@/i18n/navigation";
import { getLots, getSettings } from "@/lib/data";
import { daysUntil, fmtDate } from "@/lib/format";
import { loc } from "@/lib/loc";
import { tpl } from "@/lib/messages";
import { alternates } from "@/lib/seo";

export const revalidate = 60;
/** Pages générées à la demande puis mises en cache (ISR). */
export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ locale: string; code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, code } = await params;
  const lot = (await getLots()).find((l) => l.code === code);
  if (!lot) return {};
  const t = await getTranslations({ locale, namespace: "s" });
  return { title: `${t("lot")} ${code}`, description: loc(lot.notes, locale) || t("arr_l"), alternates: alternates(`/arrivages/${code}`, locale) };
}

export default async function LotPage({ params }: Props) {
  const { locale, code } = await params;
  setRequestLocale(locale);
  const [t, lots, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getLots(), getSettings()]);
  const lot = lots.find((l) => l.code === code && l.visible);
  if (!lot) notFound();
  const arrived = lot.state === "arrived";
  const left = lot.reserve_until && !arrived ? daysUntil(lot.reserve_until) : null;
  const isFile = lot.video_url && /\.(mp4|mov|webm)(\?|$)/i.test(lot.video_url);
  const date = lot.arrival_date ? fmtDate(lot.arrival_date, locale) : "";
  return (
    <div className="wrap py-8 md:py-10">
      <nav aria-label="Fil d’Ariane" className="mb-4 text-sm text-muted">
        <Link href="/arrivages" className="hover:text-brand-600">{t("n3")}</Link> &gt; {t("lot")} {lot.code}
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("lot")} {lot.code}{loc(lot.title, locale) ? `, ${loc(lot.title, locale)}` : ""}</h1>
        <span className={`tag ${arrived ? "tag-stock" : "tag-arrival"}`}>{arrived ? t("arrived") : t("route")}</span>
      </div>
      <p className="mt-2 text-[15px] text-muted">{date && `${arrived ? t("arrived_on") : t("expected")} ${date}`}</p>
      {loc(lot.notes, locale) && <p className="mt-3 max-w-2xl text-[15.5px] leading-7">{loc(lot.notes, locale)}</p>}

      {!arrived && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-l-4 border-brand bg-paper p-4">
          {lot.reserve_until && left !== null && left >= 0 && <p className="text-[15px]">{t("reserve_until", { d: fmtDate(lot.reserve_until, locale) })} <span className="tag tag-arrival ml-1">{left === 0 ? "J-0" : t("days_left", { n: left })}</span></p>}
          <LeadLink number={settings.whatsapp_benin} template={tpl(settings, locale, "msg_lot", t.raw)} kind="lot" vars={{ c: lot.code, d: date }} lead={{ product: `${t("lot")} ${lot.code}` }} className="btn btn-primary btn-sm"><WhatsAppIcon className="size-4" /> {t("reserve")}</LeadLink>
        </div>
      )}

      {(lot.photos?.length > 0 || isFile) && (
        <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {isFile && <video src={lot.video_url!} controls preload="metadata" playsInline className="aspect-[4/3] w-full bg-black object-cover sm:col-span-2" />}
          {lot.photos.map((src, i) => <div key={src} className="aspect-[4/3] overflow-hidden bg-paper"><Photo src={src} alt={`${t("lot")} ${lot.code} ${i + 1}`} /></div>)}
        </div>
      )}
      {lot.video_url && !isFile && <p className="mt-3"><a href={lot.video_url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-600 underline underline-offset-2">Video</a></p>}

      <section className="mt-12">
        <SectionHead title={t("lot_items")} />
        {lot.items.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
            {lot.items.map((p) => <ProductCard key={p.id} p={p} locale={locale} t={t} raw={t.raw} waNumber={settings.whatsapp_benin} rate={settings.rate_cny} />)}
          </div>
        ) : <p className="text-muted">{t("lot_none")}</p>}
      </section>
    </div>
  );
}
