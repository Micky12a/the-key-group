import { Link } from "@/i18n/navigation";

export function LogoMark({ className = "size-10" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-mark.png" alt="" width={210} height={215} className={className} />;
}

export default function Logo({ small = false }: { small?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="The Key Group">
      <LogoMark className={small ? "size-9" : "size-11"} />
      <span className={`font-display font-bold leading-none tracking-tight text-brand ${small ? "text-[17px]" : "text-[21px]"}`}>
        THE KEY GROUP
      </span>
    </Link>
  );
}
