import type { L10n } from "./types";
import type { Locale } from "@/i18n/routing";

/** Texte dans la langue demandée, avec repli sur le français. */
export function loc(v: L10n | null | undefined, locale: string): string {
  if (!v) return "";
  return (v[locale as Locale] || v.fr || "").toString();
}
