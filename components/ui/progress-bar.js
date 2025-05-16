"use client";

import BackButton from "@/components/ui/back-button";
import { useEffect, useRef } from "react";

export default function ProgressBar({ currentStep, totalSteps }) {
  const progressBarRef = useRef(null);
  const prevStepRef = useRef(currentStep);

  useEffect(() => {
    const targetProgress = (currentStep / totalSteps) * 100;

    if (prevStepRef.current !== currentStep) {
      progressBarRef.current.style.width = `${targetProgress}%`;

      prevStepRef.current = currentStep;
    }
  }, [currentStep, totalSteps]);

  return (
    <div className="fixed top-[48px] left-0 mb-0 z-5 w-full px-4 py-10">
      <div className="flex items-center h-6 w-full">
        <BackButton step={currentStep} />
        <div className="w-full mx-4 h-1 bg-gray-600 rounded-lg relative overflow-hidden">
          <div
            ref={progressBarRef}
            className="absolute top-0 left-0 h-full bg-[var(--secondary)] transition-all duration-2000 ease-in-out"
            style={{
              width: `${(currentStep / totalSteps) * 100}%`,
              transition: "width 2s ease-in-out",
            }}
          />
        </div>
        <span className="text-gray-200 text-sm">
          {currentStep}/{totalSteps}
        </span>
      </div>
    </div>
  );
}
