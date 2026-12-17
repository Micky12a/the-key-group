import { intlLocale, type Locale } from "@/i18n/routing";
import type { Product } from "./types";

export function fmtDate(iso: string | null | undefined, locale: string, style: "long" | "short" = "long") {
  if (!iso) return "";
  return new Intl.DateTimeFormat(intlLocale[locale as Locale] ?? "fr-FR", {
    day: "numeric", month: style === "long" ? "long" : "short", year: style === "long" ? "numeric" : undefined, timeZone: "UTC",
  }).format(new Date(iso));
}

export function dayMonth(iso: string, locale: string) {
  const d = new Date(iso);
  return {
    day: String(d.getUTCDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat(intlLocale[locale as Locale] ?? "fr-FR", { month: "short", timeZone: "UTC" }).format(d),
  };
}

/** Prix en FCFA ; en chinois, converti en yuans (taux réglé dans l'admin). */
export function priceLabel(p: Pick<Product, "price_fcfa">, locale: string, rate: number, t: (k: string) => string) {
  if (!p.price_fcfa) return t("quote");
  if (locale === "zh") return `¥${Math.max(5, Math.round(p.price_fcfa / (rate || 83) / 5) * 5)} ${t("from")}`;
  const n = new Intl.NumberFormat(intlLocale[locale as Locale] ?? "fr-FR").format(p.price_fcfa);
  return `${t("from")} ${n} FCFA`;
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
export const productPath = (p: { ref: number; name: { fr?: string } }) => `/catalogue/${slugify(p.name.fr ?? "produit")}-${p.ref}`;
export const parseRef = (param: string) => Number(param.split("-").pop());

const DAY = 86400000;
export const isRecent = (iso: string, days = 14) => Date.now() - new Date(iso).getTime() < days * DAY;
export const daysUntil = (iso: string) => Math.ceil((new Date(iso + "T23:59:59Z").getTime() - Date.now()) / DAY);
