import { language, tr } from "@/lib/language";
import { LanguageProvider } from "@/components/Language";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Open_Sans } from "next/font/google";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const metadata: Metadata = {
    title: {
      default: "Alpen Capital",
      template: "%s · Alpen Capital",
    },
    description:
      tr("Calculez votre échéance et demandez un financement en ligne. Alpen Capital propose des services d'intermédiation pour les prêts personnels, professionnels et hypothécaires."),
    openGraph: {
      title: "Alpen Capital",
      description:
        tr("Calculez votre échéance et demandez un financement en ligne."),
      siteName: "Alpen Capital",
      images: [{
        url: "/alpen-capital-credit.jpg",
        width: 800,
        height: 800,
        type: "image/jpeg",
        alt: tr("Symbole de pourcentage, pièces de monnaie et calculatrice sur un contrat de prêt"),
      }],
      locale: new Intl.Locale(language().locale).maximize().baseName.split("-").filter(part => part.length === 2).join("_"),
      type: "website",
    },
  };

  const siteUrl = process.env.SITE_URL || process.env.URL;
  if (siteUrl) return { ...metadata, metadataBase: new URL(siteUrl) };

  const host = headers().get("host") || "localhost:3000";
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
  return { ...metadata, metadataBase: new URL(`${local ? "http" : "https"}://${host}`) };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang={language().locale}
      className={openSans.variable}
    >
      <body><LanguageProvider {...language()}>{children}</LanguageProvider></body>
    </html>
  );
}
