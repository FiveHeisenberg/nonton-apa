"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function RegisterInner() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Register gagal");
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
        <h1 className="text-3xl font-semibold">Daftar</h1>
        <label className="mt-6 block text-sm">Username</label>
        <input className="mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 outline-none" value={form.username} onChange={(e) => set("username", e.target.value)} autoComplete="username" />
        <label className="mt-4 block text-sm">Email</label>
        <input type="email" className="mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 outline-none" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
        <label className="mt-4 block text-sm">Password</label>
        <input type="password" className="mt-2 w-full rounded-lg border border-white/15 bg-black/20 px-4 py-3 outline-none" value={form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" />
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-[#f8dcda] py-3 font-semibold text-[#2a0a0c] disabled:opacity-50">{loading ? "Mendaftar..." : "Daftar"}</button>
        <p className="mt-4 text-center text-sm text-[#e9bcb9]">Sudah punya akun? <Link href={`/login?next=${encodeURIComponent(next)}`} className="underline">Login</Link></p>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense><RegisterInner /></Suspense>;
}