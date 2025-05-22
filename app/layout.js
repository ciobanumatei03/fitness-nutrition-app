import "./globals.css";
import MainHeader from "@/components/layout/main-header";
import { auth } from "./auth";
import { checkProfileStatus } from "@/lib/profile-guard";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";

export const metadata = {
  title: "Fitness & Nutrition App",
  description: "Your personal fitness and nutrition companion",
};

export default async function RootLayout({ children }) {
  const session = await auth();
  let profileStatus = null;

  if (session?.user) {
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        profileStatus: true,
      },
    });
    profileStatus = user?.profileStatus || null;

    // Verifică starea profilului pentru rutele protejate
    const pathname = (await headers()).get("x-pathname") || "/";
    if (pathname !== "/" && !pathname.startsWith("/account/sign-in")) {
      await checkProfileStatus(pathname);
    }
  }

  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <ToastProvider>
          <MainHeader session={session} profileStatus={profileStatus} />
          {children}
          <ToastViewport />
        </ToastProvider>
      </body>
    </html>
  );
}
