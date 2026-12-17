import Icon from "./Icon";

/** Photo ou, à défaut, un fond aux couleurs de la marque avec l'icône du pôle. */
export default function Photo({ src, alt, icon = "box", className = "", priority = false }: { src?: string | null; alt: string; icon?: string; className?: string; priority?: boolean }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" className={`size-full object-cover ${className}`} />;
  }
  return (
    <div role="img" aria-label={alt} className={`flex size-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 text-brand/70 ${className}`}>
      <Icon name={icon} className="size-1/4 min-h-8 min-w-8" strokeWidth={1.3} />
    </div>
  );
}
