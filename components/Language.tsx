"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { Globe2 } from "lucide-react";

import { defaultLocale, languages, type Locale } from "@/lib/locale";

const autoLabel: Record<Locale, string> = {
  de: "Automatisch", fr: "Automatique", en: "Automatic", es: "Automático",
  it: "Automatico", pt: "Automático", nl: "Automatisch", pl: "Automatycznie",
  ro: "Automat", sv: "Automatiskt", el: "Αυτόματα", hr: "Automatski",
  sl: "Samodejno", lv: "Automātiski",
};

const Language = createContext<{ locale: Locale; automatic: boolean; messages: Record<string, string> }>({
  locale: defaultLocale, automatic: true, messages: {},
});

export function LanguageProvider({ children, ...value }: React.ContextType<typeof Language> & {
  children: React.ReactNode;
}) {
  return <Language.Provider value={value}>{children}</Language.Provider>;
}

export function useTranslate() {
  const { messages } = useContext(Language);
  return (text: string) => Object.prototype.hasOwnProperty.call(messages, text) ? messages[text] : text;
}

export function LanguageSelect() {
  const { locale, automatic } = useContext(Language);
  const tr = useTranslate();
  const router = useRouter();
  return (
    <label className="relative flex h-10 shrink-0 items-center gap-1 rounded-xl border border-line bg-white px-2 text-sm font-semibold text-[#292e68] focus-within:ring-2">
      <Globe2 size={16} aria-hidden />
      {locale.toUpperCase()}
      <select
        aria-label={tr("Langue") + " · " + languages[locale]}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={automatic ? "auto" : locale}
        onChange={(event) => {
          const choice = event.target.value;
          document.cookie = choice === "auto"
            ? "alpen-language=; Path=/; Max-Age=0; SameSite=Lax"
            : `alpen-language=${choice}; Path=/; Max-Age=31536000; SameSite=Lax`;
          router.refresh();
        }}
      >
        <option value="auto">{autoLabel[locale]}{automatic ? " · " + languages[locale] : ""}</option>
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} value={code} lang={code}>{name}</option>
        ))}
      </select>
    </label>
  );
}
