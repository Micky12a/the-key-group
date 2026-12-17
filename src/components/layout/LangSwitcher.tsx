"use client";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabel, routing, htmlLang } from "@/i18n/routing";

export default function LangSwitcher({ dark = false }: { dark?: boolean }) {
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label="Langue / Language / 语言" className="flex items-center gap-1 text-[13px]">
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden className={dark ? "text-white/30" : "text-line"}>|</span>}
          <Link
            href={pathname}
            locale={l}
            hrefLang={htmlLang[l]}
            lang={htmlLang[l]}
            aria-current={l === current ? "true" : undefined}
            className={
              l === current
                ? dark ? "font-semibold text-white" : "font-semibold text-brand-600"
                : dark ? "text-white/70 hover:text-white" : "text-muted hover:text-brand-600"
            }
          >
            {localeLabel[l]}
          </Link>
        </span>
      ))}
    </nav>
  );
}
