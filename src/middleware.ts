import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

const intl = createMiddleware(routing);

export default async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/admin")) return updateSession(req);
  return intl(req);
}

export const config = {
  // Tout sauf l'API, les fichiers statiques (avec un point) et les internes Next.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
