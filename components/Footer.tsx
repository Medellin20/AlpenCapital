import { tr } from "@/lib/language";
import BrandLogo from "@/components/BrandLogo";
import { contactPhones, whatsappUrl } from "@/lib/contact";
import PhoneNumber from "@/components/PhoneNumber";
import Link from "next/link";
import {
  Clock,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import type { PublicSettings } from "@/lib/types";
import { SOLUTIONS, formatZins } from "@/lib/content";

export default function Footer({ settings }: { settings: PublicSettings }) {
  const reseaux = [
    { href: settings.facebook, label: "Facebook", Icon: Facebook },
    { href: settings.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: settings.youtube, label: "YouTube", Icon: Youtube },
  ].filter((r) => r.href);

  return (
    <footer className="brand-edge mt-24 border-t-4 bg-crimson-deep text-ivory">
      <a
        href={whatsappUrl(settings.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        title="WhatsApp"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#128C4B] text-white shadow-lg ring-2 ring-white transition-colors hover:bg-[#096C39] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink md:bottom-6 md:right-6 md:h-14 md:w-14"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
          <path fillRule="evenodd" d="M12 1a11 11 0 0 0-9.55 16.46L1 23l5.68-1.37A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-5.02 16.47l-3.2.78.82-3.12A9 9 0 0 1 12 3Z" />
          <path d="M8.3 6.8c-.4 0-.7.1-1 .5-.5.5-1 1.2-1 2.3 0 1.4 1 2.9 2.6 4.6 1.8 1.9 4.3 3.1 6.1 3.1 1.1 0 2.5-.8 2.7-1.7l.1-1c0-.3-.2-.4-.5-.5l-2.4-1.2c-.3-.1-.5-.1-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8 8 0 0 1-3.3-3c-.2-.3-.1-.5.1-.7l.8-1c.1-.2.1-.4 0-.6l-.9-2c-.1-.3-.4-.3-.9-.3Z" />
        </svg>
      </a>
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandLogo name={settings.societe} />
          </div>
          <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-ivory/70">
            {tr(settings.baseline)}
          </p>
          {reseaux.length > 0 && (
            <div className="mt-6 flex gap-2.5">
              {reseaux.map(({ href, label, Icon }) => (
                <a
                  key={tr(label)}
                  href={href}
                  aria-label={tr(label)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-ivory/20 transition-colors hover:border-amber hover:text-amber"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
            {tr("Options de financement")}
          </h3>
          <ul className="mt-5 space-y-3 text-[14.5px] text-ivory/75">
            {SOLUTIONS.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/solutions/${s.slug}`}
                  className="transition-colors hover:text-amber"
                >
                  {tr(s.titre)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/demande" className="transition-colors hover:text-amber">
                {tr("Demander un prêt")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
            {tr("Contact")}
          </h3>
          <ul className="mt-5 space-y-4 text-[14.5px] text-ivory/75">
            {contactPhones(settings.telephone).map((phone) => (
              <li key={phone.href} className="flex gap-3">
                <Phone size={16} className="mt-0.5 shrink-0 text-ivory/50" />
                <a
                  href={phone.href}
                  className="font-mono transition-colors hover:text-amber"
                >
                  <PhoneNumber value={phone.value} />
                </a>
              </li>
            ))}
            {settings.email && (
              <li className="flex gap-3">
                <Mail size={16} className="mt-0.5 shrink-0 text-ivory/50" />
                <a
                  href={`mailto:${settings.email}`}
                  className="min-w-0 transition-colors [overflow-wrap:anywhere] hover:text-amber"
                >
                  {settings.email}
                </a>
              </li>
            )}
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-ivory/50" />
              <span>{tr(settings.adresse)}</span>
            </li>
            <li className="flex gap-3">
              <Clock size={16} className="mt-0.5 shrink-0 text-ivory/50" />
              <span>{tr(settings.horaires)}</span>
            </li>
          </ul>
        </div>

      </div>

      <div className="border-t border-ivory/12">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-6 text-[13px] text-ivory/50 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.societe}{tr(". Tous droits réservés.")}
          </p>
          <p className="font-mono text-[12px]">
            {tr("Taux d'intérêt indicatif")} {formatZins(settings.tauxAnnuel)} {tr("· Un prêt vous engage à rembourser les sommes empruntées.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
