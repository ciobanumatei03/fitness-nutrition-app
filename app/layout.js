import "./globals.css";

import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import HeaderWrapper from "@/components/layout/header-wrapper";

export const metadata = {
  manifest: "/manifest.json",
  title: "Fitness & Nutrition App",
  description: "Your personal fitness and nutrition companion",
};

export default async function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <ToastProvider>
          <HeaderWrapper />
          {children}
          <ToastViewport />
        </ToastProvider>
      </body>
    </html>
  );
}
