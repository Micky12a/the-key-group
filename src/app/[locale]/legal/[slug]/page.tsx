import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CookiePrefsButton from "@/components/layout/CookiePrefsButton";
import RichText from "@/components/ui/RichText";
import { getLegal, legalSlugs } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { alternates } from "@/lib/seo";

export const revalidate = 60;
/** Pages générées à la demande puis mises en cache (ISR). */
export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = await getLegal(slug, locale);
  return page ? { title: page.title, alternates: alternates(`/legal/${slug}`, locale), robots: { index: true } } : {};
}

export default async function LegalPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  if (!(legalSlugs as readonly string[]).includes(slug)) notFound();
  const [t, page] = await Promise.all([getTranslations({ locale, namespace: "s" }), getLegal(slug, locale)]);
  if (!page) notFound();
  return (
    <div className="wrap py-8 md:py-12">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{page.title}</h1>
      <p className="mt-2 text-sm text-muted">{t("lg_updated")} : {fmtDate(page.updated_at, locale)}</p>
      {page.untranslated && <p className="mt-4 max-w-[68ch] border-l-4 border-alert bg-alert-50 p-3 text-sm">{t("lg_review")}</p>}
      <div className="mt-6"><RichText text={page.body} /></div>
      {slug === "cookies" && <div className="mt-8"><CookiePrefsButton /></div>}
    </div>
  );
}
