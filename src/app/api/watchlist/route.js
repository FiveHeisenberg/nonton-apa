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
            "SELECT 1 FROM tb_user_movie WHERE id_user = ? AND id_movie = ? LIMIT 1",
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
            "INSERT INTO tb_user_movie (id_user, id_movie, status) VALUES (?, ?, 'watchlist') ON DUPLICATE KEY UPDATE status = 'watchlist', watched_at = NULL, added_at = CURRENT_TIMESTAMP",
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
                { saved: false, cound: 0 },
                { status: 401 }
            );
        }

        const db = getDb();
        const { searchParams } = new URL(request.url);
        const movieId = Number(searchParams.get("movieId"));

        if (!movieId) {
            const [rows] = await db.query(
                "SELECT COUNT(*) AS count FROM tb_user_movie WHERE id_user = ? AND status = 'watchlist'",
                [session.sub]
            );
            return NextResponse.json({ count: Number(rows[0].count) });
        }

        const [rows] = await db.query(
            "SELECT 1 FROM tb_user_movie WHERE id_user = ? AND id_movie = ? AND status = 'watchlist' LIMIT 1",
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