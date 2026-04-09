# Projet_Integrateur2026_CLC.git
Création d'une application web pour gérer les tournoi de golf annuel organisé par le Collège La Cité (CLC)

## Démarrage rapide (état prêt)

### 1) Backend
- Copier `BackEnd/.env.example` vers `BackEnd/.env` et compléter DB/JWT.
- Optionnel (email réel): compléter aussi `RESEND_API_KEY` et `RESEND_FROM`.

### 2) Frontend
- Vérifier `NEXT_PUBLIC_API_URL` dans `frontend-tournoi-de-golf/.env.local` (ex: `http://localhost:7777`).

### 3) Exécution
- Backend: `cd BackEnd && npm run dev`
- Frontend: `cd frontend-tournoi-de-golf && npm run dev`

### 4) Flux paiement + email
- Les formulaires mènent vers la page paiement.
- Au clic `Payer`, paiement finalisé puis email de confirmation envoyé avec infos de connexion.
- Si Resend n'est pas configuré, l'envoi est simulé dans les logs backend.

## Mise en place de l<envirronement de developpement

### Achitecture du Backend

#### Technologie :
  -Serveur web : NodeJS + Express
    ##### installation des dependance neccessaire: cors, nodemon, 
  -Base de donnee : Mysql : npm install mmysql2
    #####  Creation de la base de donnees <tournoi_de_golf_db>
    ##### creation du .env et configuration de la connection a la base de donnees avec vous identifiants de connection

backend/
│
├── app.js
│   # Configuration principale de l’application Express
│   # - middleware (express.json, cors)
│   # - enregistrement des routes
│
├── server.js
│   # Lancement du serveur HTTP
│   # Séparation volontaire app / server (bonne pratique)
│
├── routes/
│   # Définition des endpoints REST
│   # Chaque fichier correspond à un service frontend
│
│   ├── auth.routes.js
│   │   # /api/auth
│   │   # Connexion, inscription, déconnexion
│   │   # Utilisé par auth.service.ts
│   │
│   ├── tournoi.routes.js
│   │   # /api/tournois
│   │   # Création, modification, consultation des tournois
│   │   # Gestion des inscriptions (ouvrir / fermer)
│   │
│   ├── inscription.routes.js
│   │   # /api/inscriptions
│   │   # Inscription d’un utilisateur à un tournoi
│   │   # Inscription individuelle ou via équipe
│   │
│   ├── equipe.routes.js
│   │   # /api/equipes
│   │   # Création d’équipe, ajout/retrait joueur
│   │   # Vérification de la limite de 4 joueurs
│   │
│   ├── paiement.routes.js
│   │   # /api/paiements
│   │   # Création et consultation des paiements
│   │   # Accessible aussi par l’administrateur
│   │
│   └── admin.routes.js
│       # /api/admin
│       # Accès réservé à l’administrateur
│       # - gestion tournois
│       # - gestion équipes
│       # - consultation paiements
│       # - listes des inscrits
│
├── controllers/
│   # Logique métier (aucun SQL ici)
│
│   ├── auth.controller.js
│   │   # Authentification + rôles (admin, employé, commanditaire)
│   │
│   ├── tournoi.controller.js
│   │   # Règles métier du tournoi
│   │   # Modification du nombre d’équipes max
│   │
│   ├── inscription.controller.js
│   │   # Processus d’inscription
│   │   # Vérifie les quotas, équipes, statut du tournoi
│   │
│   ├── equipe.controller.js
│   │   # Gestion des équipes
│   │   # Limite stricte à 4 inscriptions par équipe
│   │
│   ├── paiement.controller.js
│   │   # Création / validation des paiements
│   │
│   └── admin.controller.js
│       # Fonctions transversales :
│       # - vue globale des inscriptions
│       # - paiements
│       # - supervision du système
│
├── models/
│   # Accès aux données (MySQL)
│
│   ├── utilisateur.model.js
│   │   # Modèle de base
│   │   # Sert de référence logique aux autres utilisateurs
│   │
│   ├── employe.model.js
│   │   # Données spécifiques employé / retraité
│   │
│   ├── commanditaire.model.js
│   │   # Données spécifiques commanditaire
│   │
│   ├── tournoi.model.js
│   │   # Table tournoi
│   │
│   ├── equipe.model.js
│   │   # Table équipe (1 équipe = max 4 joueurs)
│   │
│   ├── inscription.model.js
│   │   # Table de liaison utilisateur ↔ tournoi ↔ équipe
│   │
│   └── paiement.model.js
│       # Table paiement
│
├── database/
│   └── db.js
│       # Connexion MySQL (pool de connexions)
│       # Utilisée par tous les modèles
│
├── middlewares/
│   ├── auth.middleware.js
│   │   # Vérification du token JWT
│   │
│   └── role.middleware.js
│       # Vérification des droits (ADMIN)
│
├── utils/
│   ├── jwt.js
│   │   # Génération et validation des JWT
│   │
│   └── constants.js
│       # Rôles, statuts, valeurs fixes
│
├── .env
│   # Variables d’environnement (DB, JWT, PORT)
│
├── package.json
│
└── README.md
    # Description du projet et instructions de lancement


    
### Architecture Frontend

### Technologie
  -NextJS + Tailwind
  - netoyage de nextJS  et creation des dossiers et fichier du projet (evolura avec le besoin)
  - creation des fichier .env.local et .env.development pris en charge automatique par next pour la gestion des routes vers le serveur web nodejs+express

frontend/
│
├── app/
│   # App Router de Next.js
│   # Chaque dossier = une route
│
│   ├── layout.tsx
│   │   # Layout global
│   # - inclut Header, Navbar, Footer
│   # - appliqué à toutes les pages
│
│   ├── page.tsx
│   │   # Page d’accueil (landing page)
│   # - accès public
│   # - liens : Se connecter / S’inscrire
│
│   ├── auth/
│   │   # Gestion de l’authentification
│   │
│   │   ├── login/
│   │   │   └── page.tsx
│   │   │       # Page de connexion
│   │   │       # Utilise LoginForm + auth.service
│   │
│   │   └── register/
│   │       └── page.tsx
│   │           # Page d’inscription
│   │           # Sélection du type d’utilisateur
│
│   ├── admin/
│   │   # Espace sécurisé administrateur
│   │   # Accès protégé par rôle (ADMIN)
│   │
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   │       # Vue globale :
│   │   │       # - statistiques
│   │   │       # - état des inscriptions
│   │ │
│   │   ├── tournois/
│   │   │   └── page.tsx
│   │   │       # Gestion complète des tournois :
│   │   │       # - création / modification
│   │   │       # - ouverture / fermeture inscriptions
│   │   │       # - configuration nb équipes max
│   │
│   │   ├── equipes/
│   │   │   └── page.tsx
│   │   │       # Supervision des équipes :
│   │   │       # - composition
│   │   │       # - code secret
│   │   │       # - respect limite 4 joueurs
│   │   │
│   │   ├── inscriptions/
│   │   │   └── page.tsx
│   │   │       # Liste des inscrits :
│   │   │       # - inscription individuelle
│   │   │       # - inscription via équipe
│   │   │
│   │   └── paiements/
│   │       └── page.tsx
│   │           # Consultation des paiements :
│   │           # - statut
│   │           # - montant
│   │           # - utilisateur lié
│
│   └── tournoi/
│       # Parcours utilisateur (employé / commanditaire)
│
│       ├── inscription/
│       │   └── page.tsx
│       │       # Inscription à un tournoi
│       │       # - création ou rejoindre une équipe
│       │       # - choix commandite si applicable
│       │
│       └── confirmation/
│           └── page.tsx
│               # Confirmation d’inscription
│               # - succès
│               # - échec
│
├── components/
│   # Composants réutilisables
│
│   ├── layout/
│   │   ├── Header.tsx
│   │   │   # En-tête (logo, titre)
│   │   │
│   │   ├── Navbar.tsx
│   │   │   # Navigation principale
│   │   │   # Menu dynamique selon rôle
│   │   │
│   │   └── Footer.tsx
│   │       # Pied de page
│
│   ├── ui/
│   │   # Composants génériques
│   │
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   └── Loader.tsx
│   │
│   └── forms/
│       # Formulaires métiers
│
│       ├── LoginForm.tsx
│       │   # Formulaire de connexion
│       │
│       ├── InscriptionEmployeForm.tsx
│       │   # Inscription employé / retraité
│       │   # - création / rejoindre équipe
│       │
│       └── InscriptionCommanditaireForm.tsx
│           # Inscription commanditaire
│           # - choix commandite
│           # - saisie joueurs invités
│
├── services/
│   # Communication avec le backend (API)
│
│   ├── api.ts
│   │   # Configuration Axios
│   │   # URL backend via .env.local
│   │
│   ├── auth.service.ts
│   │   # Authentification (login, register)
│   │
│   ├── tournoi.service.ts
│   │   # Récupération et gestion des tournois
│   │
│   └── inscription.service.ts
│       # Inscription, équipes, commandites
│
├── hooks/
│   ├── useAuth.ts
│   │   # Gestion état utilisateur connecté
│   │
│   └── useFetch.ts
│       # Hook générique pour appels API
│
├── lib/
│   └── constants.ts
│       # Constantes partagées (rôles, statuts)
│
├── styles/
│   └── globals.css
│       # Styles globaux + Tailwind
│
├── public/
│   ├── images/
│   └── icons/
│
├── .env.local
│   # URL backend + variables frontend
│
├── tailwind.config.ts
│
└── tsconfig.json

