import { NextRequest, NextResponse } from "next/server";
import { tr } from "@/lib/language";
import { notifyLoan, sendLoanReceipt } from "@/lib/loan-alert";
import { cookies } from "next/headers";
import { createDemande, listDemandes } from "@/lib/store";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

function texte(value: unknown, max = 400) {
  return String(value ?? "").trim().slice(0, max);
}

function nombre(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Dépôt d'un dossier — public. */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "La demande n'a pas pu être lue." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const nom = texte(body.nom, 80);
  const telephone = texte(body.telephone, 40);
  const montant = nombre(body.montant);
  const duree = nombre(body.duree);
  const prenom = texte(body.prenom, 80);
  const lieuNaissance = texte(body.lieuNaissance, 120);
  const dateNaissance = texte(body.dateNaissance);
  const birth = new Date(dateNaissance);

  if (!nom || email.length > 160 || !/^[^\s@,;<>:]+@[^\s@,;<>:]+\.[^\s@,;<>:]+$/.test(email)) {
    return NextResponse.json(
      { error: "Veuillez saisir un nom et un email valide." },
      { status: 400 }
    );
  }
  if (!telephone) {
    return NextResponse.json(
      { error: "Le numéro de téléphone est obligatoire." },
      { status: 400 }
    );
  }
  if (!montant) {
    return NextResponse.json(
      { error: "Entrez un montant supérieur à zéro." },
      { status: 400 }
    );
  }

  if (!prenom || !lieuNaissance || !Number.isSafeInteger(duree) || !duree ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateNaissance) || !Number.isFinite(birth.getTime()) ||
      birth.toISOString().slice(0, 10) !== dateNaissance || birth.getTime() > Date.now()) {
    return NextResponse.json(
      { error: tr("Remplissez tous les champs marqués d'un astérisque.") },
      { status: 400 }
    );
  }

  try {
    const submission = request.headers.get("Idempotency-Key");
    const { id, created } = await createDemande({
      nom, prenom, dateNaissance, lieuNaissance, montant, duree, email, telephone,
    }, submission && /^[a-zA-Z0-9_-]{16,128}$/.test(submission) ? submission : undefined);

    const response = NextResponse.json({ id }, { status: 201 });
    if (created) {
      try {
        const [admin, receipt] = await Promise.allSettled([
          notifyLoan(created),
          sendLoanReceipt(created, tr),
        ]);
        const accepted = admin.status === "fulfilled" && admin.value;
        if (admin.status === "rejected") console.error("Resend: erreur notification admin", id);
        if (receipt.status === "rejected" || !receipt.value) {
          console.error("Resend: accusé de réception non confirmé", id);
        }
        // Only a signed-in administrator can inspect provider acceptance.
        const token = cookies().get(SESSION_COOKIE)?.value;
        if (token && await verifySessionToken(token)) {
          response.headers.set("X-Loan-Notification", accepted ? "accepted" : "unconfirmed");
        }
      } catch {
        console.error("Renvoyer : erreur lors de la préparation de l'avis", id);
      }
    }
    return response;
  } catch {
    console.error("Erreur lors de la demande d'enregistrement");
    return NextResponse.json(
      {
        error:
          "La demande ne peut pas être enregistrée pour le moment. Veuillez réessayer plus tard.",
      },
      { status: 500 }
    );
  }
}

/** Liste des dossiers — réservé à l'admin. */
export async function GET() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 401 });
  }
  return NextResponse.json({ demandes: await listDemandes() });
}
