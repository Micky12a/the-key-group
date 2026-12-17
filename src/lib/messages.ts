import type { Settings } from "./types";

/** Modèle de message WhatsApp : celui réglé dans l'admin pour la langue, sinon celui des textes du site. */
export function tpl(settings: Settings, locale: string, key: "msg" | "msg2" | "msg3" | "msg_lot", raw: (k: string) => unknown): string {
  return settings.wa_templates?.[locale as "fr"]?.[key]?.trim() || (raw(key) as string);
}
