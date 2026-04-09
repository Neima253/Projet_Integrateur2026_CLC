/**
 * MODULE: frontend-tournoi-de-golf/components/form/InscriptionEmployeRetraiteForm.tsx
 * Rôle: Contient un composant UI réutilisable pour l'interface frontend.
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import inscriptionService, { TournoiEquipe } from "../../services/inscription.service";
import { AbandonButton } from "../components/button";

type Tournoi = {
	IdTournoi: number;
	NomTournoi: string;
};

/**
 * BLOC: InscriptionEmployeRetraiteForm
 * Rôle: Gère le parcours d'inscription et la validation des données entrantes.
 */
export default function InscriptionEmployeRetraiteForm() {
	const router = useRouter(); // pour rediriger vers la page de paiement après inscription réussie
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [tournois, setTournois] = useState<Tournoi[]>([]);
	const [idTournoi, setIdTournoi] = useState<number | null>(null);
	const [nom, setNom] = useState("");
	const [prenom, setPrenom] = useState("");
	const [courriel, setCourriel] = useState("");
	const [password, setPassword] = useState("");
	const [telephone, setTelephone] = useState("");
	const [adresse, setAdresse] = useState("");
	const [dateNaissance, setDateNaissance] = useState("");
	const [numeroEmploye, setNumeroEmploye] = useState("");
	const [appellation, setAppellation] = useState("");
	const [statut, setStatut] = useState<"ACTIF" | "RETRAITE">("ACTIF");
	const [teamAction, setTeamAction] = useState<"none" | "create" | "join">("none");
	const [nomEquipe, setNomEquipe] = useState("");
	const [codeSecretEquipe, setCodeSecretEquipe] = useState("");


    // état pour liste des équipes + équipe sélectionnée
    const [equipesDisponibles, setEquipesDisponibles] = useState<TournoiEquipe[]>([]);
    const [selectedEquipeId, setSelectedEquipeId] = useState<number | "">("");
	
	// Gestion du montant a payer les employes et retraites

	const [montantPaye, setMontantPaye] = useState("");
    const PACKS = [
        { label: "Bronze", value: 250 },
        { label: "Argent", value: 500 },
        { label: "Or", value: 1000 },
        { label: "Diamant", value: 3000 },
    ];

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

	

	// charge les équipes du tournoi quand on choisit "join"
    useEffect(() => {
        const loadEquipesForSelectedTournoi = async () => {
            if (teamAction !== "join" || !idTournoi) {
                setEquipesDisponibles([]);
                setSelectedEquipeId("");
                setCodeSecretEquipe("");
                return;
            }

            try {
                const data = await inscriptionService.getTournoiEquipesAdmin(idTournoi);
                // Garde seulement les équipes avec au moins 1 place libre (max 4 joueurs)
                const equipesAvecPlaces = data.filter((equipe) => equipe.NombreMembres < 4);
                setEquipesDisponibles(equipesAvecPlaces);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Erreur chargement des équipes");
            }
        };

        loadEquipesForSelectedTournoi();
    }, [teamAction, idTournoi]);

	// sélection d'équipe => remplit nom + code secret automatiquement
    const handleSelectEquipeCreate = (value: string) => {
        const equipeId = value ? Number(value) : "";
        setSelectedEquipeId(equipeId);

        if (!equipeId) {
            setNomEquipe("");
            setCodeSecretEquipe("");
            return;
        }

        const equipe = equipesDisponibles.find((e) => e.IdEquipe === equipeId);
        setNomEquipe(equipe?.NomEquipe ?? "");
        setCodeSecretEquipe(equipe?.CodeSecret ?? "");
    };

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setError("");

		if (!idTournoi) {
			setError("Aucun tournoi ouvert disponible");
			return;
		}

		if (!montantPaye) {
            setError("Veuillez sélectionner un pack de paiement.");
            return;
        }

		setLoading(true);

		try {

			// si "join" + équipe sélectionnée, on envoie "join" au backend
            // pour utiliser le code secret rempli automatiquement.
            const effectiveTeamAction =
                teamAction === "join" && selectedEquipeId ? "join" : teamAction;

			const response = await inscriptionService.inscrireEmploye({
				nom,
				prenom,
				courriel,
				password,
				telephone,
				adresse,
				dateNaissance,
				numeroEmploye,
				appellation,
				statut,
				idTournoi,
				teamAction: effectiveTeamAction,
				nomEquipe: effectiveTeamAction === "create" ? nomEquipe : undefined,
				codeSecretEquipe: effectiveTeamAction === "join" ? codeSecretEquipe : undefined,
				montantPaye: Number(montantPaye),
			});

			if (typeof window !== "undefined") {
				window.sessionStorage.setItem(
					"paymentContext",
					JSON.stringify({
						idInscription: response.idInscription,
						type: "employe",
						montant: Number(montantPaye),
						loginEmail: courriel.trim(),
						loginPassword: password,
						statutEmploye: statut,
						prenom: prenom.trim(),
						nom: nom.trim(),
					})
				);
			}
		// Redirige vers la page de paiement après inscription réussie	
		router.push("/Tournoi/paiement?type=employe");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Erreur inscription employé");
		} finally {
			setLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="max-w-2xl mx-auto mt-8 space-y-4">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<input 
					className="border rounded p-2" 
					placeholder="Nom" value={nom} 
					onChange={e => setNom(e.target.value)} 
					required 
				/>
				<input 
					className="border rounded p-2" 
					placeholder="Prénom" value={prenom} 
					onChange={e => setPrenom(e.target.value)} 
					required 
				/>
				<input 
					className="border rounded p-2" 
					type="email" 
					placeholder="Courriel" 
					value={courriel} 
					onChange={e => setCourriel(e.target.value)} 
					required 
				/>

				<input 
					className="border rounded p-2" 
					type="password" 
					placeholder="Mot de passe" 
					value={password} 
					onChange={e => setPassword(e.target.value)} minLength={8} 
					required 
				/>
				<input 
					className="border rounded p-2" 
					placeholder="Téléphone" 
					value={telephone} onChange={e => setTelephone(e.target.value)} 
				/>
				<input 
					className="border rounded p-2 md:col-span-2" 
					placeholder="Adresse" 
					value={adresse} onChange={e => setAdresse(e.target.value)} 
				/>
				<input 
					className="border rounded p-2" 
					type="date" value={dateNaissance} 
					onChange={e => setDateNaissance(e.target.value)} 
					required 
				/>
				<input 
					className="border rounded p-2" 
					placeholder="Numéro employé" 
					value={numeroEmploye} onChange={e => setNumeroEmploye(e.target.value)} 
				/>
				<input 
					className="border rounded p-2" 
					placeholder="Appellation" 
					value={appellation} 
					onChange={e => setAppellation(e.target.value)} 
				/>
				
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<select className="border rounded p-2" value={statut} onChange={e => setStatut(e.target.value as "ACTIF" | "RETRAITE")}> 
					<option value="ACTIF">Actif</option>
					<option value="RETRAITE">Retraité</option>
				</select>

				<div className="border rounded p-2 bg-slate-50">
					{/* Affiche le tournoi sélectionné (ou message s'il n'y en a aucun) - non modifiable */}
					<span className="font-medium">Tournoi sélectionné: </span>
					{idTournoi ? tournois.find(t => t.IdTournoi === idTournoi)?.NomTournoi : "Aucun tournoi ouvert"}
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<select className="border rounded p-2" value={teamAction} onChange={e => setTeamAction(e.target.value as "none" | "create" | "join")}>
					<option value="none">Sans équipe</option>
					<option value="create">Créer une équipe</option>
					<option value="join">Rejoindre une équipe (code secret)</option>
				</select>

				
				{teamAction === "create" && (
					
					<input
						className="border rounded p-2"
						placeholder="Nom de l'équipe"
						value={nomEquipe}
						onChange={e => setNomEquipe(e.target.value)}
						required
					/>
					
						

				)}


					{/* si l'utilisateur choisit de rejoindre une équipe,
					on affiche toutes les équipes disponibles pour le tournoi sélectionné,
					leur code et le nombre de places disponibles,
					il doit sélectionner une équipe qui a encore des places disponibles
					et le code de l'equipe selectionnee va remplir le champ codeSecretEquipe
					qui est requis pour rejoindre une équipe */}

				
				{teamAction === "join" && (
					// <input
					// 	className="border rounded p-2"
					// 	placeholder="Code secret équipe"
					// 	value={codeSecretEquipe}
					// 	onChange={e => setCodeSecretEquipe(e.target.value)}
					// 	required
					// />

					<>
						{/* [STYVE] Bloc: menu déroulant des équipes avec places restantes + code */}
							<select
								className="border rounded p-2"
								value={selectedEquipeId}
								onChange={(e) => handleSelectEquipeCreate(e.target.value)}
								required
							>
								<option value="">Choisir une équipe</option>
								{equipesDisponibles.map((equipe) => (
									<option key={equipe.IdEquipe} value={equipe.IdEquipe}>
										{equipe.NomEquipe} — {4 - equipe.NombreMembres} place(s) dispo — Code: {equipe.CodeSecret}
									</option>
								))}
							</select>

							{/* [STYVE] Bloc: champ code secret auto-rempli */}
							<input
								className="border rounded p-2"
								placeholder="Code secret équipe"
								value={codeSecretEquipe}
								readOnly
								required
							/>
					</>
				)}
				 <select
                    className="border rounded p-2 md:col-span-2"
                    value={montantPaye}
                    onChange={(e) => setMontantPaye(e.target.value)}
                    required
                >
                    <option value="">Choisir un pack de paiement</option>
                    {PACKS.map((pack) => (
                        <option key={pack.label} value={pack.value}>
                            {pack.label} — {pack.value} $
                        </option>
                    ))}
                </select>
			</div>

			{tournois.length === 0 && <p className="text-orange-600">Aucun tournoi ouvert pour le moment.</p>}
			{error && <p className="text-red-600">{error}</p>}
			<div className="flex justify-between space-x-4 mb-10">
							<button
							type="submit"
							className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
							disabled={loading || tournois.length === 0}
						>
							{loading ? "Enregistrement..." : "Confirmer et payer (employé)"}
						</button>
						<AbandonButton />
			</div>
			
		</form>
	);
}
