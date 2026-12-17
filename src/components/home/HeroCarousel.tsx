"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";

export type HeroSlide = { id: string; title: string; subtitle: string; cta: string; href: string; image: string | null };

/** Croissants du logo, en grand, comme motif de fond. */
function Crescents() {
  return (
    <svg viewBox="-110 -110 220 220" className="pointer-events-none absolute -right-10 top-1/2 h-[135%] -translate-y-1/2 opacity-90 md:right-4 md:h-[150%]" aria-hidden="true">
      <path d="M72.5 -68.9A100 100 0 1 0 72.5 68.9A82 82 0 1 1 72.5 -68.9Z" fill="#28a060" opacity=".55" />
      <path transform="translate(40 4) scale(.62)" d="M72.5 -68.9A100 100 0 1 0 72.5 68.9A82 82 0 1 1 72.5 -68.9Z" fill="#48c880" opacity=".5" />
      <circle cx="-8" cy="-6" r="34" fill="none" stroke="#48c880" strokeOpacity=".25" strokeWidth="1" />
    </svg>
  );
}

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const t = useTranslations("s");
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => setI((k + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), 6500);
    return () => clearInterval(id);
  }, [paused, n]);

  if (!n) return null;
  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("h1")}
      className="relative overflow-hidden bg-deep"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <div className="relative h-[430px] md:h-[470px]">
        {slides.map((s, k) => (
          <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${k + 1} / ${n}`} aria-hidden={k !== i}
            className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_85%_20%,#14683f_0%,#0b3a24_60%,#082a1a_100%)]" />
            {s.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.image} alt="" className="absolute inset-0 size-full object-cover" loading={k === 0 ? "eager" : "lazy"} />
            ) : <Crescents />}
            {s.image && <div className="absolute inset-0 bg-gradient-to-r from-deep/90 via-deep/60 to-transparent" />}
            <div className="wrap relative flex h-full items-center pb-14">
              <div className="max-w-[34rem]">
                <h2 className="font-display text-[1.9rem] font-bold leading-[1.15] tracking-tight text-white md:text-5xl md:leading-[1.1]">{s.title}</h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-7 text-white/85 md:text-[17px]">{s.subtitle}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={s.href as "/"} className="btn btn-light" tabIndex={k === i ? 0 : -1}>{s.cta}</Link>
                  <Link href="/sourcing" className="btn btn-outline-light" tabIndex={k === i ? 0 : -1}>{t("cta2")}</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <div className="wrap absolute inset-x-0 bottom-16 flex items-center gap-2 md:bottom-[4.5rem]" role="tablist">
            {slides.map((s, k) => (
              <button key={s.id} role="tab" aria-selected={k === i} aria-label={`${k + 1}`} onClick={() => go(k)}
                className={`h-1.5 rounded-full transition-all ${k === i ? "w-9 bg-leaf" : "w-4 bg-white/40 hover:bg-white/70"}`} />
            ))}
          </div>
          <button onClick={() => go(i - 1)} aria-label={t("back")} className="absolute left-3 top-[42%] hidden size-10 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 md:flex"><Icon name="left" /></button>
          <button onClick={() => go(i + 1)} aria-label={t("more")} className="absolute right-3 top-[42%] hidden size-10 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 md:flex"><Icon name="right" /></button>
        </>
      )}
    </section>
  );
}
