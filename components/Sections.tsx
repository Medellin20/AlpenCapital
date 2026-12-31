"use client";
import { useTranslate } from "@/components/Language";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Car, BriefcaseBusiness, House, Clock3, Files, Globe2,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileCheck2,
  Gauge,
  Pause,
  Play,
  ShieldCheck,
  Star,
} from "lucide-react";
import Reveal from "./Reveal";
import Simulateur from "./Simulateur";
import { ETAPES, FAQ, SOLUTIONS, TEMOIGNAGES } from "@/lib/content";
import type { PublicSettings } from "@/lib/types";

/* ------------------------------------------------------------------ Hero */

export function Hero({ settings }: { settings: PublicSettings }) {
  const tr = useTranslate();
  const reduce = useReducedMotion();

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.09 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  return (
    <section className="border-b border-line">
      <div className="hero-surface relative overflow-hidden">

      <div className="container-page relative grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.14fr_1fr] lg:items-start lg:gap-16">
        <motion.div className="hero-copy" variants={container} initial={reduce ? false : "hidden"} animate="show">
          <motion.p
            variants={item}
            className="hero-label"
          >
            {tr("Première réponse le jour même")}
          </motion.p>

          <motion.h1
            variants={item}
            className="hero-title"
          >
            {tr(settings.baseline)}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-[49ch] text-base leading-relaxed text-ink/75"
          >
            {settings.societe} {tr("compare les offres de ses partenaires. Avant de faire votre demande, vous connaissez la mensualité, le coût total et la durée du prêt.")}
          </motion.p>

          <motion.div variants={item} className="mt-7 flex flex-wrap gap-3">
            <Link href="/demande" className="btn-primary">
              {tr("Demander un prêt")}
              <ArrowRight size={17} />
            </Link>
            <Link href="#solutions" className="btn-ghost">
              {tr("Voir les options")} <ChevronDown size={16} />
            </Link>
          </motion.div>

        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <Simulateur settings={settings} />
        </motion.div>
      </div>
      </div>
          <ul
            className="container-page grid grid-cols-3 divide-x divide-line py-7 sm:py-9"
          >
            {[
              { k: "72 h", v: tr("pour lancer le virement") },
              { k: "3", v: tr("documents à fournir") },
              { k: tr("En ligne"), v: tr("Demande en Allemagne") },
            ].map((s, i) => {
              const Icon = [Clock3, Files, Globe2][i];
              return (
              <li key={s.k} className="flex min-w-0 flex-col items-center gap-2 px-1 text-center sm:flex-row sm:justify-center sm:gap-4 sm:text-left">
                <Icon aria-hidden className="h-6 w-6 shrink-0 text-[#dc622b] sm:h-8 sm:w-8" />
                <div>
                <p className="font-display text-[clamp(0.95rem,3vw,1.35rem)] font-bold text-crimson">
                  {s.k}
                </p>
                <p className="mt-1 text-[12px] leading-snug text-ink/70">
                  {s.v}
                </p>
              </div>
                </li>
              );
            })}
          </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- Atouts */

const ATOUTS = [
  {
    Icon: Gauge,
    titre: "Réponse rapide",
    texte:
      "Nous étudions votre demande le jour même et vous informons de son statut.",
  },
  {
    Icon: ShieldCheck,
    titre: "Des conditions sur mesure",
    texte:
      "Nous comparons les offres de nos collaborateurs pour trouver un taux d'intérêt adapté à votre projet.",
  },
  {
    Icon: FileCheck2,
    titre: "Des coûts transparents",
    texte:
      "Découvrez le taux fixe, la mensualité et le coût total avant de signer.",
  },
];

export function Atouts() {
  const tr = useTranslate();
  return (
    <section className="container-page py-20 lg:py-24">
      <Reveal>
        <p className="eyebrow">{tr("Vos avantages")}</p>
        <h2 className="mt-3 max-w-[18ch] text-[32px] font-bold leading-[1.1] sm:text-[40px]">
          {tr("Un intermédiaire de crédit aux conditions claires.")}
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {ATOUTS.map((a, i) => (
          <Reveal key={tr(a.titre)} delay={i * 0.09}>
            <div className="group h-full rounded-card border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-crimson/30 hover:shadow-lift">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ivory text-crimson transition-colors duration-300 group-hover:bg-crimson group-hover:text-ivory">
                <a.Icon size={21} />
              </span>
              <h3 className="mt-6 text-[19px] font-bold">{tr(a.titre)}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">
                {tr(a.texte)}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Étapes */

export function Etapes() {
  const tr = useTranslate();
  return (
    <section className="border-y border-line bg-white/85 py-20 backdrop-blur-[2px] lg:py-24">
      <div className="container-page grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">{tr("Comment ça marche")}</p>
          <h2 className="mt-3 text-[32px] font-bold leading-[1.1] sm:text-[40px]">
            {tr("Votre financement en quatre étapes")}
          </h2>
          <p className="mt-5 max-w-[40ch] text-[15.5px] leading-relaxed text-ink/65">
            {tr("Vérifiez l'état de votre demande et recevez des notifications par e-mail en cas de changement.")}
          </p>
          <Link href="/demande" className="btn-primary mt-8">
            {tr("Commencez maintenant")}
            <ArrowRight size={17} />
          </Link>
        </Reveal>

        <ol className="relative">
          <span
            aria-hidden
            className="absolute left-[27px] top-2 h-[calc(100%-2rem)] w-px bg-line"
          />
          {ETAPES.map((e, i) => (
            <Reveal key={tr(e.titre)} delay={i * 0.08}>
              <li className="relative flex gap-6 pb-9 last:pb-0">
                <span className="z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper font-mono text-[15px] font-semibold text-crimson">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pt-2">
                  <h3 className="text-[18px] font-bold">{tr(e.titre)}</h3>
                  <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-ink/65">
                    {tr(e.texte)}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Solutions */

export function Solutions() {
  const tr = useTranslate();
  return (
    <section id="solutions" className="container-page scroll-mt-24 py-16 lg:py-20">
      <Reveal>
        <p className="eyebrow">{tr("Options de financement")}</p>
        <h2 className="editorial-heading mt-3 max-w-[24ch] text-[38px] font-normal leading-[1.04] sm:text-[52px]">
          {tr("Trois types de prêts, un seul interlocuteur.")}
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {SOLUTIONS.map((s, i) => (
          <Reveal key={s.slug} delay={i * 0.09}>
            <Link
              href={`/solutions/${s.slug}`}
              className="solution-link group flex h-full flex-col rounded-card p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-crimson">
                {i === 0 ? <Car /> : i === 1 ? <BriefcaseBusiness /> : <House />}
              </div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="min-w-0 text-[21px] font-bold hyphens-auto [overflow-wrap:anywhere]">{tr(s.titre)}</h3>
                <ArrowUpRight
                  size={20}
                  className="mt-1 shrink-0 text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson"
                />
              </div>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">
                {tr(s.resume)}
              </p>
              <p className="mt-auto pt-6 text-[13px] font-semibold text-crimson">{s.montant}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Témoignages */

export function Temoignages() {
  const tr = useTranslate();
  const [paused, setPaused] = useState(false);
  const liste = [...TEMOIGNAGES, ...TEMOIGNAGES];

  return (
    <section className="overflow-hidden border-y border-line bg-white/85 py-20 backdrop-blur-[2px] lg:py-24">
      <div className="container-page">
        <Reveal>
          <p className="eyebrow">{tr("Le parcours de demande de prêt vu par nos clients")}</p>
          <h2 className="mt-3 text-[32px] font-bold leading-[1.1] sm:text-[40px]">
            {tr("Avis de nos clients")}
          </h2>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-controls="kundenstimmen"
            className="btn-ghost mt-5 motion-reduce:hidden"
          >
            {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
            {paused ? tr("Reprendre") : tr("Pause")}
          </button>
        </Reveal>
      </div>

      <div
        id="kundenstimmen"
        className="group relative mt-8 flex overflow-hidden motion-reduce:overflow-x-auto"
        role="region"
        aria-label={tr("Avis clients")}
      >
        <div
          className="flex shrink-0 animate-marquee gap-5 pr-5 group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {liste.map((t, i) => (
            <figure
              key={`${t.nom}-${i}`}
              aria-hidden={i >= TEMOIGNAGES.length || undefined}
              className={`flex w-[min(330px,85vw)] shrink-0 flex-col rounded-card border border-line bg-paper p-6 ${i >= TEMOIGNAGES.length ? "motion-reduce:hidden" : ""}`}
            >
              <div className="flex gap-0.5 text-amber" aria-label={tr("5 sur 5")}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} size={14} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-[14.5px] leading-relaxed text-ink/75">
                {tr(t.texte)}
              </blockquote>
              <figcaption className="mt-5 border-t border-line pt-4">
                <p className="text-[14px] font-semibold">{t.nom}</p>
                <p className="font-mono text-[12px] text-ink/45">{tr(t.role)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- FAQ */

export function Faq() {
  const tr = useTranslate();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="container-page py-20 lg:py-24">
      <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
        <Reveal>
          <p className="eyebrow">{tr("Questions fréquentes")}</p>
          <h2 className="mt-3 text-[32px] font-bold leading-[1.1] sm:text-[40px]">
            {tr("Questions sur le financement")}
          </h2>
          <p className="mt-5 max-w-[36ch] text-[15.5px] leading-relaxed text-ink/65">
            {tr("Avez-vous d'autres questions ? Écrivez-nous et nous vous répondrons dans les 24 heures ouvrables.")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={tr(f.question)}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left"
                    >
                      <span
                        className={`text-[16.5px] font-semibold transition-colors ${
                          isOpen ? "text-crimson" : "text-ink"
                        }`}
                      >
                        {tr(f.question)}
                      </span>
                      <ChevronDown
                        size={19}
                        className={`shrink-0 text-ink/40 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-crimson" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.3,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[62ch] pb-6 pr-8 text-[14.5px] leading-relaxed text-ink/65">
                          {tr(f.reponse)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Bandeau CTA */

export function BandeauCta() {
  const tr = useTranslate();
  return (
    <section className="container-page pb-4">
      <Reveal>
        <div className="relative overflow-hidden rounded-card bg-crimson-deep border-l-4 border-amber px-8 py-14 text-ivory sm:px-14">
          <div className="grid-paper pointer-events-none absolute inset-0 opacity-[0.35]" />
          <div className="relative max-w-[54ch]">
            <h2 className="text-[30px] font-bold leading-[1.12] sm:text-[38px]">
              {tr("La demande prend environ cinq minutes. Vous recevrez une première réponse le jour même.")}
            </h2>
            <p className="mt-5 text-[15.5px] leading-relaxed text-ivory/75">
              {tr("Vous pouvez interrompre le processus à tout moment.")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/demande" className="btn-accent">
                {tr("Demander un prêt")}
                <ArrowRight size={17} />
              </Link>
              <Link
                href="/contact"
                className="btn border border-ivory/25 text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
              >
                {tr("Parlez à un conseiller")}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
