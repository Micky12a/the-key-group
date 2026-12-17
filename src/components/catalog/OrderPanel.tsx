"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import LeadLink from "@/components/forms/LeadLink";
import { WhatsAppIcon } from "@/components/ui/Icon";
import type { BuyMode } from "@/lib/types";

export default function OrderPanel({ number, template, name, refNo, statusLabel, buyMode, moq }: { number: string; template: string; name: string; refNo: number; statusLabel: string; buyMode: BuyMode; moq: number | null }) {
  const t = useTranslations("s");
  const [qty, setQty] = useState(moq && moq > 1 ? moq : 1);
  const [type, setType] = useState<"retail" | "lot">(buyMode === "lot" ? "lot" : "retail");
  const label = type === "retail" ? t("t1") : t("t2");
  return (
    <div className="border border-line bg-paper p-4 md:p-5">
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <div>
          <label htmlFor="qty" className="label">{t("qty")}</label>
          <input id="qty" type="number" inputMode="numeric" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="field" />
          {moq && moq > 1 ? <p className="mt-1 text-xs text-muted">{t("moq")} : {moq}</p> : null}
        </div>
        <fieldset>
          <legend className="label">{t("type")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["retail", "lot"] as const).map((k) => {
              const disabled = buyMode !== "both" && buyMode !== k;
              return (
                <label key={k} className={`flex cursor-pointer items-center gap-2 border bg-white px-3 py-2.5 text-sm ${type === k ? "border-brand-600 ring-1 ring-brand-600" : "border-line"} ${disabled ? "cursor-not-allowed opacity-45" : ""}`}>
                  <input type="radio" name="type" value={k} checked={type === k} disabled={disabled} onChange={() => setType(k)} className="accent-[#17794a]" />
                  {k === "retail" ? t("t1") : t("t2")}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
      <LeadLink
        number={number} template={template} kind="order"
        vars={{ p: name, id: refNo, s: statusLabel, ty: label, q: qty }}
        lead={{ product: `${name} (#${refNo})`, quantity: String(qty), message: label }}
        className="btn btn-primary mt-4 w-full text-base"
      >
        <WhatsAppIcon className="size-5" /> {t("order")}
      </LeadLink>
    </div>
  );
}
