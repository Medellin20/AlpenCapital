"use client";

import BrandLogo from "@/components/BrandLogo";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CircleAlert } from "lucide-react";

function FormulaireConnexion() {
  const router = useRouter();
  const params = useSearchParams();
  const target = params.get("suite") || "";
  const suite = /^\/admin(?:\/(?:contact|paiement)|\?solicitud=DEM-[A-Z0-9]+)?$/.test(target)
    ? target : "/admin";

  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function connexion() {
    if (!password) {
      setErreur("Entrez le mot de passe.");
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Échec de la connexion.");
      router.push(suite);
      router.refresh();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Échec de la connexion.");
      setEnvoi(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="card w-full min-w-0 max-w-[420px] p-5 sm:p-8"
    >
      <BrandLogo name="Alpen Capital" />
      <h1 className="mt-6 text-[24px] font-bold hyphens-auto [overflow-wrap:anywhere] sm:text-[26px]">Panneau d'administration</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink/60">
        Gérer les demandes reçues et les coordonnées du site.
      </p>

      <div className="mt-7">
        <label className="field-label" htmlFor="password">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && connexion()}
          className="field"
          placeholder="••••••••"
        />
      </div>

      {erreur && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-[13.5px] text-red-800"
        >
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          {erreur}
        </p>
      )}

      <button
        type="button"
        onClick={connexion}
        disabled={envoi}
        className="btn-primary mt-6 w-full"
      >
        {envoi ? "Connexion…" : "Se connecter"}
        {!envoi && <ArrowRight size={16} />}
      </button>

      <Link
        href="/"
        className="mt-6 flex items-center justify-center gap-2 text-[13.5px] text-ink/50 transition-colors hover:text-crimson"
      >
        <ArrowLeft size={14} />
        Retour au site
      </Link>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <main className="grid-paper relative flex min-h-[70svh] items-center justify-center px-0 py-8 sm:px-5 sm:py-16">
      <Suspense fallback={<div className="card h-[420px] w-full max-w-[420px]" />}>
        <FormulaireConnexion />
      </Suspense>
    </main>
  );
}
