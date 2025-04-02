"use client";

import { IoChevronBack } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function ProgressBar({ currentStep, totalSteps }) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const progressPercentage = (currentStep / totalSteps) * 100;
    setProgress(progressPercentage);
  }, [currentStep, totalSteps]);

  return (
    <div className="fixed top-[80px] left-0 mb-0 z-5 w-full px-4 py-1">
      <div className="flex items-center h-6 w-full">
        <button
          onClick={() => router.back()}
          className="bg-gray-500 cursor-pointer"
        >
          <IoChevronBack size={24} />
        </button>
        <div className="w-full mx-4 h-1 bg-gray-600 rounded-lg relative overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-[var(--secondary)] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-gray-200 text-sm">
          {currentStep}/{totalSteps}
        </span>
      </div>
    </div>
  );
}
