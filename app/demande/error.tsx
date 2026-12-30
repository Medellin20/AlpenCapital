"use client";
import { useTranslate } from "@/components/Language";

export default function DemandeError({ reset }: { reset: () => void }) {
  const tr = useTranslate();
  return (
    <main className="container-page py-16">
      <section role="alert" className="card max-w-2xl p-8">
        <h1 className="text-xl font-bold">{tr("Formulaire temporairement indisponible")}</h1>
        <p className="mt-3 text-ink/70">{tr("Les informations nécessaires à votre demande n'ont pu être chargées. Veuillez réessayer plus tard.")}</p>
        <button type="button" onClick={reset} className="btn-primary mt-5">{tr("Réessayer")}</button>
        <a href="/" className="ml-5 underline">{tr("Retour à l’accueil")}</a>
      </section>
    </main>
  );
}
