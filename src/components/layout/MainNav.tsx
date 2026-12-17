"use client";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";

export type NavPole = { slug: string; name: string };

export function buildNav(t: (k: string) => string, poles: NavPole[]) {
  return [
    { href: "/catalogue", label: t("n2"), sub: [{ href: "/catalogue", label: t("all") }, ...poles.map((p) => ({ href: `/catalogue/pole/${p.slug}`, label: p.name }))] },
    { href: "/arrivages", label: t("n3") },
    { href: "/sourcing", label: t("n4") },
    {
      href: "/a-propos", label: t("n5"),
      sub: [
        { href: "/a-propos#base", label: t("sub_base") },
        { href: "/a-propos#chine", label: t("sub_china") },
        { href: "/a-propos#pays", label: t("sub_zones") },
        { href: "/faq", label: t("sub_faq") },
      ],
    },
    { href: "/contact", label: t("n6") },
  ] as { href: string; label: string; sub?: { href: string; label: string }[] }[];
}

export default function MainNav({ poles }: { poles: NavPole[] }) {
  const t = useTranslations("s");
  const pathname = usePathname();
  const items = buildNav(t, poles);
  return (
    <nav aria-label="Menu principal" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((it) => {
          const active = pathname === it.href || pathname.startsWith(it.href + "/");
          return (
            <li key={it.href} className="group relative">
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 items-center gap-1 px-3.5 text-[15px] font-medium transition-colors hover:text-brand-600 ${active ? "text-brand-600 shadow-[inset_0_-3px_0_var(--color-brand)]" : "text-ink"}`}
              >
                {it.label}
                {it.sub && <Icon name="down" className="size-3.5 text-muted" />}
              </Link>
              {it.sub && (
                <ul className="invisible absolute left-0 top-full z-50 min-w-56 border border-line border-t-brand bg-white py-1.5 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 border-t-2">
                  {it.sub.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} className="block px-4 py-2 text-sm text-ink hover:bg-brand-50 hover:text-brand-600">{s.label}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
