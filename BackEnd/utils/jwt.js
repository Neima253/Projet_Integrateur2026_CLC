/**
 * MODULE: BackEnd/utils/jwt.js
 * Rôle: Fournit des utilitaires partagés (token, email, helpers techniques).
 */
import crypto from "crypto";

const DEFAULT_SECRET = "dev-secret-change-me";

/**
 * BLOC: base64UrlEncode
 * Rôle: Encode ou décode les segments techniques du token JWT.
 */
function base64UrlEncode(value) {
	return Buffer.from(value)
		.toString("base64")
		.replace(/=/g, "")
		.replace(/\+/g, "-")
		.replace(/\//g, "_");
}

/**
 * BLOC: base64UrlDecode
 * Rôle: Encode ou décode les segments techniques du token JWT.
 */
function base64UrlDecode(value) {
	const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
	const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
	return Buffer.from(normalized + padding, "base64").toString("utf-8");
}

/**
 * BLOC: generateToken
 * Rôle: Gère la création/validation du token d'authentification.
 */
export function generateToken(payload) {
	const secret = process.env.JWT_SECRET || DEFAULT_SECRET;
	const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
	const body = base64UrlEncode(JSON.stringify(payload));
	const signature = crypto
		.createHmac("sha256", secret)
		.update(`${header}.${body}`)
		.digest("base64")
		.replace(/=/g, "")
		.replace(/\+/g, "-")
		.replace(/\//g, "_");

	return `${header}.${body}.${signature}`;
}

/**
 * BLOC: verifyToken
 * Rôle: Gère la création/validation du token d'authentification.
 */
export function verifyToken(token) {
	const secret = process.env.JWT_SECRET || DEFAULT_SECRET;
	const [header, body, signature] = token.split(".");

	if (!header || !body || !signature) {
		throw new Error("Token invalide");
	}

	const expectedSignature = crypto
		.createHmac("sha256", secret)
		.update(`${header}.${body}`)
		.digest("base64")
		.replace(/=/g, "")
		.replace(/\+/g, "-")
		.replace(/\//g, "_");

	if (expectedSignature !== signature) {
		throw new Error("Signature de token invalide");
	}

	return JSON.parse(base64UrlDecode(body));
}
