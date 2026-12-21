import { NextResponse, type NextRequest } from "next/server";
import { sessionCookieName, verifySessionToken } from "@/lib/session-token";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value;
  if (verifySessionToken(token)) return NextResponse.next();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  const response = NextResponse.redirect(loginUrl);
  if (token) response.cookies.delete(sessionCookieName);
  return response;
}

export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*"],
};
