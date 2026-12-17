import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LogoMark } from "@/components/ui/Logo";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { loc } from "@/lib/loc";
import { fill, prettyPhone, waLink } from "@/lib/whatsapp";
import type { L10n, Pole, Settings } from "@/lib/types";
import CookiePrefsButton from "@/components/layout/CookiePrefsButton";

export default async function Footer({ locale, poles, settings, blocks }: { locale: string; poles: Pole[]; settings: Settings; blocks: Record<string, L10n> }) {
  const t = await getTranslations({ locale, namespace: "s" });
  const hello = fill(t("wa_hello"), {});
  const col = "space-y-2.5 text-[14.5px] text-white/75";
  const a = "hover:text-white hover:underline underline-offset-4";
  const socials = Object.entries(settings.socials ?? {}).filter(([, v]) => v);
  return (
    <footer className="mt-20 bg-deep text-white">
      <div className="wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-white"><LogoMark className="size-9" /></span>
            <span className="font-display text-xl font-bold tracking-tight">THE KEY GROUP</span>
          </div>
          <p className="mt-4 max-w-xs text-[14.5px] leading-6 text-white/75">{t("ft_tag")}</p>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/75">
              {socials.map(([k, v]) => (<li key={k}><a href={v as string} rel="noopener noreferrer" target="_blank" className={a}>{k[0].toUpperCase() + k.slice(1)}</a></li>))}
            </ul>
          )}
        </div>
        <nav aria-label={t("ft_nav")}>
          <h2 className="mb-3 font-display text-base font-semibold">{t("ft_nav")}</h2>
          <ul className={col}>
            <li><Link href="/catalogue" className={a}>{t("n2")}</Link></li>
            {poles.map((p) => (<li key={p.id} className="pl-3 text-white/60"><Link href={`/catalogue/pole/${p.slug}`} className={a}>{loc(p.name, locale)}</Link></li>))}
            <li><Link href="/arrivages" className={a}>{t("n3")}</Link></li>
            <li><Link href="/sourcing" className={a}>{t("n4")}</Link></li>
            <li><Link href="/a-propos" className={a}>{t("n5")}</Link></li>
            <li><Link href="/contact" className={a}>{t("n6")}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t("ft_info")}>
          <h2 className="mb-3 font-display text-base font-semibold">{t("ft_info")}</h2>
          <ul className={col}>
            <li><Link href="/a-propos#base" className={a}>{t("ft_visit")}</Link></li>
            <li><Link href="/faq" className={a}>{t("sub_faq")}</Link></li>
            <li><Link href="/legal/mentions-legales" className={a}>{t("l1")}</Link></li>
            <li><Link href="/legal/conditions-generales-de-vente" className={a}>{t("l2")}</Link></li>
            <li><Link href="/legal/politique-de-confidentialite" className={a}>{t("l3")}</Link></li>
            <li><Link href="/legal/cookies" className={a}>{t("l4")}</Link></li>
            <li><CookiePrefsButton className={a + " text-left"} /></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-base font-semibold">{t("ft_contact")}</h2>
          <ul className={col}>
            <li>
              <span className="block text-white/55">{t("c_b")}</span>
              <a href={`tel:+${settings.whatsapp_benin}`} className="text-[17px] font-semibold text-white">{prettyPhone(settings.whatsapp_benin)}</a>
            </li>
            <li>
              <span className="block text-white/55">{t("c_cn")}</span>
              <a href={waLink(settings.whatsapp_china, hello)} className="text-[17px] font-semibold text-white">{prettyPhone(settings.whatsapp_china)}</a>
            </li>
            <li className="pt-1 leading-6">{loc(blocks.address, locale)}</li>
            <li><a href={waLink(settings.whatsapp_benin, hello)} className="btn btn-light btn-sm mt-1"><WhatsAppIcon className="size-4" /> {t("wa_write")}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-1 py-4 text-[13px] text-white/60 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} The Key Group. {t("ft_rights")}</span>
          <span>{t("c_h")}</span>
        </div>
      </div>
    </footer>
  );
}
