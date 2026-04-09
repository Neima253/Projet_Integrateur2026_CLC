/**
 * MODULE: frontend-tournoi-de-golf/components/layout/Footer.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */

/**
 * BLOC: Footer
 * Rôle: Rend la structure de navigation commune de l'interface.
 */
export default function Footer() {
  return (
    <>

        <footer className="bg-gray-800 text-white py-4 mt-8">
            <div className="container mx-auto px-4 text-center">
                <p>&copy; {new Date().getFullYear()} Tournoi de Golf de La Cité collégiale. Tous droits réservés.</p>
            </div>
        </footer>   
    </> 
    );
}