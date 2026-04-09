/**
 * MODULE: frontend-tournoi-de-golf/app/auth/register/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */

import Layout from "@/app/Tournoi/inscription/layout";
import { RegisterForm } from "@/ui/form/registerForm";


export const metadata = {
	title: "Register",
	description: "Page d'inscription au tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: RegisterPage
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function RegisterPage() {
	return (
		<>
					{/* <Header />
					<div>
						<h1 className="text-3xl font-bold text-center mt-8">Inscription</h1>
						<p className="text-center mt-4">Créez votre compte pour accéder à votre espace.</p>
						<RegisterForm />
					</div>
					<Footer></Footer> */}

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
                     <RegisterForm />

                  </Layout>
            </div>
		</>
	);
}
