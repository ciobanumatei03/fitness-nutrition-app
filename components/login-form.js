"use client";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import Input from "./ui/input";
import { redirect } from "next/navigation";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="flex-1 bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary-dark)] transition-all duration-300 disabled:bg-gray-500 cursor-pointer"
      disabled={pending}
    >
      {pending ? "Logging in..." : "Login"}
    </button>
  );
}

export default function LoginForm({ action }) {
  const router = useRouter();
  const { pending } = useFormStatus();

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
          disabled={pending}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          value={state.password}
          placeholder="Enter your password"
          disabled={pending}
        />
      </div>

      {state.errors?.general && (
        <p className="text-red-500 text-lg text-center">
          {state.errors.general}
        </p>
      )}

      {pending && (
        <p className="text-blue-400 text-sm text-center animate-pulse duration-75">
          Logging in...
        </p>
      )}

      <div className="flex gap-4">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary)] hover:text-white transition-all duration-300 cursor-pointer disabled:opacity-50"
          disabled={pending}
        >
          Back
        </button>
        <SubmitButton />
      </div>
    </form>
  );
}
