import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import TableauDemandes from "@/components/TableauDemandes";
import { getSettings, listDemandes } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminDemandesPage({ searchParams }: { searchParams: { solicitud?: string } }) {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) redirect("/admin/login");
  const [demandes, settings] = await Promise.all([
    listDemandes(),
    getSettings(),
  ]);

  return (
    <>
      <div className="mb-8">
        <p className="eyebrow">Gestion des demandes</p>
        <h1 className="mt-2 text-[30px] font-bold">Demandes reçues</h1>
        <p className="mt-2 max-w-[56ch] text-[15px] text-ink/60">
          Cliquez sur une ligne pour ouvrir la demande, modifier son statut et enregistrer les conversations avec le demandeur.
        </p>
      </div>
      <TableauDemandes initiales={demandes} selection={searchParams.solicitud} settings={settings} />
    </>
  );
}
