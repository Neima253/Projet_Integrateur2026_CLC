/**
 * MODULE: frontend-tournoi-de-golf/services/api.ts
 * Rôle: Porte la logique métier et coordonne les opérations entre contrôleurs et modèles.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:7777";

export class ApiError extends Error {
	status: number;

	constructor(message: string, status: number) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

type RequestOptions = {
	method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
	body?: unknown;
	headers?: HeadersInit;
};

async function request<T>(endpoint: string, options: RequestOptions): Promise<T> {
	const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

	const response = await fetch(`${API_BASE_URL}${endpoint}`, {
		method: options.method,
		headers: {
			"Content-Type": "application/json",
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...options.headers,
		},
		body: options.body ? JSON.stringify(options.body) : undefined,
	});

	const data = await response.json().catch(() => null);

	if (!response.ok) {
		const message = data?.message ?? "Une erreur est survenue";
		throw new ApiError(message, response.status);
	}

	return data as T;
}

const api = {
	get<T>(endpoint: string, headers?: HeadersInit) {
		return request<T>(endpoint, { method: "GET", headers });
	},
	post<T>(endpoint: string, body?: unknown, headers?: HeadersInit) {
		return request<T>(endpoint, { method: "POST", body, headers });
	},
	put<T>(endpoint: string, body?: unknown, headers?: HeadersInit) {
		return request<T>(endpoint, { method: "PUT", body, headers });
	},
	patch<T>(endpoint: string, body?: unknown, headers?: HeadersInit) {
		return request<T>(endpoint, { method: "PATCH", body, headers });
	},
	delete<T>(endpoint: string, headers?: HeadersInit) {
		return request<T>(endpoint, { method: "DELETE", headers });
	},
};

export default api;