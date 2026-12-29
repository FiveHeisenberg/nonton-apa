"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginInner() {
    const router = useRouter();
    const next = useSearchParams().get("next") || "/";
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError(""); setLoading(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Login gagal");
            router.push(next);
            router.refresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
    <main className="flex min-h-dvh items-center justify-center bg-[#1a0a0a] px-6 text-[#f8dcda]">
      <form onSubmit={handleSubmit} className="w-full max-w-[28rem] rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-3xl font-semibold">Login</h1>
        <p className="mt-2 text-sm text-[#e9bcb9]">Masuk untuk menyimpan watchlist.</p>
        <label className="mt-6 block text-sm">Username</label>
        <input className="mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 outline-none" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        <label className="mt-4 block text-sm">Password</label>
        <input type="password" className="mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 outline-none" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-[#f8dcda] py-3 font-semibold text-[#2a0a0c] disabled:opacity-50">{loading ? "Masuk..." : "Masuk"}</button>
        <p className="mt-4 text-center text-sm text-[#e9bcb9]">Belum punya akun? <Link href={`/register?next=${encodeURIComponent(next)}`} className="underline">Daftar</Link></p>
      </form>
    </main>
  );
}

export default function LoginPage() {
    return <Suspense><LoginInner/> </Suspense>
}