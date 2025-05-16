import "./globals.css";
import MainHeader from "@/components/layout/main-header";
import { auth } from "./auth";

export const metadata = {
  title: "Fitness & Nutrition App",
  description: "Your personal fitness and nutrition companion",
};

export default async function RootLayout({ children }) {
  let profileStatus = null;
  const session = await auth();
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        profileStatus: true,
      },
    });
    profileStatus = user?.profileStatus || null;
  }

  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <MainHeader session={session} profileStatus={profileStatus} />
        {children}
      </body>
    </html>
  );
}
