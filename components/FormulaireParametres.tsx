"use client";

import { formatDate } from "@/lib/content";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { contactPhones } from "@/lib/contact";
import { Check, CircleAlert, Phone, Save } from "lucide-react";
import type { Settings } from "@/lib/types";
import { enregistrerParametres } from "@/lib/settings-client";

export default function FormulaireParametres({
  initiales,
}: {
  initiales: Settings;
}) {
  const router = useRouter();
  const [form, setForm] = useState<Settings>(initiales);
  const [envoi, setEnvoi] = useState(false);
  const [etat, setEtat] = useState<"idle" | "ok" | "erreur">("idle");
  const [message, setMessage] = useState("");

  const set =
    (name: keyof Settings) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setEtat("idle");
      setForm((f) => ({ ...f, [name]: e.target.value }));
    };

  async function enregistrer() {
    setEnvoi(true);
    setEtat("idle");
    try {
      const settings = await enregistrerParametres(form);
      setForm(settings);
      setEtat("ok");
      setMessage("Coordonnées mises à jour.");
      router.refresh();
    } catch (e) {
      setEtat("erreur");
      setMessage(
        e instanceof Error ? e.message : "Les modifications n'ont pas pu être enregistrées."
      );
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
      <div className="space-y-5">
        <Section
          titre="Présentation"
          description="Le slogan apparaît sur la page d’accueil et dans le pied de page."
        >
          <div className="text-sm font-medium text-ink">{form.societe}</div>
          <Champ label="Slogan" value={form.baseline} onChange={set("baseline")} />
        </Section>

        <Section
          titre="Coordonnées"
          description="Ces données apparaissent dans l'en-tête, le pied de page et la page de contact."
        >
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
            Téléphone et WhatsApp
            <a href={contactPhones(form.telephone)[0].href} className="inline-flex items-center gap-2 whitespace-nowrap text-crimson hover:underline">
              <Phone size={16} aria-hidden="true" />
              {form.telephone}
            </a>
          </p>
          <Champ label="Courriel" type="email" value={form.email} onChange={set("email")} />
          <Champ label="Heures d'ouverture" value={form.horaires} onChange={set("horaires")} />
          <Champ
            label="Adresse"
            value={form.adresse}
            onChange={set("adresse")}
            large
          />
        </Section>

        <Section
          titre="Réseaux sociaux"
          description="Laissez le champ vide pour masquer l'icône correspondante."
        >
          <Champ label="Facebook" value={form.facebook} onChange={set("facebook")} placeholder="https://…" />
          <Champ label="LinkedIn" value={form.linkedin} onChange={set("linkedin")} placeholder="https://…" />
          <Champ label="YouTube" value={form.youtube} onChange={set("youtube")} placeholder="https://…" />
        </Section>

        <Section
          titre="Configuration du simulateur"
          description="Définissez les limites et le taux utilisé pour calculer les mensualités."
        >
          <Champ
            label="Taux d'intérêt annuel (%)"
            type="number"
            step="0.1"
            value={String(form.tauxAnnuel)}
            onChange={set("tauxAnnuel")}
          />
          <Champ
            label="Montant minimum"
            type="number"
            value={String(form.montantMin)}
            onChange={set("montantMin")}
          />
          <Champ
            label="Montant maximum"
            type="number"
            value={String(form.montantMax)}
            onChange={set("montantMax")}
          />
          <Champ
            label="Durée minimale (mois)"
            type="number"
            value={String(form.dureeMin)}
            onChange={set("dureeMin")}
          />
          <Champ
            label="Durée maximale (mois)"
            type="number"
            value={String(form.dureeMax)}
            onChange={set("dureeMax")}
          />
        </Section>
      </div>

      <div className="card sticky top-24 p-6">
        <h2 className="text-[16px] font-bold">Publier les modifications</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">
          Les modifications sont appliquées immédiatement à toutes les pages publiques.
        </p>

        <button
          type="button"
          onClick={enregistrer}
          disabled={envoi}
          className="btn-primary mt-5 w-full"
        >
          <Save size={16} />
          {envoi ? "Sauvegarde…" : "Enregistrer"}
        </button>

        <AnimatePresence>
          {etat !== "idle" && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className={`mt-4 flex items-start gap-2.5 rounded-xl px-4 py-3 text-[13px] ${
                etat === "ok"
                  ? "bg-ivory text-crimson-deep"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {etat === "ok" ? (
                <Check size={15} className="mt-0.5 shrink-0" />
              ) : (
                <CircleAlert size={15} className="mt-0.5 shrink-0" />
              )}
              {message}
            </motion.p>
          )}
        </AnimatePresence>

        <p className="mt-5 border-t border-line pt-4 font-mono text-[11.5px] text-ink/40">
          Dernière modification
          <br />
          {formatDate(form.updatedAt)}
        </p>
      </div>
    </div>
  );
}

function Section({
  titre,
  description,
  children,
}: {
  titre: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-7">
      <h2 className="text-[17px] font-bold">{titre}</h2>
      <p className="mt-1.5 text-[13.5px] text-ink/55">{description}</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Champ({
  label,
  large = false,
  ...rest
}: {
  label: string;
  large?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className={large ? "sm:col-span-2" : ""}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="field" {...rest} />
    </div>
  );
}
