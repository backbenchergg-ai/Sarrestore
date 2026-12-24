"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LikeButton({
  productId,
  initialLiked,
  initialLikes,
}: {
  productId: string;
  initialLiked: boolean;
  initialLikes: number;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setLiked(!liked);
    setLikes(likes + (liked ? -1 : 1));
    try {
      const res = await fetch(`/api/products/${productId}/like`, {
        method: "POST",
      });
      if (res.status === 401) {
        router.push(`/login?next=/products/${productId}`);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setLiked(data.liked);
        setLikes(data.likes);
      } else {
        setLiked(liked);
        setLikes(likes);
      }
    } catch {
      setLiked(liked);
      setLikes(likes);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`btn-ghost flex items-center gap-2 rounded-full px-5 py-3 text-sm transition ${
        liked ? "border-violet-400/60 text-accent" : "text-soft"
      }`}
      aria-pressed={liked}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M12 20.5c-5.5-3.6-8.5-6.8-8.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 3.5c0 3.2-3 6.4-8.5 10Z" />
      </svg>
      {liked ? "Liked" : "Like"} · {likes}
    </button>
  );
}
