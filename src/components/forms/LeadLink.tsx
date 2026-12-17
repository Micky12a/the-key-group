"use client";
import { useLocale } from "next-intl";
import { fill, leadCode, waLink } from "@/lib/whatsapp";

type Props = {
  number: string;
  /** Modèle de message (peut contenir {l} pour le numéro de dossier). */
  template: string;
  vars?: Record<string, string | number | null | undefined>;
  kind: "order" | "visit" | "lot" | "contact";
  /** Données enregistrées avec la demande. */
  lead?: Record<string, string | number | null | undefined>;
  className?: string;
  children: React.ReactNode;
};

/** Lien WhatsApp qui enregistre aussi la demande dans la base (numéro de dossier inclus dans le message). */
export default function LeadLink({ number, template, vars = {}, kind, lead = {}, className, children }: Props) {
  const locale = useLocale();
  const fallback = waLink(number, fill(template, vars));
  return (
    <a
      href={fallback}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const code = leadCode();
        fetch("/api/lead", {
          method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, kind, lang: locale, website: "", ...lead }),
        }).catch(() => {});
        window.location.assign(waLink(number, fill(template, { ...vars, l: code })));
      }}
    >
      {children}
    </a>
  );
}
