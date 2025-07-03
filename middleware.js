import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PREFIXES = ["/workouts", "/nutrition", "/settings"];
const PUBLIC_ROUTES = ["/", "/account/create", "/account/create/welcome"];
const PUBLIC_ONLY_ROUTES = ["/account/sign-in"];
const ONBOARDING_PREFIX = "/account/create/";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

export async function middleware(request) {
  const { pathname } = new URL(request.url);

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((r) => pathname.startsWith(r));

  const isPublicOnly = PUBLIC_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isOnboarding =
    pathname.startsWith(ONBOARDING_PREFIX) &&
    !pathname.startsWith(ONBOARDING_PREFIX + "welcome");

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    cookieName:
      process.env.NODE_ENV === "production"
        ? "__Secure-authjs.session-token"
        : "authjs.session-token",
  });

  if (!token && (isProtected || isOnboarding)) {
    return NextResponse.redirect(new URL("/account/sign-in", request.url));
  }

  if (token && isPublicOnly) {
    console.log("redirectare middleware la home");
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (token && isProtected && !isOnboarding) {
    const profileStatus = token?.profileStatus;

    if (profileStatus !== "COMPLETED") {
      const onboardingStep = profileStatus.toLowerCase().replace("_", "-");

      return NextResponse.redirect(
        new URL(`/account/create/${onboardingStep}`, request.url)
      );
    }
  }

  return NextResponse.next();
}
