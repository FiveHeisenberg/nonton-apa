"use client";

import { useEffect, useRef } from "react";

function Icon({ children, className = "h-6 w-6"}) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            {children}
        </svg>
    );
}

export default function TrailerModal({ title, trailer, loading, error, onClose }) {
    const closeButtonRef = useRef(null);

    useEffect(() => {
        closeButtonRef.current?.focus();

        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-[2rem] backdrop-blur-sm" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label={title ? `Trailer ${title}` : "Trailer"} className="w-full max-w-[64rem] overflow-hidden rounded-[1.35rem] border border-white/20 bg-[#1d0809] shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-center justify-between gap-4 border-b border-white/20 px-[1.5rem] py-[1rem]">
                    <p className="truncate text-[1.2rem] font-semibold text-[#f8dcda]">
                        {title ? `Trailer • ${title}` : "Trailer"}
                    </p>
                    <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Tutup trailer" className="flex h-[2.4rem] w-[2.4rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#f8dcda] hover:bg-white/20">
                        <Icon>
                            <path d="M18 6 6 18M6 6l12 12"/>
                        </Icon>
                    </button>
                </div>

                <div className="relative aspect-video w-full bg-black">
                    {loading && (
                        <div className="absolute inset-0 flex items-center justify-center text-[1.2rem] text-[#e9bcb9]">
                            Memuat trailer...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="absolute inset-0 flex items-center justify-center px-[2rem] text-center text-[1.2rem] text-red-300">
                            {error}
                        </div>
                    )}

                    {!loading && trailer?.embedUrl && (
                        <iframe src={trailer.embedUrl} title={trailer.name || `Trailer ${title || ""}`} className="h-full w-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                    )}
                </div>
            </div>
        </div>
    );
}