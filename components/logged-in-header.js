"use client";
import Link from "next/link";
import { IoLogOutOutline } from "react-icons/io5";
import { signOut } from "next-auth/react";

export default function LoggedInHeader() {
  return (
    <header className="w-full bg-[var(--dark)] p-5 shadow-md flex justify-between items-center">
      <h1 className="text-2xl font-bold text-[var(--primary)]">
        FitLife Dashboard
      </h1>
      <nav className="flex items-center gap-6">
        <Link href="/dashboard" className="hover:text-[var(--primary)]">
          Home
        </Link>
        <Link href="/workouts" className="hover:text-[var(--primary)]">
          Workouts
        </Link>
        <Link href="/nutrition" className="hover:text-[var(--primary)]">
          Nutrition
        </Link>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 bg-[var(--danger)] text-white px-4 py-2 rounded-lg shadow-md hover:bg-red-700 transition-all"
        >
          <IoLogOutOutline size={20} />
          Sign Out
        </button>
      </nav>
    </header>
  );
}
