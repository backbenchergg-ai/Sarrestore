"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not sign in");
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setBusy(false);
    }
  }

  return (
    <div className="glass fade-up rounded-3xl p-8">
      <h1 className="font-display text-3xl text-heading">Welcome back</h1>
      <p className="mt-2 text-sm text-muted">
        Sign in to like sarees, join reviews and track your orders.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="text-sm text-soft">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="glass mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm text-soft">Password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className="glass mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
        </div>

        {error && <p className="text-sm text-neg">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="btn-neon w-full rounded-full py-3 text-sm font-semibold text-white transition disabled:opacity-50"
        >
          {busy ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to SARRE?{" "}
        <Link href="/register" className="text-accent underline-offset-2 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
