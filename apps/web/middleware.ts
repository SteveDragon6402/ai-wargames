import { NextResponse, type NextRequest } from "next/server";
import { appUrlFromRequest } from "@/lib/app-url";

const SESSION_COOKIE = "sejour_session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname === "/" ||
    pathname === "/join" ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/api/invite/") ||
    pathname.startsWith("/sejour/") ||
    pathname.startsWith("/epicerie/") ||
    pathname.startsWith("/georgia/") ||
    pathname.startsWith("/deutsch/") ||
    pathname.startsWith("/espanol/") ||
    pathname.startsWith("/aufenthalt/")
  ) {
    return NextResponse.next();
  }

  const sessionToken = req.cookies.get(SESSION_COOKIE)?.value ?? "";
  if (sessionToken.length >= 16) {
    return NextResponse.next();
  }

  // Allow direct access to immersion routes in local development if needed,
  // while protecting /home, /course/*, and /admin/* so login flow always works cleanly.
  if (
    process.env.NODE_ENV === "development" &&
    (pathname === "/sejour" ||
      pathname === "/epicerie" ||
      pathname === "/georgia" ||
      pathname === "/deutsch" ||
      pathname === "/espanol" ||
      pathname.startsWith("/espanol/") ||
      pathname === "/aufenthalt" ||
      pathname.startsWith("/aufenthalt/") ||
      pathname.startsWith("/api/sejour") ||
      pathname.startsWith("/api/georgia") ||
      pathname.startsWith("/api/epicerie") ||
      pathname.startsWith("/api/deutsch") ||
      pathname.startsWith("/api/stay") ||
      pathname.startsWith("/api/save") ||
      pathname.startsWith("/api/track"))
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const url = appUrlFromRequest(req, "/");
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
