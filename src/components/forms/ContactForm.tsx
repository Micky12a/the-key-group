"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { leadCode } from "@/lib/whatsapp";

export default function ContactForm() {
  const t = useTranslations("s");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sending" | "error" | "done">("idle");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: leadCode(), kind: "contact", lang: locale, website: f.get("website"), name: f.get("name"), whatsapp: f.get("whatsapp"), message: f.get("message") }),
      });
      if (!res.ok) throw new Error();
      setState("done");
    } catch { setState("error"); }
  }
  if (state === "done") return <p role="status" className="border border-brand-100 bg-brand-50 p-5 text-[15px]">{t("ct_sent")}</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="label">{t("so_name")} *</label><input id="c-name" name="name" required autoComplete="name" className="field" /></div>
        <div><label htmlFor="c-wa" className="label">{t("so_wa")} *</label><input id="c-wa" name="whatsapp" type="tel" required inputMode="tel" autoComplete="tel" className="field" /></div>
      </div>
      <div><label htmlFor="c-msg" className="label">{t("ct_msg")} *</label><textarea id="c-msg" name="message" required rows={4} className="field" /></div>
      {state === "error" && <p role="alert" className="border border-alert/40 bg-alert-50 p-3 text-sm text-alert">{t("so_err")}</p>}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary">{state === "sending" ? t("so_sending") : t("ct_form_t")}</button>
    </form>
  );
}
