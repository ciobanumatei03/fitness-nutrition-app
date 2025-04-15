"use client";

import { IoChevronBack } from "react-icons/io5";
import { onBoardingSteps } from "@/lib/onboarding";
import { useRouter } from "next/navigation";

export default function BackButton({ step }) {
  const router = useRouter();
  function handleBack() {
    const previousStep = onBoardingSteps[step - 2] ?? "welcome";
    router.push(`/account/create/${previousStep}`);
  }

  return (
    <button
      onClick={handleBack}
      className="bg-gray-500 cursor-pointer hover:shadow-gray-400 hover:shadow-sm rounded-sm"
    >
      <IoChevronBack size={24} />
    </button>
  );
}
