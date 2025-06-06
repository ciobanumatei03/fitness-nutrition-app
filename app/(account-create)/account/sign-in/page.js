import { loginUser } from "@/lib/actions";
import LoginForm from "@/components/auth/login-form";
import Link from "next/link";

export default function SignIn() {
  return (
    <div className="w-[90%] md:max-w-lg mx-auto p-4 md:p-8 backdrop-blur-xl rounded-3xl shadow-[0_10px_50px_rgba(8,112,184,0.1)] border border-[rgba(255,255,255,0.1)]">
      <div className="text-center mb-6 md:mb-8">
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Welcome Back
        </h1>
        <p className="text-gray-400 mt-2 md:mt-3 text-sm font-light">
          Sign in to continue your fitness journey
        </p>
      </div>
      <LoginForm action={loginUser} />
      <div className="mt-4 md:mt-6 text-center">
        <p className="text-gray-400 text-xs">
          Don&apos;t have an account?{" "}
          <Link
            href="/account/create"
            className="text-[var(--secondary)] hover:text-[var(--secondary-dark)] transition-colors"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
