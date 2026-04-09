/**
 * MODULE: frontend-tournoi-de-golf/app/auth/login/page.tsx
 * Rôle: Définit une page/layout Next.js et son comportement côté interface utilisateur.
 */
// import {Header} from "@/components/layout/header";
// import Footer from "@/components/layout/Footer";
// import LoginForm from "@/components/form/loginForm";

import { Layout } from "@/ui/components/layout/Layout";
import LoginForm from "@/ui/form/loginForm";

export const metadata = {
  title: "Login",
  description: "Page de connexion au tableau de bord administrateur du tournoi de golf de La Cité collégiale",
};

/**
 * BLOC: Login
 * Rôle: Traite l'authentification utilisateur et prépare la session côté application.
 */
export default function Login() {
  return (
    <>
       {/* <Header/>
       <div>
          <h1 className="text-3xl font-bold text-center mt-8">Connexion</h1>
          <p className="text-center mt-4">Veuillez vous connecter pour accéder à votre espace.</p>
          <LoginForm />
       </div>
       <Footer></Footer> */}

       <Layout>
          <h1 className="text-3xl font-bold text-center mt-8">Connexion</h1>
          <p className="text-center mt-4">Veuillez vous connecter pour accéder à votre espace.</p>
          <LoginForm />
       </Layout> 
    </>
  );
} 