import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { htmlLang, routing } from "@/i18n/routing";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function alternates(path: string, locale: string) {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[htmlLang[l]] = `/${l}${path === "/" ? "" : path}`;
  languages["x-default"] = `/fr${path === "/" ? "" : path}`;
  return { canonical: `/${locale}${path === "/" ? "" : path}`, languages };
}

/** Métadonnées d'une page fixe : titre et description viennent des messages (clé m.<page>). */
export async function fixedMeta(locale: string, page: string, path: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "s" });
  const m = (t.raw("m") as Record<string, [string, string]>)[page];
  return { title: m?.[0], description: m?.[1], alternates: alternates(path, locale), openGraph: { title: m?.[0], description: m?.[1], locale } };
}
