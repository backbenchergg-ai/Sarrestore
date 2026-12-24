"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CommentDTO } from "@/lib/types";
import { formatDate } from "@/lib/format";

type Me = { id: string; name: string } | null;

export default function CommentSection({ productId }: { productId: string }) {
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [user, setUser] = useState<Me>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch(`/api/products/${productId}/comments`).then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ])
      .then(([c, m]) => {
        setComments(c.comments ?? []);
        setUser(m.user ?? null);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [productId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/products/${productId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.status === 401) {
        router.push(`/login?next=/products/${productId}`);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post comment");
      setComments((prev) => [data.comment, ...prev]);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post comment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 border-t border-line pt-8">
      <h2 className="text-lg font-medium text-heading">
        Reviews &amp; Comments{" "}
        <span className="text-sm font-normal text-faint">({comments.length})</span>
      </h2>

      {user ? (
        <form onSubmit={submit} className="mt-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Share your drape story, styling tip or question..."
            className="glass w-full resize-none rounded-2xl px-4 py-3 text-sm text-fg placeholder-faint outline-none"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-faint">Posting as {user.name}</span>
            <button
              type="submit"
              disabled={busy || text.trim().length === 0}
              className="btn-neon rounded-full px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-40"
            >
              {busy ? "Posting..." : "Post"}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-neg">{error}</p>}
        </form>
      ) : (
        <p className="glass mt-4 rounded-2xl px-5 py-4 text-sm text-muted">
         {" "}
          <button
            onClick={() => router.push(`/login?next=/products/${productId}`)}
            className="text-accent underline-offset-2 hover:underline"
          >
            Sign in
          </button>{" "}
          to join the conversation.
        </p>
      )}

      {loaded && comments.length === 0 && (
        <p className="mt-6 text-sm text-faint">
          No comments yet — be the first to review this drape.
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {comments.map((c) => (
          <li key={c.id} className="glass rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-sm font-semibold text-accent">
                {c.userName.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-medium text-fg">{c.userName}</p>
                <p className="text-xs text-faint">{formatDate(c.createdAt)}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-soft">{c.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
