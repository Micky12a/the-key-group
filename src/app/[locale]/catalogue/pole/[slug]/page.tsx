import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import { Link } from "@/i18n/navigation";
import { getPoles, getProducts, getSettings, slim } from "@/lib/data";
import { loc } from "@/lib/loc";
import { alternates } from "@/lib/seo";

export const revalidate = 60;
/** Pages générées à la demande puis mises en cache (ISR). */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const pole = (await getPoles()).find((p) => p.slug === slug);
  if (!pole) return {};
  const t = await getTranslations({ locale, namespace: "s" });
  const name = loc(pole.name, locale);
  return { title: `${name} | ${t("n2")}`, description: t("cat_title") + " : " + name, alternates: alternates(`/catalogue/pole/${slug}`, locale) };
}

export default async function PolePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, poles, products, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getPoles(), getProducts(), getSettings()]);
  const pole = poles.find((p) => p.slug === slug);
  if (!pole) notFound();
  return (
    <div className="wrap py-8 md:py-10">
      <nav aria-label="Fil d’Ariane" className="mb-3 text-sm text-muted">
        <Link href="/" className="hover:text-brand-600">{t("n1")}</Link> &gt; <Link href="/catalogue" className="hover:text-brand-600">{t("n2")}</Link>
      </nav>
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{loc(pole.name, locale)}</h1>
      <div className="mt-6">
        <CatalogBrowser
          key={slug}
          products={products.map(slim)} initialPole={slug}
          poles={poles.map((p) => ({ slug: p.slug, icon: p.icon, name: p.name, count: 0 }))}
          waNumber={settings.whatsapp_benin} rate={settings.rate_cny}
        />
      </div>
    </div>
  );
}
