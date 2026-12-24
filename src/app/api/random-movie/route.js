const GENRES = {
    28: "Action",
    12: "Adventure",
    16: "Animation",
    35: "Comedy",
    80: "Crime",
    99:"Documentary",
    18: "Drama",
    10751: "Family",
    14: "Fantasy",
    36: "History",
    27: "Horror",
    10402: "Music",
    9648: "Mystery",
    10749: "Romance",
    878: "Sci-Fi",
    10770: "TV Movie",
    53: "Thriller",
    10752: "War",
    37: "Western"
};

export async function GET()  {
    const key = process.env.TMDB_API_KEY;
    const page = Math.floor(Math.random() * 20) + 1;
    const res = await fetch(
        `https://api.themoviedb.org/3/movie/popular?api_key=${key}&language=en-US&page=${page}`,
        {cache: "no-store"}
    );
    if (!res.ok) return Response.json(
        { error: "TMDB fetch failed"}, 
        {status: 500}
    );

    const data = await res.json();
    const movies = (data.results || []).filter((m) => m.poster_path);
    const movie = movies[Math.floor(Math.random() * movies.length)];

    return Response.json({
        title: movie.title,
        overview: movie.overview,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        genres: (movie.genre_ids || []).slice(0, 2).map((id) => GENRES[id]).filter(Boolean),
    });
}