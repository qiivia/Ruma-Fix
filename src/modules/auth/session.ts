import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

export const SESSION_COOKIE = "rr_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "rawatrumah-padeco-dev-secret-key-change-me";
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  userId: string;
  role: UserRole;
};

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.userId === "string" && typeof payload.role === "string") {
      return {
        userId: payload.userId,
        role: payload.role as UserRole,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionUser() {
  const payload = await getSessionPayload();
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] },
      providerProfile: true,
    },
  });

  return user;
}

export async function requireAuth(allowedRoles?: UserRole[]) {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthError("Silakan masuk terlebih dahulu untuk melanjutkan.", 401);
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new AuthError("Anda tidak memiliki akses ke fitur ini.", 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function checkCooldownDays(
  lastChangedAt: Date | null | undefined,
  cooldownDays = 30
): { locked: boolean; unlockDate: Date | null } {
  if (!lastChangedAt) return { locked: false, unlockDate: null };
  const unlockDate = new Date(lastChangedAt.getTime() + cooldownDays * 86400_000);
  return {
    locked: Date.now() < unlockDate.getTime(),
    unlockDate,
  };
}
