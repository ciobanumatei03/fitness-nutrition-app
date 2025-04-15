import { NextResponse } from "next/server";
import { getStepIndex } from "@/lib/onboarding";

const PROTECTED_PATHS = ["/", "/account/create"];

export async function middleware(request) {
  const url = request.nextUrl;
  const path = url.pathname;

  if (!PROTECTED_PATHS.some((prefix) => path.startsWith(prefix))) {
    return NextResponse.next();
  }

  if (!path.startsWith("/account/create/")) {
    if (path !== "/") {
      return NextResponse.next();
    }
  }

  const response = await fetch(`${url.origin}/api/session`, {
    headers: {
      cookie: request.headers.get("cookie") || "",
    },
  });

  const { user, status } = await response.json();

  if (user?.role === "ADMIN") {
    return NextResponse.next();
  }

  if (path === "/") {
    if (!user) return NextResponse.next();
    if (status !== "completed") {
      const currentStatus = status === "not-started" ? "goals" : status;
      return NextResponse.redirect(
        new URL(`/account/create/${currentStatus}`, url)
      );
    }
    return NextResponse.next();
  }

  const step = path.split("/").pop();

  if (step === "welcome") {
    return NextResponse.next();
  }

  if (!user) {
    return NextResponse.redirect(new URL("/account/create/welcome", url));
  }

  if (status === "completed") {
    return NextResponse.next();
  }

  const currentStatus = status === "not-started" ? "goals" : status;
  const requestedStepIndex = getStepIndex(step);
  const currentStepIndex = getStepIndex(currentStatus);

  if (requestedStepIndex <= currentStepIndex) {
    return NextResponse.next();
  }

  return NextResponse.redirect(
    new URL(`/account/create/${currentStatus}`, url)
  );
}

export const config = {
  matcher: ["/", "/account/create/:step*"],
};
