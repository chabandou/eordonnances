import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { isJsonRequest, isSameOrigin } from "@/app/libs/requestGuard";

// Constant-time compare so the response time doesn't depend on how much of the secret matched.
function safeEqual(a, b) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

// HTTP Basic credentials from ADMIN_USER / ADMIN_PASSWORD. Fails closed when unset.
export function isAdminRequest(request) {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;
  if (!user || !password) return false;

  const header = request.headers.get("authorization") || "";
  if (!header.startsWith("Basic ")) return false;

  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  return safeEqual(decoded, `${user}:${password}`);
}

// Returns a 401 response for unauthorized writes, or null when the caller is the admin.
function requireAdmin(request) {
  if (isAdminRequest(request)) return null;
  return NextResponse.json(
    { success: false, message: "Authentification requise" },
    {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="eOrdonnances", charset="UTF-8"' },
    }
  );
}

const refuse = (status, message) => NextResponse.json({ success: false, message }, { status });

// Everything a write must pass. Returns the error response, or null to go ahead.
export function guardWrite(request, { json = false } = {}) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  if (!isSameOrigin(request.headers)) return refuse(403, "Requête d’une autre origine refusée");
  if (json && !isJsonRequest(request.headers)) return refuse(415, "Content-Type application/json requis");
  return null;
}
