/**
 * MODULE: frontend-tournoi-de-golf/components/form/registerForm.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";

import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";

/**
 * BLOC: RegisterForm
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export function RegisterForm() {
  const { register, loading, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register({ email, password, name });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md mx-auto mt-8">
      <input
        type="text"
        placeholder="Nom"
        value={name}
        onChange={e => setName(e.target.value)}
        className="border p-2 rounded"
        required
      />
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
      <button type="submit" className="bg-green-600 text-white py-2 rounded" disabled={loading}>
        {loading ? "Inscription..." : "S'inscrire"}
      </button>
      {error && <div className="text-red-500">{error}</div>}
    </form>
  );
}
