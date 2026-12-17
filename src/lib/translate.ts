import "server-only";
import { createHash } from "node:crypto";
import { adminClient } from "./supabase/admin";
import type { L10n, TrMeta } from "./types";

/** Tables dont certains champs sont traduisibles (clé primaire + champs JSON {fr,en,zh}). */
export const TR_TABLES: Record<string, { pk: string; fields: string[] }> = {
  products: { pk: "id", fields: ["name", "description", "specs"] },
  lots: { pk: "id", fields: ["title", "notes"] },
  poles: { pk: "id", fields: ["name"] },
  faqs: { pk: "id", fields: ["question", "answer"] },
  testimonials: { pk: "id", fields: ["text"] },
  slides: { pk: "id", fields: ["title", "subtitle", "cta_label"] },
  content_blocks: { pk: "key", fields: ["value"] },
  legal_pages: { pk: "slug", fields: ["title", "body"] },
};

export const sha = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 16);
type Lang = "en" | "zh";
const LANGS: Lang[] = ["en", "zh"];

/** Fusionne la saisie du formulaire (FR/EN/中文) avec l'existant : une correction manuelle passe en « Relu ». */
export function mergeTranslatable(
  existing: { value?: L10n; meta?: TrMeta[string] },
  form: { fr: string; en: string; zh: string; ok: Record<Lang, boolean> },
) {
  const value: L10n = {};
  const meta: TrMeta[string] = { ...(existing.meta ?? {}) };
  const fr = form.fr.trim();
  if (fr) value.fr = fr;
  const h = sha(fr);
  for (const l of LANGS) {
    const nv = form[l].trim();
    const prev = (existing.value?.[l] ?? "").trim();
    if (!nv) { delete meta[l]; continue; }
    value[l] = nv;
    if (nv !== prev || form.ok[l]) meta[l] = { status: "reviewed", hash: h };
  }
  return { value, meta };
}

const GLOSSARY = `Glossaire (garder ces termes cohérents) :
- MOQ / quantité minimale : EN "MOQ" ; ZH 起订量
- lot : EN "lot" ; ZH 批次
- arrivage : EN "arrival" ; ZH 到货
- en stock : EN "in stock" ; ZH 现货
- sur demande : EN "on request" ; ZH 按需采购
- sourcing : EN "sourcing" ; ZH 采购代办
- base (entrepôt au Bénin) : EN "base" ; ZH 仓库
- pôle (catégorie de produits) : EN "category" ; ZH 类别
- FCFA, WhatsApp, The Key Group : ne pas traduire`;

const SYSTEM = `Tu es traducteur commercial pour The Key Group, une entreprise d'import-export Chine / Afrique de l'Ouest.
Traduis du français vers les langues demandées (en = anglais, zh = chinois simplifié).
Règles :
- Style clair, commercial, naturel. Pas d'ajout ni de commentaire.
- Ne traduis pas les références, chiffres, prix, URL, noms propres et marques.
- Conserve exactement les retours à la ligne, les préfixes "## " et "- ", et les passages entre crochets [comme ceci] (traduis le contenu des crochets mais garde les crochets).
- Si un texte est vide, renvoie une chaîne vide.
${GLOSSARY}
Réponds uniquement par un objet JSON : {"en": {"champ": "..."}, "zh": {"champ": "..."}} avec seulement les langues et champs demandés.`;

async function callModel(payload: Record<string, unknown>): Promise<Record<string, Record<string, string>> | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { console.warn("[translate] ANTHROPIC_API_KEY absente : traduction ignorée"); return null; }
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.TRANSLATION_MODEL || "claude-haiku-5-5", max_tokens: 8000, system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(payload) }],
    }),
  });
  if (!res.ok) { console.error("[translate] API", res.status, (await res.text()).slice(0, 300)); return null; }
  const data = await res.json();
  const text: string = (data.content ?? []).map((c: { text?: string }) => c.text ?? "").join("");
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim());
  } catch {
    console.error("[translate] réponse non JSON", text.slice(0, 200));
    return null;
  }
}

/**
 * Traduit les champs d'une ligne. Règles :
 * - un champ « Relu » n'est jamais écrasé ; si le français a changé il passe en « stale » (à confirmer) ;
 * - un champ « Auto » est retraduit quand le français change ;
 * - `force` retraduit les champs demandés, même relus (action explicite de l'admin).
 */
export async function translateRow(table: string, id: string, opts: { force?: string[] } = {}) {
  const cfg = TR_TABLES[table];
  if (!cfg || !process.env.SUPABASE_SERVICE_ROLE_KEY) return 0;
  const db = adminClient();
  const { data: row, error } = await db.from(table).select("*").eq(cfg.pk, id).single();
  if (error || !row) { console.error("[translate] ligne introuvable", table, id); return 0; }
  const meta: TrMeta = { ...(row.tr_meta ?? {}) };
  const todo: Record<Lang, Record<string, string>> = { en: {}, zh: {} };
  const hashes: Record<string, string> = {};
  const patch: Record<string, L10n> = {};

  for (const f of cfg.fields) {
    const val: L10n = { ...(row[f] ?? {}) };
    const fr = (val.fr ?? "").trim();
    const h = sha(fr);
    hashes[f] = h;
    meta[f] = { ...(meta[f] ?? {}) };
    for (const l of LANGS) {
      const st = meta[f][l];
      const forced = opts.force?.includes(f);
      if (!fr) { delete val[l]; delete meta[f][l]; continue; }
      if (forced) { todo[l][f] = fr; continue; }
      if (!val[l] || !st) { if (!val[l]) todo[l][f] = fr; else meta[f][l] = { status: "auto", hash: h }; continue; }
      if (st.hash && st.hash !== h) {
        if (st.status === "reviewed") meta[f][l] = { ...st, status: "stale" };
        else todo[l][f] = fr;
      }
    }
    patch[f] = val;
  }

  const ask: Record<string, Record<string, string>> = {};
  for (const l of LANGS) if (Object.keys(todo[l]).length) ask[l] = todo[l];
  let count = 0;
  if (Object.keys(ask).length) {
    const out = await callModel(ask);
    if (out) {
      for (const l of LANGS) {
        for (const [f, txt] of Object.entries(out[l] ?? {})) {
          if (!(f in todo[l]) || typeof txt !== "string") continue;
          patch[f] = { ...patch[f], [l]: txt };
          meta[f][l] = { status: "auto", hash: hashes[f] };
          count++;
        }
      }
    }
  }
  await db.from(table).update({ ...patch, tr_meta: meta }).eq(cfg.pk, id);
  return count;
}
