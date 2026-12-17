import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Icon, { WhatsAppIcon } from "@/components/ui/Icon";
import SectionHead from "@/components/ui/SectionHead";
import { getFaqs, getSettings } from "@/lib/data";
import { loc } from "@/lib/loc";
import { fixedMeta } from "@/lib/seo";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;
const GROUPS = ["delais", "paiement", "garanties", "douane", "livraison", "general"];
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "faq", "/faq");
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, faqs, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getFaqs(), getSettings()]);
  const visible = faqs.filter((f) => f.visible);
  const ld = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: visible.map((f) => ({ "@type": "Question", name: loc(f.question, locale), acceptedAnswer: { "@type": "Answer", text: loc(f.answer, locale) } })),
  };
  return (
    <div className="wrap py-8 md:py-10">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("f_t")}</h1>
      <div className="mt-8 max-w-3xl space-y-10">
        {GROUPS.map((g) => {
          const list = visible.filter((f) => f.grp === g);
          if (!list.length) return null;
          return (
            <section key={g}>
              <SectionHead title={t(`g_${g}`)} />
              <div className="divide-y divide-line border-b border-line">
                {list.map((f) => (
                  <details key={f.id} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[16px] font-medium">
                      {loc(f.question, locale)}<Icon name="down" className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="pb-4 pr-8 text-[15px] leading-7 text-muted">{loc(f.answer, locale)}</p>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
        <a href={waLink(settings.whatsapp_benin, t("faq_msg"))} className="btn btn-primary"><WhatsAppIcon /> {t("faq_ask")}</a>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
