import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request) {
    const session = await getSession();
    if (!session) return NextResponse.json(
        { error: "Data film tidak valid" },
        { status: 401 }
    );

    const { movieId } = await request.json();
    if (!movieId) {
        return NextResponse.json({ error: "Data film tidak valid" }, { status: 400 });
    }


    const db = getDb();
    const [exists] = await db.query(
        "SELECT id_watchlist from tb_watchlist WHERE id_user = ? AND id_movie = ? LIMIT 1",
        [session.sub, movieId]
    );
    return NextResponse.json({ ok: true });
}