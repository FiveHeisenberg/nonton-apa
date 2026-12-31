"use client";

import { useEffect, useRef, useState } from "react";

function Icon({ children, className = "h-5 w-5" }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            {children}
        </svg>
    );
}

export default function EditProfileModal({ user, onClose, onSaved }) {
    const closeButtonRef = useRef(null);
    const [username, setUsername] = useState(user?.username || "");
    const [email, setEmail] = useState(user?.email || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        closeButtonRef.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === "Escape" && !saving) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose, saving]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        if (password !== confirmPassword) {
            setError("Konfirmasi password tidak cocok");
            return;
        }

        setSaving(true);
        try {
            const response = await fetch("/api/auth/me", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, ...(password ? { password } : {})}),
            });

            const data = await response.json();
            if (!response.ok) {
                setError(data.error || "Gagal memperbarui profil" );
                return;
            }
            onSaved?.(data.user);
            onClose();
        } catch {
            setError("Koneksi gagal");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-[2rem] backdrop-blur-sm" onClick={() => !saving && onClose()}>
            <div role="dialog" aria-modal="true" aria-label="Edit profil" className="w-full max-w-[30rem] overflow-hidden rounded-[1.35rem] border border-white/20 bg-[#1d0809] shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-center justify-between gap-4 border-b border-white/20 px-[1.5rem] py-[1rem]">
                    <p className="text-[1.35rem] font-semibold text-[#f8dcda]">Edit Profile</p>
                    <button ref={closeButtonRef} type="button" onClick={onClose} disabled={saving} aria-label="Tutup edit profil" className="flex h-[2.4rem] w-[2.4rem] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#f8dcda] hover:bg-white/20 disabled:opacity-50">
                        <Icon><path d="M18 6 6 18M6 6l12 12"/></Icon>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-[1rem] px-[1.5rem] py-[1.4rem]">
                    <label className="flex flex-col gap-[0.4rem] text-[0.95rem] text-[#e9bcb9]">
                        Username
                        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} className="rounded-[0.7rem] border border-white/20 bg-black/25 px-[0.9rem] py-[0.7rem] text-[1.05rem] text-white outline-none focus:border-white/50"/>
                    </label>

                    <label className="flex flex-col gap-[0.4rem] text-[0.95rem] text-[#e9bcb9]">
                        Email
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-[0.7rem] border border-white/20 bg-black/25 px-[0.9rem] py-[0.7rem] text-[1.05rem] text-white outline-none focus:border-white/50"/>
                    </label>

                    <label className="flex flex-col gap-[0.4rem] text-[0.95rem] text-[#e9bcb9]">
                        Password Baru (opsional)
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} placeholder="Kosongkan jika tidak diubah" className="rounded-[0.7rem] border border-white/20 bg-black/25 px-[0.9rem] py-[0.7rem] text-[1.05rem] text-white outline-none focus:border-white/50"/>
                    </label>

                    <label className="flex flex-col gap-[0.4rem] text-[0.95rem] text-[#e9bcb9]">
                        Konfirmasi Password Baru
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} placeholder="Ulangi password baru" className="rounded-[0.7rem] border border-white/20 bg-black/25 px-[0.9rem] py-[0.7rem] text-[1.05rem] text-white outline-none focus:border-white/50"/>
                    </label>

                    {error && <p className="mt-0 text-[0.9rem] text-red-300">{error}</p>}

                    <div className="mt-[0.4rem] flex justify-end gap-[0.7rem]">
                        <button type="button" onClick={onClose} disabled={saving} className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-[1.4rem] py-[0.65rem] text-[0.95rem] font-medium text-[#f8dcda] hover:bg-white/20 disabled:opacity-50">
                            Batal
                        </button>
                        <button type="submit" disabled={saving} className="cursor-pointer rounded-full border border-white/25 bg-[#7a141c] px-[1.5rem] py-[0.65rem] text-[0.95rem] font-medium text-white hover:bg-[#951b24] disabled:opacity-50">
                            {saving ? "Menyimpan..." : "Simpan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}