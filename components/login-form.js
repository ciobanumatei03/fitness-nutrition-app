"use client";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import Input from "./ui/input";
import { redirect } from "next/navigation";
import NextButton from "./ui/next-button";
export default function LoginForm({ action }) {
  const router = useRouter();

  const [state, formAction] = useActionState(action, {
    email: "",
    password: "",
    errors: {},
  });

  if (state.success) {
    redirect(state.redirect);
  }

  return (
    <form action={formAction} className="space-y-6 min-w-100">
      <div className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={state.email}
          placeholder="Enter your email"
        />
        <Input
          label="Password"
          type="password"
          name="password"
          value={state.password}
          placeholder="Enter your password"
        />
      </div>

      {state.errors?.general && (
        <p className="text-red-500 text-lg text-center">
          {state.errors.general}
        </p>
      )}

      <div className="flex gap-4">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-50"
        >
          Back
        </button>
        <NextButton text="Login" />
      </div>
    </form>
  );
}
