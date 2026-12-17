import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LeadLink from "@/components/forms/LeadLink";
import Icon, { WhatsAppIcon } from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import SectionHead from "@/components/ui/SectionHead";
import { getBlocks, getSettings } from "@/lib/data";
import { loc } from "@/lib/loc";
import { tpl } from "@/lib/messages";
import { fixedMeta } from "@/lib/seo";
import { fill, waLink } from "@/lib/whatsapp";

export const revalidate = 60;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return fixedMeta((await params).locale, "a-propos", "/a-propos");
}

function Gallery({ photos, alt, icon }: { photos?: string[]; alt: string; icon: string }) {
  const list = photos?.length ? photos.slice(0, 3) : [undefined];
  return (
    <div className={`grid gap-2 ${list.length > 1 ? "grid-cols-2" : ""}`}>
      {list.map((src, i) => <div key={i} className={`overflow-hidden bg-paper ${i === 0 && list.length > 1 ? "col-span-2 aspect-[16/8]" : "aspect-[4/3]"} ${list.length === 1 ? "aspect-[16/10]" : ""}`}><Photo src={src} alt={alt} icon={icon} /></div>)}
    </div>
  );
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, blocks, settings] = await Promise.all([getTranslations({ locale, namespace: "s" }), getBlocks(), getSettings()]);
  const pils = t.raw("pils") as string[][];
  const doList = t.raw("base_do") as string[];
  const numbers = loc(blocks.about_numbers, locale).split("\n").map((l) => l.trim()).filter(Boolean);
  const map = settings.map_embed_url?.startsWith("https://www.openstreetmap.org/") ? settings.map_embed_url : "";
  return (
    <div className="pb-4">
      <div className="bg-paper">
        <div className="wrap py-10 md:py-14">
          <h1 className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-tight md:text-4xl">{t("a_t")}</h1>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-8 text-ink">{loc(blocks.about_story, locale)}</p>
        </div>
      </div>

      <section className="wrap mt-12">
        <SectionHead title={t("ab_story_t")} />
        <ul className="grid gap-4 md:grid-cols-3">
          {pils.map(([h, p], i) => (
            <li key={i} className="border border-line p-5">
              <Icon name={["pin", "globe", "truck"][i]} className="size-7 text-brand-600" />
              <h3 className="mt-3 font-display text-[17px] font-semibold">{h}</h3>
              <p className="mt-1.5 text-[14.5px] leading-6 text-muted">{p}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="base" className="wrap mt-14">
        <SectionHead title={t("a_b")} />
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Gallery photos={settings.base_photos} alt={t("a_b")} icon="pin" />
            {settings.base_video && /\.(mp4|mov|webm)(\?|$)/i.test(settings.base_video) && <video src={settings.base_video} controls preload="metadata" playsInline className="mt-2 aspect-video w-full bg-black" />}
          </div>
          <div>
            <p className="text-[15.5px] leading-7">{loc(blocks.about_base, locale)}</p>
            <h3 className="mt-6 font-display text-base font-semibold">{t("ab_do_t")}</h3>
            <ul className="mt-2 space-y-2">{doList.map((d) => <li key={d} className="flex items-center gap-2.5 text-[15px]"><Icon name="check" className="size-4 text-brand-600" strokeWidth={2.4} />{d}</li>)}</ul>
            <dl className="mt-6 space-y-3 border-t border-line pt-4 text-[15px]">
              <div><dt className="font-semibold">{t("ct_addr")}</dt><dd className="mt-0.5 text-muted">{loc(blocks.address, locale)}</dd></div>
              <div><dt className="font-semibold">{t("ct_hours")}</dt><dd className="mt-0.5 text-muted">{loc(blocks.hours, locale)}</dd></div>
            </dl>
            <LeadLink number={settings.whatsapp_benin} template={tpl(settings, locale, "msg3", t.raw)} kind="visit" className="btn btn-primary mt-6"><WhatsAppIcon /> {t("visit")}</LeadLink>
          </div>
        </div>
        {map && <iframe src={map} title={t("ct_addr")} loading="lazy" className="mt-8 h-80 w-full border border-line" />}
      </section>

      <section id="chine" className="wrap mt-14">
        <SectionHead title={t("a_c")} />
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
          <p className="text-[15.5px] leading-7">{loc(blocks.about_china, locale)}</p>
          <Gallery photos={settings.china_photos} alt={t("a_c")} icon="globe" />
        </div>
      </section>

      <section id="pays" className="wrap mt-14">
        <SectionHead title={t("a_z")} />
        <p className="max-w-2xl text-[15.5px] leading-7">{loc(blocks.about_zones, locale)}</p>
      </section>

      {numbers.length > 0 && (
        <section className="wrap mt-14">
          <SectionHead title={t("ab_nums_t")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{numbers.map((n) => <li key={n} className="border border-line bg-paper p-4 font-display text-lg font-semibold">{n}</li>)}</ul>
        </section>
      )}

      <div className="wrap mt-14">
        <div className="flex flex-col items-start justify-between gap-4 bg-deep p-6 text-white md:flex-row md:items-center md:p-8">
          <p className="font-display text-xl font-semibold">{t("cta_t")}</p>
          <a href={waLink(settings.whatsapp_benin, fill(t("wa_hello"), {}))} className="btn btn-light shrink-0"><WhatsAppIcon /> {t("wa_write")}</a>
        </div>
      </div>
    </div>
  );
}
