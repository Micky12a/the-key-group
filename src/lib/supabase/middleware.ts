import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseUrl } from "./url";

const isNetworkError = (e: { name?: string; status?: number; message?: string } | null | undefined) =>
  !!e && (e.name === "AuthRetryableFetchError" || e.status === 0 || /fetch|network|timeout|abort/i.test(e.message ?? ""));

/** Rafraîchit la session et protège /admin. Une coupure réseau ne déconnecte pas l'utilisateur. */
export async function updateSession(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = supabaseUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = req.nextUrl.pathname === "/admin/login";
  if (!url || !key) return isLogin ? res : NextResponse.redirect(new URL("/admin/login", req.url));

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(6000) }) },
  });

  let user = null;
  let offline = false;
  try {
    const { data, error } = await supabase.auth.getUser();
    user = data.user;
    if (!user && isNetworkError(error)) offline = true;
  } catch {
    offline = true;
  }

  // Réseau coupé mais cookie de session présent : on laisse passer, sans déconnecter.
  const hasSessionCookie = req.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
  if (offline && hasSessionCookie) return res;

  if (!user && !isLogin) return NextResponse.redirect(new URL("/admin/login", req.url));
  if (user && isLogin) return NextResponse.redirect(new URL("/admin", req.url));
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}