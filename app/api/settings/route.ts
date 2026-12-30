import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getSettings, publicSettings, saveSettings } from "@/lib/store";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import type { Settings } from "@/lib/types";

export const dynamic = "force-dynamic";

const CHAMPS_TEXTE: (keyof Settings)[] = [
  "baseline",
  "email",
  "adresse",
  "horaires",
  "facebook",
  "linkedin",
  "youtube",
  "rib",
  "iban",
  "bic",
  "paymentLink",
  "titulaireRib",
];

const CHAMPS_NOMBRE: (keyof Settings)[] = [
  "tauxAnnuel",
  "montantMin",
  "montantMax",
  "dureeMin",
  "dureeMax",
  "fraisDossier",
];

export async function GET() {
  try {
    const settings = await getSettings();
    const token = cookies().get(SESSION_COOKIE)?.value;
    const admin = token && await verifySessionToken(token);
    return NextResponse.json({ settings: admin ? settings : publicSettings(settings) }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Le paramètre est temporairement indisponible. Vérifiez la connexion au stockage." },
      { status: 503 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Les données envoyées ne sont pas valides." }, { status: 400 });
  }
  const patch: Record<string, unknown> = {};

  for (const champ of CHAMPS_TEXTE) {
    if (typeof body[champ] === "string") {
      patch[champ] = body[champ].trim().slice(0, 300);
    }
  }
  if (typeof patch.paymentLink === "string" && patch.paymentLink) {
    try {
      if (new URL(patch.paymentLink).protocol !== "https:") throw new Error();
    } catch {
      return NextResponse.json(
        { error: "Le lien de paiement doit être une adresse HTTPS valide." },
        { status: 400 }
      );
    }
  }
  for (const champ of CHAMPS_NOMBRE) {
    const n = Number(body[champ]);
    if (Number.isFinite(n) && n >= 0) patch[champ] = n;
  }
  if (body.paymentDisplay === "bank" || body.paymentDisplay === "link") {
    patch.paymentDisplay = body.paymentDisplay;
  }

  try {
    const settings = await saveSettings(patch);
    revalidatePath("/", "layout");
    return NextResponse.json({ settings });
  } catch {
    console.error("La configuration n'a pas pu être enregistrée.");
    return NextResponse.json(
      { error: "Les modifications n'ont pas pu être enregistrées. Veuillez vérifier les paramètres de stockage de votre serveur et réessayer." },
      { status: 500 }
    );
  }
}
