"use client";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/ui/Icon";
import { createBrowser } from "@/lib/supabase/browser";
import { compressImage } from "@/lib/image";
import { fill, leadCode, waLink } from "@/lib/whatsapp";

const COUNTRIES = ["Bénin", "Togo", "Côte d’Ivoire", "Burkina Faso", "Mali", "Niger", "Sénégal", "Guinée-Bissau", "Nigeria", "Ghana", "Autre"];

export default function SourcingForm({ number, template }: { number: string; template: string }) {
  const t = useTranslations("s");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sending" | "error" | "done">("idle");
  const [done, setDone] = useState<{ code: string; href: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const missing: Record<string, boolean> = {};
    for (const k of ["product", "name", "whatsapp"]) if (!get(k)) missing[k] = true;
    setErrors(missing);
    if (Object.keys(missing).length) return;
    setState("sending");
    const code = leadCode();
    try {
      let photo_path: string | null = null;
      const file = fileRef.current?.files?.[0];
      if (file && process.env.NEXT_PUBLIC_SUPABASE_URL) {
        const blob = await compressImage(file);
        const path = `${code}/${crypto.randomUUID()}.jpg`;
        const { error } = await createBrowser().storage.from("requests").upload(path, blob, { contentType: "image/jpeg" });
        if (!error) photo_path = path;
      }
      const body = {
        code, kind: "sourcing", lang: locale, website: get("website"), name: get("name"), whatsapp: get("whatsapp"),
        country: get("country"), product: get("product"), reference_url: get("reference_url"), quantity: get("quantity"),
        budget: get("budget"), message: get("message"), photo_path,
      };
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(String(res.status));
      const dash = (v: string) => v || "-";
      const href = waLink(number, fill(template, { l: code, p: body.product, r: dash(body.reference_url || (photo_path ? "photo" : "")), q: dash(body.quantity), b: dash(body.budget), c: dash(body.country) }));
      setDone({ code, href });
      setState("done");
      window.location.assign(href);
    } catch {
      setState("error");
    }
  }

  if (state === "done" && done) {
    return (
      <div role="status" className="border border-brand-100 bg-brand-50 p-6">
        <h2 className="font-display text-xl font-semibold text-deep">{t("so_done_t")}</h2>
        <p className="mt-2 text-[15px]">{t("so_done_p", { l: done.code })}</p>
        <a href={done.href} className="btn btn-primary mt-4"><WhatsAppIcon /> {t("so_open")}</a>
      </div>
    );
  }
  const err = (k: string) => errors[k] && <p className="mt-1 text-sm text-alert" role="alert">{t("so_req")}</p>;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div>
        <label htmlFor="product" className="label">{t("sp")} *</label>
        <input id="product" name="product" className="field" aria-invalid={!!errors.product} />{err("product")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="name" className="label">{t("so_name")} *</label><input id="name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} />{err("name")}</div>
        <div><label htmlFor="whatsapp" className="label">{t("so_wa")} *</label><input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="+229 …" className="field" aria-invalid={!!errors.whatsapp} />{err("whatsapp")}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label htmlFor="quantity" className="label">{t("so_qty")}</label><input id="quantity" name="quantity" className="field" /></div>
        <div><label htmlFor="budget" className="label">{t("bud")}</label><input id="budget" name="budget" className="field" placeholder="FCFA / ¥ / €" /></div>
        <div><label htmlFor="country" className="label">{t("cty")}</label><select id="country" name="country" className="field" defaultValue="Bénin">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      </div>
      <div><label htmlFor="reference_url" className="label">{t("sl")}</label><input id="reference_url" name="reference_url" type="url" inputMode="url" placeholder="https://" className="field" /></div>
      <div><label htmlFor="photo" className="label">{t("so_file")}</label><input id="photo" ref={fileRef} type="file" accept="image/*" className="field file:mr-3 file:rounded file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:font-semibold file:text-brand-700" /></div>
      <div><label htmlFor="message" className="label">{t("so_note")}</label><textarea id="message" name="message" rows={3} className="field" /></div>
      {state === "error" && <p role="alert" className="border border-alert/40 bg-alert-50 p-3 text-sm text-alert">{t("so_err")}</p>}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full sm:w-auto"><WhatsAppIcon /> {state === "sending" ? t("so_sending") : t("send")}</button>
    </form>
  );
}
