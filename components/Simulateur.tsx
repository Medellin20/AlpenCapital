"use client";
import { useTranslate } from "@/components/Language";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { coutTotal, formatMontant, formatZins, mensualite } from "@/lib/content";
import type { PublicSettings } from "@/lib/types";

function progress(value: number, min: number, max: number) {
  const percent = 100 * (value - min) / Math.max(1, max - min);
  return { background: `linear-gradient(to right, #ff9963 ${percent}%, #e1e5f1 ${percent}%)` };
}

function arrondi(value: number, pas: number) {
  return Math.round(value / pas) * pas;
}

export default function Simulateur({ settings }: { settings: PublicSettings }) {
  const tr = useTranslate();
  const router = useRouter();
  const reduce = useReducedMotion();

  const [montant, setMontant] = useState(
    Math.min(20000, settings.montantMax)
  );
  const [duree, setDuree] = useState(48);

  const { paiement, cout, total } = useMemo(() => {
    const paiement = mensualite(montant, settings.tauxAnnuel, duree);
    const cout = coutTotal(montant, settings.tauxAnnuel, duree);
    return { paiement, cout, total: montant + cout };
  }, [montant, duree, settings.tauxAnnuel]);

  // Part du capital dans le coût total — alimente la barre de répartition
  const partCapital = Math.round((montant / total) * 100);

  function continuer() {
    const params = new URLSearchParams({
      montant: String(montant),
      duree: String(duree),
    });
    router.push(`/demande?${params.toString()}`);
  }

  return (
    <div className="card calculator overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 sm:px-7">
        <div>
          <p className="eyebrow">{tr("Simulateur de prêt")}</p>
          <p className="mt-1 text-[15px] font-semibold">{tr("Calculez votre mensualité estimée")}</p>
        </div>
        <span className="rounded-pill bg-amber-soft shrink-0 px-3 py-1.5 font-mono text-[12px] font-semibold text-crimson-deep">
          {formatZins(settings.tauxAnnuel)} {tr("annuel")}
        </span>
      </div>

      <div className="space-y-5 px-5 py-6 sm:px-7">
        <div>
          <div className="mb-1 flex flex-wrap items-end justify-between gap-4">
            <label htmlFor="sim-montant" className="text-[13px] font-semibold text-ink/70">
              {tr("Montant du prêt")}
            </label>
            <output
              htmlFor="sim-montant"
              className="font-mono text-[17px] font-semibold tabular-nums"
            >
              {formatMontant(montant, settings.devise)}
            </output>
          </div>
          <input
            id="sim-montant"
            style={progress(montant, settings.montantMin, settings.montantMax)}
            type="range"
            min={settings.montantMin}
            max={settings.montantMax}
            step={1000}
            value={montant}
            onChange={(e) => setMontant(arrondi(Number(e.target.value), 1000))}
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] text-ink/65">
            <span>{formatMontant(settings.montantMin, settings.devise)}</span>
            <span>{formatMontant(settings.montantMax, settings.devise)}</span>
          </div>
        </div>

        <div>
          <div className="mb-1 flex flex-wrap items-end justify-between gap-4">
            <label htmlFor="sim-duree" className="text-[13px] font-semibold text-ink/70">
              {tr("Durée")}
            </label>
            <output
              htmlFor="sim-duree"
              className="font-mono text-[17px] font-semibold tabular-nums"
            >
              {duree} {tr("mois")}
            </output>
          </div>
          <input
            id="sim-duree"
            style={progress(duree, settings.dureeMin, settings.dureeMax)}
            type="range"
            min={settings.dureeMin}
            max={settings.dureeMax}
            step={6}
            value={duree}
            onChange={(e) => setDuree(Number(e.target.value))}
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] text-ink/65">
            <span>{settings.dureeMin} {tr("mois")}</span>
            <span>{settings.dureeMax} {tr("mois")}</span>
          </div>
        </div>

        <div className="estimate-light rounded-2xl bg-crimson px-5 py-5 text-ivory">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
            {tr("Mensualité estimée")}
          </p>
          <motion.p
            key={Math.round(paiement)}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-2 font-display text-[clamp(1.45rem,7vw,2.25rem)] font-bold leading-none tabular-nums sm:text-[36px]"
          >
            {formatMontant(paiement, settings.devise)}
          </motion.p>

          <div className="mt-4">
            <div
              className="flex h-2 overflow-hidden rounded-full bg-ivory/15"
              role="img"
              aria-label={`${tr("Répartition")} : ${tr("Capital")} ${partCapital} %, ${tr("Intérêts")} ${100 - partCapital} %`}
            >
              <motion.span
                className="bg-ivory"
                animate={{ width: `${partCapital}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: "easeOut" }}
              />
              <span className="flex-1 bg-amber" />
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-[12px]">
              <span className="text-ivory/70">
                {tr("Capital")}&nbsp;· {formatMontant(montant, settings.devise)}
              </span>
              <span className="text-amber">
                {tr("Intérêts")}&nbsp;· {formatMontant(cout, settings.devise)}
              </span>
            </div>
          </div>
        </div>

        <button type="button" onClick={continuer} className="btn-accent w-full">
          {tr("Continuer avec ce montant")}
          <ArrowRight size={17} />
        </button>

        <p className="text-center text-[12px] leading-relaxed text-ink/65">
          {tr("Estimation indicative sans assurance ni frais de gestion. Les conditions définitives figurent dans l'offre de prêt.")}
        </p>
      </div>
    </div>
  );
}
