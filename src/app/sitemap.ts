import type { MetadataRoute } from "next";
import { routing, htmlLang } from "@/i18n/routing";
import { getLots, getPoles, getProducts, legalSlugs } from "@/lib/data";
import { productPath } from "@/lib/format";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, lots, poles] = await Promise.all([getProducts(), getLots(), getPoles()]);
  const paths = [
    "", "/catalogue", "/arrivages", "/sourcing", "/a-propos", "/faq", "/contact",
    ...legalSlugs.map((s) => `/legal/${s}`),
    ...poles.map((p) => `/catalogue/pole/${p.slug}`),
    ...products.map(productPath),
    ...lots.filter((l) => l.visible).map((l) => `/arrivages/${l.code}`),
  ];
  return paths.map((p) => ({
    url: `${siteUrl}/fr${p}`,
    changeFrequency: "weekly" as const,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [htmlLang[l], `${siteUrl}/${l}${p}`])) },
  }));
}
