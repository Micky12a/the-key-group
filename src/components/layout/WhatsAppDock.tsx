"use client";
import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { fill, waLink } from "@/lib/whatsapp";

/** Barre fixe en bas sur mobile (pouce), bouton flottant sur ordinateur. Deux numéros : Bénin et Chine. */
export default function WhatsAppDock({ benin, china }: { benin: string; china: string }) {
  const t = useTranslations("s");
  const msg = fill(t("wa_hello"), {});
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-white/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <a href={waLink(benin, msg)} className="btn btn-primary flex-[3]"><WhatsAppIcon /> {t("wa_benin")}</a>
        <a href={waLink(china, msg)} className="btn btn-ghost flex-[2]">{t("c_cn").split(":")[0]}</a>
      </div>
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-2 md:flex">
        <a href={waLink(china, msg)} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-sm hover:border-brand-600 hover:text-brand-600">{t("wa_china")}</a>
        <a href={waLink(benin, msg)} className="flex h-12 items-center gap-2 rounded-full bg-brand-600 pl-4 pr-5 text-[15px] font-semibold text-white shadow-lg hover:bg-brand-700">
          <WhatsAppIcon className="size-6" /> {t("wa_benin")}
        </a>
      </div>
    </>
  );
}
