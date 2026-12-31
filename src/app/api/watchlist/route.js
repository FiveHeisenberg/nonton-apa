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

async function fetchMovieDetail(id, apiKey) {
    const response = await fetch(
        `https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}&language=en-US&append_to_response=credits`,
        { cache: "no-store" }
    );
    if (!response.ok) return null;
    return response.json();
}

function formatRuntime(minutes) {
    if (!minutes) return "-";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
}

export async function GET(request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                { 
                    saved: false, 
                    count: 0,
                    items: []
                },
                { status: 401 }
            );
        }

        const db = getDb();
        const { searchParams } = new URL(request.url);
        const movieId = Number(searchParams.get("movieId"));
        const status = searchParams.get("status") === "watched" ? "watched" : "watchlist";

        if (movieId) {
            const [rows] = await db.query(
                "SELECT 1 FROM tb_user_movie WHERE id_user = ? AND id_movie = ? AND status = 'watchlist' LIMIT 1",
                [session.sub, movieId]
            );
            return NextResponse.json({ saved: rows.length > 0 });
        }

        const [rows] = await db.query(
            `SELECT um.id_movie, m.movie_name
            FROM tb_user_movie um
            JOIN tb_movie m ON m.id_movie = um.id_movie
            WHERE um.id_user = ? AND um.status = ?
            ORDER BY ${status === "watched" ? "um.watched_at DESC" : "um.added_at ASC"}`,
            [session.sub, status]
        );

        const apiKey = process.env.TMDB_API_KEY;
        if (!apiKey) {
            return NextResponse.json({
                count: rows.length,
                items: []
            });
        }

        const items = (
            await Promise.all(
                rows.map(async (row) => {
                    const movie = await fetchMovieDetail(row.id_movie, apiKey);
                    if (!movie) return null;
                    const director = movie.credits?.crew?.find((c) => c.job === "Director")?.name || "-";
                    return {
                        id: movie.id,
                        title: movie.title || row.movie_name,
                        director,
                        genres: (movie.genres || []).slice(0, 2).map((g) => g.name),
                        runtime: formatRuntime(movie.runtime),
                        rating: movie.vote_average ? movie.vote_average.toFixed(1) : "-",
                        year: movie.release_date ? Number(movie.release_date.slice(0, 4)) : "-",
                        poster: movie.poster_path
                            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                            : "",
                    };
                })
            )
        ).filter(Boolean);

        return NextResponse.json({ 
            count: items.length,
            items
        });
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal memeriksa watchlist" },
            { status: 500 }
        );
    }
}

export async function DELETE(request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const movieId = Number(searchParams.get("movieId"));
        if (!movieId) {
            return NextResponse.json(
                { error: "Data film tidak valid" },
                { status: 400 }
            );
        }

        const db = getDb();
        await db.query(
            "DELETE FROM tb_user_movie WHERE id_user = ? AND id_movie = ?",
            [session.sub, movieId]
        );

        return NextResponse.json({ ok: true });
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal menghapus" },
            { status: 500 }
        );
    }
}

export async function PATCH(request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { movieId, status } = await request.json();
        const id = Number(movieId);
        if (!id) {
            return NextResponse.json(
                { error: "Data film tidak valid" },
                { status: 400 }
            );
        }
        if (status !== "watched" && status !== "watchlist") {
            return NextResponse.json(
                { error: "Status tidak valid" },
                { status: 400 }
            );
        }

        const db = getDb();
        const [result] = await db.query(
            `UPDATE tb_user_movie
            SET status = ?,
                watched_at = CASE WHEN ? = 'watched'
            THEN CURRENT_TIMESTAMP ELSE NULL END
            WHERE id_user = ? AND id_movie = ?`,
            [status, status, session.sub, id]
        );

        if (result.affectedRows === 0) {
            return NextResponse.json(
                { error: "Film tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json({ ok: true });
    } catch (e) {
        return NextResponse.json(
            { error: e.message || "Gagal memperbarui status" },
            { status: 500 }
        );
    }
}