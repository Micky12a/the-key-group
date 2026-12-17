export type FieldType = "text" | "textarea" | "number" | "select" | "bool" | "photos" | "photo" | "tr-text" | "tr-textarea" | "date" | "url" | "lotitems";
export type Field = {
  name: string; label: string; type: FieldType; help?: string; required?: boolean; placeholder?: string;
  options?: { value: string; label: string }[]; optionsFrom?: "poles"; half?: boolean;
};
export type Entity = {
  key: string; table: string; pk: "id"; label: string; singular: string; owner: boolean; fields: Field[];
  order: { col: string; asc: boolean }; hint?: string;
};

const ICONS = ["bag", "chair", "gear", "truck", "shirt", "gem", "box", "globe"].map((v) => ({ value: v, label: v }));

export const ENTITIES: Record<string, Entity> = {
  articles: {
    key: "articles", table: "products", pk: "id", label: "Articles", singular: "article", owner: false,
    order: { col: "created_at", asc: false },
    fields: [
      { name: "photos", label: "Photos", type: "photos", help: "La première photo sert de couverture. Photographiez sans texte incrusté : il ne serait pas traduit." },
      { name: "name", label: "Nom", type: "tr-text", required: true },
      { name: "pole_id", label: "Pôle", type: "select", optionsFrom: "poles", half: true },
      { name: "status", label: "Statut", type: "select", half: true, options: [{ value: "stock", label: "En stock" }, { value: "arrival", label: "En arrivage" }, { value: "request", label: "Sur demande" }] },
      { name: "price_fcfa", label: "Prix affiché « dès » (FCFA)", type: "number", half: true, help: "Laisser vide pour afficher « Sur devis »." },
      { name: "buy_mode", label: "Mode d’achat", type: "select", half: true, options: [{ value: "both", label: "Détail et lot" }, { value: "retail", label: "Détail seulement" }, { value: "lot", label: "Lot seulement" }] },
      { name: "moq", label: "Quantité minimale (MOQ)", type: "number", half: true },
      { name: "description", label: "Description", type: "tr-textarea" },
      { name: "specs", label: "Caractéristiques", type: "tr-textarea", help: "Une par ligne, sous la forme « Matière : cuir »." },
      { name: "visible", label: "Visible sur le site", type: "bool" },
    ],
  },
  arrivages: {
    key: "arrivages", table: "lots", pk: "id", label: "Arrivages", singular: "arrivage", owner: false,
    order: { col: "arrival_date", asc: false },
    fields: [
      { name: "photos", label: "Photos de réception", type: "photos" },
      { name: "code", label: "Numéro du lot", type: "text", required: true, half: true, placeholder: "A-1215" },
      { name: "state", label: "Situation", type: "select", half: true, options: [{ value: "enroute", label: "En route" }, { value: "arrived", label: "Déjà arrivé" }] },
      { name: "arrival_date", label: "Date d’arrivée (prévue ou réelle)", type: "date", half: true },
      { name: "reserve_until", label: "Pré-réservation jusqu’au", type: "date", half: true, help: "Facultatif. Affiche un décompte réel sur le site." },
      { name: "title", label: "Titre", type: "tr-text" },
      { name: "notes", label: "Description du lot", type: "tr-textarea" },
      { name: "video_url", label: "Vidéo (lien .mp4 ou lien externe)", type: "url" },
      { name: "product_ids", label: "Articles du lot", type: "lotitems" },
      { name: "visible", label: "Publié", type: "bool" },
    ],
  },
  poles: {
    key: "poles", table: "poles", pk: "id", label: "Pôles", singular: "pôle", owner: true, order: { col: "sort", asc: true },
    fields: [
      { name: "name", label: "Nom", type: "tr-text", required: true },
      { name: "slug", label: "Identifiant dans l’adresse", type: "text", required: true, half: true, help: "Lettres minuscules et tirets : mode, machines…" },
      { name: "icon", label: "Icône", type: "select", half: true, options: ICONS },
      { name: "sort", label: "Ordre d’affichage", type: "number", half: true },
      { name: "visible", label: "Visible", type: "bool" },
    ],
  },
  faq: {
    key: "faq", table: "faqs", pk: "id", label: "Questions fréquentes", singular: "question", owner: true, order: { col: "sort", asc: true },
    fields: [
      { name: "grp", label: "Groupe", type: "select", half: true, options: [["delais", "Délais"], ["paiement", "Paiement et acompte"], ["garanties", "Garanties et retours"], ["douane", "Douane"], ["livraison", "Livraison et retrait"], ["general", "Général"]].map(([value, label]) => ({ value, label })) },
      { name: "sort", label: "Ordre", type: "number", half: true },
      { name: "question", label: "Question", type: "tr-text", required: true },
      { name: "answer", label: "Réponse", type: "tr-textarea", required: true },
      { name: "visible", label: "Visible", type: "bool" },
    ],
  },
  temoignages: {
    key: "temoignages", table: "testimonials", pk: "id", label: "Témoignages", singular: "témoignage", owner: true, order: { col: "sort", asc: true },
    hint: "N’ajoutez que de vrais témoignages de clients.",
    fields: [
      { name: "author", label: "Nom du client", type: "text", required: true, half: true },
      { name: "place", label: "Ville ou pays", type: "text", half: true },
      { name: "text", label: "Témoignage", type: "tr-textarea", required: true },
      { name: "photo", label: "Photo de la livraison", type: "photo" },
      { name: "sort", label: "Ordre", type: "number", half: true },
      { name: "visible", label: "Visible", type: "bool" },
    ],
  },
  bannieres: {
    key: "bannieres", table: "slides", pk: "id", label: "Bannières de l’accueil", singular: "bannière", owner: true, order: { col: "sort", asc: true },
    hint: "Image conseillée : 1600 × 700 px, sans texte incrusté. Sans image, un fond aux couleurs de la marque est utilisé.",
    fields: [
      { name: "image", label: "Image", type: "photo" },
      { name: "title", label: "Titre", type: "tr-text", required: true },
      { name: "subtitle", label: "Sous-titre", type: "tr-textarea" },
      { name: "cta_label", label: "Texte du bouton", type: "tr-text" },
      { name: "cta_href", label: "Lien du bouton", type: "select", half: true, options: [["/catalogue", "Catalogue"], ["/arrivages", "Arrivages"], ["/sourcing", "Sourcing"], ["/a-propos#base", "Notre base"], ["/contact", "Contact"]].map(([value, label]) => ({ value, label })) },
      { name: "sort", label: "Ordre", type: "number", half: true },
      { name: "visible", label: "Visible", type: "bool" },
    ],
  },
};

export const entityByTable = (table: string) => Object.values(ENTITIES).find((e) => e.table === table);
export const STATUS_LABEL: Record<string, string> = { stock: "En stock", arrival: "En arrivage", request: "Sur demande" };
export const LEAD_STATUS: [string, string][] = [["new", "Nouveau"], ["quote", "Devis envoyé"], ["deposit", "Acompte reçu"], ["delivered", "Livré"], ["lost", "Perdu"]];
export const LEAD_KIND: Record<string, string> = { order: "Commande", sourcing: "Sourcing", visit: "Visite", contact: "Contact", lot: "Réservation de lot" };

export const BLOCKS = ["about_story", "about_base", "about_china", "about_zones", "about_numbers", "address", "hours"] as const;
export const BLOCK_LABELS: Record<string, { label: string; multiline: boolean; help?: string }> = {
  about_story: { label: "À propos : histoire de l’entreprise", multiline: true },
  about_base: { label: "À propos : notre base au Bénin", multiline: true },
  about_china: { label: "À propos : notre présence en Chine", multiline: true },
  about_zones: { label: "À propos : pays où nous intervenons", multiline: true },
  about_numbers: { label: "À propos : chiffres", multiline: true, help: "Une ligne par chiffre, uniquement des chiffres vérifiables. Laisser vide pour masquer la section." },
  address: { label: "Adresse de la base", multiline: true },
  hours: { label: "Horaires de la base", multiline: true },
};
