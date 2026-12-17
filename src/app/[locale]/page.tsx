import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroCarousel from "@/components/home/HeroCarousel";
import { BasePreview, FinalCta, LotNews, NoticeTicker, PoleTiles, QuickAccess, Reassurance, Steps, Testimonials } from "@/components/home/HomeSections";
import ProductCard from "@/components/catalog/ProductCard";
import SectionHead from "@/components/ui/SectionHead";
import { getBlocks, getLots, getPoles, getProducts, getSettings, getSlides, getTestimonials } from "@/lib/data";
import { loc } from "@/lib/loc";
import { tpl } from "@/lib/messages";
import { fixedMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return fixedMeta(locale, "accueil", "/");
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "s" });
  const [slides, poles, products, lots, testimonials, blocks, settings] = await Promise.all([
    getSlides(), getPoles(), getProducts(), getLots(), getTestimonials(), getBlocks(), getSettings(),
  ]);
  const visibleLots = lots.filter((l) => l.visible);
  const featured = [...products].sort((a, b) => Number(a.status !== "stock") - Number(b.status !== "stock")).slice(0, 10);
  return (
    <>
      <NoticeTicker lots={visibleLots} locale={locale} t={t} />
      <h1 className="sr-only">{t("h1")}</h1>
      <HeroCarousel
        slides={slides.filter((s) => s.visible).map((s) => ({
          id: s.id, title: loc(s.title, locale), subtitle: loc(s.subtitle, locale),
          cta: loc(s.cta_label, locale) || t("cta1"), href: s.cta_href || "/catalogue", image: s.image,
        }))}
      />
      <QuickAccess t={t} />
      <Reassurance t={t} />
      <PoleTiles poles={poles} products={products} locale={locale} t={t} />
      <LotNews lots={visibleLots} locale={locale} t={t} />
      <section className="wrap mt-14">
        <SectionHead title={t("feat_t")} href="/catalogue" more={t("more")} />
        <p className="-mt-2 mb-5 max-w-2xl text-[15px] text-muted">{t("feat_l")}</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
          {featured.map((p) => <ProductCard key={p.id} p={p} locale={locale} t={t} raw={t.raw} waNumber={settings.whatsapp_benin} rate={settings.rate_cny} />)}
        </div>
      </section>
      <Steps t={t} />
      <BasePreview locale={locale} t={t} text={loc(blocks.about_base, locale)} photo={settings.base_photos?.[0]} number={settings.whatsapp_benin} template={tpl(settings, locale, "msg3", t.raw)} />
      <Testimonials items={testimonials.filter((x) => x.visible)} locale={locale} t={t} />
      <FinalCta t={t} number={settings.whatsapp_benin} locale={locale} />
    </>
  );
}
