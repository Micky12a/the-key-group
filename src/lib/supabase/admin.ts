import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./url";

/** Clé service_role : jamais côté navigateur. Sert aux traductions en arrière-plan et à la gestion des utilisateurs. */
export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante");
  return createClient(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
