"use client";
import { motion } from "framer-motion";
import { IoChevronBack } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function ProgressBar({ currentStep, totalSteps }) {
  const router = useRouter();
  const [prevProgress, setPrevProgress] = useState(0);
  const progressPercentage = (currentStep / totalSteps) * 100;

  useEffect(() => {
    setPrevProgress(progressPercentage);
  }, [progressPercentage]);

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
          <motion.div
            className="absolute top-0 left-0 h-full bg-[var(--secondary)]"
            initial={{ width: `${prevProgress}%` }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
        <span className="text-gray-200 text-sm">
          {currentStep}/{totalSteps}
        </span>
      </div>
    </div>
  );
}
