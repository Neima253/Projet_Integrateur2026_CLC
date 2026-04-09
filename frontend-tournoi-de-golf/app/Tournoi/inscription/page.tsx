/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/inscription/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import About from "@/app/about/layout";
import { AbandonButton } from "@/ui/components/button";
import { Layout } from "@/ui/components/layout/Layout";
import { AboutPageContainer } from "@/ui/modules/about-page.container";
import { InscriptionPageContainer } from "@/ui/modules/inscriptionEmploye/inscription-page.container";


export const metadata = {
  title: "Inscription",
  description: "Inscription au tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: Inscription
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function Inscription() {
  return (
          <Layout>
                    <h1 className="text-3xl font-bold text-center mt-8">Inscription au Tournoi de Golf</h1>
                    {/* <p className="text-center mt-4">Veuillez choisir votre type d'inscription. Après validation, vous serez dirigé vers la page de paiement.</p>
                    <div className="flex justify-center mt-6 gap-4">
                      <a href="/Tournoi/inscription/inscriptionEmploye" className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                        Employé(e) et retraité(e)
                      </a>
                      <a href="/Tournoi/inscription/inscriptionCommanditaire" className="px-6 py-3 bg-green-500 text-white rounded hover:bg-green-600 transition">
                        Commanditaire
                      </a>
                    </div>
                    <div className="flex justify-center mt-6">
                      <AbandonButton />
                    </div> */}
                    <InscriptionPageContainer />
          </Layout>
  );
}