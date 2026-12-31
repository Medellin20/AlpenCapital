"use client";
import { useTranslate } from "@/components/Language";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleAlert } from "lucide-react";
import {
  CIVILITES,
  DUREES,
  LOGEMENTS,
  SITUATIONS_FAMILIALES,
  SITUATIONS_PRO,
  TYPES_PRET,
  formatMontant,
  mensualite,
} from "@/lib/content";
import type { PublicSettings } from "@/lib/types";

const ETAPES = ["Votre projet", "Votre situation financière", "Vos coordonnées"];

const CHAMPS_REQUIS: Record<number, string[]> = {
  0: ["typePret", "montant", "duree"],
  1: ["pays", "ville", "logement", "situationPro", "revenuMensuel"],
  2: ["civilite", "nom", "prenom", "telephone", "email"],
};

type FormState = Record<string, string>;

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

  const [etape, setEtape] = useState(0);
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

  const [form, setForm] = useState<FormState>({
    typePret: TYPES_PRET[0],
    montant: params.get("montant") ?? "20000",
    duree: params.get("duree") ?? "48",
    pays: tr("Allemagne"),
    ville: "",
    adresse: "",
    logement: LOGEMENTS[0],
    situationPro: SITUATIONS_PRO[0],
    revenuMensuel: "",
    situationFamiliale: SITUATIONS_FAMILIALES[0],
    civilite: CIVILITES[0],
    nom: "",
    prenom: "",
    dateNaissance: "",
    nationalite: "",
    telephone: "",
    email: "",
    message: "",
  });

  const set = (name: string) => (value: string) =>
    setForm((f) => ({ ...f, [name]: value }));

  const estimation = mensualite(
    Number(form.montant) || 0,
    settings.tauxAnnuel,
    Number(form.duree) || 1
  );

  function valider(index: number) {
    const manquants = CHAMPS_REQUIS[index].filter((c) => !form[c]?.trim());
    if (manquants.length) {
      setErreur(tr("Remplissez tous les champs marqués d'un astérisque."));
      return false;
    }
    if (index === 2 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setErreur(tr("Veuillez saisir un email valide."));
      return false;
    }
    setErreur(null);
    return true;
  }

  function suivant() {
    if (valider(etape)) setEtape((e) => Math.min(e + 1, ETAPES.length - 1));
  }

  const submission = useRef("");
  async function envoyer() {
    if (envoi || !valider(etape)) return;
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
      <div className="card mt-10 max-w-[820px] overflow-hidden">
        {/* Progression */}
        <div className="border-b border-line px-6 py-5 sm:px-8">
          <ol className="flex items-center gap-3">
            {ETAPES.map((label, i) => (
              <li key={label} className="flex flex-1 items-center gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[12px] font-semibold transition-colors ${
                      i < etape
                        ? "bg-crimson text-ivory"
                        : i === etape
                          ? "bg-amber text-ink"
                          : "bg-paper text-ink/40"
                    }`}
                  >
                    {i < etape ? <Check size={13} /> : i + 1}
                  </span>
                  <span
                    className={`hidden truncate text-[13.5px] font-medium sm:block ${
                      i === etape ? "text-ink" : "text-ink/45"
                    }`}
                  >
                    {tr(label)}
                  </span>
                </div>
                {i < ETAPES.length - 1 && (
                  <span className="h-px flex-1 bg-line" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="px-6 py-8 sm:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={etape}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {etape === 0 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label={tr("Type de prêt *")}
                    value={form.typePret}
                    onChange={set("typePret")}
                    options={TYPES_PRET}
                    className="sm:col-span-2"
                  />
                  <Input
                    label={`${tr("Montant demandé")} (${settings.devise}) *`}
                    type="number"
                    value={form.montant}
                    onChange={set("montant")}
                    min={settings.montantMin}
                    max={settings.montantMax}
                    step={1000}
                  />
                  <Select
                    label={tr("Durée *")}
                    value={form.duree}
                    onChange={set("duree")}
                    options={DUREES.map(String)}
                    format={(v) => `${v} ${tr("mois")}`}
                  />
                  <div className="rounded-2xl bg-ivory px-5 py-4 sm:col-span-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-crimson">
                      {tr("Mensualité estimée")}
                    </p>
                    <p className="mt-1 font-display text-[26px] font-bold tabular-nums text-crimson-deep">
                      {formatMontant(estimation, settings.devise)}
                    </p>
                  </div>
                </div>
              )}

              {etape === 1 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input label={tr("Pays de résidence *")} value={form.pays} onChange={set("pays")} />
                  <Input label={tr("Ville *")} value={form.ville} onChange={set("ville")} />
                  <Input
                    label={tr("Adresse")}
                    value={form.adresse}
                    onChange={set("adresse")}
                    className="sm:col-span-2"
                  />
                  <Select
                    label={tr("Logement *")}
                    value={form.logement}
                    onChange={set("logement")}
                    options={LOGEMENTS}
                  />
                  <Select
                    label={tr("Situation professionnelle *")}
                    value={form.situationPro}
                    onChange={set("situationPro")}
                    options={SITUATIONS_PRO}
                  />
                  <Input
                    label={`${tr("Revenus nets mensuels")} (${settings.devise}) *`}
                    type="number"
                    value={form.revenuMensuel}
                    onChange={set("revenuMensuel")}
                    min={0}
                    step={100}
                  />
                  <Select
                    label={tr("État civil")}
                    value={form.situationFamiliale}
                    onChange={set("situationFamiliale")}
                    options={SITUATIONS_FAMILIALES}
                  />
                </div>
              )}

              {etape === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label={tr("Civilité *")}
                    value={form.civilite}
                    onChange={set("civilite")}
                    options={CIVILITES}
                  />
                  <Input label={tr("Nom *")} value={form.nom} onChange={set("nom")} />
                  <Input label={tr("Prénom *")} value={form.prenom} onChange={set("prenom")} />
                  <Input
                    label={tr("Date de naissance")}
                    type="date"
                    value={form.dateNaissance}
                    onChange={set("dateNaissance")}
                  />
                  <Input
                    label={tr("Nationalité")}
                    value={form.nationalite}
                    onChange={set("nationalite")}
                  />
                  <div>
                    <label className="field-label" htmlFor="telephone">
                      {tr("Téléphone *")}
                    </label>
                    <input
                      id="telephone"
                      type="tel"
                      autoComplete="tel"
                      value={form.telephone}
                      onChange={(e) => set("telephone")(e.target.value)}
                      maxLength={40}
                      placeholder={tr("Votre numéro de téléphone")}
                      className="field"
                      aria-describedby="telephone-aide"
                    />
                    <p id="telephone-aide" className="mt-1.5 text-xs text-ink/55">
                      {tr("Incluez le préfixe international si nécessaire.")}
                    </p>
                  </div>
                  <Input
                    label={tr("Adresse e-mail *")}
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    className="sm:col-span-2"
                  />
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="message">
                      {tr("Plus d'informations sur votre projet")}
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => set("message")(e.target.value)}
                      className="field resize-none"
                      placeholder={tr("Décrivez brièvement pourquoi vous avez besoin du prêt.")}
                    />
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {erreur && (
            <p
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-[13.5px] text-red-800"
            >
              <CircleAlert size={16} className="mt-0.5 shrink-0" />
              {tr(erreur)}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6 sm:justify-between">
            <button
              type="button"
              onClick={() => setEtape((e) => Math.max(e - 1, 0))}
              disabled={etape === 0 || envoi}
              className="btn-ghost mr-auto px-4 disabled:hidden sm:px-6 sm:disabled:flex sm:disabled:invisible"
            >
              <ArrowLeft size={16} />
              {tr("Retour")}
            </button>

            {etape < ETAPES.length - 1 ? (
              <button type="button" onClick={suivant} className="btn-primary px-4 sm:px-6">
                {tr("Suivant")}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={envoyer}
                disabled={envoi}
                className="btn-accent px-4 sm:px-6"
              >
                {envoi ? tr("Envoi…") : tr("Envoyer la demande")}
                {!envoi && <ArrowRight size={16} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------ Sous-champs */

type InputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value"
> & {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
};

function Input({ label, value, onChange, className = "", ...rest }: InputProps) {
  const id = useId();
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field"
        {...rest}
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  format,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  format?: (v: string) => string;
  className?: string;
}) {
  const tr = useTranslate();
  const id = useId();
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23201C1A%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-11"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {format ? format(o) : tr(o)}
          </option>
        ))}
      </select>
    </div>
  );
}
