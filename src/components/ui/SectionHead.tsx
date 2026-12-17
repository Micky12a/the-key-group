import { Link } from "@/i18n/navigation";

export default function SectionHead({ title, href, more, as: H = "h2" }: { title: string; href?: string; more?: string; as?: "h1" | "h2" }) {
  return (
    <div className="sec-head">
      <H>{title}</H>
      {href && more && <Link href={href} className="sec-more">{more} &gt;</Link>}
    </div>
  );
}
