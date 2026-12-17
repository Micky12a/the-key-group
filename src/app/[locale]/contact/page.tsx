import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactForm from "@/components/forms/ContactForm";
import Icon, { WhatsAppIcon } from "@/components/ui/Icon";
import SectionHead from "@/components/ui/SectionHead";
import { getBlocks, getSettings } from "@/lib/data";
import { loc } from "@/lib/loc";
import { fixedMeta } from "@/lib/seo";
import { fill, prettyPhone, waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "contact", "/contact");
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, blocks, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getBlocks(), getSettings()]);
  const hello = fill(t("wa_hello"), {});
  const cards = [
    { title: t("c_b"), num: settings.whatsapp_benin, p: t("ct_benin_p"), call: true },
    { title: t("c_cn"), num: settings.whatsapp_china, p: t("ct_china_p"), call: false },
  ];
  return (
    <div className="wrap py-8 md:py-10">
      <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{t("c_t")}</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <section key={c.title} className="border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-deep">{c.title}</h2>
            <p className="mt-1 text-[15px] text-muted">{c.p}</p>
            <p className="mt-4 font-display text-2xl font-bold">{prettyPhone(c.num)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={waLink(c.num, hello)} className="btn btn-primary btn-sm"><WhatsAppIcon className="size-4" /> WhatsApp</a>
              {c.call && <a href={`tel:+${c.num}`} className="btn btn-ghost btn-sm"><Icon name="phone" className="size-4" /> {t("call")}</a>}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{t("c_h")}</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionHead title={t("ct_form_t")} />
          <ContactForm />
        </section>
        <section>
          <SectionHead title={t("ct_addr")} />
          <p className="text-[15px] leading-7">{loc(blocks.address, locale)}</p>
          <p className="mt-3 text-[15px] leading-7 text-muted">{loc(blocks.hours, locale)}</p>
        </section>
      </div>
    </div>
  );
}
