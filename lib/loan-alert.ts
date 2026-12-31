import type { Demande } from "./types";

function line(value: string) {
  return value.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ").trim();
}

export async function notifyLoan(d: Demande) {
  const { RESEND_API_KEY: key, RESEND_FROM_EMAIL: from, ALERT_EMAIL: to } = process.env;
  if (!key || !from || !to || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) {
    console.error("Resend: configuration incomplète", d.id);
    return;
  }

  const amount = new Intl.NumberFormat("fr-FR", {
    style: "currency", currency: "EUR",
  }).format(d.montant);
  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Berlin",
  }).format(new Date(d.createdAt));
  // L’origine doit provenir de la configuration et non de l’en-tête Host.
  const origin = process.env.SITE_URL || process.env.URL;
  const link = origin ? new URL("/admin", origin) : null;
  link?.searchParams.set("solicitud", d.id);
  const text = `Bonjour à l’équipe Alpen Capital,

Une nouvelle demande de prêt attend votre examen.

Référence : ${d.id}
Date de réception : ${date} (heure de Berlin)
Montant demandé : ${amount}
Durée : ${d.duree} mois

Prénom : ${line(d.prenom) || "Non renseigné"}
Nom : ${line(d.nom)}
Téléphone : ${line(d.telephone)}
E-mail : ${line(d.email)}

Consultez le dossier dans le panneau d’administration.${link ? "\n" + link.href : ""}

Informations confidentielles réservées au personnel autorisé.

Alpen Capital | Gestion des demandes`;

  return sendEmail(key, from, to, `Nouvelle demande de prêt · ${d.id}`, text, `loan/${d.id}`);
}

export async function sendLoanReceipt(d: Demande, tr: (message: string) => string) {
  const { RESEND_API_KEY: key, RESEND_FROM_EMAIL: from } = process.env;
  if (!key || !from) {
    console.error("Resend: configuration incomplète pour l’accusé de réception", d.id);
    return;
  }
  const subject = tr("Votre demande de prêt a bien été reçue");
  const text = [
    subject,
    tr("Nous vous remercions de votre confiance. Notre équipe examinera votre dossier avec attention et vous informera par e-mail de la suite donnée à votre demande."),
    `${tr("Référence de votre demande")} : ${d.id}`,
    "Alpen Capital",
  ].join("\n\n");
  return sendEmail(key, from, d.email, subject, text, `receipt/${d.id}`);
}

async function sendEmail(key: string, from: string, to: string, subject: string, text: string, deliveryId: string) {
  const body = JSON.stringify({ from, to: [to], subject, text });
  for (let attempt = 0; attempt < 3; attempt++) {
    let status = 0;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": deliveryId,
        },
        body,
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const result = await response.json();
        return typeof result?.id === "string" && result.id.length > 0;
      }
      status = response.status;
    } catch {
      // Never log request headers, response bodies or applicant details.
    }
    if (attempt === 2 || (status && status < 500 && ![408, 409, 429].includes(status))) {
      console.error("Resend: envoi non confirmé", deliveryId, status || "réseau");
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }
}
