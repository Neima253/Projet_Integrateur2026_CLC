/**
 * MODULE: BackEnd/utils/email.js
 * Rôle: Construction et envoi des emails de confirmation d'inscription
 * (mode réel via Resend ou mode simulation en environnement local).
 */
import { Resend } from "resend";

/**
 * BLOC: hasResendConfig
 * Rôle: Vérifie si les variables d'environnement nécessaires à l'envoi réel sont présentes.
 */
function hasResendConfig() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}

/**
 * BLOC: sendInscriptionConfirmationEmail
 * Rôle: Prépare le message de confirmation (accès + code d'équipe éventuel) et l'envoie.
 */
export async function sendInscriptionConfirmationEmail({
  to,
  prenom,
  nom,
  nomTournoi,
  roleLabel,
  loginEmail,
  plainPassword,
  teamCode,
  teamName,
}) {
  const subject = "Confirmation d'inscription - Tournoi de golf";
  const emailLines = [
    `Bonjour ${prenom} ${nom},`,
    "",
    `Votre inscription (${roleLabel}) au tournoi \"${nomTournoi}\" est confirmée.`,
    "",
    "Informations de connexion à votre espace:",
    `- Courriel: ${loginEmail}`,
    `- Mot de passe: ${plainPassword}`,
  ];

  if (teamCode && teamName) {
    emailLines.push("");
    emailLines.push("Informations de votre équipe:");
    emailLines.push(`- Nom de l'équipe: ${teamName}`);
    emailLines.push(`- Code d'équipe: ${teamCode}`);
    emailLines.push("");
    emailLines.push("Partagez ce code avec vos coéquipiers pour qu'ils rejoignent votre équipe.");
  }

  emailLines.push("");
  emailLines.push("Vous pouvez vous connecter ici: http://localhost:3000/auth/login");

  const text = emailLines.join("\n");

  if (!hasResendConfig()) {
    console.log("[EMAIL_SIMULATION]", { to, subject, text });
    return { sent: false, simulated: true };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM,
    to,
    subject,
    text,
  });

  if (error) {
    throw new Error(error.message || "Erreur envoi email via Resend");
  }

  return { sent: true, simulated: false };
}
