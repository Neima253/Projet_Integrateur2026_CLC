/**
 * MODULE: frontend-tournoi-de-golf/hooks/useAuth.ts
 * Rôle: Implémente un hook React pour factoriser état, appels API et actions UI.
 */
"use client";

import { useState } from "react";
import authService from "@/services/auth.service";
import type { AuthUser } from "@/services/auth.service";
import inscriptionService from "@/services/inscription.service";

type RegisterInput = {
  email: string;
  password: string;
  name?: string;
};

/**
 * BLOC: useAuth
 * Rôle: Applique la logique d'authentification et de contrôle d'accès.
 */
export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await authService.login(email, password);

      if (response.token) {
        localStorage.setItem("token", response.token);
        document.cookie = `token=${response.token}; path=/; max-age=86400; samesite=lax`;
      }

      setUser((response.user as AuthUser) ?? null);
      return response;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Erreur lors de la connexion");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterInput) => {
    setLoading(true);
    setError("");

    try {
      const response = await inscriptionService.register(data);

      if (response.token) {
        localStorage.setItem("token", response.token);
        document.cookie = `token=${response.token}; path=/; max-age=86400; samesite=lax`;
      }

      setUser((response.user as AuthUser) ?? null);
      return response;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Erreur lors de l'inscription");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; max-age=0; samesite=lax";
    setUser(null);
  };

  return { login, register, logout, loading, error, user };
}
