import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";1

const COOKIE = "session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
}

export async function createSession(payload) {
    const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
    const store = await cookies();
    store.set(COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });
}

export async function getSession() {
    const store = await cookies();
    const token = store.get(COOKIE)?.value;
    if (!token) return null;
    try {
        const { payload } = await jwtVerify(token, secret());
        return payload;
    } catch {
        return null;
    }
}

export async function clearSession() {
    const store = await cookies();
    store.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}