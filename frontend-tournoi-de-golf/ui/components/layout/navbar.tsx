/**
 * MODULE: frontend-tournoi-de-golf/components/layout/navbar.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
/**
 * BLOC: Navbar
 * Rôle: Rend la structure de navigation commune de l'interface.
 */
export function Navbar() {
  return (
    <>
      <nav className="bg-[var(--blackGreen)] py-2 text-white">
        <div className=" mx-auto px-10 flex items-center justify-between">
        
            <div className="flex flex-row gap-4 items-center">
                <img src="/images/Logo-CLC5.png" alt="Logo de La Cité collégiale" className="w-15 h-15 mx-auto  " />
                <h1 className="text-xl font-bold">Tournoi de Golf de La Cité collégiale</h1>
            </div>
        
            <ul className="flex space-x-4">
                <li>
                <a href="/" className="hover:underline">
                    Accueil
                </a>
                </li>

                <li className="group relative">
                    <a href="/Tournoi/inscription" className="hover:underline">
                        Inscription
                    </a>
                    <ul className="bg-[var(--darkGreen)] absolute left-0 border border-gray-200 rounded shadow-lg hidden group-hover:block">
                        <li>
                        <a href="/Tournoi/inscription/inscriptionEmploye" className="block px-4 py-2 hover:bg-[var(--green)]">
                            Inscription Employé
                        </a>
                        </li>
                        <li>
                        <a href="/Tournoi/inscription/inscriptionCommanditaire" className="block px-4 py-2 hover:bg-[var(--green)]">
                            Inscription Commanditaire
                        </a>
                        </li>
                    </ul>
                </li>
                <li>
                <a href="/auth/login" className="hover:underline">
                    Connexion
                </a>
                </li>
                <li>
                <a href="/espace" className="hover:underline">
                    Mon espace
                </a>
                </li>
                <li>
                <a href="/about" className="hover:underline">
                    À propos
                </a>
                </li>
            </ul>
        </div>
      </nav>
    </>
  );
}