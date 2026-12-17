import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import "@fontsource-variable/inter";
import "@fontsource-variable/outfit";
import "../globals.css";
import { htmlLang, routing } from "@/i18n/routing";
import { getBlocks, getPoles, getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppDock from "@/components/layout/WhatsAppDock";
import CookieBanner from "@/components/layout/CookieBanner";
import Analytics from "@/components/layout/Analytics";

export const revalidate = 60;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "The Key Group", template: "%s | The Key Group" },
  icons: { icon: "/logo-mark.png", apple: "/logo-mark.png" },
  openGraph: { siteName: "The Key Group", type: "website" },
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [messages, settings, poles, blocks] = await Promise.all([getMessages(), getSettings(), getPoles(), getBlocks()]);
  const t = (messages as { s: Record<string, string> }).s;
  const org = {
    "@context": "https://schema.org", "@type": "Organization", name: "The Key Group", url: siteUrl,
    logo: `${siteUrl}/logo-mark.png`,
    contactPoint: [
      { "@type": "ContactPoint", telephone: `+${settings.whatsapp_benin}`, contactType: "sales", areaServed: "BJ" },
      { "@type": "ContactPoint", telephone: `+${settings.whatsapp_china}`, contactType: "sourcing", areaServed: "CN" },
    ],
  };
  return (
    <html lang={htmlLang[locale]} className="scroll-smooth">
      <body className="min-h-dvh bg-white pb-16 md:pb-0">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-white focus:px-3 focus:py-2">{t.skip}</a>
          <Header locale={locale} poles={poles.filter((p) => p.visible)} settings={settings} />
          <main id="contenu">{children}</main>
          <Footer locale={locale} poles={poles.filter((p) => p.visible)} settings={settings} blocks={blocks} />
          <WhatsAppDock benin={settings.whatsapp_benin} china={settings.whatsapp_china} />
          <CookieBanner />
          <Analytics domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN} />
        </NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
