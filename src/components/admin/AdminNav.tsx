"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import Icon from "@/components/ui/Icon";
import { LogoMark } from "@/components/ui/Logo";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: "home", owner: false },
  { href: "/admin/articles", label: "Articles", icon: "box", owner: false },
  { href: "/admin/arrivages", label: "Arrivages", icon: "truck", owner: false },
  { href: "/admin/demandes", label: "Demandes", icon: "chat", owner: false },
  { href: "/admin/contenu", label: "Contenu du site", icon: "file", owner: true },
  { href: "/admin/traductions", label: "Traductions", icon: "translate", owner: false },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "user", owner: true },
];

export default function AdminNav({ role, name, newLeads }: { role: string; name: string; newLeads: number }) {
  const path = usePathname();
  const items = ITEMS.filter((i) => !i.owner || role === "owner");
  const on = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));
  const link = (i: (typeof ITEMS)[number], mobile = false) => (
    <Link key={i.href} href={i.href} aria-current={on(i.href) ? "page" : undefined}
      className={mobile
        ? `flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${on(i.href) ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"}`
        : `flex items-center gap-3 px-5 py-2.5 text-[15px] ${on(i.href) ? "bg-white/12 font-semibold text-white shadow-[inset_3px_0_0_var(--color-leaf)]" : "text-white/75 hover:bg-white/8 hover:text-white"}`}>
      <Icon name={i.icon} className="size-[18px]" />{i.label}
      {i.href === "/admin/demandes" && newLeads > 0 && <span className="ml-auto rounded-full bg-alert px-2 text-xs font-bold text-white">{newLeads}</span>}
    </Link>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-deep lg:flex">
        <div className="flex items-center gap-2.5 px-5 py-5"><span className="flex size-10 items-center justify-center rounded-full bg-white"><LogoMark className="size-8" /></span><span className="font-display text-[15px] font-bold leading-tight text-white">THE KEY<br />GROUP</span></div>
        <nav className="flex-1 space-y-0.5 py-2">{items.map((i) => link(i))}</nav>
        <div className="border-t border-white/10 p-4 text-sm text-white/70">
          <p className="truncate">{name}</p>
          <p className="text-xs text-white/50">{role === "owner" ? "Propriétaire" : "Employé"}</p>
          <div className="mt-3 flex gap-3"><a href="/fr" target="_blank" className="hover:text-white">Voir le site</a>
            <form action={logout}><button className="hover:text-white">Déconnexion</button></form></div>
        </div>
      </aside>
      <header className="sticky top-0 z-40 border-b border-line bg-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-2.5"><span className="flex items-center gap-2 font-display font-bold text-brand"><LogoMark className="size-8" />Admin</span>
          <form action={logout}><button className="text-sm text-muted">Déconnexion</button></form></div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-2.5">{items.map((i) => link(i, true))}</nav>
      </header>
    </>
  );
}
