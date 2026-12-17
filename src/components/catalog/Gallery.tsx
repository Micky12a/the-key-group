"use client";
import { useState } from "react";
import Photo from "@/components/ui/Photo";

export default function Gallery({ photos, alt, icon }: { photos: string[]; alt: string; icon?: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="aspect-square overflow-hidden border border-line bg-paper"><Photo src={photos[i]} alt={alt} icon={icon} priority /></div>
      {photos.length > 1 && (
        <ul className="mt-2 grid grid-cols-5 gap-2">
          {photos.map((src, k) => (
            <li key={src}>
              <button onClick={() => setI(k)} aria-label={`${alt} ${k + 1}`} aria-current={k === i} className={`block aspect-square w-full overflow-hidden border ${k === i ? "border-brand-600 ring-1 ring-brand-600" : "border-line"}`}>
                <Photo src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
