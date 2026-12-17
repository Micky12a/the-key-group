"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const COOKIE = "kg_consent";
type Consent = { v: 1; analytics: boolean };

function read(): Consent | null {
  const m = document.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([^;]*)"));
  if (!m) return null;
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return null; }
}
function write(c: Consent) {
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=31536000; Path=/; SameSite=Lax`;
  window.dispatchEvent(new CustomEvent("kg:consent", { detail: c }));
}

export default function CookieBanner() {
  const t = useTranslations("s");
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const c = read();
    if (!c) setOpen(true); else setAnalytics(c.analytics);
    const reopen = () => { setAnalytics(read()?.analytics ?? false); setCustom(true); setOpen(true); };
    window.addEventListener("kg:open-consent", reopen);
    return () => window.removeEventListener("kg:open-consent", reopen);
  }, []);

  const save = (a: boolean) => { write({ v: 1, analytics: a }); setOpen(false); setCustom(false); };
  if (!open) return null;
  return (
    <div role="dialog" aria-live="polite" aria-label={t("ck_title")} className="fixed inset-x-3 bottom-20 z-[55] mx-auto max-w-2xl border border-line bg-white p-4 shadow-xl md:bottom-6 md:left-6 md:right-auto md:mx-0">
      <p className="text-sm leading-6 text-ink">
        {t("ck")} <Link href="/legal/cookies" className="font-medium text-brand-600 underline underline-offset-2">{t("l4")}</Link>
      </p>
      {custom && (
        <div className="mt-3 space-y-2 border-t border-line pt-3 text-sm">
          <label className="flex items-start gap-2.5"><input type="checkbox" checked disabled className="mt-1 size-4 accent-[#17794a]" /><span><b>{t("ck_nec")}</b><br /><span className="text-muted">{t("ck_nec_p")}</span></span></label>
          <label className="flex items-start gap-2.5"><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 size-4 accent-[#17794a]" /><span><b>{t("ana")}</b><br /><span className="text-muted">{t("ck_ana_p")}</span></span></label>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {custom ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => save(analytics)}>{t("save")}</button>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => save(true)}>{t("ok")}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => save(false)}>{t("no")}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCustom(true)}>{t("cu")}</button>
          </>
        )}
      </div>
    </div>
  );
}
