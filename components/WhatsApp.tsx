"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTranslate } from "@/components/Language";
import { whatsappUrl } from "@/lib/contact";

const seenKey = "alpen-whatsapp-seen";

export default function WhatsApp({ number }: { number: string }) {
  const tr = useTranslate();
  const [visible, setVisible] = useState(false);
  const invitation = tr("Une question ? Écrivez-nous sur WhatsApp !");
  const message = tr("Bonjour, je souhaite en savoir plus sur vos solutions de financement.");
  const href = whatsappUrl(number) + "&text=" + encodeURIComponent(message);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(seenKey)) return;
        sessionStorage.setItem(seenKey, "1");
      } catch {
        // Storage may be disabled in private browsing.
      }
      setVisible(true);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setVisible(false);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [visible]);

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-3 md:right-6">
      {visible && (
        <div className="flex w-[min(18rem,calc(100vw-2rem))] items-start rounded-2xl rounded-br-sm border border-line bg-white text-ink shadow-xl">
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => setVisible(false)}
            className="flex-1 py-4 pl-4 text-sm font-semibold hover:underline">
            {invitation}
            <span className="mt-1 block text-[#096C39]">{number}</span>
          </a>
          <button type="button" aria-label={tr("Fermer")} onClick={() => setVisible(false)}
            className="grid h-11 w-11 place-items-center rounded-full hover:bg-gray-100">
            <X size={18} aria-hidden />
          </button>
        </div>
      )}
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => setVisible(false)}
        aria-label={invitation} title="WhatsApp"
        className="grid h-12 w-12 place-items-center rounded-full bg-[#128C4B] text-white shadow-lg ring-2 ring-white transition-colors hover:bg-[#096C39] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink md:h-14 md:w-14">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
          <path fillRule="evenodd" d="M12 1a11 11 0 0 0-9.55 16.46L1 23l5.68-1.37A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-5.02 16.47l-3.2.78.82-3.12A9 9 0 0 1 12 3Z" />
          <path d="M8.3 6.8c-.4 0-.7.1-1 .5-.5.5-1 1.2-1 2.3 0 1.4 1 2.9 2.6 4.6 1.8 1.9 4.3 3.1 6.1 3.1 1.1 0 2.5-.8 2.7-1.7l.1-1c0-.3-.2-.4-.5-.5l-2.4-1.2c-.3-.1-.5-.1-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8 8 0 0 1-3.3-3c-.2-.3-.1-.5.1-.7l.8-1c.1-.2.1-.4 0-.6l-.9-2c-.1-.3-.4-.3-.9-.3Z" />
        </svg>
      </a>
    </div>
  );
}
