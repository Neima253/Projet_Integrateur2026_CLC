/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/paiement/page.tsx
 * Rôle: Écran de paiement final d'inscription; confirme la transaction,
 * puis redirige vers la connexion ou vers l'affichage du code d'équipe.
 */
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import inscriptionService from "@/services/inscription.service";

type PaymentContext = {
  idInscription: number;
  type: "employe" | "commanditaire";
  montant: number;
  loginEmail: string;
  loginPassword: string;
  statutEmploye?: "ACTIF" | "RETRAITE";
  prenom?: string;
  nom?: string;
};

/**
 * BLOC: PaiementContent
 * Rôle: Gère le formulaire carte, appelle la finalisation backend et pilote la navigation post-paiement.
 */
function PaiementContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [context, setContext] = useState<PaymentContext | null>(null);
  const [numeroCarte, setNumeroCarte] = useState("");
  const [nomTitulaire, setNomTitulaire] = useState("");
  const [expiration, setExpiration] = useState("");
  const [cvv, setCvv] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem("paymentContext");

    if (!raw) {
      setError("Aucune inscription en attente de paiement.");
      return;
    }

    try {
      const parsed = JSON.parse(raw) as PaymentContext;
      const requestedType = searchParams.get("type");
      if (requestedType && parsed.type !== requestedType) {
        setError("Contexte de paiement invalide.");
        return;
      }
      setContext(parsed);
    } catch {
      setError("Contexte de paiement invalide.");
    }
  }, [searchParams]);

  const handlePay = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!context) {
      setError("Contexte de paiement introuvable.");
      return;
    }

    if (!numeroCarte || !nomTitulaire || !expiration || !cvv) {
      setError("Veuillez compléter toutes les informations de paiement.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await inscriptionService.finaliserPaiement({
        idInscription: context.idInscription,
        montant: Number(context.montant),
        numeroCarte: numeroCarte.trim(),
        nomTitulaire: nomTitulaire.trim(),
        expiration: expiration.trim(),
        cvv: cvv.trim(),
        loginEmail: context.loginEmail,
        loginPassword: context.loginPassword,
        statutEmploye: context.statutEmploye,
      });

      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("paymentContext");
      }

      setSuccess("Paiement validé. Un email de confirmation a été envoyé.");

      // If there's a team code, show the code display page
      if (result?.teamCode && result?.teamName) {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(
            "codeEquipeContext",
            JSON.stringify({
              teamCode: result.teamCode,
              teamName: result.teamName,
              prenom: context.prenom || "",
              nom: context.nom || "",
            })
          );
        }
        setTimeout(() => {
          router.push("/Tournoi/codeEquipe");
        }, 1000);
      } else {
        setTimeout(() => {
          router.push("/auth/login");
        }, 1400);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du paiement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 border rounded bg-white space-y-4">
      <h1 className="text-3xl font-bold text-center">Paiement de l'inscription</h1>

      {!context && !error && <p>Chargement du paiement...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {success && <p className="text-green-700">{success}</p>}

      {context && !success && (
        <form onSubmit={handlePay} className="space-y-4">
          <div className="p-3 rounded bg-slate-100">
            <p>
              <strong>Type d'inscription:</strong> {context.type === "commanditaire" ? "Commanditaire" : "Employé / Retraité"}
            </p>
            <p>
              <strong>Montant à prélever:</strong> {Number(context.montant).toFixed(2)} $
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="border rounded p-2 md:col-span-2"
              placeholder="Nom du titulaire"
              value={nomTitulaire}
              onChange={(e) => setNomTitulaire(e.target.value)}
              required
            />
            <input
              className="border rounded p-2 md:col-span-2"
              placeholder="Numéro de carte"
              value={numeroCarte}
              onChange={(e) => setNumeroCarte(e.target.value)}
              required
            />
            <input
              className="border rounded p-2"
              placeholder="MM/AA"
              value={expiration}
              onChange={(e) => setExpiration(e.target.value)}
              required
            />
            <input
              className="border rounded p-2"
              placeholder="CVV"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Traitement..." : "Payer"}
          </button>
        </form>
      )}
    </div>
  );
}

/**
 * BLOC: PaiementPage
 * Rôle: Encapsule la page de paiement avec Suspense pour l'usage de useSearchParams.
 */
export default function PaiementPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto mt-10 p-6">Chargement du paiement...</div>}>
      <PaiementContent />
    </Suspense>
  );
}
