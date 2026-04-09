/**
 * MODULE: frontend-tournoi-de-golf/app/Tournoi/codeEquipe/page.tsx
 * Rôle: Affiche le code d'équipe après paiement, permet la copie rapide
 * et force un retour vers la connexion après un délai de sécurité.
 */
"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type CodeContext = {
  teamCode: string;
  teamName: string;
  prenom: string;
  nom: string;
};

/**
 * BLOC: CodeEquipeContent
 * Rôle: Charge le contexte du code d'équipe, gère le compteur, la copie et la redirection.
 */
function CodeEquipeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [context, setContext] = useState<CodeContext | null>(null);
  const [copied, setCopied] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem("codeEquipeContext");

    if (!raw) {
      // No code to show, redirect to login
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as CodeContext;
      setContext(parsed);
    } catch {
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    }
  }, [router]);

  // Countdown timer
  useEffect(() => {
    if (!context) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.push("/auth/login");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [context, router]);

  const handleCopy = () => {
    if (!context) return;
    navigator.clipboard.writeText(context.teamCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("codeEquipeContext");
    }
    router.push("/auth/login");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!context) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <p className="text-gray-600">Redirection en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-500 text-white p-6 text-center">
          <h1 className="text-3xl font-bold mb-2">Équipe créée!</h1>
          <p className="text-green-50">Votre code d'équipe est prêt</p>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {/* Welcome message */}
          <div>
            <p className="text-gray-700 text-center text-lg">
              Bienvenue, <span className="font-semibold text-green-600">{context.prenom}</span>!
            </p>
          </div>

          {/* Team info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-2">Nom de votre équipe:</p>
            <p className="text-xl font-bold text-gray-800">{context.teamName}</p>
          </div>

          {/* Code display */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 text-center">
            <p className="text-sm text-gray-600 mb-3 font-medium">Code d'équipe à partager:</p>
            <p className="text-4xl font-bold text-blue-600 tracking-widest font-mono mb-4">
              {context.teamCode}
            </p>
            <p className="text-xs text-gray-500">
              Partagez ce code avec vos coéquipiers pour qu'ils rejoignent votre équipe
            </p>
          </div>

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            <span>{copied ? "✓ Copié!" : "📋 Copier le code"}</span>
          </button>

          {/* Info message */}
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4">
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Note:</span> Un email de confirmation contenant ce code a également été envoyé à votre adresse courriel.
            </p>
          </div>

          {/* Timer */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Redirection à la connexion dans{" "}
              <span className="font-bold text-red-600">{formatTime(timeRemaining)}</span>
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            className="w-full bg-gray-700 hover:bg-gray-800 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Retourner à la connexion
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * BLOC: CodeEquipe
 * Rôle: Monte la vue du code d'équipe avec Suspense pour le rendu client.
 */
export default function CodeEquipe() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50"><p className="text-gray-600">Chargement...</p></div>}>
      <CodeEquipeContent />
    </Suspense>
  );
}
