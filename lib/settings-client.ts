import type { Settings } from "./types";

export async function enregistrerParametres(patch: Partial<Settings> | Record<string, unknown>): Promise<Settings> {
  const response = await fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (response.status === 401) {
    throw new Error("Votre session a expiré. Reconnectez-vous au panneau d'administration.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || "Les modifications n'ont pas été enregistrées. Le serveur est temporairement indisponible. Essayer à nouveau.");
  }
  if (!data?.settings || typeof data.settings !== "object") {
    throw new Error("Le serveur n'a pas confirmé que les modifications ont été enregistrées. Rechargez la page pour la vérifier.");
  }
  return data.settings;
}
