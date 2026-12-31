import { tr } from "@/lib/language";
import { contactPhones, whatsappUrl } from "@/lib/contact";
import PhoneNumber from "@/components/PhoneNumber";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { getPublicSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return {
    title: tr("Contact"),
    description:
      tr("Contact par téléphone, email ou WhatsApp. Nous répondons dans les 24 heures ouvrables."),
  };
}

export default async function ContactPage() {
  const settings = await getPublicSettings();

  const canaux = [
    ...contactPhones(settings.telephone).map(({ label, value, href }) => ({
      Icon: Phone,
      label,
      valeur: value,
      href,
    })),
    {
      Icon: MessageCircle,
      label: "WhatsApp",
      valeur: settings.whatsapp,
      href: whatsappUrl(settings.whatsapp),
    },
    {
      Icon: Mail,
      label: "Courriel",
      valeur: settings.email,
      href: `mailto:${settings.email}`,
    },
  ].filter((c) => c.valeur);

  return (
    <>
      <Header settings={settings} />
      <main className="page-entrance relative">
        <div className="grid-paper pointer-events-none absolute inset-x-0 top-0 h-[320px] [mask-image:linear-gradient(black,transparent)]" />
        <section className="container-page relative py-12 lg:py-16">
          <Reveal>
            <p className="eyebrow">{tr("Contact")}</p>
            <h1 className="mt-3 max-w-[20ch] text-[38px] font-bold leading-[1.06] sm:text-[48px]">
              {tr("Parlez à un conseiller.")}
            </h1>
            <p className="mt-6 max-w-[52ch] text-[16.5px] leading-relaxed text-ink/70">
              {tr("Posez vos questions avant d’envoyer votre demande. La consultation est gratuite.")}
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(250px,1fr))]">
            {canaux.length === 0 && <p className="text-ink/70">{tr("Les coordonnées ne sont pas disponibles pour le moment.")}</p>}
            {canaux.map((c, i) => (
              <Reveal key={tr(c.label)} delay={i * 0.08}>
                <a
                  href={c.href}
                  target={c.label === "WhatsApp" ? "_blank" : undefined}
                  rel="noreferrer noopener"
                  className="group flex h-full flex-col rounded-card border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-crimson/30 hover:shadow-lift"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ivory text-crimson transition-colors group-hover:bg-crimson group-hover:text-ivory">
                    <c.Icon size={20} />
                  </span>
                  <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">
                    {tr(c.label)}
                  </p>
                  <p className="mt-2 min-w-0 text-[15px] font-semibold [overflow-wrap:anywhere] sm:text-[16px]">
                    {(c.Icon === Phone || c.Icon === MessageCircle) ? <PhoneNumber value={c.valeur} /> : c.valeur}
                  </p>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15}>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-card border border-line bg-white p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ivory text-crimson">
                  <MapPin size={20} />
                </span>
                <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">
                  {tr("Adresse")}
                </p>
                <p className="mt-2 text-[16px] font-semibold">
                  {tr(settings.adresse)}
                </p>
              </div>
              <div className="rounded-card border border-line bg-white p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ivory text-crimson">
                  <Clock size={20} />
                </span>
                <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">
                  {tr("Heures d'ouverture")}
                </p>
                <p className="mt-2 text-[16px] font-semibold">
                  {tr(settings.horaires)}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-5 flex flex-col items-start justify-between gap-6 rounded-card bg-crimson px-8 py-9 text-ivory sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[22px] font-bold">
                  {tr("Voulez-vous faire une demande de financement maintenant ?")}
                </h2>
                <p className="mt-2 max-w-[48ch] text-[14.5px] text-ivory/70">
                  {tr("Remplissez le formulaire en trois étapes. Vous recevrez une réponse par e-mail après l’étude de votre dossier.")}
                </p>
              </div>
              <Link href="/demande" className="btn-accent shrink-0">
                {tr("Demander un prêt")}
                <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer settings={settings} />
    </>
  );
}
