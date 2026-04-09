/**
 * MODULE: frontend-tournoi-de-golf/app/espace/page.tsx
 * Rôle: Espace personnel connecté (profil, inscriptions, équipe) avec gestion
 * spécifique des commanditaires et de leurs joueurs commandités.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import inscriptionService, {
  type MyCommanditesPayload,
  type UserSpaceOverview,
} from "../../services/inscription.service";
import { getRoleLabel } from "@/lib/roles";
import EspaceRoleHeader from "@/ui/components/layout/EspaceRoleHeader";
import Footer from "@/ui/components/layout/Footer";

type PlayerDraft = {
  prenom: string;
  nom: string;
  telephone: string;
  courrielProfessionnel: string;
};

/**
 * BLOC: EspacePage
 * Rôle: Charge les données utilisateur, gère l'édition du profil et la mise à jour des joueurs commandités.
 */
export default function EspacePage() {
  const router = useRouter();
  const [overview, setOverview] = useState<UserSpaceOverview | null>(null);
  const [commanditesData, setCommanditesData] = useState<MyCommanditesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [profileDraft, setProfileDraft] = useState({
    nom: "",
    prenom: "",
    telephone: "",
    adresse: "",
  });
  const [drafts, setDrafts] = useState<Record<number, PlayerDraft>>({});
  const [canRenderSpace, setCanRenderSpace] = useState(false);

  const role = overview?.utilisateur?.Fonction;
  const statutEmploye = overview?.utilisateur?.StatutEmploye;

  const profileTypeLabel = role === "ADMIN"
    ? "Administrateur"
    : role === "COMMANDITAIRE"
      ? "Commanditaire"
      : statutEmploye === "RETRAITE"
        ? "Retraité"
        : "Employé";

  const loadSpace = async () => {
    setLoading(true);
    setError("");
    try {
      const myOverview = await inscriptionService.getMyUserSpace();
      setOverview(myOverview);
      setProfileDraft({
        nom: myOverview.utilisateur.Nom || "",
        prenom: myOverview.utilisateur.Prenom || "",
        telephone: myOverview.utilisateur.Telephone || "",
        adresse: myOverview.utilisateur.Adresse || "",
      });

      if (myOverview.utilisateur.Fonction === "COMMANDITAIRE") {
        const myCommandites = await inscriptionService.getMyCommandites();
        setCommanditesData(myCommandites);

        const nextDrafts: Record<number, PlayerDraft> = {};
        myCommandites.commandites.forEach((commandite) => {
          commandite.Joueurs.forEach((joueur) => {
            nextDrafts[joueur.IdJoueurCommandite] = {
              prenom: joueur.Prenom,
              nom: joueur.Nom,
              telephone: joueur.Telephone || "",
              courrielProfessionnel: joueur.CourrielProfessionnel || "",
            };
          });
        });
        setDrafts(nextDrafts);
      } else {
        setCommanditesData(null);
        setDrafts({});
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur de chargement de votre espace";
      if (message.toLowerCase().includes("authentification") || message.toLowerCase().includes("token")) {
        router.replace("/auth/login");
        return;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    setCanRenderSpace(true);
    loadSpace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateDraft = (idJoueurCommandite: number, field: keyof PlayerDraft, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [idJoueurCommandite]: {
        ...(prev[idJoueurCommandite] || {
          prenom: "",
          nom: "",
          telephone: "",
          courrielProfessionnel: "",
        }),
        [field]: value,
      },
    }));
  };

  const savePlayer = async (idJoueurCommandite: number) => {
    const draft = drafts[idJoueurCommandite];
    if (!draft) return;

    if (!draft.prenom.trim() || !draft.nom.trim()) {
      setError("Le prénom et le nom sont requis pour le joueur commandité.");
      return;
    }

    setSaving(idJoueurCommandite);
    setError("");
    setMessage("");

    try {
      await inscriptionService.updateMyCommanditePlayer(idJoueurCommandite, {
        prenom: draft.prenom.trim(),
        nom: draft.nom.trim(),
        telephone: draft.telephone.trim(),
        courrielProfessionnel: draft.courrielProfessionnel.trim(),
      });
      setMessage("Joueur commandité mis à jour.");
      await loadSpace();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la mise à jour du joueur");
    } finally {
      setSaving(null);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profileDraft.nom.trim() || !profileDraft.prenom.trim()) {
      setError("Le nom et le prénom sont requis.");
      return;
    }

    setSavingProfile(true);
    setError("");
    setMessage("");
    try {
      await inscriptionService.updateMyProfile({
        nom: profileDraft.nom.trim(),
        prenom: profileDraft.prenom.trim(),
        telephone: profileDraft.telephone.trim(),
        adresse: profileDraft.adresse.trim(),
      });
      setMessage("Profil mis à jour.");
      await loadSpace();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la mise à jour du profil");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      document.cookie = "token=; path=/; max-age=0; samesite=lax";
    }
    router.push("/auth/login");
  };

  if (!canRenderSpace) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="bg-[var(--blackGreen)] text-white px-6 py-4">
          <h1 className="text-xl font-semibold">Espace utilisateur</h1>
        </header>
        <main className="flex-1 p-6">
          <p>Redirection vers la connexion...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <EspaceRoleHeader role={role} statutEmploye={statutEmploye} />

      <main className="flex-1 p-6 space-y-6">

      {loading && <p>Chargement...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-700">{message}</p>}

      {!loading && overview && (
        <>
          <div className="border rounded p-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <p className="text-sm text-slate-700">
                Connecté en tant que <strong>{profileTypeLabel}</strong>
              </p>
              <button
                type="button"
                className="px-3 py-2 rounded bg-gray-800 text-white hover:bg-black"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            </div>
          </div>

          <div id="profil" className="border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Profil</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <label className="text-sm flex flex-col">
                Prénom
                <input
                  className="border rounded p-2"
                  value={profileDraft.prenom}
                  onChange={(event) => setProfileDraft((prev) => ({ ...prev, prenom: event.target.value }))}
                />
              </label>
              <label className="text-sm flex flex-col">
                Nom
                <input
                  className="border rounded p-2"
                  value={profileDraft.nom}
                  onChange={(event) => setProfileDraft((prev) => ({ ...prev, nom: event.target.value }))}
                />
              </label>
              <label className="text-sm flex flex-col">
                Téléphone
                <input
                  className="border rounded p-2"
                  value={profileDraft.telephone}
                  onChange={(event) => setProfileDraft((prev) => ({ ...prev, telephone: event.target.value }))}
                />
              </label>
              <label className="text-sm flex flex-col">
                Adresse
                <input
                  className="border rounded p-2"
                  value={profileDraft.adresse}
                  onChange={(event) => setProfileDraft((prev) => ({ ...prev, adresse: event.target.value }))}
                />
              </label>
            </div>
            <p><strong>Courriel:</strong> {overview.utilisateur.Courriel}</p>
            <p><strong>Rôle:</strong> {getRoleLabel(overview.utilisateur.Fonction)}</p>
            <button
              type="button"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              disabled={savingProfile}
              onClick={handleUpdateProfile}
            >
              {savingProfile ? "Enregistrement..." : "Modifier mes informations"}
            </button>
            {overview.utilisateur.Fonction === "ADMIN" && (
              <p>
                <Link href="/admin/dashboard" className="text-blue-700 underline">
                  Aller au tableau de bord administrateur
                </Link>
              </p>
            )}
          </div>

          <div id="inscriptions" className="border rounded p-4 space-y-3">
            <h2 className="text-lg font-semibold">Mes inscriptions et mon équipe</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2">Date</th>
                    <th className="border p-2">Tournoi</th>
                    <th className="border p-2">Équipe</th>
                    <th className="border p-2">Code équipe</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.inscriptions.length === 0 && (
                    <tr>
                      <td className="border p-2 text-center" colSpan={4}>
                        Aucune inscription trouvée.
                      </td>
                    </tr>
                  )}
                  {overview.inscriptions.map((inscription) => (
                    <tr key={inscription.IdInscription}>
                      <td className="border p-2">
                        {new Date(inscription.DateInscription).toLocaleDateString("fr-CA")}
                      </td>
                      <td className="border p-2">{inscription.NomTournoi}</td>
                      <td className="border p-2">{inscription.NomEquipe || "Non assignée"}</td>
                      <td className="border p-2">{inscription.CodeSecret || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {role === "COMMANDITAIRE" && commanditesData && (
            <div id="commandites" className="border rounded p-4 space-y-4">
              <h2 className="text-lg font-semibold">Mes commandites</h2>
              <p>
                <strong>Entreprise:</strong> {commanditesData.commanditaire.NomEntreprise}
              </p>

              {commanditesData.commandites.length === 0 && (
                <p>Aucune commandite trouvée.</p>
              )}

              {commanditesData.commandites.map((commandite) => (
                <div key={commandite.IdCommandite} className="border rounded p-3 space-y-3">
                  <div>
                    <p>
                      <strong>{commandite.NomCommandite}</strong> ({commandite.TypeCommandite})
                    </p>
                    <p className="text-sm text-slate-700">
                      Tournoi: {commandite.NomTournoi || "-"} • Montant: {Number(commandite.Montant).toFixed(2)} $
                    </p>
                  </div>

                  {(commandite.TypeCommandite === "PLACES" || commandite.TypeCommandite === "EQUIPES") && (
                    <div className="space-y-3">
                      <h3 className="font-semibold">Joueurs commandités</h3>

                      {commandite.Joueurs.length === 0 && <p>Aucun joueur associé.</p>}

                      {commandite.Joueurs.map((joueur) => {
                        const draft = drafts[joueur.IdJoueurCommandite] || {
                          prenom: joueur.Prenom,
                          nom: joueur.Nom,
                          telephone: joueur.Telephone || "",
                          courrielProfessionnel: joueur.CourrielProfessionnel || "",
                        };

                        return (
                          <div key={joueur.IdJoueurCommandite} className="grid md:grid-cols-5 gap-2 items-end border rounded p-3">
                            <label className="text-sm flex flex-col">
                              Prénom
                              <input
                                className="border rounded p-2"
                                value={draft.prenom}
                                onChange={(event) => updateDraft(joueur.IdJoueurCommandite, "prenom", event.target.value)}
                              />
                            </label>

                            <label className="text-sm flex flex-col">
                              Nom
                              <input
                                className="border rounded p-2"
                                value={draft.nom}
                                onChange={(event) => updateDraft(joueur.IdJoueurCommandite, "nom", event.target.value)}
                              />
                            </label>

                            <label className="text-sm flex flex-col">
                              Téléphone
                              <input
                                className="border rounded p-2"
                                value={draft.telephone}
                                onChange={(event) => updateDraft(joueur.IdJoueurCommandite, "telephone", event.target.value)}
                              />
                            </label>

                            <label className="text-sm flex flex-col">
                              Courriel pro
                              <input
                                className="border rounded p-2"
                                value={draft.courrielProfessionnel}
                                onChange={(event) => updateDraft(joueur.IdJoueurCommandite, "courrielProfessionnel", event.target.value)}
                              />
                            </label>

                            <button
                              type="button"
                              className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                              disabled={saving === joueur.IdJoueurCommandite}
                              onClick={() => savePlayer(joueur.IdJoueurCommandite)}
                            >
                              {saving === joueur.IdJoueurCommandite ? "Enregistrement..." : "Enregistrer"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
      </main>
      <Footer />
    </div>
  );
}
