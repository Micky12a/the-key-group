import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

type Dict = { [k: string]: unknown };

/** Complète une langue incomplète avec le français. */
function merge(base: Dict, over: Dict): Dict {
  const out: Dict = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] =
      v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object"
        ? merge(base[k] as Dict, v as Dict)
        : v;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const fr = (await import("../../messages/fr.json")).default as Dict;
  const cur = locale === "fr" ? fr : ((await import(`../../messages/${locale}.json`)).default as Dict);
  return { locale, messages: merge(fr, cur), timeZone: "UTC" };
});
