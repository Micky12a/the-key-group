import { Link } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import SectionHead from "@/components/ui/SectionHead";
import LeadLink from "@/components/forms/LeadLink";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { dayMonth, fmtDate } from "@/lib/format";
import { loc } from "@/lib/loc";
import type { LotVM, Pole, ProductVM, Testimonial } from "@/lib/types";
import { fill, waLink } from "@/lib/whatsapp";

type T = ((k: string, v?: Record<string, string | number>) => string) & { raw: (k: string) => unknown };

export function QuickAccess({ t }: { t: T }) {
  const qa = t.raw("qa") as string[][];
  const items = [
    { href: "/catalogue", icon: "box" }, { href: "/sourcing", icon: "globe" },
    { href: "/arrivages", icon: "truck" }, { href: "/contact", icon: "chat" },
  ] as const;
  return (
    <div className="wrap relative z-10 -mt-12">
      <ul className="grid grid-cols-2 border border-line bg-white shadow-md md:grid-cols-4">
        {items.map((it, k) => (
          <li key={it.href} className={`border-line ${k % 2 === 0 ? "border-r" : ""} ${k < 2 ? "border-b md:border-b-0" : ""} md:border-r md:last:border-r-0`}>
            <Link href={it.href} className="flex items-center gap-3.5 p-4 transition-colors hover:bg-brand-50 md:p-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon name={it.icon} className="size-6" /></span>
              <span><span className="block font-display text-[17px] font-semibold leading-tight">{qa[k][0]}</span><span className="mt-0.5 block text-[13px] text-muted">{qa[k][1]}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Reassurance({ t }: { t: T }) {
  return (
    <ul className="wrap mt-8 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
      {["r1", "r2", "r3", "r4"].map((k) => (
        <li key={k} className="flex items-center gap-2.5 text-[15px] font-medium text-ink">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"><Icon name="check" className="size-3.5" strokeWidth={2.4} /></span>
          {t(k)}
        </li>
      ))}
    </ul>
  );
}

export function PoleTiles({ poles, products, locale, t }: { poles: Pole[]; products: ProductVM[]; locale: string; t: T }) {
  return (
    <section className="wrap mt-14">
      <SectionHead title={t("cat_t")} href="/catalogue" more={t("more")} />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {poles.map((p) => {
          const n = products.filter((x) => x.pole_id === p.id).length;
          return (
            <li key={p.id}>
              <Link href={`/catalogue/pole/${p.slug}`} className="group flex h-full flex-col items-center border border-line bg-white px-3 py-6 text-center transition-colors hover:border-brand-600 hover:bg-brand-50">
                <span className="flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white"><Icon name={p.icon} className="size-8" strokeWidth={1.5} /></span>
                <span className="mt-3 font-display text-[16px] font-semibold leading-tight">{loc(p.name, locale)}</span>
                <span className="mt-1 text-[13px] text-muted">{t("results", { n })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function LotRow({ lot, locale, t }: { lot: LotVM; locale: string; t: T }) {
  const dm = lot.arrival_date ? dayMonth(lot.arrival_date, locale) : null;
  const arrived = lot.state === "arrived";
  return (
    <Link href={`/arrivages/${lot.code}`} className="group flex items-center gap-4 border-b border-line py-3.5 last:border-b-0">
      <div className={`flex w-16 shrink-0 flex-col items-center border py-1.5 ${arrived ? "border-brand-100 bg-brand-50 text-brand-700" : "border-[#f6d2bb] bg-alert-50 text-alert"}`}>
        <span className="font-display text-2xl font-bold leading-none">{dm?.day ?? "–"}</span>
        <span className="mt-1 text-xs font-medium">{dm?.month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink group-hover:text-brand-600">{t("lot")} {lot.code}{loc(lot.title, locale) ? `, ${loc(lot.title, locale)}` : ""}</p>
        <p className="mt-0.5 text-[13px] text-muted">{lot.items.length} {t("items")}</p>
      </div>
      <span className={`tag shrink-0 ${arrived ? "tag-stock" : "tag-arrival"}`}>{arrived ? t("arrived") : t("route")}</span>
    </Link>
  );
}

export function LotNews({ lots, locale, t }: { lots: LotVM[]; locale: string; t: T }) {
  if (!lots.length) return null;
  const [first, ...rest] = lots;
  const cover = first.photos?.[0] ?? first.items.find((i) => i.photos?.[0])?.photos[0];
  return (
    <section className="wrap mt-14">
      <SectionHead title={t("arr_t")} href="/arrivages" more={t("more")} />
      <p className="-mt-2 mb-5 max-w-2xl text-[15px] text-muted">{t("arr_l")}</p>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Link href={`/arrivages/${first.code}`} className="group relative block aspect-[16/10] overflow-hidden bg-paper">
          <Photo src={cover} alt={`${t("lot")} ${first.code}`} icon="truck" className="transition-transform duration-500 group-hover:scale-[1.03]" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 to-transparent p-4 pt-12 text-white">
            <p className="text-[13px] text-white/80">{first.arrival_date ? fmtDate(first.arrival_date, locale) : ""}</p>
            <p className="font-display text-lg font-semibold">{t("lot")} {first.code}{loc(first.title, locale) ? `, ${loc(first.title, locale)}` : ""}</p>
          </div>
        </Link>
        <div>{[first, ...rest].slice(0, 5).map((l) => <LotRow key={l.id} lot={l} locale={locale} t={t} />)}</div>
      </div>
    </section>
  );
}

export function Steps({ t }: { t: T }) {
  return (
    <section className="wrap mt-16">
      <SectionHead title={t("how_t")} />
      <ol className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <li key={n} className="relative border border-line bg-paper p-6">
            <span className="flex size-9 items-center justify-center rounded-full bg-brand-600 font-display text-base font-bold text-white">{n}</span>
            <h3 className="mt-4 font-display text-[18px] font-semibold leading-snug">{t(`s${n}`)}</h3>
            <p className="mt-2 text-[14.5px] leading-6 text-muted">{t(`s${n}p`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function BasePreview({ locale, t, text, photo, number, template }: { locale: string; t: T; text: string; photo?: string; number: string; template: string }) {
  return (
    <section className="wrap mt-16">
      <div className="grid overflow-hidden border border-line md:grid-cols-2">
        <div className="relative min-h-64 bg-paper"><Photo src={photo} alt={t("a_b")} icon="pin" className="absolute inset-0" /></div>
        <div className="flex flex-col justify-center bg-white p-6 md:p-10">
          <h2 className="font-display text-2xl font-semibold leading-tight text-deep">{t("a_b")}</h2>
          <p className="mt-3 max-w-md text-[15.5px] leading-7 text-muted">{text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LeadLink number={number} template={template} kind="visit" className="btn btn-primary"><WhatsAppIcon className="size-5" /> {t("visit")}</LeadLink>
            <Link href="/a-propos#base" className="btn btn-ghost">{t("base_more")}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ items, locale, t }: { items: Testimonial[]; locale: string; t: T }) {
  if (!items.length) return null;
  return (
    <section className="wrap mt-16">
      <SectionHead title={t("testi_t")} />
      <ul className="grid gap-4 md:grid-cols-3">
        {items.slice(0, 3).map((x) => (
          <li key={x.id} className="flex flex-col border border-line bg-white p-5">
            {x.photo && <div className="-mx-5 -mt-5 mb-4 aspect-[16/10] overflow-hidden"><Photo src={x.photo} alt={x.author} /></div>}
            <blockquote className="flex-1 text-[15px] leading-7">{loc(x.text, locale)}</blockquote>
            <p className="mt-4 text-sm font-semibold">{x.author}{x.place ? <span className="font-normal text-muted">, {x.place}</span> : null}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FinalCta({ t, number, locale }: { t: T; number: string; locale: string }) {
  void locale;
  return (
    <section className="mt-16 bg-deep">
      <div className="wrap flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">{t("cta_t")}</h2>
          <p className="mt-2 max-w-xl text-white/80">{t("cta_p")}</p>
        </div>
        <a href={waLink(number, fill(t("wa_hello"), {}))} className="btn btn-light shrink-0"><WhatsAppIcon className="size-5" /> {t("wa_write")}</a>
      </div>
    </section>
  );
}

export function NoticeTicker({ lots, locale, t }: { lots: LotVM[]; locale: string; t: T }) {
  const items = lots.filter((l) => l.arrival_date).slice(0, 6).map((l) => `${t("lot")} ${l.code}: ${l.state === "arrived" ? t("arrived_on") : t("expected")} ${fmtDate(l.arrival_date, locale)} (${l.items.length} ${t("items")})`);
  if (!items.length) return null;
  const line = items.join("      ");
  return (
    <div className="ticker overflow-hidden border-b border-line bg-brand-50 text-[13.5px]">
      <div className="wrap flex items-center gap-3 py-2">
        <span className="tag tag-stock shrink-0 bg-white">{t("n3")}</span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="ticker-track flex w-max whitespace-pre text-ink"><span className="pr-16">{line}</span><span className="pr-16" aria-hidden="true">{line}</span></div>
        </div>
      </div>
    </div>
  );
}
