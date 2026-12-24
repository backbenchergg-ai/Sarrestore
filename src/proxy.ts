import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "sarre_session";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  let valid = false;
  if (token) {
    try {
      await jwtVerify(
        token,
        new TextEncoder().encode(
          process.env.JWT_SECRET || "dev-secret-change-me"
        )
      );
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", "/orders");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/orders"],
};
