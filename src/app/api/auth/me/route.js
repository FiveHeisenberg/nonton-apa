import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findUserByUsername } from "@/lib/user";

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