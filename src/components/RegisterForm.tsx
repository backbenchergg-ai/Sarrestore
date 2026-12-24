"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, mobile, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create account");
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
      setBusy(false);
    }
  }

  return (
    <div className="glass fade-up rounded-3xl p-8">
      <h1 className="font-display text-3xl text-heading">Join SARRE</h1>
      <p className="mt-2 text-sm text-muted">
        Create an account to save favourites, review drapes and check out
        faster.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="text-sm text-soft">Full name</label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aishwarya Rao"
            className="glass mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
        </div>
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
          <label htmlFor="mobile" className="text-sm text-soft">Mobile number</label>
          <input
            id="mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="10-digit mobile number"
            pattern="[0-9+\-\s]{10,15}"
            title="Enter a valid mobile number (at least 10 digits)"
            className="glass mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm text-soft">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="glass mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
        </div>

        {error && <p className="text-sm text-neg">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="btn-neon w-full rounded-full py-3 text-sm font-semibold text-white transition disabled:opacity-50"
        >
          {busy ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-accent underline-offset-2 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
