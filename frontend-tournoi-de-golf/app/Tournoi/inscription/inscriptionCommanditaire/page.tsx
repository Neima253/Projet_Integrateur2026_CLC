/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/inscription/inscriptionCommanditaire/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import { Layout } from "@/ui/components/layout/Layout";
import InscriptionCommanditaireForm from "@/ui/form/InscriptionCommanditaireForm";


export const metadata = {
    title: "Inscription Commanditaire",
    description: "Page d'inscription pour les commanditaires au tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: InscriptionCommanditaire
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function InscriptionCommanditaire() {
    return (
        <Layout>
            <h1 className="text-3xl font-bold text-center mt-8">Inscription Commanditaire</h1>
            <p className="text-center mt-4">Veuillez remplir le formulaire, puis confirmer et payer pour finaliser l'inscription.</p>
            <InscriptionCommanditaireForm />
        </Layout>
    );
}