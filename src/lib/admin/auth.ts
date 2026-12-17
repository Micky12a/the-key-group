import "server-only";
import { redirect } from "next/navigation";
import { createServer } from "@/lib/supabase/server";

export type Role = "owner" | "staff";

export async function getSession() {
  const supabase = await createServer();
  const { data, error } = await supabase.auth.getUser();
  if (!data.user) {
    // Réseau coupé : on n'expulse pas l'utilisateur, on affiche une page d'attente.
    if (error && (error.name === "AuthRetryableFetchError" || error.status === 0 || /fetch|network|timeout/i.test(error.message))) {
      redirect("/admin/hors-ligne");
    }
    return null;
  }
  const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id", data.user.id).maybeSingle();
  if (!profile) return null;
  return { supabase, user: data.user, name: profile.full_name as string | null, role: profile.role as Role };
}

export async function requireStaff() {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}

export async function requireOwner() {
  const s = await requireStaff();
  if (s.role !== "owner") redirect("/admin?denied=1");
  return s;
}
