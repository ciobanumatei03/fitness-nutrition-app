import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PREFIXES = ["/workouts", "/nutrition", "/settings"];
const PUBLIC_ROUTES = ["/", "/account/create", "/account/create/welcome"];
const PUBLIC_ONLY_ROUTES = ["/account/sign-in"];

export async function middleware(request) {
  const { pathname } = new URL(request.url);

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  const isProtected =
    PROTECTED_PREFIXES.some((r) => pathname.startsWith(r)) ||
    (pathname.startsWith("/account/create/") &&
      pathname !== "/account/create/welcome");

  const isPublicOnly = PUBLIC_ONLY_ROUTES.some((r) => pathname.startsWith(r));

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  });

  if (!token && isProtected) {
    return NextResponse.redirect(new URL("/account/sign-in", request.url));
  }

  if (token && isPublicOnly) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
