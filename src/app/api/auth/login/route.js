import { NextResponse } from "next/server";
import { findUserByUsername } from "@/lib/user";
import { verifyPassword, createSession } from "@/lib/auth";

export async function POST(request) {
    try {
        const { username, password } = await request.json();
        if (!username || !password) {
            return NextResponse.json(
                { error: "Username dan password wajib diisi" },
                { status: 400 }
            );
        }
        const user = await findUserByUsername(username);
        if (!user || !(await verifyPassword(password, user.password))) {
            return NextResponse.json(
                { error: "Username atau password salah" },
                { status: 401 }
            );
        }
        await createSession({
            sub: String(user.id_user),
            username: user.username
        });
        return NextResponse.json({
            ok: true,
            user: {
                id: user.id_user,
                username: user.username,
                email: user.email
            }
        });
    } catch {
        return NextResponse.json(
            { error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}