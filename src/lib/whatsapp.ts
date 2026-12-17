export const waLink = (num: string, msg: string) => `https://wa.me/${num.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;

/** Remplit un modèle de message. Sans numéro de dossier, la phrase « Dossier {l}. » est retirée. */
export function fill(tpl: string, vars: Record<string, string | number | null | undefined>) {
  let s = tpl;
  if (!vars.l) s = s.replace(/[^.。]*\{l\}[.。]?\s*/g, "");
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")).replace(/\s{2,}/g, " ").trim();
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function leadCode() {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  return "L-" + Array.from(b, (n) => ALPHABET[n % ALPHABET.length]).join("");
}

/** Numéro affiché : +229 01 90 30 32 45 / +86 183 5747 8997 */
export function prettyPhone(num: string) {
  if (num.startsWith("229")) return `+229 ${num.slice(3).replace(/(\d{2})(?=\d)/g, "$1 ").trim()}`;
  if (num.startsWith("86")) return `+86 ${num.slice(2).replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3")}`;
  return "+" + num;
}
