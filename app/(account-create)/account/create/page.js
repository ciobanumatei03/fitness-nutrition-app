import { registerUser } from "@/lib/actions";
import RegisterForm from "@/components/auth/register-form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/app/auth";

export default async function AccountCreate() {
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }
  return (
    <div className="w-[90%] md:max-w-lg mx-auto p-4 md:p-8 backdrop-blur-xl rounded-3xl shadow-[0_10px_50px_rgba(8,112,184,0.1)] border border-[rgba(255,255,255,0.1)]">
      <div className="text-center mb-6 md:mb-8">
        <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Let&apos;s Get Started!
        </h1>
        <p className="text-gray-400 mt-2 md:mt-3 text-sm font-light">
          Create your account to personalize your fitness journey.
        </p>
      </div>
      <RegisterForm action={registerUser} />
      <div className="mt-4 md:mt-6 text-center">
        <p className="text-gray-400 text-xs">
          Already have an account?{" "}
          <Link
            href="/account/sign-in"
            className="text-[var(--secondary)] hover:text-[var(--secondary-dark)] transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
