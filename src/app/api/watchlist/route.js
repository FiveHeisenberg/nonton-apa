import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }
    
        const { movieId, title } = await request.json();
        if (!movieId) {
            return NextResponse.json(
                { error: "Data film tidak valid" },
                { status: 400 }
            );
        }
    
        const db = getDb();
        const [exists] = await db.query(
            "SELECT 1 FROM tb_watchlist WHERE id_user = ? AND id_movie = ? LIMIT 1",
            [session.sub, movieId]
        );
        if (exists.length > 0) {
            return NextResponse.json ({ ok: true, alreadySaved: true });
        }

        await db.query(
            `INSERT INTO tb_movie (id_movie, movie_name) VALUES (?, ?) ON DUPLICATE KEY UPDATE movie_name = VALUES(movie_name)`,
            [movieId, title]
        );
        await db.query(
            "INSERT INTO tb_watchlist (id_user, id_movie) VALUES (?, ?) ON DUPLICATE KEY UPDATE id_movie = VALUES(id_movie)",
            [session.sub, movieId]
        );
    
        return NextResponse.json({ ok: true });
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal menyimpan" },
            { status: 500 }
        );
    }
}

export async function GET(request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                { saved: false },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const movieId = Number(searchParams.get("movieId"));
        if (!movieId) {
            return NextResponse.json(
                { saved:false },
                { status: 400 }
            );
        }

        const db = getDb();
        const [rows] = await db.query(
            "SELECT 1 FROM tb_watchlist WHERE id_user = ? AND id_movie = ? LIMIT 1",
            [session.sub, movieId]
        );

        return NextResponse.json(
            { saved: rows.length > 0}
        );
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal memeriksa watchlist" },
            { status: 500 }
        );
    }
}