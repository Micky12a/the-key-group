import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Gallery from "@/components/catalog/Gallery";
import OrderPanel from "@/components/catalog/OrderPanel";
import ProductCard from "@/components/catalog/ProductCard";
import SectionHead from "@/components/ui/SectionHead";
import StatusTag, { statusKey } from "@/components/ui/StatusTag";
import { Link, redirect } from "@/i18n/navigation";
import { getProductByRef, getSettings } from "@/lib/data";
import { fmtDate, parseRef, priceLabel, productPath } from "@/lib/format";
import { loc } from "@/lib/loc";
import { tpl } from "@/lib/messages";
import { alternates, siteUrl } from "@/lib/seo";

export const revalidate = 60;
/** Pages générées à la demande puis mises en cache (ISR). */
export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const { product } = await getProductByRef(parseRef(slug));
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: "s" });
  const name = loc(product.name, locale);
  const desc = loc(product.description, locale) || `${name}. ${t("feat_l")}`;
  return {
    title: name, description: desc.slice(0, 160), alternates: alternates(productPath(product), locale),
    openGraph: { title: name, description: desc.slice(0, 160), images: product.photos?.[0] ? [product.photos[0]] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, { product, all }, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getProductByRef(parseRef(slug)), getSettings()]);
  if (!product) notFound();
  if (`/catalogue/${slug}` !== productPath(product)) redirect({ href: productPath(product), locale });

  const name = loc(product.name, locale);
  const desc = loc(product.description, locale);
  const specs = loc(product.specs, locale).split("\n").map((l) => l.trim()).filter(Boolean);
  const statusLabel = t(statusKey[product.status]);
  const date = product.lot?.arrival_date ? fmtDate(product.lot.arrival_date, locale) : "";
  const similar = [...all.filter((p) => p.id !== product.id && p.pole_id === product.pole_id), ...all.filter((p) => p.id !== product.id && p.pole_id !== product.pole_id)].slice(0, 5);
  const delay = product.status === "stock" ? t("d_stock") : product.status === "arrival" ? `${t("d_arr")} ${date || "…"}` : t("d_req");
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name, sku: String(product.ref), image: product.photos, description: desc || undefined,
    offers: product.price_fcfa ? { "@type": "Offer", priceCurrency: "XOF", price: product.price_fcfa, availability: product.status === "stock" ? "https://schema.org/InStock" : "https://schema.org/PreOrder", url: `${siteUrl}/${locale}${productPath(product)}` } : undefined,
  };

  return (
    <div className="wrap py-8 md:py-10">
      <nav aria-label="Fil d’Ariane" className="mb-5 text-sm text-muted">
        <Link href="/" className="hover:text-brand-600">{t("n1")}</Link> &gt; <Link href="/catalogue" className="hover:text-brand-600">{t("n2")}</Link>
        {product.pole && <> &gt; <Link href={`/catalogue/pole/${product.pole.slug}`} className="hover:text-brand-600">{loc(product.pole.name, locale)}</Link></>}
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <Gallery photos={product.photos ?? []} alt={name} icon={product.pole?.icon} />
        <div>
          <div className="flex flex-wrap items-center gap-2"><StatusTag status={product.status} t={t} /><span className="text-sm text-muted">{t("ref")} #{product.ref}</span></div>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight md:text-[2rem]">{name}</h1>
          <p className="mt-4 font-display text-3xl font-bold text-brand-700">{priceLabel(product, locale, settings.rate_cny, t)}</p>
          <p className="mt-1 text-sm text-muted">{t("p_price_note")}</p>
          <div className="mt-6">
            <OrderPanel number={settings.whatsapp_benin} template={tpl(settings, locale, "msg", t.raw)} name={name} refNo={product.ref} statusLabel={statusLabel} buyMode={product.buy_mode} moq={product.moq} />
          </div>
          <div className="mt-6 border-l-4 border-brand bg-paper p-4">
            <h2 className="font-display text-base font-semibold">{t("p_lead")}</h2>
            <p className="mt-1 text-[15px] text-ink">{delay}</p>
            {product.lot && product.status === "arrival" && <p className="mt-2 text-sm"><Link href={`/arrivages/${product.lot.code}`} className="font-medium text-brand-600 underline underline-offset-2">{t("p_lot")} {product.lot.code}</Link></p>}
          </div>
        </div>
      </div>

      {(desc || specs.length > 0) && (
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {desc && <section><SectionHead title={t("p_desc")} /><p className="max-w-[62ch] whitespace-pre-line text-[15.5px] leading-7">{desc}</p></section>}
          {specs.length > 0 && (
            <section>
              <SectionHead title={t("p_specs")} />
              <dl className="divide-y divide-line border-y border-line text-[15px]">
                {specs.map((l, i) => {
                  const [k, ...v] = l.split(/\s*[:：]\s*/);
                  return v.length ? (
                    <div key={i} className="grid grid-cols-[10rem_1fr] gap-3 py-2.5"><dt className="text-muted">{k}</dt><dd>{v.join(" : ")}</dd></div>
                  ) : <div key={i} className="py-2.5">{l}</div>;
                })}
              </dl>
            </section>
          )}
        </div>
      )}

      {similar.length > 0 && (
        <section className="mt-14">
          <SectionHead title={t("similar")} href="/catalogue" more={t("more")} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {similar.map((p) => <ProductCard key={p.id} p={p} locale={locale} t={t} raw={t.raw} waNumber={settings.whatsapp_benin} rate={settings.rate_cny} />)}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
