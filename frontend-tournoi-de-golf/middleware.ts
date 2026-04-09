/**
 * MODULE: frontend-tournoi-de-golf/middleware.ts
 * Rôle: Protège les routes frontend sensibles via vérification de session/role.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * BLOC: decodeJwtPayload
 * Rôle: Gère le workflow de paiement et ses effets de bord (confirmation, retour UI).
 */
function decodeJwtPayload(token: string): { role?: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return null;
    }

    const payload = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const decoded = atob(payload);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

/**
 * BLOC: middleware
 * Rôle: Exécute la responsabilité fonctionnelle de middleware dans ce module.
 */
export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const payload = decodeJwtPayload(token);
  if (payload?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
