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
  const shareImage = {
    url: "/pret-en-ligne.png",
    width: 1672,
    height: 941,
    type: "image/png",
    alt: `Alpen Capital · ${tr("Votre demande de prêt")}`,
  };
  const shareDescription = tr("Calculez votre échéance et demandez un financement en ligne.");
  const metadata: Metadata = {
    title: {
      default: "Alpen Capital",
      template: "%s · Alpen Capital",
    },
    description:
      tr("Calculez votre échéance et demandez un financement en ligne. Alpen Capital propose des services d'intermédiation pour les prêts personnels, professionnels et hypothécaires."),
    openGraph: {
      title: "Alpen Capital",
      description: shareDescription,
      siteName: "Alpen Capital",
      images: [shareImage],
      locale: new Intl.Locale(language().locale).maximize().baseName.split("-").filter(part => part.length === 2).join("_"),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Alpen Capital",
      description: shareDescription,
      images: [shareImage],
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
