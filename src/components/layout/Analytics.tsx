"use client";
import { useEffect } from "react";

/** Mesure d'audience facultative (Plausible, sans cookie). Ne se charge qu'avec le consentement ET si le domaine est configuré. */
export default function Analytics({ domain }: { domain?: string }) {
  useEffect(() => {
    if (!domain) return;
    const load = () => {
      if (document.getElementById("kg-analytics")) return;
      const s = document.createElement("script");
      s.id = "kg-analytics"; s.defer = true; s.dataset.domain = domain; s.src = "https://plausible.io/js/script.js";
      document.head.appendChild(s);
    };
    const m = document.cookie.match(/(?:^|; )kg_consent=([^;]*)/);
    try { if (m && JSON.parse(decodeURIComponent(m[1])).analytics) load(); } catch {}
    const on = (e: Event) => { if ((e as CustomEvent).detail?.analytics) load(); };
    window.addEventListener("kg:consent", on);
    return () => window.removeEventListener("kg:consent", on);
  }, [domain]);
  return null;
}
