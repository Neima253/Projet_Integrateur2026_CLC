
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import inscriptionService, { type TournoiEquipe } from "../../services/inscription.service";
import { AbandonButton } from "../components/button";

/**
 * BLOC: Types métier locaux
 * Rôle: Définir la structure des objets manipulés dans le formulaire.
 */
type Tournoi = {
  IdTournoi: number;
  NomTournoi: string;
};

type TypeCommandite = "PLACES" | "EQUIPES" | "MONETAIRE";

type TournoiCommanditeConfig = {
  IdTournoiCommanditeConfig: number;
  NomCommandite: string;
  TypeCommandite: TypeCommandite;
  // Compatible avec différentes valeurs possibles backend
  PackageLevel: "Diamond" | "Gold" | "Silver" | "Bronze" | "Diamant" | "Or" | "Argent" | "Bronze";
  Montant: number;
  QuantitePlaces?: number | null;
  QuantiteEquipes?: number | null;
  NombreAcceptes: number;
  NombreUtilise?: number;
};

type Joueur = {
  prenom: string;
  nom: string;
  telephone: string;
  courrielProfessionnel: string;
};

type SelectionRow = {
  id: string;
  type: TypeCommandite | "";
  configId: number;
  placesRequested: number;
  nomEquipe: string;
  idEquipeCible: number | "";
  players: Joueur[];
};

/**
 * BLOC: Fabrique de joueur vide
 * Rôle: Créer rapidement un objet joueur/invité vide.
 */
function emptyPlayer(): Joueur {
  return {
    prenom: "",
    nom: "",
    telephone: "",
    courrielProfessionnel: "",
  };
}

/**
 * BLOC: Générateur d'id local de ligne
 * Rôle: Identifier chaque ligne de sélection côté UI.
 */
function createRowId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * BLOC: Ligne vide de sélection
 * Rôle: Créer une nouvelle ligne "Ajouter".
 */
function createEmptyRow(): SelectionRow {
  return {
    id: createRowId(),
    type: "",
    configId: 0,
    placesRequested: 1,
    nomEquipe: "",
    idEquipeCible: "",
    players: [],
  };
}

function requiredPlayersForConfig(config: TournoiCommanditeConfig): number {
  if (config.TypeCommandite === "EQUIPES") {
    return 4;
  }
  return 0;
}

/**
 * BLOC: Composant principal
 * Rôle: Orchestrer le parcours d'inscription commanditaire + préparation paiement.
 */
export default function InscriptionCommanditaireForm() {
  const router = useRouter();

  /**
   * BLOC: États généraux UI
   * Rôle: Gérer chargement, erreurs, tournois disponibles et tournoi sélectionné.
   */
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tournois, setTournois] = useState<Tournoi[]>([]);
  const [idTournoi, setIdTournoi] = useState<number | null>(null);

  /**
   * BLOC: États informations commanditaire
   * Rôle: Stocker les champs du formulaire principal.
   */
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [courriel, setCourriel] = useState("");
  const [password, setPassword] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [titre, setTitre] = useState("");
  const [numeroEntreprise, setNumeroEntreprise] = useState("");
  const [nomEntreprise, setNomEntreprise] = useState("");

  /**
   * BLOC: États commandites
   * Rôle: Conserver les configs venant backend + les lignes choisies par l'utilisateur.
   */
  const [configs, setConfigs] = useState<TournoiCommanditeConfig[]>([]);
  const [rows, setRows] = useState<SelectionRow[]>([createEmptyRow()]);
  const [equipesTournoi, setEquipesTournoi] = useState<TournoiEquipe[]>([]);

  /**
   * BLOC: Chargement initial des tournois ouverts
   * Rôle: Pré-remplir le tournoi courant.
   */
  useEffect(() => {
    const loadTournois = async () => {
      try {
        const data = await inscriptionService.getOpenTournois();
        setTournois(data);
        setIdTournoi(data[0]?.IdTournoi ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur chargement tournois");
      }
    };

    loadTournois();
  }, []);

  /**
   * BLOC: Chargement des packs/configurations du tournoi
   * Rôle: Récupérer la liste des commandites disponibles pour le tournoi choisi.
   */
  useEffect(() => {
    const loadConfigs = async () => {
      if (!idTournoi) {
        setConfigs([]);
        setRows([createEmptyRow()]);
        return;
      }

      try {
        const data = await inscriptionService.getTournoiCommanditesConfig(idTournoi);
        setConfigs(data as TournoiCommanditeConfig[]);

        // Nettoyage des lignes si certaines configs ne sont plus valides.
        setRows((prev) =>
          prev.map((row) => {
            if (row.configId === 0) return row;
            const stillExists = (data as TournoiCommanditeConfig[]).some(
              (c) => c.IdTournoiCommanditeConfig === row.configId
            );
            return stillExists ? row : { ...row, configId: 0, players: [], placesRequested: 1 };
          })
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur chargement commandites");
      }
    };

    loadConfigs();
  }, [idTournoi]);

  useEffect(() => {
    const loadEquipes = async () => {
      if (!idTournoi) {
        setEquipesTournoi([]);
        return;
      }

      try {
        const data = await inscriptionService.getTournoiEquipesAdmin(idTournoi);
        setEquipesTournoi(data);
      } catch {
        setEquipesTournoi([]);
      }
    };

    loadEquipes();
  }, [idTournoi]);

  /**
   * BLOC: Helpers de lecture
   * Rôle: Simplifier la lecture d'une config et des options par type.
   */
  const getConfigById = (id: number) => configs.find((c) => c.IdTournoiCommanditeConfig === id);
  const getOptionsByType = (type: TypeCommandite) => configs.filter((c) => c.TypeCommandite === type);

  /**
   * BLOC: Gestion des lignes "Ajouter / Retirer"
   * Rôle: Permettre d'ajouter plusieurs types/packs dans la même inscription.
   */
  const addRow = () => setRows((prev) => [...prev, createEmptyRow()]);
  const removeRow = (rowId: string) =>
    setRows((prev) => (prev.length <= 1 ? [createEmptyRow()] : prev.filter((r) => r.id !== rowId)));

  /**
   * BLOC: Changement du type de commandite dans une ligne
   * Rôle: Réinitialiser le pack et les détails dépendants lors d'un changement de type.
   */
  const onChangeType = (rowId: string, type: SelectionRow["type"]) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              type,
              configId: 0,
              placesRequested: 1,
              nomEquipe: "",
              idEquipeCible: "",
              players: [],
            }
          : row
      )
    );
  };

  /**
   * BLOC: Changement du pack dans une ligne
   * Rôle: Initialiser automatiquement les joueurs requis selon le type.
   * - EQUIPES => 4 joueurs
   * - PLACES => 0 joueur au départ (affichés selon quantité < 10)
   * - MONETAIRE => aucun joueur
   */
  const onChangePack = (rowId: string, configId: number) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;

        const cfg = getConfigById(configId);
        if (!cfg) {
          return { ...row, configId: 0, players: [], placesRequested: 1, nomEquipe: "", idEquipeCible: "" };
        }

        if (cfg.TypeCommandite === "EQUIPES") {
          const requiredPlayers = requiredPlayersForConfig(cfg);
          return {
            ...row,
            configId,
            players: Array.from({ length: requiredPlayers }, () => emptyPlayer()),
            placesRequested: 1,
            nomEquipe: row.nomEquipe,
            idEquipeCible: "",
          };
        }

        if (cfg.TypeCommandite === "PLACES") {
          // On laisse la quantité modifiable par l'utilisateur.
          return {
            ...row,
            configId,
            placesRequested: Math.max(row.placesRequested || 1, 1),
            nomEquipe: "",
            idEquipeCible: row.idEquipeCible,
            players: [],
          };
        }

        // MONETAIRE
        return {
          ...row,
          configId,
          players: [],
          placesRequested: 1,
          nomEquipe: "",
          idEquipeCible: "",
        };
      })
    );
  };

  const onChangeNomEquipe = (rowId: string, value: string) => {
    setRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, nomEquipe: value } : row)));
  };

  const onChangeEquipeCible = (rowId: string, value: string) => {
    const parsed = value ? Number(value) : "";
    setRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, idEquipeCible: parsed } : row)));
  };

  /**
   * BLOC: Changement quantité de places
   * Rôle:
   * - mémoriser la quantité choisie
   * - si quantité < 10, créer exactement N champs invités
   * - si quantité >= 10, ne pas demander les invités
   */
  const onChangePlacesRequested = (rowId: string, qtyValue: number) => {
    const qty = Math.max(1, Number.isFinite(qtyValue) ? qtyValue : 1);

    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (row.type !== "PLACES") return row;

        const shouldAskInvites = qty < 10;

        if (!shouldAskInvites) {
          return { ...row, placesRequested: qty, players: [] };
        }

        const nextPlayers = Array.from({ length: qty }, (_, i) => row.players[i] ?? emptyPlayer());
        return { ...row, placesRequested: qty, players: nextPlayers };
      })
    );
  };

  /**
   * BLOC: Mise à jour d'un joueur/invité
   * Rôle: Écrire les champs prénom/nom/téléphone/courriel d'une ligne joueur.
   */
  const onChangePlayerField = (
    rowId: string,
    playerIndex: number,
    field: keyof Joueur,
    value: string
  ) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const updated = [...row.players];
        updated[playerIndex] = { ...(updated[playerIndex] ?? emptyPlayer()), [field]: value };
        return { ...row, players: updated };
      })
    );
  };

  /**
   * BLOC: Calcul montant ligne
   * Rôle:
   * - MONETAIRE/EQUIPES: montant pack direct
   * - PLACES: montant proportionnel au nombre de places demandées
   *   (base = Montant / QuantitePlaces si QuantitePlaces existe).
   */
  const calculateRowTotal = (row: SelectionRow): number => {
    const cfg = getConfigById(row.configId);
    if (!cfg) return 0;

    if (cfg.TypeCommandite !== "PLACES") {
      return Number(cfg.Montant || 0);
    }

    const baseQty = Number(cfg.QuantitePlaces || 0);
    const qty = Math.max(1, Number(row.placesRequested || 1));

    return Number(cfg.Montant || 0) * qty;
  };

  /**
   * BLOC: Sélections valides
   * Rôle: Ne garder que les lignes réellement sélectionnées (type + pack).
   */
  const validRows = useMemo(
    () => rows.filter((row) => !!row.type && row.configId > 0),
    [rows]
  );

  /**
   * BLOC: Total général
   * Rôle: Additionner tous les montants des lignes sélectionnées.
   */
  const totalCommandites = useMemo(
    () => validRows.reduce((sum, row) => sum + calculateRowTotal(row), 0),
    [validRows]
  );

  /**
   * BLOC: Validation d'une ligne
   * Rôle:
   * - EQUIPES => 4 joueurs obligatoires
   * - PLACES < 10 => N invités obligatoires
   * - MONETAIRE => aucun joueur requis
   */
  const validateRowDetails = (row: SelectionRow): string | null => {
    const cfg = getConfigById(row.configId);
    if (!cfg) return "Configuration de commandite invalide.";

    if (cfg.TypeCommandite === "EQUIPES") {
      if (!row.nomEquipe.trim()) {
        return `Le nom d'équipe est requis pour ${cfg.NomCommandite}.`;
      }

      const requiredPlayers = requiredPlayersForConfig(cfg);
      if (row.players.length < requiredPlayers) {
        return `Le pack ${cfg.NomCommandite} requiert ${requiredPlayers} joueurs.`;
      }
      const hasIncomplete = row.players.slice(0, requiredPlayers).some(
        (p) =>
          !p.prenom.trim() ||
          !p.nom.trim() ||
          !p.telephone.trim() ||
          !p.courrielProfessionnel.trim()
      );
      if (hasIncomplete) {
        return `Complétez les ${requiredPlayers} joueurs pour ${cfg.NomCommandite}.`;
      }
    }

    if (cfg.TypeCommandite === "PLACES" && row.placesRequested < 10) {
      if (row.players.length < row.placesRequested) {
        return `Vous devez saisir ${row.placesRequested} invité(s) pour ${cfg.NomCommandite}.`;
      }
      const hasIncomplete = row.players.slice(0, row.placesRequested).some(
        (p) =>
          !p.prenom.trim() ||
          !p.nom.trim() ||
          !p.telephone.trim() ||
          !p.courrielProfessionnel.trim()
      );
      if (hasIncomplete) {
        return `Complétez les informations des invités pour ${cfg.NomCommandite}.`;
      }
    }

    return null;
  };

  /**
   * BLOC: Soumission du formulaire
   * Rôle:
   * 1) valider
   * 2) envoyer inscription commanditaire
   * 3) sauvegarder contexte paiement
   * 4) rediriger vers page paiement
   */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!idTournoi) {
      setError("Aucun tournoi ouvert disponible.");
      return;
    }

    if (validRows.length === 0) {
      setError("Ajoutez au moins une commandite (type + pack).");
      return;
    }

    for (const row of validRows) {
      const msg = validateRowDetails(row);
      if (msg) {
        setError(msg);
        return;
      }
    }

    setLoading(true);

    try {
      const response = await inscriptionService.inscrireCommanditaire({
        nom: nom.trim(),
        prenom: prenom.trim(),
        courriel: courriel.trim(),
        password,
        telephone: telephone.trim(),
        adresse: adresse.trim(),
        dateNaissance,
        titre: titre.trim(),
        numeroEntreprise: numeroEntreprise.trim(),
        nomEntreprise: nomEntreprise.trim(),
        idTournoi,
        commandites: validRows.map((row) => ({
          idTournoiCommanditeConfig: row.configId,
          nomEquipe: row.type === "EQUIPES" ? row.nomEquipe.trim() : undefined,
          idEquipeCible: row.type === "PLACES" && row.idEquipeCible ? Number(row.idEquipeCible) : undefined,
          joueurs:
            row.players
              .map((j) => ({
                prenom: j.prenom.trim(),
                nom: j.nom.trim(),
                telephone: j.telephone.trim(),
                courrielProfessionnel: j.courrielProfessionnel.trim(),
              }))
              .filter(
                (j) => j.prenom || j.nom || j.telephone || j.courrielProfessionnel
              ),
        })),
        // Montant total calculé automatiquement par le formulaire.
        montantPaye: Number(totalCommandites.toFixed(2)),
      });

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "paymentContext",
          JSON.stringify({
            idInscription: response.idInscription,
            type: "commanditaire",
            montant: Number(totalCommandites.toFixed(2)),
            loginEmail: courriel.trim(),
            loginPassword: password,
            prenom: prenom.trim(),
            nom: nom.trim(),
          })
        );
      }

      router.push("/Tournoi/paiement?type=commanditaire");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inscription commanditaire");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto mt-8 space-y-4">
      {/* BLOC: Informations personnelles et entreprise */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input className="border rounded p-2" placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} required />
        <input className="border rounded p-2" placeholder="Prénom" value={prenom} onChange={(e) => setPrenom(e.target.value)} required />
        <input className="border rounded p-2" type="email" placeholder="Courriel" value={courriel} onChange={(e) => setCourriel(e.target.value)} required />
        <input className="border rounded p-2" type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} minLength={5} required />
        <input className="border rounded p-2" placeholder="Téléphone" value={telephone} onChange={(e) => setTelephone(e.target.value)} required />
        <input className="border rounded p-2 md:col-span-2" placeholder="Adresse" value={adresse} onChange={(e) => setAdresse(e.target.value)} required />
        <input className="border rounded p-2" type="date" value={dateNaissance} onChange={(e) => setDateNaissance(e.target.value)} required />
        <input className="border rounded p-2" placeholder="Titre (M., Mme, etc.)" value={titre} onChange={(e) => setTitre(e.target.value)} required />
        <input className="border rounded p-2" placeholder="Numéro entreprise" value={numeroEntreprise} onChange={(e) => setNumeroEntreprise(e.target.value)} required />
        <input className="border rounded p-2" placeholder="Nom entreprise" value={nomEntreprise} onChange={(e) => setNomEntreprise(e.target.value)} required />
      </div>

      {/* BLOC: Tournoi courant */}
      <div className="border rounded p-2 bg-slate-50">
        <span className="font-medium">Tournoi sélectionné: </span>
        {idTournoi ? tournois.find((t) => t.IdTournoi === idTournoi)?.NomTournoi : "Aucun tournoi ouvert"}
      </div>

      {/* BLOC: Instructions utilisateur */}
      <h3 className="text-lg font-semibold mt-4">Choix des commandites</h3>
      <p className="text-sm text-slate-600">
        Choisissez un type, puis un pack. Utilisez "Ajouter" pour ajouter d'autres commandites.
      </p>

      {/* BLOC: Lignes dynamiques de commandites */}
      <div className="space-y-4">
        {rows.map((row, rowIndex) => {
          const cfg = getConfigById(row.configId);
          const rowAmount = calculateRowTotal(row);

          return (
            <div key={row.id} className="border rounded p-4 space-y-3">
              {/* Sous-bloc: Type + Pack + Actions ligne */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block mb-1 font-medium">Type</label>
                  <select
                    className="border rounded p-2 w-full"
                    value={row.type}
                    onChange={(e) => onChangeType(row.id, e.target.value as TypeCommandite | "")}
                    required
                  >
                    <option value="">Choisir un type</option>
                    <option value="MONETAIRE">MONETAIRE</option>
                    <option value="EQUIPES">EQUIPES</option>
                    <option value="PLACES">PLACES</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1 font-medium">Pack</label>
                  <select
                    className="border rounded p-2 w-full"
                    value={row.configId || ""}
                    onChange={(e) => onChangePack(row.id, Number(e.target.value) || 0)}
                    disabled={!row.type}
                    required
                  >
                    <option value="">Choisir un pack</option>
                    {row.type &&
                      getOptionsByType(row.type).map((opt) => (
                        <option key={opt.IdTournoiCommanditeConfig} value={opt.IdTournoiCommanditeConfig}>
                          {opt.PackageLevel} — {Number(opt.Montant).toFixed(2)} $
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button type="button" className="px-3 py-2 bg-blue-600 text-white rounded" onClick={addRow}>
                    Ajouter
                  </button>
                  <button type="button" className="px-3 py-2 bg-red-600 text-white rounded" onClick={() => removeRow(row.id)}>
                    Retirer
                  </button>
                </div>
              </div>

              {/* Sous-bloc: Résumé pack choisi */}
              {cfg && (
                <p className="text-sm text-slate-700">
                  Sélection: <span className="font-medium">{cfg.NomCommandite}</span> ({cfg.TypeCommandite}) —{" "}
                  <span className="font-medium">{Number(cfg.Montant).toFixed(2)} $</span>
                </p>
              )}

              {/* Sous-bloc: Cas PLACES -> demander quantité */}
              {cfg?.TypeCommandite === "PLACES" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 font-medium">Nombre de places voulues</label>
                    <input
                      className="border rounded p-2 w-full"
                      type="number"
                      min={1}
                      value={row.placesRequested}
                      onChange={(e) => onChangePlacesRequested(row.id, Number(e.target.value))}
                      required
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Si moins de 10 places: le formulaire demandera les infos des invités.
                    </p>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium">Équipe existante (optionnel)</label>
                    <select
                      className="border rounded p-2 w-full"
                      value={row.idEquipeCible}
                      onChange={(e) => onChangeEquipeCible(row.id, e.target.value)}
                    >
                      <option value="">Sans équipe</option>
                      {equipesTournoi
                        .filter((equipe) => Number(equipe.NombreMembres || 0) < 4)
                        .map((equipe) => (
                          <option key={equipe.IdEquipe} value={equipe.IdEquipe}>
                            {equipe.NomEquipe} ({equipe.NombreMembres}/4)
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Sous-bloc: Cas EQUIPES -> 4 joueurs obligatoires */}
              {cfg?.TypeCommandite === "EQUIPES" && (
				<div className="space-y-3">
          <div>
            <label className="block mb-1 font-medium">Nom de l'équipe à créer</label>
            <input
              className="border rounded p-2 w-full"
              placeholder="Ex: Les Aigles"
              value={row.nomEquipe}
              onChange={(e) => onChangeNomEquipe(row.id, e.target.value)}
              required
            />
          </div>
          <p className="text-sm font-medium">
            Informations des {requiredPlayersForConfig(cfg)} joueurs (obligatoire)
          </p>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {row.players.slice(0, requiredPlayersForConfig(cfg)).map((player, i) => (
						<div
						key={`${row.id}-team-player-${i}`}
						className="border rounded-lg p-3 bg-white shadow-sm space-y-2"
						>
						<h4 className="text-sm font-semibold text-slate-700">Joueur {i + 1}</h4>

						<input
							className="border rounded p-2 w-full"
							placeholder="Prénom"
							value={player.prenom}
							onChange={(e) => onChangePlayerField(row.id, i, "prenom", e.target.value)}
							required
						/>
						<input
							className="border rounded p-2 w-full"
							placeholder="Nom"
							value={player.nom}
							onChange={(e) => onChangePlayerField(row.id, i, "nom", e.target.value)}
							required
						/>
						<input
							className="border rounded p-2 w-full"
							placeholder="Téléphone"
							value={player.telephone}
							onChange={(e) => onChangePlayerField(row.id, i, "telephone", e.target.value)}
							required
						/>
						<input
							className="border rounded p-2 w-full"
							placeholder="Courriel professionnel"
							value={player.courrielProfessionnel}
							onChange={(e) => onChangePlayerField(row.id, i, "courrielProfessionnel", e.target.value)}
							required
						/>
						</div>
					))}
					</div>
				</div>
				)}

              {/* Sous-bloc: Cas PLACES et quantité < 10 -> infos invités */}
              {cfg?.TypeCommandite === "PLACES" && row.placesRequested < 10 && (
				<div className="space-y-3">
					<p className="text-sm font-medium">
					Informations des invités ({row.placesRequested}) - obligatoire
					</p>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
					{Array.from({ length: row.placesRequested }).map((_, i) => {
						const player = row.players[i] ?? emptyPlayer();

						return (
						<div
							key={`${row.id}-invite-${i}`}
							className="border rounded-lg p-3 bg-white shadow-sm space-y-2"
						>
							<h4 className="text-sm font-semibold text-slate-700">Invité {i + 1}</h4>

							<input
							className="border rounded p-2 w-full"
							placeholder="Prénom"
							value={player.prenom}
							onChange={(e) => onChangePlayerField(row.id, i, "prenom", e.target.value)}
							required
							/>
							<input
							className="border rounded p-2 w-full"
							placeholder="Nom"
							value={player.nom}
							onChange={(e) => onChangePlayerField(row.id, i, "nom", e.target.value)}
							required
							/>
							<input
							className="border rounded p-2 w-full"
							placeholder="Téléphone"
							value={player.telephone}
							onChange={(e) => onChangePlayerField(row.id, i, "telephone", e.target.value)}
							required
							/>
							<input
							className="border rounded p-2 w-full"
							placeholder="Courriel professionnel"
							value={player.courrielProfessionnel}
							onChange={(e) => onChangePlayerField(row.id, i, "courrielProfessionnel", e.target.value)}
							required
							/>
						</div>
						);
					})}
					</div>
				</div>
				)}

              {/* Sous-bloc: Montant de la ligne */}
              <div className="bg-slate-50 border rounded p-2 text-sm">
                Montant de cette ligne: <span className="font-semibold">{rowAmount.toFixed(2)} $</span>
              </div>

              {/* Sous-bloc: Séparateur visuel */}
              {/* <p className="text-xs text-slate-400">Ligne #{rowIndex + 1}</p> */}
            </div>
          );
        })}
      </div>

      {/* BLOC: Total global */}
      <div className="border rounded p-3 bg-slate-50">
        <p className="font-medium">Total des commandites sélectionnées</p>
        <p>{totalCommandites.toFixed(2)} $</p>
      </div>

      {/* BLOC: Messages d'état */}
      {tournois.length === 0 && <p className="text-orange-600">Aucun tournoi ouvert pour le moment.</p>}
      {error && <p className="text-red-600">{error}</p>}

      {/* BLOC: Actions finales */}
      <div className="flex justify-between mb-10">
        <button
          type="submit"
          className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          disabled={loading || tournois.length === 0 || validRows.length === 0}
        >
          {loading ? "Enregistrement..." : "Confirmer et payer (commanditaire)"}
        </button>
        <AbandonButton />
      </div>
    </form>
  );
}