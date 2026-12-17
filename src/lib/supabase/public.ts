import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./url";

export const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

/** Client anonyme sans cookies, avec un délai maximum de 8 secondes par requête. */
export function publicClient(): SupabaseClient {
  if (!client) {
    client = createClient(supabaseUrl(), process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
    });
  }
  return client;
}