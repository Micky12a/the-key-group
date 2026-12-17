import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LotCard from "@/components/catalog/LotCard";
import SectionHead from "@/components/ui/SectionHead";
import { getLots } from "@/lib/data";
import { fixedMeta } from "@/lib/seo";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "arrivages", "/arrivages");
}

export default async function ArrivagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, lots] = await Promise.all([getTranslations({ locale, namespace: "s" }), getLots()]);
  const visible = lots.filter((l) => l.visible);
  const enroute = visible.filter((l) => l.state === "enroute").sort((a, b) => (a.arrival_date ?? "9").localeCompare(b.arrival_date ?? "9"));
  const arrived = visible.filter((l) => l.state === "arrived").sort((a, b) => (b.arrival_date ?? "").localeCompare(a.arrival_date ?? ""));
  const block = (title: string, list: typeof visible) => list.length > 0 && (
    <section className="mt-10">
      <SectionHead title={title} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((l) => <LotCard key={l.id} lot={l} locale={locale} t={t} />)}</div>
    </section>
  );
  return (
    <div className="wrap py-8 md:py-10">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("arr_page_t")}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t("arr_l")}</p>
      {!visible.length && <p className="mt-10 text-muted">{t("lot_none")}</p>}
      {block(t("route_t"), enroute)}
      {block(t("done_t"), arrived)}
    </div>
  );
}
