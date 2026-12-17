import { NextResponse } from "next/server";
import { publicClient, hasSupabase } from "@/lib/supabase/public";

const KINDS = ["order", "sourcing", "visit", "contact", "lot"];
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 12; // 12 demandes / 10 min / IP (par instance serveur)
}
const clip = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "bad_json" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // champ piège rempli par les robots
  const code = String(b.code ?? "");
  if (!/^L-[A-Z0-9]{4,8}$/.test(code) || !KINDS.includes(String(b.kind))) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (b.kind === "sourcing" || b.kind === "contact") {
    if (!clip(b.name, 120) || !clip(b.whatsapp, 40)) return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  if (!hasSupabase) return NextResponse.json({ ok: true, code, demo: true });
  const row = {
    code, kind: b.kind, name: clip(b.name, 120), whatsapp: clip(b.whatsapp, 40), country: clip(b.country, 80),
    product: clip(b.product, 500), reference_url: clip(b.reference_url, 500), photo_path: clip(b.photo_path, 300),
    quantity: clip(b.quantity, 80), budget: clip(b.budget, 80), message: clip(b.message, 2000), lang: clip(b.lang, 5),
  };
  const { error } = await publicClient().from("leads").insert(row);
  if (error) {
    console.error("[lead]", error.message);
    return NextResponse.json({ error: error.code === "23505" ? "duplicate" : "db" }, { status: error.code === "23505" ? 409 : 500 });
  }
  return NextResponse.json({ ok: true, code });
}
