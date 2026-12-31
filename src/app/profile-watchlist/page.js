"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import EditProfileModal from "./edit-profile-modal";
import DeleteWatchlistModal from "./delete-watchlist-modal";

const sans = Instrument_Sans({ subsets: ["latin"] });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400" });

// 1rem = 16px pada lebar desain (1544px), mengecil mengikuti layar
const scaleCSS = `
  html { font-size: clamp(12px, calc(100vw / 96.5), 16px); }
  html, body { margin: 0; overflow-x: hidden; overflow-y: auto; }
`;

const background = `
  radial-gradient(ellipse 36% 44% at 72% 21%, rgba(106, 17, 24, 0.95), transparent 100%),
  radial-gradient(ellipse 34% 40% at 30% 74%, rgba(92, 14, 22, 0.95), transparent 100%),
  linear-gradient(135deg, #170a09 0%, #330609 25%, #48090e 50%, #33070a 75%, #180a09 100%)
`;

const roundButton =
  "flex h-[3.3rem] w-[3.3rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/20 transition-colors hover:bg-white/10";

function Icon({ children, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

function MovieRow({ movie, divided, deleting, onDelete, marking, onMarkWatched, watched }) {
  return (
    <li className={`-mx-[1.2rem] flex items-center gap-[1.9rem] px-[1.2rem] py-[1.9rem] transition-colors duration-300 ${divided ? "rounded-[1.2rem] border-t border-white/20" : ""} ${watched ? "watchlist-watched-out bg-green-900/10" : ""}`}>
      {/* POSTER */}
      <div
        role="img"
        aria-label={`Poster ${movie.title}`}
        className="h-[12.75rem] w-[8.5rem] shrink-0 rounded-[0.85rem] border border-white/20 shadow-lg"
        style={{ background: movie.poster ? `url("${movie.poster}") center / cover` : "linear-gradient(to bottom, #6a1118, #1d0809)" }}
      />

      <div className="min-w-0 flex-1">
        {/* JUDUL FILM */}
        <h2 className={`${serif.className} m-0 text-[2.75rem] font-normal leading-[3rem] text-white`}>{movie.title}</h2>

        {/* DIRECTOR */}
        <p className="mt-[0.3rem] text-[1.05rem] text-[#e9bcb9]">{movie.director}</p>

        {/* GENRE DAN DURASI FILM */}
        <div className="mt-[0.7rem] flex flex-wrap items-center gap-[0.35rem] text-[0.9rem] font-medium">
          {movie.genres.map((genre) => (
            <span key={genre} className="flex h-[1.95rem] items-center rounded-full border border-white/10 bg-white/10 px-[0.65rem]">
              {genre}
            </span>
          ))}
          <span className="ml-[0.3rem] text-[#e9bcb9]">{movie.runtime}</span>
        </div>

        {/* RATING DAN TAHUN RILIS */}
        <div className="mt-[0.7rem] flex items-center gap-[0.4rem] text-[0.9rem] font-semibold">
          <span className="text-yellow-400">★</span>
          <span>{movie.rating}</span>
          <span className="ml-[0.25rem] text-[#e9bcb9]">• {movie.year}</span>
        </div>
      </div>

      {/* TOMBOL - TOMBOL */}
      <div className="flex shrink-0 flex-col gap-[0.7rem]">
        {onMarkWatched && (
          <button
            type="button"
            aria-label={`Tandai ${movie.title} sudah ditonton`}
            onClick={onMarkWatched}
            disabled={marking || deleting || watched}
            className={`${roundButton} disabled:cursor-wait disabled:opacity-50 ${watched ? "border-green-400/40 bg-green-900/30 text-green-300" : ""}`}
          >
            {marking ? (
              <Icon className="h-5 w-5 animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </Icon>
            ) : watched ? (
              <Icon className="h-5 w-5">
                <path d="M20 6 9 17l-5-5" />
              </Icon>
            ) : (
              <Icon>
                <path d="M4 6h12M4 11h12M4 16h6M13 17l3 3 5-6" />
              </Icon>
            )}
          </button>
        )}
        {onDelete && (
          <button type="button" aria-label={`Hapus ${movie.title} dari watchlist`} onClick={onDelete} disabled={deleting || marking || watched} className={`${roundButton} disabled:cursor-wait disabled:opacity-50`}>
            <Icon>
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
            </Icon>
          </button>
        )}
      </div>
    </li>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [watchlistItems, setWatchlistItems] = useState([]);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadingWatchlist, setLoadingWatchlist] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [markingId, setMarkingId] = useState(null);
  const [watchedId, setWatchedId] = useState(null);
  const [activeTab, setActiveTab] = useState("watchlist");

  useEffect(() => {
    let cancelled = false;
    setLoadingWatchlist(true);
    fetch(`/api/watchlist?status=${activeTab}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setWatchlistItems(d.items ?? []);
        if (activeTab === "watchlist") setWatchlistCount((d.items ?? []).length);
      })
      .catch(() => {
        if (cancelled) return;
        setWatchlistItems([]);
        if (activeTab === "watchlist") setWatchlistCount(0);
      })
      .finally(() => {
        if (!cancelled) setLoadingWatchlist(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, []);

  async function handleDeleteWatchlist() {
    if (!deleteTarget) return;
    const movieId = deleteTarget.id;
    setDeletingId(movieId);
    try {
      const response = await fetch(`/api/watchlist?movieId=${movieId}`, {
        method: "DELETE",
      });

      if (!response.ok) return;
      setWatchlistItems((items) => items.filter((m) => m.id !== movieId));
      if (activeTab === "watchlist") setWatchlistCount((c) => Math.max(0, c - 1));
      setDeleteTarget(null);
    } finally {
      setDeletingId(null);
    }
  }
  
  async function handleMarkWatched(movieId) {
    setMarkingId(movieId);
    try {
      const response = await fetch("/api/watchlist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, status: "watched" }),
      });

      if (!response.ok) return;
      setMarkingId(null);
      setWatchedId(movieId);
      setTimeout(() => {
        setWatchlistItems((items) => items.filter((m) => m.id !== movieId));
        setWatchlistCount((c) => Math.max(0, c - 1));
        setWatchedId((current) => (current === movieId ? null : current));
      }, 420);
    } finally {
      setMarkingId((current) => (current === movieId ? null : current));
    }
  }

  return (
    <>
      <style>{scaleCSS}</style>

      <main className={`${sans.className} flex min-h-dvh w-full flex-col text-[#f8dcda]`} style={{ background }}>
        {/* HEADER */}
        <header className="flex w-full items-center justify-between px-[4.5rem] pt-[1.4rem]">
          <div className="flex items-center gap-[1.25rem]">
            <Link href="/" aria-label="Kembali ke beranda" className={roundButton}>
              <Icon>
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </Icon>
            </Link>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[53.5rem] px-[1.2rem]">
          {/* PROFIL */}
          <section className="flex flex-wrap items-center justify-between gap-4 border-b border-white/20 pb-[2rem] pt-[2.8rem]">
            <div>
              <h1 className={`${serif.className} m-0 text-[3.8rem] font-normal leading-[3.8rem] text-white`}>{user?.username || "Profile"}</h1>
              <p className="mt-[0.7rem] text-[1.05rem] text-[#e9bcb9]">{user?.email || "-"}</p>
            </div>

            <div className="flex items-center gap-[0.7rem]">
              <span className="flex h-[1.95rem] items-center gap-2 rounded-full border border-white/15 bg-white/10 px-[1.35rem] text-[0.9rem] font-medium">
                <Icon className="h-[0.85rem] w-[0.85rem] text-[#ff9d96]">
                  <path fill="currentColor" d="M7 4h10v16l-5-4-5 4z" />
                </Icon>
                {watchlistCount} Watchlist
              </span>
              <button type="button" aria-label="Edit profil" onClick={() => setEditOpen(true)} className={roundButton}>
                <Icon>
                  <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />
                </Icon>
              </button>
            </div>
          </section>

          {/* TAB (statis) */}
          <nav className="flex justify-center gap-[1.8rem] pt-[1.9rem] text-[1.15rem] font-semibold">
            <button
              type="button"
              aria-current={activeTab === "watchlist" ? "page" : undefined}
              onClick={() => setActiveTab("watchlist")}
              className={`cursor-pointer border-b-2 px-[0.6rem] pb-[0.8rem] ${activeTab === "watchlist" ? "border-white text-white" : "border-transparent text-[#e9bcb9] hover:text-white"}`}
            >
              Watchlist
            </button>
            <button
              type="button"
              aria-current={activeTab === "watched" ? "page" : undefined}
              onClick={() => setActiveTab("watched")}
              className={`cursor-pointer border-b-2 px-[0.6rem] pb-[0.8rem] ${activeTab === "watched" ? "border-white text-white" : "border-transparent text-[#e9bcb9] hover:text-white"}`}
            >
              Already Watched
            </button>
          </nav>

          {/* DAFTAR FILM */}
          {loadingWatchlist ? (
            <div className="mt-[2.5rem] flex flex-col items-center gap-[0.9rem] text-[#e9bcb9]">
              <Icon className="h-8 w-8 animate-spin">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </Icon>
              <p className="m-0 text-[1.05rem]">{activeTab === "watched" ? "Memuat already watched..." : "Memuat watchlist..."}</p>
            </div>
          ) : watchlistItems.length === 0 ? (
            <p className="mt-[2.5rem] text-center text-[1.05rem] text-[#e9bcb9]">
              {activeTab === "watched" ? "Belum ada film yang sudah ditonton." : "Belum ada film di watchlist."}
            </p>
          ) : (
            <ul className="m-0 mt-[1.9rem] list-none p-0">
              {watchlistItems.map((movie, i) => (
                <MovieRow
                  key={movie.id}
                  movie={movie}
                  divided={i > 0}
                  deleting={deletingId === movie.id}
                  onDelete={activeTab === "watchlist" ? () => setDeleteTarget(movie) : undefined}
                  marking={markingId === movie.id}
                  onMarkWatched={activeTab === "watchlist" ? () => handleMarkWatched(movie.id) : undefined}
                  watched={watchedId === movie.id}
                />
              ))}
            </ul>
          )}
        </div>

        <p className="mt-auto px-4 pb-[1.1rem] pt-[3.7rem] text-center text-[0.9rem] font-medium text-[#e9bcb9]">
          Tandai film yang sudah ditonton untuk memindahkannya ke Already Watched
        </p>
      </main>

      {editOpen && (
        <EditProfileModal user={user} onClose={() => setEditOpen(false)} onSaved={(updated) => setUser(updated)}/>
      )}

      {deleteTarget && (
        <DeleteWatchlistModal
          movie={deleteTarget}
          deleting={deletingId === deleteTarget.id}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteWatchlist}
        />
      )}
    </>
  );
}