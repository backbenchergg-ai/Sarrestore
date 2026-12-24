import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set([
  "z-cdn.chatglm.cn",
  "images.unsplash.com",
  "cdn.pixabay.com",
  "images.pexels.com",
]);

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url");
  if (!raw) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return new NextResponse("Invalid url", { status: 400 });
  }

  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return new NextResponse("Host not allowed", { status: 403 });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SARREBot/1.0)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok || !upstream.body) {
      return new NextResponse("Upstream fetch failed", { status: 502 });
    }
    const type = upstream.headers.get("content-type") ?? "image/jpeg";
    if (!type.startsWith("image/")) {
      return new NextResponse("Not an image", { status: 415 });
    }

    const res = new NextResponse(upstream.body, { status: 200 });
    res.headers.set("Content-Type", type);
    res.headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    return res;
  } catch {
    return new NextResponse("Image fetch failed", { status: 502 });
  }
}
