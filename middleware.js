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
     * - api routes
     */
    "/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

export async function middleware(request) {
  const { pathname } = new URL(request.url);
  const cookieStore = request.cookies;

  // Allow API routes to pass through
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((r) => pathname.startsWith(r));
  const isPublicOnly = PUBLIC_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isOnboarding =
    pathname.startsWith(ONBOARDING_PREFIX) &&
    !pathname.startsWith(ONBOARDING_PREFIX + "welcome");

  // Get the secret from environment variables
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;

  if (!secret) {
    console.error(
      "Missing NEXTAUTH_SECRET or AUTH_SECRET environment variable"
    );
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: secret,
  });

  // Debug logging (remove in production)
  console.log("Middleware - Pathname:", pathname);
  console.log("Middleware - Token exists:", !!token);
  console.log("Middleware - Is protected:", isProtected);

  if (!token && (isProtected || isOnboarding)) {
    console.log("Middleware - Redirecting to sign-in");
    return NextResponse.redirect(new URL("/account/sign-in", request.url));
  }

  if (token && isPublicOnly) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (token && isProtected && !isOnboarding) {
    const profileStatus = cookieStore.get("profileStatus")?.value;

    if (profileStatus !== "COMPLETED") {
      const onboardingStep =
        profileStatus?.toLowerCase().replace("_", "-") || "goals";
      return NextResponse.redirect(
        new URL(`/account/create/${onboardingStep}`, request.url)
      );
    }
  }

  return NextResponse.next();
}
