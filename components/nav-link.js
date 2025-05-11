"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }) {
  const path = usePathname();

  return (
    <Link
      href={href}
      className={`${
        path === href ? "active" : ""
      } text-white hover:bg-[var(--primary)] py-3 px-6 rounded-md hover:text-[var(--secondary)] font-semibold flex items-center`}
    >
      {children}
    </Link>
  );
}
