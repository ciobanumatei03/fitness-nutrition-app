"use client";

import { useFormStatus } from "react-dom";
import { useEffect } from "react";

function SubmitButton({ children, className }) {
  const { pending } = useFormStatus();

  // Prevent navigation when form is pending
  useEffect(() => {
    if (pending) {
      // Disable all navigation links
      const links = document.querySelectorAll('a, button[type="button"]');
      links.forEach((link) => {
        link.style.pointerEvents = "none";
        link.style.opacity = "0.5";
      });

      // Prevent back button
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        e.returnValue = "";
        return "";
      };

      window.addEventListener("beforeunload", handleBeforeUnload);

      // Cleanup function
      return () => {
        links.forEach((link) => {
          link.style.pointerEvents = "";
          link.style.opacity = "";
        });
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [pending]);

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {pending ? (
        <div className="flex items-center justify-center space-x-2">
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>Creating personalized plan...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}

export default function GeneratePlanForm({ action, children, className }) {
  const { pending } = useFormStatus();

  return (
    <>
      {/* Full-screen loading overlay */}
      {pending && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-md mx-4 text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Creating Your Personalized Plan
            </h3>
            <p className="text-gray-600 mb-4">
              This may take a few moments. Please don&apos;t close this page or
              navigate away.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div
                className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                style={{ animationDelay: "0.1s" }}
              ></div>
              <div
                className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
            </div>
          </div>
        </div>
      )}

      <form action={action}>
        <SubmitButton className={className}>{children}</SubmitButton>
      </form>
    </>
  );
}
