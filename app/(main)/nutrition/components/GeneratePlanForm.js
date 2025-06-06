"use client";

import { useFormStatus } from "react-dom";

function SubmitButton({ children, className }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {pending ? (
        <div className="flex items-center justify-center space-x-2">
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>Generating AI Plan...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}

export default function GeneratePlanForm({ action, children, className }) {
  return (
    <form action={action}>
      <SubmitButton className={className}>{children}</SubmitButton>
    </form>
  );
}
