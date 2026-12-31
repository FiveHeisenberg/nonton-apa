import { NextResponse } from "next/server";
import { createSession, getSession, hashPassword } from "@/lib/auth";
import { findUserByUsername, findUserByEmail, updateUser } from "@/lib/user";

export async function GET() {
    const session = await getSession();
    if (!session) return NextResponse.json({ user: null });

    const record = await findUserByUsername(session.username);
    if (!record) return NextResponse.json({ user: null });

    return NextResponse.json({ 
        user: { 
            id: record.id_user, 
            username: record.username,
            email: record.email, 
        },
    });
}

export async function PATCH(request) {
    try {
        const session = await getSession();
        if (!session) return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );

        const current = await findUserByUsername(session.username);
        if (!current) return NextResponse.json(
            { error: "User tidak ditemukan" },
            { status:404 }
        );

        const { username, email, password } = await request.json();
        const nextUsername = String(username ?? "").trim();
        const nextEmail = String(email ?? "").trim();
        if (nextUsername.length < 3) {
            return NextResponse.json(
                { error: "Usernama minimal 3 karakater"},
                { status: 400 }
            );
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
            return NextResponse.json(
                { error: "Email tidak valid" },
                { status: 400 }
            );
        }
        if (password && String(password).length < 6 ) {
            return NextResponse.json(
                { error: "Password minimal 6 karakter" },
                { status: 400 }
            );
        }

        const usernameOwner = await findUserByUsername(nextUsername);
        const emailOwner = await findUserByEmail(nextEmail);
        if (usernameOwner && Number(usernameOwner.id_user) !== Number(current.id_user)) {
            return NextResponse.json(
                { error: "Username sudah digunakan" },
                { status: 409 }
            );
        }
        if (emailOwner && Number(emailOwner.id_user) !== Number(current.id_user)) {
            return NextResponse.json(
                { error: "Email sudah digunakan" },
                { status: 409 }
            );
        }

        const passwordHash = password ? await hashPassword(String(password)) : null;
        await updateUser(current.id_user, { 
            username: nextUsername, 
            email: nextEmail, 
            passwordHash 
        });

        if (nextUsername !== current.username) {
            await createSession({
                sub: String(current.id_user),
                username: nextUsername
            });
        }

        return NextResponse.json({
            ok: true,
            user: {
                id: current.id_user,
                username: nextUsername,
                email: nextEmail
            },
        });
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal memperbarui profile" },
            { status: 500 }
        )
    }
}