import { NextResponse } from "next/server";

async function fetchVideos(id, apiKey, language) {
    const params = new URLSearchParams({ api_key: apiKey });
    if (language) params.set("language", language);

    const response = await fetch(
        `https://api.themoviedb.org/3/movie/${id}/videos?${params}`,
        { cache: "no-store" }
    );

    if (!response.ok) return null;
    const data = await response.json();
    return data.results || [];
}

function pickTrailer(videos) {
    const youtube = videos.filter((v) => v.site === "YouTube");
    return (
        youtube.find((v) => v.type === "Trailer" && v.official) ||
        youtube.find((v) => v.type === "Trailer") ||
        youtube.find((v) => v.type === "Teaser") ||
        null
    );
}

export async function GET(request) {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "TMDB_API_KEY belum dikonfigurasi" },
            { status: 500 }
        );
    }

    const rawId = Number(new URL(request.url).searchParams.get("id"));
    if (!Number.isInteger(rawId) || rawId <= 0) {
        return NextResponse.json({ error: "ID film tidak valid" }, {
            status: 400
        });
    }

    const english = await fetchVideos(rawId, apiKey, "en-US");
    if (english === null) {
        return NextResponse.json(
            { error: "Gagal mengambil trailer dari TMDB" },
            { status: 502 }
        );
    }

    let trailer = pickTrailer(english);
    if (!trailer) {
        const all = await fetchVideos(rawId, apiKey, null);
        trailer = pickTrailer(all || []);
    }

    if (!trailer) {
        return NextResponse.json(
            { error: "Trailer tidak tersedia untuk film ini" },
            { status: 404 }
        );
    }

    return NextResponse.json({
        key: trailer.key,
        name: trailer.name,
        type: trailer.type,
        site: trailer.site,
        embedUrl: `https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`,
    });
}