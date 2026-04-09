/**
 * MODULE: frontend-tournoi-de-golf/app/about/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import { Layout } from "@/ui/components/layout/Layout";
import { AboutPageContainer } from "@/ui/modules/about-page.container";
import { LandingPageContainer } from "@/ui/modules/landing-page.container";



/**
 * BLOC: About
 * Rôle: Exécute la responsabilité fonctionnelle de About dans ce module.
 */
export default function About() {
    return (
        <>
            <Layout>         
                <AboutPageContainer/>
            </Layout>
        </>
    );
}