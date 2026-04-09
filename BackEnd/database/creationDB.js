/**
 * MODULE: BackEnd/database/creationDB.js
 * Rôle: Décrit les responsabilités principales du fichier.
 */
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import pool from "./db.js"; // pour tester la connexion après création de la DB 

dotenv.config();
  


async function initializeDatabase() {
  
  // SI ON UTILISE CREATE CONNERCTION ON REMPLACE POOL PAR CONNECTION
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
  });
   
  await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
  await connection.query(`USE ${process.env.DB_NAME}`);

  await pool.query(`
    
    CREATE TABLE IF NOT EXISTS Utilisateurs(
      IdUtilisateur INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      Nom VARCHAR(255) NOT NULL,
      Prenom VARCHAR(255) NOT NULL,
      Telephone VARCHAR(50),
      Courriel VARCHAR(255) UNIQUE NOT NULL,
      Adresse VARCHAR(255),
      Password VARCHAR(255),
      Fonction ENUM('ADMIN','EMPLOYE_RETRAITE','COMMANDITAIRE') NOT NULL
    )
`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Administrateurs(
      IdAdministrateur INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      IdUtilisateur INT NOT NULL UNIQUE,
      FOREIGN KEY (IdUtilisateur) REFERENCES Utilisateurs(IdUtilisateur)
          ON DELETE CASCADE ON UPDATE CASCADE
  )
`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS EmployeRetraite(
      IdEmploye INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      NumeroEmploye VARCHAR(50) UNIQUE,
      Appellation VARCHAR(255),
      Statut ENUM('ACTIF','RETRAITE') NOT NULL,
      IdUtilisateur INT NOT NULL UNIQUE,
      FOREIGN KEY (IdUtilisateur) REFERENCES Utilisateurs(IdUtilisateur)
          ON DELETE CASCADE ON UPDATE CASCADE
    )
`);

  await pool.query(`
      CREATE TABLE IF NOT EXISTS Commanditaires(
        IdCommanditaire INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        NumeroEntreprise VARCHAR(100) UNIQUE,
        NomEntreprise VARCHAR(255) NOT NULL,
        IdUtilisateur INT NOT NULL UNIQUE,
        FOREIGN KEY (IdUtilisateur) REFERENCES Utilisateurs(IdUtilisateur)
            ON DELETE CASCADE ON UPDATE CASCADE
      ) 
  `);

  await pool.query(`
      CREATE TABLE IF NOT EXISTS Tournoi(
        IdTournoi INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        NomTournoi VARCHAR(255) NOT NULL,
        DateDebut DATE NOT NULL,
        DateFin DATE NOT NULL,
        NombreEquipeMax INT NOT NULL,
        InscriptionEstOuverte BOOLEAN DEFAULT TRUE
      )  
  `);

  

  await pool.query(`
      CREATE TABLE IF NOT EXISTS Inscription(
        IdInscription INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        DateInscription DATE NOT NULL,
        IdUtilisateur INT NOT NULL,
        IdTournoi INT NOT NULL,
        Statut VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
        FOREIGN KEY (IdUtilisateur) REFERENCES Utilisateurs(IdUtilisateur)
            ON DELETE CASCADE,
        FOREIGN KEY (IdTournoi) REFERENCES Tournoi(IdTournoi)
            ON DELETE CASCADE
      )  
    `);

  await pool.query(`
      CREATE TABLE IF NOT EXISTS Commandites(
        IdCommandite INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        IdCommanditaire INT NOT NULL,
        Nom VARCHAR(255) NOT NULL,
        TypeCommandite ENUM('PLACES','EQUIPES','MONETAIRE') NOT NULL,
        QuantitePlaces INT NULL,
        QuantiteEquipes INT NULL,
        Montant DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (IdCommanditaire) REFERENCES Commanditaires(IdCommanditaire)
            ON DELETE CASCADE 
      )  
  `);
  await pool.query(`
      CREATE TABLE IF NOT EXISTS Equipe(
        IdEquipe INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        NomEquipe VARCHAR(255) NOT NULL,
        CodeSecret VARCHAR(100) NOT NULL,
        IdTournoi INT NOT NULL,
        idCommandite INT NULL,
        FOREIGN KEY (IdTournoi) REFERENCES Tournoi(IdTournoi)
            ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (idCommandite) REFERENCES Commandites(IdCommandite)
            ON DELETE CASCADE ON UPDATE CASCADE
      )  
  `);

  await pool.query(`
      CREATE TABLE IF NOT EXISTS Paiement(
        IdPaiement INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        IdInscription INT NOT NULL,
        Montant DECIMAL(10,2) NOT NULL,
        DatePaiement DATE NOT NULL,
        FOREIGN KEY (IdInscription) REFERENCES Inscription(IdInscription)
            ON DELETE CASCADE
      )  
  `);

   await pool.query(`
      CREATE TABLE IF NOT EXISTS ParticipantsCommandites(
        IdParticipantCommandite INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        Nom VARCHAR(255) NOT NULL,
        Prenom VARCHAR(255) NOT NULL,
        Telephone VARCHAR(50),
        Courriel VARCHAR(255) UNIQUE NOT NULL,
        IdCommandite INT NOT NULL,
        FOREIGN KEY (IdCommandite) REFERENCES Commandites(IdCommandite)
            ON DELETE CASCADE
      )
  `);

  await pool.query(
        `CREATE TABLE IF NOT EXISTS CommanditePlace(
            IdCommanditePlace INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            nomInvite VARCHAR(255) NOT NULL,
            prenomInvite VARCHAR(255) NOT NULL,
            telephoneInvite VARCHAR(50) NULL,
            courrielInvite VARCHAR(255) NOT NULL,
            IdCommandite INT NOT NULL,
            FOREIGN KEY (IdCommandite) REFERENCES Commandites(IdCommandite)
                ON DELETE CASCADE ON UPDATE CASCADE
        )`   
    ); 

await pool.query(
    `CREATE TABLE IF NOT EXISTS CommanditeMonetaire(
        IdCommanditeMonetaire INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        montant DECIMAL(10,2) NOT NULL,
        IdCommandite INT NOT NULL,
        FOREIGN KEY (IdCommandite) REFERENCES Commandites(IdCommandite)
            ON DELETE CASCADE ON UPDATE CASCADE
    )`
);

  // Table pour gérer les participants individuels (non liés à une équipe)
   await pool.query(
      `CREATE TABLE IF NOT EXISTS Participants(
        IdParticipant INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        IdUtilisateur INT UNIQUE NULL,
        IdParticipantCommandite INT UNIQUE NULL,
        IdCommanditePlace INT UNIQUE NULL,
      IdEquipe INT NULL,
        FOREIGN KEY (IdUtilisateur) REFERENCES Utilisateurs(IdUtilisateur)
            ON DELETE CASCADE,
        FOREIGN KEY (IdParticipantCommandite) REFERENCES ParticipantsCommandites(IdParticipantCommandite)
            ON DELETE CASCADE,
        FOREIGN KEY (IdCommanditePlace) REFERENCES CommanditePlace(IdCommanditePlace)
        ON DELETE CASCADE,
      FOREIGN KEY (IdEquipe) REFERENCES Equipe(IdEquipe)
        ON DELETE SET NULL ON UPDATE CASCADE
      )  
  `);

    await pool.query(`ALTER TABLE Participants ADD COLUMN IF NOT EXISTS IdEquipe INT NULL`);



  await pool.query(
        `CREATE TABLE IF NOT EXISTS TournoiCommanditesConfig (
            IdTournoiCommanditeConfig INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            IdTournoi INT NOT NULL,
            NomCommandite VARCHAR(255) NOT NULL,
            TypeCommandite ENUM('PLACES','EQUIPES','MONETAIRE') NOT NULL,
            package ENUM('Diamond','Gold','Silver','Bronze') NOT NULL,
            Montant DECIMAL(10,2) NOT NULL,
            QuantitePlaces INT NULL,
            QuantiteEquipes INT NULL,
            NombreAcceptes INT NOT NULL DEFAULT 0,
            FOREIGN KEY (IdTournoi) REFERENCES Tournoi(IdTournoi)
                ON DELETE CASCADE ON UPDATE CASCADE
        )`
    );

  const idTournoi = 1;

  await pool.query(`
      INSERT INTO TournoiCommanditesConfig 
      (IdTournoi, NomCommandite, TypeCommandite, package, Montant, QuantitePlaces, QuantiteEquipes)
      VALUES
      (?, 'Commandite Monétaire Diamond', 'MONETAIRE', 'Diamond', 10000.00, NULL, NULL),
      (?, 'Commandite Monétaire Gold', 'MONETAIRE', 'Gold', 7000.00, NULL, NULL),
      (?, 'Commandite Monétaire Silver', 'MONETAIRE', 'Silver', 4000.00, NULL, NULL),
      (?, 'Commandite Monétaire Bronze', 'MONETAIRE', 'Bronze', 2000.00, NULL, NULL),

      (?, 'Commandite Places Diamond', 'PLACES', 'Diamond', 5000.00, 20, NULL),
      (?, 'Commandite Places Gold', 'PLACES', 'Gold', 3500.00, 15, NULL),
      (?, 'Commandite Places Silver', 'PLACES', 'Silver', 2000.00, 10, NULL),
      (?, 'Commandite Places Bronze', 'PLACES', 'Bronze', 1000.00, 5, NULL),

      (?, 'Commandite Équipe Diamond', 'EQUIPES', 'Diamond', 3000.00, NULL, 3),
      (?, 'Commandite Équipe Gold', 'EQUIPES', 'Gold', 2000.00, NULL, 2),
      (?, 'Commandite Équipe Silver', 'EQUIPES', 'Silver', 1200.00, NULL, 1),
      (?, 'Commandite Équipe Bronze', 'EQUIPES', 'Bronze', 600.00, NULL, 1)
  `, Array(12).fill(idTournoi));



// S'assurer d'utiliser la bonne base de données pour les opérations suivantes

  console.log("Base prête !");

  await pool.end();
}

initializeDatabase();