"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import Icon, { WhatsAppIcon } from "@/components/ui/Icon";
import LangSwitcher from "./LangSwitcher";
import { buildNav, type NavPole } from "./MainNav";

export default function MobileMenu({ poles, waHref }: { poles: NavPole[]; waHref: string }) {
  const t = useTranslations("s");
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const items = buildNav(t, poles);

  const panel = (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label={t("menu")}>
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
        <span className="font-display text-lg font-semibold text-deep">{t("menu")}</span>
        <button type="button" onClick={() => setOpen(false)} aria-label={t("close")} className="flex size-11 items-center justify-center rounded-md hover:bg-paper">
          <Icon name="x" className="size-6" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <ul className="divide-y divide-line">
          {items.map((it) => (
            <li key={it.href}>
              {it.sub ? (
                <details>
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[17px] font-medium">
                    {it.label}<Icon name="down" className="size-4 text-muted" />
                  </summary>
                  <ul className="mb-3 ml-1 border-l-2 border-brand-100 pl-4">
                    {it.sub.map((s) => (
                      <li key={s.href}><Link href={s.href} className="block py-2.5 text-[15px] text-muted">{s.label}</Link></li>
                    ))}
                  </ul>
                </details>
              ) : (
                <Link href={it.href} className="block py-4 text-[17px] font-medium">{it.label}</Link>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="shrink-0 space-y-4 border-t border-line p-4">
        <LangSwitcher />
        <a href={waHref} className="btn btn-primary w-full"><WhatsAppIcon /> {t("wa_write")}</a>
      </div>
    </div>
  );

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label={t("openMenu")} aria-expanded={open} className="flex size-11 items-center justify-center rounded-md text-ink hover:bg-paper">
        <Icon name="menu" className="size-6" />
      </button>
      {open && mounted && createPortal(panel, document.body)}
    </div>
  );
}