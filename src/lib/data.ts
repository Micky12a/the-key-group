import demoRaw from "./demo-data.json";
import { hasSupabase, publicClient } from "./supabase/public";
import type { Faq, L10n, LegalPage, Lot, LotVM, Pole, Product, ProductVM, Settings, Slide, Testimonial } from "./types";

const demo = demoRaw as unknown as {
  poles: Pole[]; products: Product[]; lots: Lot[]; lot_items: { lot_id: string; product_id: string }[];
  faqs: Faq[]; slides: Slide[]; blocks: Record<string, L10n>; settings: Settings; legal: LegalPage[];
};

function failed(what: string, e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  if (process.env.NODE_ENV === "production") throw new Error(`[data] ${what}: ${msg}`);
  console.warn(`[data] ${what}: ${msg} (données de démonstration utilisées)`);
}

/** Lit une table avec le client anonyme. Sans Supabase configuré, renvoie le repli (aperçu de démonstration). */
async function read<T>(table: string, fallback: T[], shape?: (b: any) => any): Promise<T[]> {
  if (!hasSupabase) return fallback;
  try {
    const base = publicClient().from(table).select("*");
    const { data, error } = await (shape ? shape(base) : base);
    if (error) throw new Error(error.message);
    return (data ?? []) as T[];
  } catch (e) {
    failed(table, e);
    return fallback;
  }
}

export async function getSettings(): Promise<Settings> {
  const defaults: Settings = { ...demo.settings };
  if (!hasSupabase) return defaults;
  try {
    const { data, error } = await publicClient().from("settings").select("key,value");
    if (error) throw new Error(error.message);
    const out: Record<string, unknown> = { ...defaults };
    for (const r of data ?? []) out[r.key] = r.value;
    return out as Settings;
  } catch (e) {
    failed("settings", e);
    return defaults;
  }
}

export async function getBlocks(): Promise<Record<string, L10n>> {
  if (!hasSupabase) return demo.blocks;
  try {
    const { data, error } = await publicClient().from("content_blocks").select("key,value");
    if (error) throw new Error(error.message);
    const out: Record<string, L10n> = { ...demo.blocks };
    for (const r of data ?? []) out[r.key] = r.value as L10n;
    return out;
  } catch (e) {
    failed("content_blocks", e);
    return demo.blocks;
  }
}

export const getPoles = () => read<Pole>("poles", demo.poles, (b) => b.order("sort"));
export const getSlides = () => read<Slide>("slides", demo.slides, (b) => b.order("sort"));
export const getFaqs = () => read<Faq>("faqs", demo.faqs, (b) => b.order("sort"));
export const getTestimonials = () => read<Testimonial>("testimonials", [], (b) => b.order("sort"));

/** Produits visibles avec leur pôle et leur lot (le lot en route est prioritaire pour un arrivage). */
export async function getProducts(): Promise<ProductVM[]> {
  const [poles, products, lots, items] = await Promise.all([
    getPoles(),
    read<Product>("products", demo.products, (b) => b.order("created_at", { ascending: false })),
    read<Lot>("lots", demo.lots),
    read<{ lot_id: string; product_id: string }>("lot_items", demo.lot_items),
  ]);
  const poleById = new Map(poles.map((p) => [p.id, p]));
  const lotById = new Map(lots.map((l) => [l.id, l]));
  const byProduct = new Map<string, Lot[]>();
  for (const it of items) {
    const l = lotById.get(it.lot_id);
    if (l) byProduct.set(it.product_id, [...(byProduct.get(it.product_id) ?? []), l]);
  }
  const pick = (p: Product): Lot | null => {
    const ls = byProduct.get(p.id) ?? [];
    const key = (l: Lot) => l.arrival_date ?? "9999";
    if (p.status === "arrival") {
      const en = ls.filter((l) => l.state === "enroute").sort((a, b) => key(a).localeCompare(key(b)));
      if (en[0]) return en[0];
    }
    return [...ls].sort((a, b) => key(b).localeCompare(key(a)))[0] ?? null;
  };
  return products.map((p) => ({ ...p, pole: poleById.get(p.pole_id ?? "") ?? null, lot: pick(p) }));
}

export async function getProductByRef(ref: number) {
  const all = await getProducts();
  const product = all.find((p) => p.ref === ref) ?? null;
  return { product, all };
}

export async function getLots(): Promise<LotVM[]> {
  const [lots, items, products] = await Promise.all([
    read<Lot>("lots", demo.lots, (b) => b.order("arrival_date", { ascending: false })),
    read<{ lot_id: string; product_id: string }>("lot_items", demo.lot_items),
    getProducts(),
  ]);
  const prodById = new Map(products.map((p) => [p.id, p]));
  return lots.map((l) => ({
    ...l,
    items: items.filter((i) => i.lot_id === l.id).map((i) => prodById.get(i.product_id)).filter(Boolean) as ProductVM[],
  }));
}

/** Page légale. Les traductions ne s'affichent que si elles ont été relues ; sinon repli sur le français. */
export async function getLegal(slug: string, locale: string) {
  const pages = await read<LegalPage>("legal_pages", demo.legal);
  const page = pages.find((p) => p.slug === slug);
  if (!page) return null;
  const ok = (f: "title" | "body") =>
    locale === "fr" || (page[f][locale as "en" | "zh"] && page.tr_meta?.[f]?.[locale as "en" | "zh"]?.status === "reviewed");
  const pickField = (f: "title" | "body") => (ok(f) ? page[f][locale as "fr"] || page[f].fr : page[f].fr) ?? "";
  return {
    slug,
    title: pickField("title"),
    body: pickField("body"),
    updated_at: page.updated_at,
    untranslated: locale !== "fr" && !ok("body"),
  };
}
export const legalSlugs = ["mentions-legales", "conditions-generales-de-vente", "politique-de-confidentialite", "cookies"] as const;

/** Version allégée d'un produit pour les composants client (pas de descriptions ni de traductions). */
export function slim(p: ProductVM): ProductVM {
  return {
    ...p, description: {}, specs: {}, tr_meta: {},
    pole: p.pole ? ({ slug: p.pole.slug, icon: p.pole.icon, name: p.pole.name } as Pole) : null,
    lot: p.lot ? ({ arrival_date: p.lot.arrival_date, code: p.lot.code } as Lot) : null,
  };
}
