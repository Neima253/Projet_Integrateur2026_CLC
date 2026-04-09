/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/confirmation/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
import { redirect } from "next/navigation";

export default async function Confirmation({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const type = params.type === "commanditaire" ? "commanditaire" : "employe";

  redirect(`/Tournoi/paiement?type=${type}`);
}