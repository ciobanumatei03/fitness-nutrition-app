"use client";

import { IoLogOutOutline } from "react-icons/io5";
import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-md hover:bg-red-600 transition-all cursor-pointer"
    >
      <IoLogOutOutline size={20} />
      Exit Setup
    </button>
  );
}
