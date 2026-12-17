import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en", "zh"],
  defaultLocale: "fr",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

/** Code de langue pour l'attribut lang et hreflang. */
export const htmlLang: Record<Locale, string> = { fr: "fr", en: "en", zh: "zh-Hans" };
/** Code Intl pour les dates et nombres. */
export const intlLocale: Record<Locale, string> = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" };
export const localeLabel: Record<Locale, string> = { fr: "Français", en: "English", zh: "中文" };
