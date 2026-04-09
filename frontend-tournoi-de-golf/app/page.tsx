
/**
 * MODULE: frontend-tournoi-de-golf/app/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import { Container } from "@/ui/components/container/container";
import Footer from "@/ui/components/layout/Footer";
import { Header } from "@/ui/components/layout/header";
import { LandingPageContainer } from "@/ui/modules/landing-page.container";
import {Layout} from "@/ui/components/layout/Layout";


/**
 * BLOC: Home
 * Rôle: Exécute la responsabilité fonctionnelle de Home dans ce module.
 */
export default function Home() {
  return (
    <>
      {/* <section className="flex flex-col min-h-screen">


          <div>
             <Header />
          </div>  
                 
          <div className="flex-grow">
               <h1>Bienvenue sur la plateforme de gestion de tournoi de golf de La Cité collégiale !</h1>
               <p>Les tournois sont gérés par la Cité collégiale. Le tournoi est organisé chaque année à la fin du mois d'août.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/auth/login" className="px-4 py-2 rounded bg-blue-600 text-white">Connexion administrateur</a>
              <a href="/Tournoi/inscription/inscriptionEmploye" className="px-4 py-2 rounded bg-green-600 text-white">Inscription employé/retraité</a>
              <a href="/Tournoi/inscription/inscriptionCommanditaire" className="px-4 py-2 rounded bg-purple-600 text-white">Inscription commanditaire</a>
            </div>
          </div>

          <div>
               <Footer></Footer>
          </div>
        

      </section>  */}

      <div className="bg-[var(--tertiary-color)]">

            
               
                  <Layout>
                      {/* <Container className="flex flex-col min-h-screen flex-grow">
                        <div className="flex items-center gap-4 py-4 px-4">
                        
                          <Avatar size="small" src="/assets/images/pexels-styves.jpg" alt="Avatar small"/>
                          <Avatar size="medium" src="/assets/images/pexels-kampus.jpg" alt="Avatar medium"/>
                          <Avatar size="large" src="/assets/images/pexels-kindelmedia1.jpg" alt="Avatar large"/>
                          <Avatar size="xlarge" src="/assets/images/pexels-kindelmedia2.jpg" alt="Avatar xlarge"/>
                          <Avatar size="xxlarge" src="/assets/images/pexels-mikhail1.jpg" alt="Avatar xxlarge"/>
                        </div>
                        <div className="flex items-center gap-4 py-4 px-4">

                          <Logo size="small" />
                          <Logo size="medium"/>
                          <Logo size="large"/>
                          <Logo size="xlarge"/>
                          <Logo size="xxlarge"/>
                        </div>   
                    </Container> */}
                     <LandingPageContainer/> 

                  </Layout>
            </div>
    
    </>
  );
}