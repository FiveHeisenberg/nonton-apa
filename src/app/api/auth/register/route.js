import { NextResponse } from "next/server";
import { createUser, findUserByUsername, findUserByEmail } from "@/lib/user";
import { hashPassword, createSession } from "@/lib/auth";

export async function POST(request) {
    try {
        const { username, email, password } = await request.json();
        if (!username || !email || !password) {
            return NextResponse.json(
                { error: "Semua field wajib diisi" }, 
                { status: 400 }
            );
        }
        if (String(username).length < 3 || String(password).length < 6) {
            return NextResponse.json(
                { error: "Username min 3 karakter, password min 6 karakter"},
                { status: 400 }
            );
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                { error: "Email tidak valid"},
                { status: 400 }
            );
        }
        if (await findUserByUsername(username)) {
            return NextResponse.json(
                { error: "Username sudah dipakai" },
                { status: 409 }
            );
        }
        if (await findUserByEmail(email)) {
            return NextResponse.json(
                { error: "Email sudah dipakai" },
                { status: 409 }
            );
        }
        const passwordHash = await hashPassword(password);
        const id = await createUser({ username, email, passwordHash });
        await createSession({
            sub: String(id),
            username
        });
        return NextResponse.json({
            ok: true,
            user: {
                id,
                username,
                email
            }
        });
    } catch {
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}