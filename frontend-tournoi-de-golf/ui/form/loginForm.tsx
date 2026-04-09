/**
 * MODULE: frontend-tournoi-de-golf/components/form/loginForm.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../hooks/useAuth";

/**
 * BLOC: LoginForm
 * Rôle: Traite l'authentification utilisateur et prépare la session côté application.
 */
export default function LoginForm() {
  const router = useRouter();
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState("2726827@collegelacite.ca");
  const [password, setPassword] = useState("12345");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await login(email, password);
      const role = response.user?.Fonction;
      if (role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/espace");
      }
    } catch {
    }
  };

  
  
  
  

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Connexion</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md mx-auto mt-8">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="border p-2 rounded"
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="border p-2 rounded"
            required
          />
          <button type="submit" className="bg-blue-600 text-white py-2 rounded" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
          <div className="text-center">
            <p className="text-sm text-gray-600">Si vous n&apos;avez pas de compte</p>
            <Link
              href="/auth/register"
              className="inline-block mt-2 bg-green-600 text-white py-2 px-4 rounded"
            >
              Enregistrez-vous
            </Link>
          </div>
          {error && <div className="text-red-500">{error}</div>}
        </form>
      </div>
    </div>
  );
}