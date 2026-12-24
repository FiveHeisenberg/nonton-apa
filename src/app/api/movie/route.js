import { NextResponse } from "next/server";

const DEFAULT_COUNT = 12;
const MAX_COUNT = 20;

async function fetchMovieDetail(id, apiKey) {
    const response = await fetch(
        `https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}&language=en-US`,
        {cache: "no-store"}
    );

    if (!response.ok) {
        return null;
    }
    return response.json();
}

function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -=1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]]
    }
    return list;
}

export async function GET(request) {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "TMDB_API_KEY belum dikonfigurasi" },
            { status: 500 }
        );
    }

    const rawCount = Number(new URL(request.url).searchParams.get("count"));
    const isBatch = Number.isInteger(rawCount) && rawCount > 0;
    const count = isBatch ? Math.min(rawCount, MAX_COUNT) : DEFAULT_COUNT;

    const page = Math.floor(Math.random() * 500) + 1;

    const response = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&language=en-US&sort_by=popularity.desc&page=${page}`,
        { cache: "no-store" }
    );

    if (!response.ok) {
        return NextResponse.json(
            { error: "Gagal mengambil data film dari TMDB" },
            { status: response.status }
        );
    }

    const listData = await response.json();
    const withPoster = (listData.results || []).filter((m) => m.poster_path);

    if (!isBatch) {
        const selectedMovie = withPoster[Math.floor(Math.random() * withPoster.length)];

        if (!selectedMovie) {
            return NextResponse.json(
                { error: "Tidak ada film ditemukan" },
                { status: 404 }
            );
        }

        const movie = await fetchMovieDetail(selectedMovie.id, apiKey);

        if (!movie) {
            return NextResponse.json(
                { error: "Gagal mengambil detail film" },
                { status: 500 }
            );
        }
        return NextResponse.json(movie);
    }

    const candidates = shuffle(withPoster).slice(0, count);
    const movies = (
        await Promise.all(candidates.map((m) => fetchMovieDetail(m.id, apiKey)))
    ).filter(Boolean);

    if (movies.length === 0) {
        return NextResponse.json(
            { error: "Tidak ada film ditemukan" },
            { status: 404 }
        );
    }
    return NextResponse.json({ movies });
}