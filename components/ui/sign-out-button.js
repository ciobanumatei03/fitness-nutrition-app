"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={async () => await signOut()}
      className="text-md text-[var(--primary)] font-semibold hover:bg-gray-300 px-3 py-1.5 rounded-md transition-all duration-200 cursor-pointer"
    >
      Exit profile setup
    </button>
  );
}
