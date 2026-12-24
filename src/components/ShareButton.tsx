"use client";

import { useState } from "react";

export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      throw new Error("no-share");
    } catch (err) {
      if (err instanceof Error && err.message === "no-share") {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard unavailable */
        }
      }
    }
  }

  return (
    <button
      onClick={share}
      className="btn-ghost flex items-center gap-2 rounded-full px-5 py-3 text-sm text-soft transition"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="17" cy="6" r="2.5" />
        <circle cx="17" cy="18" r="2.5" />
        <path d="M8.3 10.8 14.7 7.2M8.3 13.2l6.4 3.6" />
      </svg>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
