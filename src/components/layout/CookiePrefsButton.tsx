"use client";
import { useTranslations } from "next-intl";

export default function CookiePrefsButton({ className = "btn btn-ghost btn-sm" }: { className?: string }) {
  const t = useTranslations("s");
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("kg:open-consent"))}>
      {t("ck_change")}
    </button>
  );
}
