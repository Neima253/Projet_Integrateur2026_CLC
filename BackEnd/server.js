/**
 * MODULE: BackEnd/server.js
 * Rôle: Configure et démarre l'application backend (routes, schéma, bootstrap).
 */
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import authRoutes from './routes/auth.routes.js';
import inscriptionRoutes from './routes/inscription.routes.js';
import adminRoutes from './routes/admin.routes.js';
import tournoiRoutes from './routes/tournoi.routes.js';
import equipeRoutes from './routes/equipe.routes.js';
import paiementRoutes from './routes/paiement.routes.js';
import pool from './database/db.js';
import { createUser, findUserByEmail } from './Model/utilisateur.model.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';


const app = express();
const port = process.env.PORT || 7777;

// Middleware
app.use(express.json());
app.use(cors());

app.use('/auth', authRoutes);
app.use('/inscriptions', inscriptionRoutes);
app.use('/admin', adminRoutes);
app.use('/tournois', tournoiRoutes);
app.use('/equipes', equipeRoutes);
app.use('/paiements', paiementRoutes);


app.get('/api', (req, res) => {
    res.json({ status: 'ok' });
});

app.use(notFoundHandler);
app.use(errorHandler);

async function ensureDemoUser() {
    const demoEmail = '2726827@collegelacite.ca';
    const demoPassword = '12345';

    const existingUser = await findUserByEmail(demoEmail);
    if (existingUser) {
        return;
    }

    const hashedPassword = await bcrypt.hash(demoPassword, 10);

    await createUser({
        nom: 'Demo',
        prenom: 'Admin',
        telephone: null,
        courriel: demoEmail,
        adresse: null,
        password: hashedPassword,
        fonction: 'ADMIN',
    });
}

async function ensureOpenTournoi() {
    const [rows] = await pool.query(
        `SELECT IdTournoi FROM Tournoi WHERE InscriptionEstOuverte = TRUE LIMIT 1`
    );

    if (rows.length > 0) {
        return;
    }

    await pool.query(
        `INSERT INTO Tournoi (NomTournoi, DateDebut, DateFin, NombreEquipeMax, InscriptionEstOuverte)
         VALUES (?, ?, ?, ?, TRUE)`,
        ['Tournoi Annuel Cité Collégiale', '2026-08-20', '2026-08-21', 36]
    );
}

async function ensureExtendedSchema() {
    const addColumnIfMissing = async (tableName, columnName, definition) => {
        const [columns] = await pool.query(
            `SELECT COLUMN_NAME
             FROM INFORMATION_SCHEMA.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
               AND TABLE_NAME = ?
               AND COLUMN_NAME = ?`,
            [tableName, columnName]
        );

        if (columns.length === 0) {
            await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
        }
    };

    await pool.query(
        `CREATE TABLE IF NOT EXISTS TournoiCommanditesConfig (
            IdTournoiCommanditeConfig INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            IdTournoi INT NOT NULL,
            NomCommandite VARCHAR(255) NOT NULL,
            TypeCommandite ENUM('PLACES','EQUIPES','MONETAIRE') NOT NULL,
            Montant DECIMAL(10,2) NOT NULL,
            QuantitePlaces INT NULL,
            QuantiteEquipes INT NULL,
            NombreAcceptes INT NOT NULL DEFAULT 0,
            FOREIGN KEY (IdTournoi) REFERENCES Tournoi(IdTournoi)
                ON DELETE CASCADE ON UPDATE CASCADE
        )`
    );

    await pool.query(
        `CREATE TABLE IF NOT EXISTS ParticipantsCommandites (
            IdParticipantCommandite INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
            IdCommandite INT NOT NULL,
            Prenom VARCHAR(255) NOT NULL,
            Nom VARCHAR(255) NOT NULL,
            Telephone VARCHAR(50) NULL,
            Courriel VARCHAR(255) NULL,
            FOREIGN KEY (IdCommandite) REFERENCES Commandites(IdCommandite)
                ON DELETE CASCADE ON UPDATE CASCADE
        )`
    );

    await pool.query(
        `SELECT 1`
    );
    await addColumnIfMissing('Utilisateurs', 'DateNaissance', 'DATE NULL');
    await addColumnIfMissing('Utilisateurs', 'Titre', 'VARCHAR(255) NULL');

    await pool.query(
        `SELECT 1`
    );
    await addColumnIfMissing('Commandites', 'IdTournoiCommanditeConfig', 'INT NULL');
    await addColumnIfMissing('Commandites', 'IdInscription', 'INT NULL');
}

async function startServer() {
    try {
        await ensureExtendedSchema();
        await ensureDemoUser();
        await ensureOpenTournoi();
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
            const resendReady = Boolean(
                process.env.RESEND_API_KEY &&
                process.env.RESEND_FROM
            );
            console.log(
                resendReady
                    ? 'Email mode: Resend API (envoi réel activé)'
                    : 'Email mode: simulation (configurez RESEND_API_KEY et RESEND_FROM pour envoi réel)'
            );
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
}

startServer();