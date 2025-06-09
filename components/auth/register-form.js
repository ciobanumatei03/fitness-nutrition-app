"use client";

import Input from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import NextButton from "@/components/ui/next-button";

export default function RegisterForm({ action }) {
  const router = useRouter();
  const [state, formAction] = useActionState(action, {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    errors: {},
  });

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state, router]);

  return (
    <form action={formAction} className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mt-4 md:mt-6">
        <Input
          label="First Name"
          type="text"
          name="firstName"
          value={state.firstName}
          placeholder="First Name"
          error={state.errors?.firstName}
        />
        <Input
          label="Last Name"
          type="text"
          name="lastName"
          value={state.lastName}
          placeholder="Last Name"
          error={state.errors?.lastName}
        />
      </div>

      <div className="mt-3 md:mt-4">
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={state.email}
          placeholder="Email"
          error={state.errors?.email}
        />
      </div>
      <div className="mt-3 md:mt-4">
        <Input
          label="Password"
          type="password"
          name="password"
          value={state.password}
          placeholder="Password"
          error={state.errors?.password}
        />
      </div>
      {state.errors?.general && (
        <p className="text-red-400 text-sm md:text-lg mt-2">
          {state.errors.general}
        </p>
      )}

      <div className="flex gap-3 md:gap-4 mt-4 md:mt-6">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-[var(--primary)] text-amber-50 py-2.5 md:py-3 rounded-lg text-base md:text-lg font-semibold shadow-lg hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer"
        >
          Back
        </button>
        <NextButton text="Continue" />
      </div>
    </form>
  );
}
