import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import StatusTag from "@/components/ui/StatusTag";
import { getPoles, getProducts, getSettings, slim } from "@/lib/data";
import { fixedMeta } from "@/lib/seo";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "catalogue", "/catalogue");
}

export default async function CataloguePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "s" });
  const [products, poles, settings] = await Promise.all([getProducts(), getPoles(), getSettings()]);
  const modes = t.raw("modes") as string[][];
  const keys = ["stock", "arrival", "request"] as const;
  return (
    <div className="wrap py-8 md:py-10">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("cat_title")}</h1>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {keys.map((k, i) => (
          <li key={k} className="border border-line bg-paper p-4">
            <StatusTag status={k} t={t} />
            <p className="mt-2 text-sm leading-6 text-muted">{modes[i][1]}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <CatalogBrowser
          products={products.map(slim)}
          poles={poles.map((p) => ({ slug: p.slug, icon: p.icon, name: p.name, count: products.filter((x) => x.pole_id === p.id).length }))}
          waNumber={settings.whatsapp_benin} rate={settings.rate_cny}
        />
      </div>
    </div>
  );
}
