import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SourcingForm from "@/components/forms/SourcingForm";
import Icon from "@/components/ui/Icon";
import SectionHead from "@/components/ui/SectionHead";
import { getSettings } from "@/lib/data";
import { tpl } from "@/lib/messages";
import { fixedMeta } from "@/lib/seo";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "sourcing", "/sourcing");
}

export default async function SourcingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getSettings()]);
  const steps = t.raw("so_steps") as string[];
  return (
    <div className="wrap py-8 md:py-10">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("ask")}</h1>
      <p className="mt-2 max-w-2xl text-[16px] leading-7 text-muted">{t("so_intro")}</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="border border-line bg-white p-5 md:p-7"><SourcingForm number={settings.whatsapp_benin} template={tpl(settings, locale, "msg2", t.raw)} /></div>
        <aside className="space-y-10">
          <section>
            <SectionHead title={t("so_after_t")} />
            <ol className="space-y-4">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3.5"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span><span className="pt-1 text-[15px] leading-6">{s}</span></li>
              ))}
            </ol>
          </section>
          <section>
            <SectionHead title={t("so_ship_t")} />
            <div className="grid gap-3 sm:grid-cols-2">
              {[["plane", "so_air", "so_air_p"], ["ship", "so_sea", "so_sea_p"]].map(([ic, a, b]) => (
                <div key={a} className="border border-line bg-paper p-4">
                  <Icon name={ic} className="size-7 text-brand-600" />
                  <h3 className="mt-2 font-display text-base font-semibold">{t(a)}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{t(b)}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">{t("so_ship_n")}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
