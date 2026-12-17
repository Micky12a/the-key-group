import { getTranslations } from "next-intl/server";
import Logo from "@/components/ui/Logo";
import Icon, { WhatsAppIcon } from "@/components/ui/Icon";
import { loc } from "@/lib/loc";
import { fill, prettyPhone, waLink } from "@/lib/whatsapp";
import type { Pole, Settings } from "@/lib/types";
import LangSwitcher from "./LangSwitcher";
import MainNav from "./MainNav";
import MobileMenu from "./MobileMenu";

export default async function Header({ locale, poles, settings }: { locale: string; poles: Pole[]; settings: Settings }) {
  const t = await getTranslations({ locale, namespace: "s" });
  const navPoles = poles.map((p) => ({ slug: p.slug, name: loc(p.name, locale) }));
  const hello = fill(settings.wa_templates?.[locale as "fr"]?.msg ? t("wa_hello") : t("wa_hello"), {});
  const wa = waLink(settings.whatsapp_benin, hello);
  return (
    <>
      <div className="bg-deep text-[13px] text-white/85">
        <div className="wrap flex h-9 items-center justify-between gap-4">
          <div className="hidden items-center gap-5 sm:flex">
            <a href={`tel:+${settings.whatsapp_benin}`} className="flex items-center gap-1.5 hover:text-white">
              <Icon name="phone" className="size-3.5" /> {t("c_b").split(":")[0]} {prettyPhone(settings.whatsapp_benin)}
            </a>
            <a href={waLink(settings.whatsapp_china, hello)} className="flex items-center gap-1.5 hover:text-white">
              <WhatsAppIcon className="size-3.5" /> {t("c_cn").split(":")[0]} {prettyPhone(settings.whatsapp_china)}
            </a>
          </div>
          <span className="truncate sm:hidden">{t("r1")}</span>
          <LangSwitcher dark />
        </div>
      </div>
      <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Logo />
          <MainNav poles={navPoles} />
          <div className="flex items-center gap-2">
            <a href={wa} className="btn btn-primary btn-sm hidden sm:inline-flex"><WhatsAppIcon className="size-4" /> {t("wa_benin")}</a>
            <MobileMenu poles={navPoles} waHref={wa} />
          </div>
        </div>
      </header>
    </>
  );
}
