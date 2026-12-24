import { NextResponse } from "next/server";

export async function GET() {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "TMDB_API_KEY belum dikonfigurasi" },
            { status: 500 }
        );
    }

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
    const selectedMovie = listData.results[Math.floor(Math.random() * listData.results.length)];

    const detailResponse = await fetch(
        `https://api.themoviedb.org/3/movie/${selectedMovie.id}?api_key=${apiKey}&language=en-US`,
        { cache: "no-store" }
    );

    if (!detailResponse.ok) {
        return NextResponse.json(
            { error: "Gagal mengambil detail film" },
            { status: detailResponse.status }
        );
    }

    const movie = await detailResponse.json();

    return NextResponse.json(movie);
}