"use client";

import { useFormStatus } from "react-dom";
import LoadingSpinner from "./loading-spinner";
export default function NextButton({ disabled }) {
  const { pending } = useFormStatus();
  return (
    <button
      className={`mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg cursor-pointer
        ${
          disabled || pending
            ? "opacity-50 cursor-auto"
            : "hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
        }`}
      disabled={disabled || pending}
    >
      {pending ? <LoadingSpinner /> : "Next"}
    </button>
  );
}
