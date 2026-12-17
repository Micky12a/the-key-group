"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireOwner, requireStaff } from "@/lib/admin/auth";
import { BLOCKS, ENTITIES, type Field } from "@/lib/admin/entities";
import { createServer } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { mergeTranslatable, translateRow, TR_TABLES } from "@/lib/translate";
import type { L10n, TrMeta } from "@/lib/types";

export type FormState = { ok?: boolean; error?: string; message?: string };

const refresh = () => { revalidatePath("/", "layout"); revalidatePath("/admin", "layout"); };
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const bg = (table: string, id: string, force?: string[]) => after(() => translateRow(table, id, { force }).catch((e) => console.error("[translate]", e)));

/** Lit un champ à trois langues du formulaire et le fusionne avec l'existant. */
function readTr(fd: FormData, name: string, existing: { value?: L10n; meta?: TrMeta[string] }) {
  return mergeTranslatable(existing, {
    fr: str(fd, `${name}__fr`), en: str(fd, `${name}__en`), zh: str(fd, `${name}__zh`),
    ok: { en: fd.get(`${name}__ok_en`) === "on", zh: fd.get(`${name}__ok_zh`) === "on" },
  });
}

// ---------- Connexion ----------
export async function login(_p: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createServer();
  const { error } = await supabase.auth.signInWithPassword({ email: str(fd, "email"), password: String(fd.get("password") ?? "") });
  if (error) return { error: "Email ou mot de passe incorrect." };
  redirect("/admin");
}
export async function logout() {
  const supabase = await createServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Enregistrement générique (articles, arrivages, pôles, FAQ, témoignages, bannières) ----------
export async function saveEntity(key: string, id: string, _p: FormState, fd: FormData): Promise<FormState> {
  const ent = ENTITIES[key];
  if (!ent) return { error: "Type inconnu." };
  const { supabase } = ent.owner ? await requireOwner() : await requireStaff();
  const isNew = id === "new";
  let existing: Record<string, unknown> = {};
  if (!isNew) {
    const { data } = await supabase.from(ent.table).select("*").eq("id", id).single();
    existing = data ?? {};
  }
  const row: Record<string, unknown> = {};
  const trMeta: TrMeta = { ...((existing.tr_meta as TrMeta) ?? {}) };
  for (const f of ent.fields as Field[]) {
    switch (f.type) {
      case "tr-text": case "tr-textarea": {
        const m = readTr(fd, f.name, { value: existing[f.name] as L10n, meta: trMeta[f.name] });
        if (f.required && !m.value.fr) return { error: `« ${f.label} » est obligatoire en français.` };
        row[f.name] = m.value; trMeta[f.name] = m.meta; break;
      }
      case "number": { const v = str(fd, f.name); row[f.name] = v === "" ? null : Number(v); break; }
      case "bool": row[f.name] = fd.get(f.name) === "on"; break;
      case "photos": { try { row[f.name] = JSON.parse(str(fd, f.name) || "[]"); } catch { row[f.name] = []; } break; }
      case "lotitems": break;
      default: { const v = str(fd, f.name); if (f.required && !v) return { error: `« ${f.label} » est obligatoire.` }; row[f.name] = v || null; }
    }
  }
  row.tr_meta = trMeta;
  if (ent.key === "poles" && typeof row.slug === "string") row.slug = row.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-");

  const q = isNew ? supabase.from(ent.table).insert(row).select("id").single() : supabase.from(ent.table).update(row).eq("id", id).select("id").single();
  const { data, error } = await q;
  if (error) return { error: error.code === "23505" ? "Cette valeur existe déjà (numéro de lot ou identifiant)." : error.message };
  const savedId = data.id as string;

  if (ent.key === "arrivages") {
    const ids = fd.getAll("product_ids").map(String);
    await supabase.from("lot_items").delete().eq("lot_id", savedId);
    if (ids.length) await supabase.from("lot_items").insert(ids.map((p) => ({ lot_id: savedId, product_id: p })));
  }
  refresh();
  bg(ent.table, savedId);
  if (isNew) redirect(`/admin/${ent.key}/${savedId}?saved=1`);
  return { ok: true, message: "Enregistré. Les traductions se mettent à jour en arrière-plan." };
}

export async function deleteEntity(key: string, id: string) {
  const ent = ENTITIES[key];
  const { supabase } = ent.owner ? await requireOwner() : await requireStaff();
  await supabase.from(ent.table).delete().eq("id", id);
  refresh();
  redirect(`/admin/${key}`);
}

export async function setProductStatus(id: string, status: string) {
  const { supabase } = await requireStaff();
  if (!["stock", "arrival", "request"].includes(status)) return;
  await supabase.from("products").update({ status }).eq("id", id);
  refresh();
}
export async function setVisible(table: "products" | "lots", id: string, visible: boolean) {
  const { supabase } = await requireStaff();
  await supabase.from(table).update({ visible }).eq("id", id);
  refresh();
}

// ---------- Traductions ----------
export async function retranslate(table: string, id: string, field: string): Promise<FormState> {
  if (!TR_TABLES[table]) return { error: "Table inconnue." };
  await requireStaff();
  if (!process.env.ANTHROPIC_API_KEY) return { error: "ANTHROPIC_API_KEY n’est pas configurée." };
  const n = await translateRow(table, id, { force: [field] });
  refresh();
  return n ? { ok: true, message: "Traduction mise à jour." } : { error: "La traduction a échoué. Réessayez." };
}

export async function markReviewed(table: string, id: string) {
  await requireStaff();
  const cfg = TR_TABLES[table];
  if (!cfg) return;
  const db = adminClient();
  const { data } = await db.from(table).select(`${cfg.pk},tr_meta`).eq(cfg.pk, id).single();
  if (!data) return;
  const meta = ((data as unknown as { tr_meta: TrMeta }).tr_meta ?? {}) as TrMeta;
  for (const f of Object.keys(meta)) for (const l of ["en", "zh"] as const) if (meta[f][l]) meta[f][l] = { ...meta[f][l]!, status: "reviewed" };
  await db.from(table).update({ tr_meta: meta }).eq(cfg.pk, id);
  refresh();
}

// ---------- Réglages, textes, pages légales ----------
const digits = (s: string) => s.replace(/\D/g, "");
const parseList = (s: string): string[] => { try { const v = JSON.parse(s || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

export async function saveSettings(_p: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const templates: Record<string, Record<string, string>> = {};
  for (const l of ["fr", "en", "zh"]) {
    const t: Record<string, string> = {};
    for (const k of ["msg", "msg2", "msg3", "msg_lot"]) { const v = str(fd, `wa_${l}_${k}`); if (v) t[k] = v; }
    templates[l] = t;
  }
  const rate = Number(str(fd, "rate_cny"));
  if (!digits(str(fd, "whatsapp_benin")) || !digits(str(fd, "whatsapp_china"))) return { error: "Les deux numéros WhatsApp sont obligatoires." };
  const entries: Record<string, unknown> = {
    whatsapp_benin: digits(str(fd, "whatsapp_benin")), whatsapp_china: digits(str(fd, "whatsapp_china")),
    rate_cny: rate > 0 ? rate : 83, map_embed_url: str(fd, "map_embed_url"),
    socials: { facebook: str(fd, "facebook"), instagram: str(fd, "instagram"), tiktok: str(fd, "tiktok"), youtube: str(fd, "youtube") },
    wa_templates: templates, base_photos: parseList(str(fd, "base_photos")), china_photos: parseList(str(fd, "china_photos")), base_video: str(fd, "base_video"),
  };
  const { error } = await supabase.from("settings").upsert(Object.entries(entries).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() })));
  if (error) return { error: error.message };
  refresh();
  return { ok: true, message: "Réglages enregistrés." };
}


export async function saveBlocks(_p: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const { data: rows } = await supabase.from("content_blocks").select("*");
  const by = new Map((rows ?? []).map((r) => [r.key as string, r]));
  for (const key of BLOCKS) {
    const ex = by.get(key);
    const m = readTr(fd, key, { value: ex?.value as L10n, meta: (ex?.tr_meta as TrMeta)?.value });
    const { error } = await supabase.from("content_blocks").upsert({ key, value: m.value, tr_meta: { value: m.meta }, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    bg("content_blocks", key);
  }
  refresh();
  return { ok: true, message: "Textes enregistrés. Les traductions se mettent à jour en arrière-plan." };
}

export async function saveLegal(_p: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireOwner();
  const slug = str(fd, "slug");
  const { data: ex } = await supabase.from("legal_pages").select("*").eq("slug", slug).maybeSingle();
  const meta = (ex?.tr_meta ?? {}) as TrMeta;
  const title = readTr(fd, "title", { value: ex?.title, meta: meta.title });
  const body = readTr(fd, "body", { value: ex?.body, meta: meta.body });
  const { error } = await supabase.from("legal_pages").upsert({ slug, title: title.value, body: body.value, tr_meta: { title: title.meta, body: body.meta }, updated_at: new Date().toISOString() });
  if (error) return { error: error.message };
  refresh();
  bg("legal_pages", slug);
  return { ok: true, message: "Page enregistrée. Les traductions restent masquées sur le site tant qu’elles ne sont pas relues." };
}

// ---------- Demandes ----------
export async function setLeadStatus(id: string, status: string) {
  const { supabase } = await requireStaff();
  await supabase.from("leads").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}
export async function saveLeadNote(id: string, note: string) {
  const { supabase } = await requireStaff();
  await supabase.from("leads").update({ internal_note: note.slice(0, 4000) || null }).eq("id", id);
  revalidatePath("/admin", "layout");
}
export async function deleteLead(id: string) {
  const { supabase } = await requireOwner();
  await supabase.from("leads").delete().eq("id", id);
  revalidatePath("/admin", "layout");
}

// ---------- Import CSV ----------
export type ImportRow = { nom: string; pole?: string; statut?: string; prix?: string; achat?: string; moq?: string; description?: string; visible?: string };

export async function importProducts(rows: ImportRow[]): Promise<FormState & { count?: number }> {
  const { supabase } = await requireStaff();
  const { data: poles } = await supabase.from("poles").select("id,slug,name");
  const findPole = (v?: string) => {
    const n = (v ?? "").trim().toLowerCase();
    if (!n) return null;
    return (poles ?? []).find((p) => p.slug === n || (p.name?.fr ?? "").toLowerCase() === n)?.id ?? null;
  };
  const statuses: Record<string, string> = { stock: "stock", arrivage: "arrival", arrival: "arrival", demande: "request", request: "request" };
  const buys: Record<string, string> = { detail: "retail", détail: "retail", lot: "lot", "les deux": "both", both: "both" };
  const payload = rows.filter((r) => r.nom?.trim()).slice(0, 500).map((r) => ({
    name: { fr: r.nom.trim() }, description: r.description?.trim() ? { fr: r.description.trim() } : {},
    pole_id: findPole(r.pole), status: statuses[(r.statut ?? "").toLowerCase()] ?? "request",
    price_fcfa: Number(String(r.prix ?? "").replace(/\D/g, "")) || null,
    buy_mode: buys[(r.achat ?? "").toLowerCase()] ?? "both", moq: Number(r.moq) > 0 ? Number(r.moq) : null,
    visible: !/^(non|no|0|false)$/i.test((r.visible ?? "").trim()), tr_meta: {},
  }));
  if (!payload.length) return { error: "Aucune ligne valide (colonne « nom » obligatoire)." };
  const { data, error } = await supabase.from("products").insert(payload).select("id");
  if (error) return { error: error.message };
  refresh();
  const ids = (data ?? []).map((d) => d.id as string);
  after(async () => { for (const id of ids) await translateRow("products", id).catch(console.error); });
  return { ok: true, count: ids.length, message: `${ids.length} articles importés. Les traductions arrivent en arrière-plan.` };
}

// ---------- Utilisateurs ----------
export async function createUser(_p: FormState, fd: FormData): Promise<FormState> {
  await requireOwner();
  const email = str(fd, "email"), password = String(fd.get("password") ?? ""), role = str(fd, "role") === "owner" ? "owner" : "staff";
  if (!email || password.length < 8) return { error: "Email requis et mot de passe d’au moins 8 caractères." };
  const db = adminClient();
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: str(fd, "name") || email.split("@")[0] } });
  if (error) return { error: error.message };
  await db.from("profiles").update({ role, full_name: str(fd, "name") || email.split("@")[0] }).eq("id", data.user.id);
  revalidatePath("/admin/utilisateurs");
  return { ok: true, message: "Compte créé. Transmettez-lui son mot de passe de façon sûre." };
}
export async function setUserRole(id: string, role: "owner" | "staff") {
  const s = await requireOwner();
  if (id === s.user.id) return;
  await adminClient().from("profiles").update({ role }).eq("id", id);
  revalidatePath("/admin/utilisateurs");
}
export async function deleteUser(id: string) {
  const s = await requireOwner();
  if (id === s.user.id) return;
  await adminClient().auth.admin.deleteUser(id);
  revalidatePath("/admin/utilisateurs");
}
