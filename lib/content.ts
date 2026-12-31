import type { DemandeStatut } from "./types";

/* ---------- Formatage & calculs financiers ---------- */

export function formatMontant(value: number, _devise = "EUR") {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatZins(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "percent",
    maximumFractionDigits: 4,
  }).format(value / 100);
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Mensualité d'un prêt amortissable classique. */
export function mensualite(capital: number, tauxAnnuel: number, mois: number) {
  if (mois <= 0) return 0;
  const t = tauxAnnuel / 100 / 12;
  if (t === 0) return capital / mois;
  return (capital * t) / (1 - Math.pow(1 + t, -mois));
}

export function coutTotal(capital: number, tauxAnnuel: number, mois: number) {
  return mensualite(capital, tauxAnnuel, mois) * mois - capital;
}

/* ---------- Référentiels de formulaire ---------- */

export const TYPES_PRET = [
  "Prêt personnel",
  "Prêt professionnel",
  "Prêt immobilier",
  "Crédit auto",
  "Financement d’entreprise",
  "Rachat de crédits",
  "Financement à court terme",
];

export const DUREES = Array.from({ length: 20 }, (_, index) => (index + 1) * 12);

export const LOGEMENTS = ["Locataire", "Propriétaire", "Hébergé"];

export const SITUATIONS_PRO = [
  "Employé du secteur privé",
  "Employé public",
  "Indépendant ou profession libérale",
  "Chef d’entreprise",
  "Retraité",
];

export const SITUATIONS_FAMILIALES = [
  "Célibataire",
  "Marié",
  "Divorcé",
  "Séparé",
  "Veuf",
];

export const CIVILITES = ["Madame", "Monsieur", "Autre"];

const LEGACY_APPLICATION_LABELS = new Map<string, string>([
  ["España", "Espagne"],
  ["Préstamo personal", "Prêt personnel"],
  ["Préstamo profesional", "Prêt professionnel"],
  ["Financiación hipotecaria", "Prêt immobilier"],
  ["Préstamo para coche", "Crédit auto"],
  ["Financiación empresarial", "Financement d’entreprise"],
  ["Reunificación de deudas", "Rachat de crédits"],
  ["Financiación a corto plazo", "Financement à court terme"],
  ["De alquiler", "Locataire"],
  ["En propiedad", "Propriétaire"],
  ["En casa de terceros", "Hébergé"],
  ["Empleado del sector privado", "Employé du secteur privé"],
  ["Empleado público", "Employé public"],
  ["Autónomo o profesional liberal", "Indépendant ou profession libérale"],
  ["Empresario", "Chef d’entreprise"],
  ["Jubilado", "Retraité"],
  ["Soltero/a", "Célibataire"],
  ["Casado/a", "Marié"],
  ["Divorciado/a", "Divorcé"],
  ["Separado/a", "Séparé"],
  ["Viudo/a", "Veuf"],
  ["Sra.", "Madame"],
  ["Sr.", "Monsieur"],
  ["Otro", "Autre"],
  ["Deutschland", "Allemagne"],
  ["Griechenland", "Grèce"],
  ["Privatkredit", TYPES_PRET[0]],
  ["Geschäftskredit", TYPES_PRET[1]],
  ["Immobilienfinanzierung", TYPES_PRET[2]],
  ["Autokredit", TYPES_PRET[3]],
  ["Unternehmensfinanzierung", TYPES_PRET[4]],
  ["Umschuldung", TYPES_PRET[5]],
  ["Kurzfristige Finanzierung", TYPES_PRET[6]],
  ["Zur Miete", LOGEMENTS[0]],
  ["Wohneigentum", LOGEMENTS[1]],
  ["Bei anderen untergebracht", LOGEMENTS[2]],
  ["Angestellt in der Privatwirtschaft", SITUATIONS_PRO[0]],
  ["Beschäftigt im öffentlichen Dienst", SITUATIONS_PRO[1]],
  ["Selbstständig oder freiberuflich tätig", SITUATIONS_PRO[2]],
  ["Unternehmerisch tätig", SITUATIONS_PRO[3]],
  ["Im Ruhestand", SITUATIONS_PRO[4]],
  ["Ledig", SITUATIONS_FAMILIALES[0]],
  ["Verheiratet", SITUATIONS_FAMILIALES[1]],
  ["Geschieden", SITUATIONS_FAMILIALES[2]],
  ["Getrennt lebend", SITUATIONS_FAMILIALES[3]],
  ["Verwitwet", SITUATIONS_FAMILIALES[4]],
  ["Frau", CIVILITES[0]],
  ["Herr", CIVILITES[1]],
  ["Andere", CIVILITES[2]],
  ["Prêt personnel", TYPES_PRET[0]],
  ["Prêt professionnel", TYPES_PRET[1]],
  ["Prêt immobilier", TYPES_PRET[2]],
  ["Crédit auto", TYPES_PRET[3]],
  ["Financement d'entreprise", TYPES_PRET[4]],
  ["Rachat de crédits", TYPES_PRET[5]],
  ["Trésorerie rapide", TYPES_PRET[6]],
  ["Locataire", LOGEMENTS[0]],
  ["Propriétaire", LOGEMENTS[1]],
  ["Hébergé", LOGEMENTS[2]],
  ["Salarié du privé", SITUATIONS_PRO[0]],
  ["Agent de la fonction publique", SITUATIONS_PRO[1]],
  ["Indépendant / profession libérale", SITUATIONS_PRO[2]],
  ["Chef d'entreprise", SITUATIONS_PRO[3]],
  ["Retraité", SITUATIONS_PRO[4]],
  ["Célibataire", SITUATIONS_FAMILIALES[0]],
  ["Marié(e)", SITUATIONS_FAMILIALES[1]],
  ["Divorcé(e)", SITUATIONS_FAMILIALES[2]],
  ["Séparé(e)", SITUATIONS_FAMILIALES[3]],
  ["Veuf / veuve", SITUATIONS_FAMILIALES[4]],
  ["Madame", CIVILITES[0]],
  ["Monsieur", CIVILITES[1]],
  ["Autre", CIVILITES[2]],
  ["Grèce", "Grèce"],
]);

export function formatApplicationLabel(value: string) {
  return LEGACY_APPLICATION_LABELS.get(value) ?? value;
}

/* ---------- Statuts admin ---------- */

export const STATUTS: Record<
  DemandeStatut,
  { label: string; className: string }
> = {
  nouvelle: { label: "Nouvelle", className: "bg-amber-soft text-ink" },
  en_cours: { label: "En cours d’étude", className: "bg-ivory text-crimson-deep" },
  acceptee: { label: "Acceptée", className: "bg-crimson text-ivory" },
  refusee: { label: "Refusée", className: "bg-red-100 text-red-800" },
  archivee: { label: "Archivée", className: "bg-line/60 text-ink/60" },
};

/* ---------- Contenu éditorial ---------- */

export const SOLUTIONS = [
  {
    slug: "pret-personnel",
    titre: "Prêt personnel",
    resume:
      "Utilisez l'argent pour acheter une voiture, rénover votre maison, étudier ou célébrer un événement familial.",
    montant: "1 000 € – 75 000 €",
    duree: "12 à 84 mois",
    points: [
      "Sans avoir besoin de justifier la destination de l'argent",
      "Une mensualité fixe connue avant la signature",
      "Première réponse le jour même",
    ],
  },
  {
    slug: "pret-professionnel",
    titre: "Prêt professionnel",
    resume:
      "Financez vos stocks, vos équipements ou vos dépenses d’exploitation sans compromettre la liquidité de votre entreprise.",
    montant: "5 000 € – 500 000 €",
    duree: "12 à 96 mois",
    points: [
      "Évaluation selon votre facturation réelle",
      "Possibilité de différer le remboursement du capital de trois mois",
      "Le même conseiller jusqu'au décaissement",
    ],
  },
  {
    slug: "pret-immobilier",
    titre: "Prêt immobilier",
    resume:
      "Nous négocions avec nos banques partenaires les conditions pour acheter, construire ou rénover votre logement.",
    montant: "20 000 € – 150 000 000 €",
    duree: "60 à 240 mois",
    points: [
      "Comparatif des différentes offres bancaires",
      "Accompagnement jusqu'à la signature devant notaire",
      "Négociation indépendante de l’assurance emprunteur",
    ],
  },
];

export const ETAPES = [
  {
    titre: "Calculez votre mensualité",
    texte:
      "Choisissez le montant et la durée pour connaître immédiatement votre mensualité estimée.",
  },
  {
    titre: "Soumettez votre demande",
    texte:
      "Remplissez le formulaire en ligne en moins de cinq minutes.",
  },
  {
    titre: "Nous étudions votre demande",
    texte:
      "Nous examinons vos données et demandons des offres à nos partenaires.",
  },
  {
    titre: "Recevez les fonds",
    texte:
      "Après la signature électronique, le virement est ordonné dans un délai de 72 heures ouvrées.",
  },
];

export const TEMOIGNAGES = [
  {
    nom: "Bolormaa B.",
    role: "Marchand, Oulan-Bator",
    texte:
      "J'ai soumis la demande mardi soir et j'ai reçu une réponse le lendemain matin. Mon conseiller m'a expliqué le contrat ligne par ligne.",
  },
  {
    nom: "Temüülen G.",
    role: "Menuisier, Erdenet",
    texte:
      "J'avais besoin d'une machine avant la haute saison. Le délai de grâce de trois mois m'a permis de commencer à produire avant le premier paiement.",
  },
  {
    nom: "Sarangerel D.",
    role: "Infirmière indépendante, Darkhan",
    texte:
      "J'ai pu comparer trois offres avec leurs coûts totaux et décider sereinement.",
  },
  {
    nom: "Bat-Erdene N.",
    role: "Directeur d'une entreprise de taille moyenne, Oulan-Bator",
    texte:
      "À chaque étape, je savais où en était ma demande. Cela n'avait pas été le cas pour d'autres demandes.",
  },
  {
    nom: "Enkhjin T.",
    role: "Enseignant, Kharkhorin",
    texte:
      "Je n'avais besoin que de ma pièce d'identité et d'un relevé bancaire. Les frais sont exactement ce qu'ils m'ont indiqué.",
  },
];

export const FAQ = [
  {
    question: "Que fait Alpen Capital ?",
    reponse:
      "Alpen Capital agit en tant qu'intermédiaire financier. Nous préparons votre demande et l'envoyons aux partenaires qui pourront vous faire une offre basée sur vos données.",
  },
  {
    question: "Combien puis-je demander ?",
    reponse:
      "Selon votre projet et votre capacité de remboursement, vous pouvez demander entre 1 000 € et 150 000 000 €. Si ce montant ne convient pas, nous étudierons une autre solution.",
  },
  {
    question: "Que se passe-t-il après l’envoi ?",
    reponse:
      "Remplissez le formulaire en trois étapes. Vous recevrez une réponse par e-mail après l’étude de votre dossier.",
  },
  {
    question: "À quelles exigences dois-je répondre ?",
    reponse:
      "Vous devez être majeur, justifier de revenus réguliers et disposer d'un compte à votre nom, d'une adresse email valide et d'un numéro de téléphone.",
  },
  {
    question: "Puis-je tout faire en ligne ?",
    reponse:
      "Oui. Vous pouvez soumettre la demande, fournir des documents et signer le contrat en ligne. Avant de signer, nous vous proposons une consultation téléphonique.",
  },
  {
    question: "De quels documents ai-je besoin ?",
    reponse:
      "Vous avez besoin d'une pièce d'identité valide, d'un justificatif de revenus des trois derniers mois et d'un relevé bancaire. Pour les prêts immobiliers ou professionnels, d’autres documents peuvent être demandés.",
  },
];
