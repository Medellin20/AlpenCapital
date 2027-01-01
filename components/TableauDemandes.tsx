"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Inbox,
  Mail,
  Phone,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  STATUTS,
  formatDate,
  formatMontant,
  formatApplicationLabel,
  mensualite,
} from "@/lib/content";
import type { Demande, DemandeStatut, Settings } from "@/lib/types";

const FILTRES: Array<{ value: DemandeStatut | "toutes"; label: string }> = [
  { value: "toutes", label: "Toutes" },
  { value: "nouvelle", label: "Nouvelle" },
  { value: "en_cours", label: "En cours d’étude" },
  { value: "acceptee", label: "Acceptée" },
  { value: "refusee", label: "Refusée" },
  { value: "archivee", label: "Archivée" },
];

export default function TableauDemandes({
  initiales,
  selection,
  settings,
}: {
  initiales: Demande[];
  selection?: string;
  settings: Settings;
}) {
  const [demandes, setDemandes] = useState(initiales);
  const [filtre, setFiltre] = useState<DemandeStatut | "toutes">("toutes");
  const [recherche, setRecherche] = useState("");
  const [ouvert, setOuvert] = useState<Demande | null>(() => initiales.find(d => d.id === selection) ?? null);
  const [note, setNote] = useState(ouvert?.note ?? "");
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(null);

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return demandes.filter((d) => {
      if (filtre !== "toutes" && d.statut !== filtre) return false;
      if (!q) return true;
      return [d.nom, d.prenom, d.email, d.telephone, d.id, d.ville, d.lieuNaissance]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [demandes, filtre, recherche]);

  const compteurs = useMemo(
    () => ({
      total: demandes.length,
      nouvelles: demandes.filter((d) => d.statut === "nouvelle").length,
      volume: demandes
        .filter((d) => d.statut === "acceptee")
        .reduce((s, d) => s + d.montant, 0),
    }),
    [demandes]
  );

  async function changerStatut(id: string, statut: DemandeStatut) {
    setDemandes((list) =>
      list.map((d) => (d.id === id ? { ...d, statut } : d))
    );
    setOuvert((o) => (o && o.id === id ? { ...o, statut } : o));
    await fetch(`/api/demandes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statut }),
    });
  }

  async function enregistrerNote(id: string) {
    setDemandes((list) => list.map((d) => (d.id === id ? { ...d, note } : d)));
    await fetch(`/api/demandes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer définitivement cette demande ?")) return;
    setSuppressionEnCours(true);
    setErreurSuppression(null);
    try {
      const response = await fetch(`/api/demandes/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "La demande n'a pas pu être supprimée.");
      }
      setDemandes((list) => list.filter((d) => d.id !== id));
      setOuvert(null);
    } catch (error) {
      setErreurSuppression(
        error instanceof Error ? error.message : "La demande n'a pas pu être supprimée."
      );
    } finally {
      setSuppressionEnCours(false);
    }
  }

  function exporterCsv() {
    const entetes = [
      "Référence",
      "Date de réception",
      "Statut",
      "Type de prêt",
      "Montant",
      "Durée",
      "Nom",
      "Prénom",
      "Téléphone",
      "Courriel",
      "Ville",
      "Revenu mensuel",
      "Date de naissance",
      "Lieu de naissance",
    ];
    const lignes = visibles.map((d) =>
      [
        d.id,
        formatDate(d.createdAt),
        STATUTS[d.statut].label,
        formatApplicationLabel(d.typePret),
        d.montant,
        d.duree,
        d.nom,
        d.prenom,
        d.telephone,
        d.email,
        d.ville,
        d.revenuMensuel,
        d.dateNaissance,
        d.lieuNaissance,
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(";")
    );
    const csv = "\uFEFF" + [entetes.join(";"), ...lignes].join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `Demandes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Indicateurs */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Demandes reçues", valeur: String(compteurs.total) },
          { label: "Nouvelles", valeur: String(compteurs.nouvelles) },
          {
            label: "Montant total approuvé",
            valeur: formatMontant(compteurs.volume, settings.devise),
          },
        ].map((s) => (
          <div key={s.label} className="card p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">
              {s.label}
            </p>
            <p className="mt-2 font-display text-[28px] font-bold tabular-nums">
              {s.valeur}
            </p>
          </div>
        ))}
      </div>

      {/* Barre d'outils */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35"
          />
          <input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Recherche par nom, email ou référence..."
            className="field pl-11"
            aria-label="Rechercher une demande"
          />
        </div>
        <button type="button" onClick={exporterCsv} className="btn-ghost">
          <Download size={15} />
          Exporter au format CSV
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTRES.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFiltre(f.value)}
            className={`rounded-pill px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              filtre === f.value
                ? "bg-crimson text-ivory"
                : "border border-line bg-white text-ink/60 hover:border-crimson/40 hover:text-crimson"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste */}
      {visibles.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-20 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-crimson">
            <Inbox size={22} />
          </span>
          <h2 className="mt-5 text-[19px] font-bold">Il n'y a aucune demande</h2>
          <p className="mt-2 max-w-[40ch] text-[14.5px] text-ink/55">
            {demandes.length === 0
              ? "Les demandes soumises depuis le site apparaîtront ici."
              : "Aucune demande ne correspond aux filtres. Élargissez votre recherche."}
          </p>
        </div>
      ) : (
        <div className="card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-paper/60">
                  {["Référence", "Demandeur", "Projet", "Montant", "Date de réception", "Statut"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/45"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibles.map((d) => (
                  <tr
                    key={d.id}
                    onClick={() => {
                      setOuvert(d);
                      setNote(d.note);
                    }}
                    className="cursor-pointer transition-colors hover:bg-ivory/40"
                  >
                    <td className="px-5 py-4 font-mono text-[12.5px] text-ink/60">
                      {d.id}
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[14.5px] font-semibold">
                        {d.prenom} {d.nom}
                      </p>
                      <p className="text-[12.5px] text-ink/50">{d.ville}</p>
                    </td>
                    <td className="px-5 py-4 text-[14px] text-ink/70">
                      {formatApplicationLabel(d.typePret)}
                      <span className="block font-mono text-[12px] text-ink/45">
                        {d.duree} mois
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[13.5px] font-medium tabular-nums">
                      {formatMontant(d.montant, settings.devise)}
                    </td>
                    <td className="px-5 py-4 text-[13px] text-ink/55">
                      {formatDate(d.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block rounded-pill px-2.5 py-1 text-[12px] font-semibold ${
                          STATUTS[d.statut].className
                        }`}
                      >
                        {STATUTS[d.statut].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Panneau de détail */}
      <AnimatePresence>
        {ouvert && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOuvert(null)}
              className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-[520px] overflow-y-auto bg-white shadow-lift"
              aria-label="Détails de la demande"
            >
              <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-line bg-white px-7 py-5">
                <div>
                  <p className="font-mono text-[12px] text-ink/45">{ouvert.id}</p>
                  <h2 className="mt-1 text-[21px] font-bold">
                    {formatApplicationLabel(ouvert.civilite)} {ouvert.prenom} {ouvert.nom}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOuvert(null)}
                  aria-label="Fermer les détails de la demande"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line transition-colors hover:border-crimson hover:text-crimson"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-8 px-7 py-7">
                <div className="flex flex-wrap gap-2">
                  <a href={`tel:${ouvert.telephone}`} className="btn-primary">
                    <Phone size={15} />
                    Appeler
                  </a>
                  <a href={`mailto:${ouvert.email}`} className="btn-ghost">
                    <Mail size={15} />
                    Envoyer un e-mail
                  </a>
                </div>

                <section>
                  <h3 className="eyebrow">Statut de la demande</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(Object.keys(STATUTS) as DemandeStatut[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => changerStatut(ouvert.id, s)}
                        className={`rounded-pill px-3 py-1.5 text-[12.5px] font-semibold transition-all ${
                          ouvert.statut === s
                            ? STATUTS[s].className
                            : "border border-line text-ink/50 hover:border-crimson/40 hover:text-crimson"
                        }`}
                      >
                        {STATUTS[s].label}
                      </button>
                    ))}
                  </div>
                </section>

                <Bloc titre="Projet">
                  {ouvert.typePret && <Ligne k="Type de prêt" v={formatApplicationLabel(ouvert.typePret)} />}
                  <Ligne
                    k="Montant"
                    v={formatMontant(ouvert.montant, settings.devise)}
                  />
                  <Ligne k="Durée" v={`${ouvert.duree} mois`} />
                  <Ligne
                    k="Mensualité estimée"
                    v={formatMontant(
                      mensualite(ouvert.montant, settings.tauxAnnuel, ouvert.duree),
                      settings.devise
                    )}
                  />
                </Bloc>

                {ouvert.revenuMensuel != null && (
                  <Bloc titre="Situation économique">
                    <Ligne k="Pays" v={formatApplicationLabel(ouvert.pays)} />
                    <Ligne k="Ville" v={ouvert.ville ?? ""} />
                    {ouvert.adresse && <Ligne k="Adresse" v={ouvert.adresse} />}
                    <Ligne k="Situation du logement" v={formatApplicationLabel(ouvert.logement)} />
                    <Ligne k="Situation professionnelle" v={formatApplicationLabel(ouvert.situationPro)} />
                    <Ligne
                      k="Revenu mensuel"
                      v={formatMontant(ouvert.revenuMensuel, settings.devise)}
                    />
                    <Ligne k="État civil" v={formatApplicationLabel(ouvert.situationFamiliale)} />
                  </Bloc>
                )}

                <Bloc titre="Coordonnées">
                  <Ligne k="Téléphone" v={ouvert.telephone} />
                  <Ligne k="Courriel" v={ouvert.email} />
                  {ouvert.dateNaissance && (
                    <Ligne k="Date de naissance" v={ouvert.dateNaissance.split("-").reverse().join(".")} />
                  )}
                  {ouvert.lieuNaissance && <Ligne k="Lieu de naissance" v={ouvert.lieuNaissance} />}
                  {ouvert.nationalite && (
                    <Ligne k="Nationalité" v={ouvert.nationalite} />
                  )}
                  <Ligne k="Date de réception" v={formatDate(ouvert.createdAt)} />
                </Bloc>

                {ouvert.message && (
                  <section>
                    <h3 className="eyebrow">Message concernant la demande</h3>
                    <p className="mt-3 whitespace-pre-line rounded-xl bg-paper p-4 text-[14px] leading-relaxed text-ink/75">
                      {ouvert.message}
                    </p>
                  </section>
                )}

                <section>
                  <h3 className="eyebrow">Note interne</h3>
                  <textarea
                    rows={4}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    onBlur={() => enregistrerNote(ouvert.id)}
                    className="field mt-3 resize-none"
                    placeholder="Conversation, documents en attente ou prochaines étapes…"
                  />
                  <p className="mt-2 text-[12px] text-ink/45">
                    La note est enregistrée dès que vous quittez le champ.
                  </p>
                </section>

                <button
                  type="button"
                  onClick={() => supprimer(ouvert.id)}
                  disabled={suppressionEnCours}
                  className="flex items-center gap-2 text-[13.5px] font-medium text-red-700 transition-opacity hover:opacity-70 disabled:cursor-wait disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  {suppressionEnCours ? "Suppression…" : "Supprimer la demande"}
                </button>
                {erreurSuppression && (
                  <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-800">
                    {erreurSuppression}
                  </p>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function Bloc({
  titre,
  children,
}: {
  titre: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="eyebrow">{titre}</h3>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        {children}
      </dl>
    </section>
  );
}

function Ligne({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-6 py-2.5">
      <dt className="text-[13.5px] text-ink/50">{k}</dt>
      <dd className="text-right text-[13.5px] font-medium">{v}</dd>
    </div>
  );
}
