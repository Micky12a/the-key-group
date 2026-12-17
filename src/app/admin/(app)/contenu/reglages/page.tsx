import { requireOwner } from "@/lib/admin/auth";
import { saveSettings } from "@/app/admin/actions";
import FormShell from "@/components/admin/FormShell";
import PhotoUploader from "@/components/admin/PhotoUploader";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
const TPL: [string, string, string][] = [
  ["msg", "Commande d’un produit", "Variables : {p} produit, {id} référence, {s} statut, {ty} type d’achat, {q} quantité, {l} dossier"],
  ["msg2", "Demande de sourcing", "Variables : {l} {p} {r} {q} {b} {c}"],
  ["msg3", "Visite de la base", "Variable : {l}"],
  ["msg_lot", "Réservation d’un lot", "Variables : {c} lot, {d} date, {l} dossier"],
];

export default async function SettingsPage() {
  await requireOwner();
  const s = await getSettings();
  return (
    <div className="max-w-3xl">
      <h1 className="mb-5 font-display text-2xl font-bold">Réglages</h1>
      <FormShell action={saveSettings}>
        <section className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
          <h2 className="font-display text-lg font-semibold sm:col-span-2">Numéros et prix</h2>
          <div><label className="label">WhatsApp / appel Bénin</label><input name="whatsapp_benin" defaultValue={s.whatsapp_benin} className="field" inputMode="tel" /><p className="mt-1 text-xs text-muted">Avec l’indicatif, sans +, ex. 2290190303245</p></div>
          <div><label className="label">WhatsApp Chine</label><input name="whatsapp_china" defaultValue={s.whatsapp_china} className="field" inputMode="tel" /></div>
          <div><label className="label">Taux : 1 yuan = … FCFA</label><input name="rate_cny" type="number" step="0.1" defaultValue={s.rate_cny} className="field" /><p className="mt-1 text-xs text-muted">Sert à afficher les prix en yuans sur la version chinoise.</p></div>
          <div><label className="label">Lien de carte (OpenStreetMap, intégration)</label><input name="map_embed_url" defaultValue={s.map_embed_url} className="field" placeholder="https://www.openstreetmap.org/export/embed.html?…" /></div>
        </section>
        <section className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
          <h2 className="font-display text-lg font-semibold sm:col-span-2">Photos et vidéo</h2>
          <div className="sm:col-span-2"><span className="label">Photos de la base (page À propos)</span><PhotoUploader name="base_photos" initial={s.base_photos ?? []} folder="base" /></div>
          <div className="sm:col-span-2"><span className="label">Photos de l’équipe en Chine</span><PhotoUploader name="china_photos" initial={s.china_photos ?? []} folder="chine" /></div>
          <div className="sm:col-span-2"><label className="label">Vidéo de la base (lien .mp4)</label><input name="base_video" defaultValue={s.base_video ?? ""} className="field" type="url" /></div>
        </section>
        <section className="grid gap-4 border border-line bg-white p-5 sm:grid-cols-2">
          <h2 className="font-display text-lg font-semibold sm:col-span-2">Réseaux sociaux (liens complets, vide = masqué)</h2>
          {(["facebook", "instagram", "tiktok", "youtube"] as const).map((k) => <div key={k}><label className="label">{k[0].toUpperCase() + k.slice(1)}</label><input name={k} defaultValue={s.socials?.[k] ?? ""} type="url" className="field" /></div>)}
        </section>
        <section className="space-y-3 border border-line bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Messages WhatsApp pré-remplis</h2>
          <p className="text-sm text-muted">Laisser vide pour garder le message par défaut. Le message part dans la langue du visiteur.</p>
          {TPL.map(([k, l, h]) => (
            <details key={k} className="border border-line">
              <summary className="cursor-pointer px-3 py-2.5 font-medium">{l}</summary>
              <div className="space-y-3 p-3"><p className="text-xs text-muted">{h}</p>
                {(["fr", "en", "zh"] as const).map((lg) => <div key={lg}><label className="label">{lg === "fr" ? "Français" : lg === "en" ? "English" : "中文"}</label><textarea name={`wa_${lg}_${k}`} rows={2} defaultValue={s.wa_templates?.[lg]?.[k as "msg"] ?? ""} className="field text-sm" /></div>)}
              </div>
            </details>
          ))}
        </section>
      </FormShell>
    </div>
  );
}
