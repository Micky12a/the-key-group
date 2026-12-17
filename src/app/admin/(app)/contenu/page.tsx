import Link from "next/link";
import { requireOwner } from "@/lib/admin/auth";
import Icon from "@/components/ui/Icon";

const CARDS = [
  ["/admin/contenu/reglages", "Réglages", "Numéros WhatsApp, taux yuan, messages pré-remplis, carte, réseaux, photos de la base", "chat"],
  ["/admin/contenu/textes", "Textes de À propos et coordonnées", "Histoire, base, présence en Chine, pays, chiffres, adresse, horaires", "file"],
  ["/admin/bannieres", "Bannières de l’accueil", "Visuels et messages du carrousel", "globe"],
  ["/admin/poles", "Pôles de produits", "Noms, icônes et ordre", "box"],
  ["/admin/faq", "Questions fréquentes", "Questions et réponses par groupe", "list"],
  ["/admin/temoignages", "Témoignages", "Avis et photos de livraisons", "user"],
  ["/admin/contenu/legal", "Pages légales", "Mentions, conditions de vente, confidentialité, cookies", "shield"],
];

export default async function ContentHub() {
  await requireOwner();
  return (
    <div>
      <h1 className="mb-5 font-display text-2xl font-bold">Contenu du site</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {CARDS.map(([href, t, d, i]) => (
          <Link key={href} href={href} className="flex gap-4 border border-line bg-white p-5 hover:border-brand-600">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon name={i} /></span>
            <span><span className="block font-display text-[17px] font-semibold">{t}</span><span className="mt-0.5 block text-sm text-muted">{d}</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
