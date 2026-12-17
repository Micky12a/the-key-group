export function supabaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/^["']|["']$/g, "");
  try {
    return new URL(raw).origin;
  } catch {
    return raw;
  }
}