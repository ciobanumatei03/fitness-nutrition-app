"use client";

import Input from "./ui/input";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { redirect } from "next/navigation";

export default function RegisterForm({ action }) {
  const router = useRouter();
  const [state, formAction] = useActionState(action, {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    errors: {},
  });

  if (state.success) {
    redirect(state.redirect);
  }

  return (
    <form action={formAction}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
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

      <div className="mt-4">
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={state.email}
          placeholder="Email"
          error={state.errors?.email}
        />
      </div>
      <div className="mt-4">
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
        <p className="text-red-400 text-lg mt-2">{state.errors.general}</p>
      )}

      <div className="flex gap-4 mt-6">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-[var(--primary)] text-amber-50 py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer"
        >
          Back
        </button>
        <button className="flex-1 bg-[var(--primary)] text-amber-50 py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary-dark)] transition-all duration-300 disabled:bg-gray-500 cursor-pointer">
          Continue
        </button>
      </div>
    </form>
  );
}
