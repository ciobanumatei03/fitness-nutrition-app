import Link from "next/link";
import Logo from "./logo";
import { signOut } from "@/app/auth";
import NavLink from "./nav-link";
import prisma from "@/lib/prisma";
import SignOutButton from "@/components/ui/sign-out-button";
export default async function MainHeader({ session, profileStatus }) {
  const isLoggedIn = !!session?.user;

  return (
    <header className="w-full header-gradient px-4 md:px-6 py-2 fixed top-0 z-200 text-center">
      <div className="w-full mx-auto p-0 box-border sm:w-[90%] md:w-[80%] lg:w-[70%] xl:w-[60%]">
        <nav className="flex items-center justify-between gap-2 md:gap-4 mx-2 md:mx-10">
          <Logo />
          {isLoggedIn && profileStatus === "COMPLETED" ? (
            <div className="flex items-center gap-2 md:gap-4">
              <span className="font-medium text-xs md:text-sm text-gray-700 border-r border-gray-300 pr-2 md:pr-4 hidden sm:inline">
                Salut,{" "}
                <Link
                  href="/settings"
                  className="hover:text-amber-500 text-blue-500 font-semibold"
                >
                  {session.user.firstName}
                </Link>
              </span>
              <form
                action={async () => {
                  "use server";
                  await signOut();
                }}
              >
                <button
                  type="submit"
                  className="text-xs md:text-sm text-gray-700 hover:text-red-500 border px-2 md:px-3 py-1 rounded-md border-gray-200 hover:border-red-400 transition-all duration-200 cursor-pointer"
                >
                  Sign Out
                </button>
              </form>
            </div>
          ) : !isLoggedIn ? (
            <div className="flex items-center gap-2 md:gap-3">
              <Link
                href="/account/sign-in"
                className="text-sm md:text-sm text-[var(--primary)] font-semibold hover:bg-gray-300 px-2 md:px-3 py-1 md:py-1.5 rounded-md transition-all duration-200"
              >
                Login
              </Link>
              <Link
                href="/account/create"
                className="text-sm md:text-sm bg-[var(--primary)] text-white px-3 md:px-4 py-1 md:py-1.5 rounded-md hover:bg-[var(--primary-dark)] transition"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <SignOutButton />
          )}
        </nav>
      </div>
      {isLoggedIn && profileStatus === "COMPLETED" && (
        <div className="w-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] shadow-inner fixed top-[80px] z-50 left-0">
          <nav className="flex items-center justify-center gap-2 md:gap-12 overflow-x-auto">
            <NavLink href="/">
              <span className="md:text-base">Home</span>
            </NavLink>
            <NavLink href="/nutrition">Nutrition</NavLink>
            <NavLink href="/workouts">Workouts</NavLink>
            <NavLink href="/settings">Settings</NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
