import { MdOutlineFitnessCenter } from "react-icons/md";
import Link from "next/link";
import Logo from "./logo";
export default function MainHeader() {
  return (
    <header className="w-full bg-white p-4 shadow-md fixed top-0 z-100">
      <nav className="flex items-center justify-between gap-4 mx-10">
        <Logo />
        <ul className="flex items-center gap-7 text-[var(--dark)] font-medium">
          <li>
            <Link
              className="hover:text-[var(--primary)] transition-all duration-200"
              href="/"
            >
              Workouts
            </Link>
          </li>
          <li>
            <Link
              className="hover:text-[var(--primary)] transition-all duration-200"
              href="/"
            >
              Nutrition
            </Link>
          </li>
        </ul>
        <div className="flex items-center gap-4 text-[var(--dark)]">
          <Link
            href="/account/sign-in"
            className="bg-white text-[var(--primary)] font-semibold px-4 py-2 rounded-md border-[var(--primary)] border-1 hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer"
          >
            Login
          </Link>
          <button className="bg-[var(--primary)] text-white font-semibold px-4 py-2 rounded-md border-[var(--primary)] border-1 hover:bg-[var(--primary-dark)] hover:text-white transition-all duration-300 cursor-pointer">
            Sign Up
          </button>
        </div>
      </nav>
    </header>
  );
}
