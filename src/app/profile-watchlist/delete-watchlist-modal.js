"use client";

import { useEffect, useRef } from "react";

function Icon({ children, className = "h-5 w-5" }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            {children}
        </svg>
    );
}

export default function DeleteWatchlistModal({ movie, deleting, onClose, onConfirm }) {
    const closeButtonRef = useRef(null);

    useEffect(() => {
        closeButtonRef.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === "Escape" && !deleting) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose, deleting]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-[2rem] backdrop-blur-sm" onClick={() => !deleting && onClose()}>
            <div role="dialog" aria-modal="true" aria-label="Konfirmasi hapus watchlist" className="w-full max-w-[28rem] overflow-hidden rounded-[1.35rem] border border-white/20 bg-[#1d0809] shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-center justify-between gap-4 border-b border-white/20 px-[1.5rem] py-[1rem]">
                <p className="text-[1.35rem] font-semibold text-[#f8dcda]">Hapus dari Watchlist</p>
                <button ref={closeButtonRef} type="button" onClick={onClose} disabled={deleting} aria-label="Tutup konfirmasi hapus" className="flex h-[2.4rem] w-[2.4rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#f8dcda] hover:bg-white/20 disabled:opacity-50">
                    <Icon><path d="M18 6 6 18M6 6l12 12" /></Icon>
                </button>
                </div>

                <div className="px-[1.5rem] py-[1.4rem]">
                <p className="m-0 text-[1.05rem] leading-[1.7rem] text-[#e9bcb9]">
                    Hapus <span className="font-semibold text-white">{movie?.title}</span> dari watchlist?
                </p>

                <div className="mt-[1.4rem] flex justify-end gap-[0.7rem]">
                    <button type="button" onClick={onClose} disabled={deleting} className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-[1.4rem] py-[0.65rem] text-[0.95rem] font-medium text-[#f8dcda] hover:bg-white/20 disabled:opacity-50">
                    Batal
                    </button>
                    <button type="button" onClick={onConfirm} disabled={deleting} className="cursor-pointer rounded-full border border-red-400/30 bg-red-900/60 px-[1.5rem] py-[0.65rem] text-[0.95rem] font-semibold text-white hover:bg-red-800/70 disabled:opacity-50">
                    {deleting ? "Menghapus..." : "Hapus"}
                    </button>
                </div>
                </div>
            </div>
        </div>
    );
}