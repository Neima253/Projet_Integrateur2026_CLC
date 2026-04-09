/**
 * MODULE: frontend-tournoi-de-golf/components/ui/button.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";



/**
 * BLOC: Button
 * Rôle: Exécute la responsabilité fonctionnelle de Button dans ce module.
 */
export default function Button() {

 return (
   <button onClick={()=> window.location.href = "/"} className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
     Retour à l'accueil
   </button>
 );


}

/**
 * BLOC: AbandonButton
 * Rôle: Exécute la responsabilité fonctionnelle de AbandonButton dans ce module.
 */
export function AbandonButton() {

 return (
   <button onClick={()=> window.location.href = "/"} className="px-6 py-3 bg-red-500 text-white rounded hover:bg-red-600 transition">
     Abandonner l'inscription
   </button>
 );

}