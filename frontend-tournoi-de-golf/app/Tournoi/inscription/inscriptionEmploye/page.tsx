/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/inscription/inscriptionEmploye/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import { Layout } from "@/ui/components/layout/Layout";
import InscriptionEmployeRetraiteForm from "@/ui/form/InscriptionEmployeRetraiteForm";


export const metadata = {
    title: "InscriptionEmploye",
    description: "Page d'inscription pour les employés au tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: InscriptionEmploye
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function InscriptionEmploye() {
    return (
        <Layout>
            <h1 className="text-3xl font-bold text-center mt-8">Inscription Employé</h1>
            <p className="text-center mt-4">Veuillez remplir le formulaire, puis confirmer et payer pour finaliser l'inscription.</p>
            <InscriptionEmployeRetraiteForm />
        </Layout>
    );
}