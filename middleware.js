import { NextResponse } from "next/server";
import { getStepIndex, onBoardingSteps } from "@/lib/onboarding";

export async function middleware(request) {
  const url = request.nextUrl;
  const path = url.pathname;
  const step = path.split("/").pop();

  const response = await fetch(`${url.origin}/api/session`, {
    headers: {
      cookie: request.headers.get("cookie") || "",
    },
  });

  const data = await response.json();
  const { user, status } = data;
  const currentStatus = status === "not-started" ? "goals" : status;

  if (user?.role === "ADMIN") {
    return NextResponse.next();
  }

  if (path === "/") {
    if (!user) return NextResponse.next();
    if (status !== "completed") {
      url.pathname = `/account/create/${currentStatus}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (!path.startsWith("/account/create/")) {
    return NextResponse.next();
  }

  if (!user) {
    if (step === "welcome") return NextResponse.next();
    url.pathname = "/account/create/welcome";
    return NextResponse.redirect(url);
  }

  if (step === "welcome" || status === "completed") {
    return NextResponse.next();
  }

  if (step !== currentStatus) {
    url.pathname = `/account/create/${currentStatus}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/account/create/:step*"],
};
