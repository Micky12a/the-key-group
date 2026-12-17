"use client";
import { useRef, useState } from "react";
import { compressImage } from "@/lib/image";
import { createBrowser } from "@/lib/supabase/browser";
import Icon from "@/components/ui/Icon";

/** Envoi direct des photos vers Supabase Storage, réduites à 1600 px avant l'envoi pour les connexions lentes. */
export default function PhotoUploader({ name, initial, single = false, folder = "misc" }: { name: string; initial: string[]; single?: boolean; folder?: string }) {
  const [urls, setUrls] = useState<string[]>(initial);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    const sb = createBrowser();
    for (const file of Array.from(files)) {
      setBusy((b) => b + 1);
      try {
        const blob = await compressImage(file);
        const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.jpg`;
        const { error } = await sb.storage.from("media").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw error;
        const url = sb.storage.from("media").getPublicUrl(path).data.publicUrl;
        setUrls((u) => (single ? [url] : [...u, url]));
      } catch (e) {
        setErr("Envoi impossible : " + ((e as Error).message || "vérifiez la connexion") + ". Réessayez.");
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (input.current) input.current.value = "";
  }
  const move = (i: number) => setUrls((u) => [u[i], ...u.filter((_, k) => k !== i)]);
  return (
    <div>
      <input type="hidden" name={name} value={single ? (urls[0] ?? "") : JSON.stringify(urls)} />
      <ul className="flex flex-wrap gap-2">
        {urls.map((u, i) => (
          <li key={u} className="relative size-24 overflow-hidden border border-line bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="size-full object-cover" />
            {i === 0 && !single && <span className="absolute left-0 top-0 bg-brand-600 px-1.5 text-[10.5px] font-semibold text-white">Couverture</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-1 py-0.5 text-white">
              {!single && i > 0 ? <button type="button" onClick={() => move(i)} className="text-[11px] underline">Couv.</button> : <span />}
              <button type="button" onClick={() => setUrls((x) => x.filter((_, k) => k !== i))} aria-label="Retirer"><Icon name="x" className="size-4" /></button>
            </div>
          </li>
        ))}
        {(!single || urls.length === 0) && (
          <li>
            <button type="button" onClick={() => input.current?.click()} className="flex size-24 flex-col items-center justify-center gap-1 border-2 border-dashed border-brand/50 bg-brand-50 text-xs font-semibold text-brand-700">
              <Icon name="camera" className="size-6" />{busy ? "Envoi…" : "Ajouter"}
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple={!single} className="hidden" onChange={(e) => add(e.target.files)} />
      {err && <p role="alert" className="mt-2 text-sm text-alert">{err}</p>}
    </div>
  );
}
