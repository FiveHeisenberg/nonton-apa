"use client";

import { useEffect, useLayoutEffect, useRef, useCallback, useState, } from "react";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import Landing from "./landing";
import TrailerModal from "./trailer-modal";
import { useRouter } from "next/navigation";

const sans = Instrument_Sans({ subsets: ["latin"] });
const serif = Instrument_Serif({ subsets: ["Latin"], weight: "400" });

const scaleCSS = `
  html {font-size: min(calc(100vw / 40), calc(100dvh / 89.75)); }
  html, body { margin: 0; overflow: hidden; }
`;

const background = `
  radial-gradient(ellipse 36% 44% at 72% 21%, rgba(106, 17, 24, 0.95), transparent 100%),
  radial-gradient(ellipse 34% 40% at 30% 74%, rgba(92, 14, 22, 0.95), transparent 100%),
  linear-gradient(135deg, #170a09 0%, #330609 25%, #48090e 50%, #33070a 75%, #180a09 100%) 
`;

function Icon({ children, className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const title = " NONTON APA?";

const ROLL_DURATION = 3000;
const ROLL_BATCH_SIZE = 12;
const FADE_DURATION = 300;

function TypewriterTitle() {
  const [text, setText] = useState("");

  useEffect(() => {
    let index = 0;
    let timer;

    const type = () => {
      setText(title.slice(0, index + 1));
      index += 1;

      if (index < title.length) {
        timer = setTimeout(type, 100);
      } else {
        timer = setTimeout(() => {
          index = 0;
          setText("");
          type();
        }, 3000);
      }
    };
    type();
    return () => clearTimeout(timer);
  }, []);

  return (
    <h1 className="font-grime text-[2rem] tracking-tight text-second [-webkit-text-stroke:1px_var(--third)]">
      {text}
      <span className="animate-pulse"></span>
    </h1>
  );
}

export default function Home() {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("landing");
  const timerRef = useRef(null);
  const batchRef = useRef(null);
  const rollIdRef = useRef(0);
  const [detailsMounted, setDetailsMounted] = useState(true);
  const [detailsVisible, setDetailsVisible] = useState(true);
  const fadeTimerRef = useRef(null);
  const rollButtonRef = useRef(null);
  const buttonAnimRef = useRef(null);
  const prevButtonTopRef = useRef(null);

  // TRAILER
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [trailer, setTrailer] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [trailerError, setTrailerError] = useState("");
  const trailerRequestIdRef = useRef(0);

  const router = useRouter();
  const [user, setUser] = useState(null);
  const [watchlistMsg, setWatchlistMsg] = useState("");
  const [watchlistVisible, setWatchlistVisible] = useState(false);
  const [watchlistTick, setWatchlistTick] = useState(0);

  const [watchlistSaving, setWatchlistSaving] = useState(false);
  const [savedMovieId, setSavedMovieId] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Notif Watchlist
  useEffect(() => {
    if (!watchlistMsg) return;

    setWatchlistVisible(true);

    const hideTimer = setTimeout(() => {
      setWatchlistVisible(false);
    }, 2200);

    const clearTimer = setTimeout(() => {
      setWatchlistMsg("");
    }, 2550);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(clearTimer);
    };
  }, [watchlistMsg, watchlistTick]);

  useEffect(() => {
    if (!user || !movie?.id || loading) {
      if (!user) setSavedMovieId(null);
      return;
    }

    let cancelled = false;
    fetch(`/api/watchlist?movieId=${movie.id}`, { cache: "no-store" })
    .then((r) => r.json())
    .then((d) => {
      if (!cancelled) setSavedMovieId(d.saved ? movie.id : null);
    })
    .catch(() => {
      if (!cancelled) setSavedMovieId(null);
    });

    return () => {
      cancelled = true;
    };
  }, [user, movie?.id, loading]);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
    .then((r) => r.json())
    .then((d) => setUser(d.user))
    .catch(() => {});
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    function onPointerDown(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [profileOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setSavedMovieId(null);
    setProfileOpen(false);
    router.refresh();
  }

  async function handleSaveWatchlist() {
    if (!user) { router.push("/login?next=/"); return; }
    if (!movie?.id || watchlistSaving) return;

    if (savedMovieId === movie.id) {
      setWatchlistMsg("Film sudah ada di watchlist");
      setWatchlistTick((t) => t + 1);
      return;
    }

    setWatchlistSaving(true);
    setWatchlistMsg("");
    setWatchlistVisible(false);
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId: movie.id, title: movie.title }),
      });
      if (res.status === 401) { router.push("/login?next=/"); return; }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSavedMovieId(movie.id);
        setWatchlistMsg(data.alreadySaved ? "Film sudah ada di watchlist" : "Tersimpan ke watchlist");
        setWatchlistTick((t) => t + 1);
      } else {
        setWatchlistMsg(data.error || "Gagal menyimpan");
        setWatchlistTick((t) => t + 1);
      }
    } catch (err) {
      setWatchlistMsg(err.message || "Gagal menyimpan");
      setWatchlistTick((t) => t + 1);
    } finally {
      setWatchlistSaving(false);
    }
  }

  const closeTrailer = useCallback(() => {
    trailerRequestIdRef.current += 1;
    setTrailerOpen(false);
    setTrailer(null);
    setTrailerLoading(false);
    setTrailerError("");
  }, []);

  async function handleOpenTrailer() {
    if (!movie?.id) return;

    const requestId = ++trailerRequestIdRef.current;
    setTrailerOpen(true);
    setTrailer(null);
    setTrailerError("");
    setTrailerLoading(true);

    try {
      const response = await fetch(`/api/trailer?id=${movie.id}`, {
        cache: "no-store",
      });
      const data = await response.json();
      if (requestId !== trailerRequestIdRef.current) return;

      if (!response.ok) {
        throw new Error(data.error || "Gagal mengambil trailer");
      }
      setTrailer(data);
    } catch (err) {
      if (requestId !== trailerRequestIdRef.current) return;
      setTrailerError(err.message);
    } finally {
      if (requestId === trailerRequestIdRef.current) {
        setTrailerLoading(false);
      }
    }
  }

  useEffect(() => {
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    if (loading) {
      setDetailsVisible(false);
      fadeTimerRef.current = setTimeout(() => setDetailsMounted(false), FADE_DURATION);
      return () => {
        if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      };
    }

    setDetailsMounted(true);
    let frame2;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => setDetailsVisible(true));
    });
    return () => {
      cancelAnimationFrame(frame1);
      if (frame2) cancelAnimationFrame(frame2);
    };
  }, [loading]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
      rollIdRef.current += 1;
    };
  }, []);

  useLayoutEffect(() => {
    const button = rollButtonRef.current;
    if (!button) return;

    const visualTop = button.getBoundingClientRect().top;
    buttonAnimRef.current?.cancel();
    const layoutTop = button.getBoundingClientRect().top;
    const prevTop = prevButtonTopRef.current;
    prevButtonTopRef.current = layoutTop;

    const startTop =
      prevTop != null && Math.abs(prevTop - layoutTop) >= 1 ? prevTop : visualTop;
    const delta = startTop - layoutTop;
    if (Math.abs(delta) < 1) return;

    buttonAnimRef.current = button.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
      { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }, [detailsMounted, movie]);

  function startRoll(movies, rollId) {
    const start = performance.now();
    let index = 0;

    const step = () => {
      if (rollId !== rollIdRef.current) return;

      setMovie(movies[index % movies.length]);
      index += 1;

      const elapsed = performance.now() - start;
      const remaining = ROLL_DURATION - elapsed;

      if (remaining <= 0) {
        timerRef.current = null;
        setLoading(false);
        return;
      }
      const delay = Math.min(70 + elapsed * 0.12, remaining);
      timerRef.current = setTimeout(step, delay);
    };
    step();
  }

  async function handleRoll() {
    closeTrailer();
    const rollId = ++rollIdRef.current;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setLoading(true);
    setError("");
    setSavedMovieId(null);

    const batchPromise = fetch(`/api/movie?count=${ROLL_BATCH_SIZE}`, {
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error("Gagal mengambil film");
      }
      const data = await response.json();
      const movies = Array.isArray(data.movies) ? data.movies : [data];
      if (movies.length === 0) {
        throw new Error("Tidak ada film ditemukan");
      }
      return movies;
    });

    batchPromise.catch((err) => {
      if (rollId !== rollIdRef.current) return;
      setError(err.message);
      setLoading(false);
    });

    if (view === "landing") {
      batchRef.current = batchPromise;
      return;
    }

    try {
      const movies = await batchPromise;
      if (rollId !== rollIdRef.current) return;
      startRoll(movies, rollId);
    } catch (err) {
      if (rollId !== rollIdRef.current) return;
      setError(err.message);
      setLoading(false);
    }

    setWatchlistMsg("");
    setWatchlistVisible(false);
  }

  async function handleMerged() {
    if (view !== "landing" || !loading) return;

    const rollId = rollIdRef.current;
    setView("result");

    try {
      const movies = await batchRef.current;
      if (rollId !== rollIdRef.current) return;
      startRoll(movies, rollId);
    } catch (err) {
      if (rollId !== rollIdRef.current) return;
      setError(err.message);
      setLoading(false);
    }
  }

  const detailsStyle = {
    opacity: detailsVisible ? 1 : 0,
    transition: `opacity ${FADE_DURATION}ms ease`,
  };

  return (
    <>
    <style>{scaleCSS}</style>

    <main className={`${sans.className} flex h-dvh w-full flex-col items-center overflow-hidden text-[#f8dcda]`} style={{ background }}>
      {/* HEADER */}
      <header className="mt-[1.7rem] flex h-[3.3rem] w-full shrink-0 items-center justify-between px-[4.75rem]">
        <div className="flex items-center gap-3">
          <TypewriterTitle />
        </div>

        {user ? (
            <div ref={profileRef}>
              <button
                type="button"
                aria-label="Buka menu profil"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((v) => !v)}
                className="flex h-[3.8rem] w-[3.8rem] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/20"
              >
                <Icon className="h-[1.8rem] w-[1.8rem]">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="10" r="3" />
                  <path d="M6.5 19c1-2.5 3-3.5 5.5-3.5s4.5 1 5.5 3.5" />
                </Icon>
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="fixed right-[4.75rem] top-[6.2rem] z-50 min-w-[14rem] overflow-hidden rounded-[1rem] border border-white/15 bg-[#2a0a0c]/95 py-2 shadow-lg backdrop-blur-sm"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/profile-watchlist");
                    }}
                    className="flex w-full cursor-pointer items-center px-5 py-3 text-left text-[1.2rem] font-medium text-[#f8dcda] hover:bg-white/10"
                  >
                    Profile & Watchlist
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { setProfileOpen(false); handleLogout(); }}
                    className="flex w-full cursor-pointer items-center px-5 py-3 text-left text-[1.2rem] font-medium text-[#f8dcda] hover:bg-white/10"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={() => router.push("/login?next=/")} className="flex h-[3.3rem] items-center gap-3 rounded-full border border-white/15 bg-black/20 pl-6 pr-[1.4rem] text-[1.15rem] font-medium">
              <Icon className="h-[1.4rem] w-[1.4rem]"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" /><path d="M6.5 19c1-2.5 3-3.5 5.5-3.5s4.5 1 5.5 3.5" /></Icon>
              Login
            </button>
          )
        }
      </header>

      {view === "landing" ? (
        <Landing
          onRoll={handleRoll}
          onMerged={handleMerged}
          error={error}
          rolling={loading}
        />
      ) : (
        <>
          <p className="mt-[8.2rem] shrink-0 text-[1.6rem] font-semibold leading-[2.25rem] text-[#e9bcb9]">You get...</p>

          {/* POSTER */}
          <div className="mt-[2.05rem] w-[24rem] h-[36rem] shrink-0 overflow-hidden rounded-[1.35rem] border border-white/25 bg-gradient-to-b from-[#6a1118] to-[#1d0809]">
            {movie?.poster_path && (
              <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} alt={movie.title} className="h-full w-full object-cover"/>
            )}
          </div>

          {/* JUDUL FILM */}
          {detailsMounted && (
            <h2 className={`${serif.className} mt-[2.2rem] w-full shrink-0 px-[2rem] text-center text-[4.4rem] leading-[4.5rem] text-third line-clamp-1`} style={detailsStyle}>{movie?.title || null}</h2>
          )}

          {/* RATING */}
          {detailsMounted && (
            <div className="mt-[0.95rem] flex h-[2.2rem] shrink-0 items-center text-[1.05rem] font-medium" style={detailsStyle}>
              <span className="flex h-full items-center gap-2 rounded-full border border-white/10 bg-white/10 px-[0.8rem]">
                <span className="text-[1.2rem] text-yellow-400">★</span>
                {movie?.vote_average != null ? movie.vote_average.toFixed(1) : "-"}
              </span>

              {/* TANGGAL */}
              <span className="mx-[1.1rem] text-[#e9bcb9]">
                {movie?.release_date?.slice(0, 4) || "-"}
                {" • "}
                {movie?.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : "-"}
              </span>

              {/* GENRE */}
              <div className="flex h-full gap-[0.4rem]">
                {movie?.genres?.slice(0, 2).map((genre) => (
                  <span key={genre.id} className="flex items-center rounded-full border border-white/10 bg-white/10 px-[0.8rem]">
                    {genre.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* DESKRIPSI */}
          {detailsMounted && (
            <p className="mt-[0.85rem] w-full max-w-[60rem] shrink-0 px-[2rem] text-center text-[1.2rem] leading-[1.8rem] text-[#e9bcb9] line-clamp-3" style={detailsStyle}>
              {movie?.overview}
            </p>
          )}

          {/* TOMBOL TRAILER & WATCHLIST */}
          {detailsMounted && (
            <div className="mt-[1.1rem] flex shrink-0 gap-3 text-[1.3rem] font-semibold" style={detailsStyle}>
              <div className="flex gap-3 text-[1.3rem] font-semibold">
                <button type="button" onClick={handleOpenTrailer} className="flex h-[3.3rem] w-[15rem] cursor-pointer items-center justify-center gap-3 rounded-full border border-white/15 bg-white/10">
                  <Icon>
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M10 8.5v7l5.5-3.5z" fill="currentColor" />
                  </Icon>
                  Watch Trailer
                </button>
                
                <button type="button" onClick={handleSaveWatchlist} disabled={watchlistSaving} className="flex h-[3.3rem] w-[17.6rem] shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full border border-white/15 bg-black/20 disabled:cursor-wait disabled:opacity-70">
                  {watchlistSaving ? (
                    <Icon className="h-6 w-6 animate-spin">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </Icon>
                    ) : (
                    <Icon className={`h-6 w-6 ${savedMovieId === movie?.id && movie?.id != null ? "text-white" : ""}`}>
                      {savedMovieId === movie?.id && movie?.id != null ? (
                        <path fill="currentColor" stroke="none" d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4z" />
                      ) : (
                        <path d="M13 4H6v17l6-4 6 4V11M18 2v6M15 5h6" />
                      )}
                    </Icon>
                    )
                  }
                  Save to Watchlist 
                </button>
              </div>
            </div>
          )}

          <button ref={rollButtonRef} onClick={handleRoll} disabled={loading} className="mt-[2.8rem] flex h-[4.6rem] w-[13.6rem] shrink-0 cursor-pointer items-center justify-center gap-3 rounded-[1rem] bg-third text-[1.3rem] font-semibold text-[#2a0a0c] shadow-lg transition-colors duration-200 hover:bg-primary hover:text-third disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-third disabled:hover:text-[#2a0a0c]">
            <Icon>
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" strokeWidth="3" />
            </Icon>
            {loading ? "Rolling..." : "Lets Roll!"}
          </button>
          {error && <p className="text-red-400">{error}</p>}
        </>
      )}
    </main>
    {trailerOpen && (
      <TrailerModal title={movie?.title} trailer={trailer} loading={trailerLoading} error={trailerError} onClose={closeTrailer} />
    )}

    {/* Notifikasi Watchlist */}
    {watchlistMsg && (
    <div className="fixed left-1/2 top-[2rem] z-[60] -translate-x-1/2">
        <div className={`toast-notif rounded-full border border-white/15 bg-[#2a0a0c]/95 px-6 py-3 text-[1.1rem] font-medium text-[#f8dcda] shadow-lg backdrop-blur-sm ${watchlistVisible ? "toast-notif-in" : "toast-notif-out"}`}>
          {watchlistMsg}
        </div>
    </div>
    )}
    </>
  );
}
