"use client";
import { useTranslate } from "@/components/Language";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { formatMontant, mensualite } from "@/lib/content";
import type { PublicSettings } from "@/lib/types";

export default function FormulaireDemande({
  settings,
  children,
}: {
  children: React.ReactNode;
  settings: PublicSettings;
}) {
  const tr = useTranslate();
  const params = useSearchParams();
  const reduce = useReducedMotion();

  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const receipt = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (reference) {
      receipt.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [reference]);

  const [montant, setMontant] = useState(params.get("montant") ?? String(Math.min(20000, settings.montantMax)));
  const [duree, setDuree] = useState(params.get("duree") ?? String(Math.min(48, settings.dureeMax)));
  const estimation = mensualite(Number(montant) || 0, settings.tauxAnnuel, Number(duree) || 1);
  const submission = useRef("");

  async function envoyer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (envoi) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (Object.values(form).some(value => !String(value).trim())) {
      setErreur(tr("Remplissez tous les champs marqués d'un astérisque."));
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      submission.current ||= crypto.randomUUID();
      const res = await fetch("/api/demandes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": submission.current },
        body: JSON.stringify(form),
      });
      const responseText = await res.text();
      let data: { id?: string; error?: string } = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText) as { id?: string; error?: string };
        } catch {
          // Netlify peut renvoyer une page ou un corps non JSON si la fonction échoue.
        }
      }

      if (!res.ok) {
        throw new Error(
          data.error ||
            tr("Le serveur n'a pas pu enregistrer votre demande. Veuillez réessayer plus tard.")
        );
      }
      if (!data.id) {
        throw new Error(tr("Réponse incomplète du serveur. Veuillez réessayer."));
      }
      setReference(data.id);
    } catch (e) {
      setErreur(
        e instanceof Error
          ? e.message
          : tr("La demande n'a pas pu être envoyée. Veuillez réessayer plus tard.")
      );
    } finally {
      setEnvoi(false);
    }
  }

  if (reference) {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mx-auto max-w-2xl border-t-4 border-t-crimson p-5 text-center sm:p-10"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-700">
          <Check size={30} aria-hidden />
        </span>
        <h1 ref={receipt} tabIndex={-1} className="mt-5 text-balance text-2xl font-bold outline-none [overflow-wrap:anywhere] sm:text-3xl">
          {tr("Votre demande de prêt a bien été reçue")}
        </h1>
        <p className="mx-auto mt-4 max-w-[50ch] leading-relaxed text-ink/80">
          {tr("Nous vous remercions de votre confiance. Notre équipe examinera votre dossier avec attention et vous informera par e-mail de la suite donnée à votre demande.")}
        </p>
        <div className="my-6 rounded-xl bg-paper p-4">
          <p className="text-sm text-ink/70">{tr("Référence de votre demande")}</p>
          <p className="mt-2 select-all break-all font-mono text-sm font-semibold text-crimson">{reference}</p>
        </div>
        <Link href="/" className="btn-primary">{tr("Retour à l’accueil")}</Link>
      </motion.div>
    );
  }

  return (
    <>
      {children}
      <form onSubmit={envoyer} className="card mt-8 grid max-w-[820px] grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-8">
        <label className="min-w-0">
          <span className="field-label">{tr("Nom *")}</span>
          <input className="field" name="nom" autoComplete="family-name" maxLength={80} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Prénom *")}</span>
          <input className="field" name="prenom" autoComplete="given-name" maxLength={80} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Date de naissance")} *</span>
          <input className="field min-w-0" name="dateNaissance" type="date" autoComplete="bday" max={new Date().toISOString().slice(0, 10)} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Lieu de naissance")} *</span>
          <input className="field" name="lieuNaissance" maxLength={120} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Montant demandé")} ({settings.devise}) *</span>
          <input className="field" name="montant" type="number" min={settings.montantMin} max={settings.montantMax}
            step="0.01" value={montant} onChange={e => setMontant(e.target.value)} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Durée")} ({tr("mois")}) *</span>
          <input className="field" name="duree" type="number" min={settings.dureeMin} max={settings.dureeMax}
            value={duree} onChange={e => setDuree(e.target.value)} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Adresse e-mail *")}</span>
          <input className="field" name="email" type="email" autoComplete="email" maxLength={160} required />
        </label>
        <label className="min-w-0">
          <span className="field-label">{tr("Téléphone *")}</span>
          <input className="field" name="telephone" type="tel" autoComplete="tel" maxLength={40} required />
        </label>
        <div className="rounded-2xl bg-ivory px-5 py-4 sm:col-span-2">
          <p className="eyebrow">{tr("Mensualité estimée")}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-crimson-deep">
            {Number(montant) > 0 && Number(duree) > 0 ? formatMontant(estimation, settings.devise) : "—"}
          </p>
        </div>
        {erreur && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{erreur}</p>}
        <button type="submit" disabled={envoi} className="btn-primary sm:col-span-2">
          {envoi ? tr("Envoi…") : tr("Envoyer la demande")}
          {!envoi && <ArrowRight size={16} aria-hidden />}
        </button>
      </form>
    </>
  );
}
