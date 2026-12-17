import type { Locale } from "@/i18n/routing";

export type L10n = Partial<Record<Locale, string>>;
export type TrState = { status: "auto" | "reviewed" | "stale"; hash?: string };
export type TrMeta = Record<string, Partial<Record<"en" | "zh", TrState>>>;
export type Status = "stock" | "arrival" | "request";
export type BuyMode = "retail" | "lot" | "both";

export type Pole = { id: string; slug: string; icon: string; name: L10n; sort: number; visible: boolean; tr_meta: TrMeta };
export type Product = {
  id: string; ref: number; pole_id: string | null; name: L10n; description: L10n; specs: L10n;
  status: Status; price_fcfa: number | null; buy_mode: BuyMode; moq: number | null; photos: string[];
  visible: boolean; tr_meta: TrMeta; created_at: string;
};
export type Lot = {
  id: string; code: string; state: "enroute" | "arrived"; arrival_date: string | null; reserve_until: string | null;
  title: L10n; notes: L10n; photos: string[]; video_url: string | null; visible: boolean; tr_meta: TrMeta;
};
export type Faq = { id: string; grp: string; question: L10n; answer: L10n; sort: number; visible: boolean; tr_meta: TrMeta };
export type Testimonial = { id: string; author: string; place: string | null; text: L10n; photo: string | null; sort: number; visible: boolean; tr_meta: TrMeta };
export type Slide = { id: string; title: L10n; subtitle: L10n; cta_label: L10n; cta_href: string | null; image: string | null; sort: number; visible: boolean; tr_meta: TrMeta };
export type LegalPage = { slug: string; title: L10n; body: L10n; tr_meta: TrMeta; updated_at: string };

export type Settings = {
  whatsapp_benin: string; whatsapp_china: string; rate_cny: number; map_embed_url: string;
  socials: { facebook?: string; instagram?: string; tiktok?: string; youtube?: string };
  wa_templates: Partial<Record<Locale, Partial<Record<"msg" | "msg2" | "msg3" | "msg_lot", string>>>>;
  base_photos?: string[]; china_photos?: string[]; base_video?: string;
};

export type ProductVM = Product & { pole: Pole | null; lot: Lot | null };
export type LotVM = Lot & { items: ProductVM[] };
