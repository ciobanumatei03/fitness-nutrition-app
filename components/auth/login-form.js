"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import Input from "@/components/ui/input";
import NextButton from "@/components/ui/next-button";

export default function LoginForm({ action }) {
  const router = useRouter();

  const [state, formAction] = useActionState(action, {
    email: "",
    password: "",
    errors: {},
  });

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="space-y-4 md:space-y-6 w-full">
      <div className="space-y-3 md:space-y-4">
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
        <p className="text-red-500 text-sm md:text-lg text-center">
          {state.errors.general}
        </p>
      )}

      <div className="flex gap-3 md:gap-4">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-[var(--primary)] text-white py-2.5 md:py-3 rounded-lg text-base md:text-lg font-semibold shadow-lg hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-50"
        >
          Back
        </button>
        <NextButton text="Login" />
      </div>
    </form>
  );
}
