"use client";

import { useEffect, useState } from "react";
import { Heart, Dumbbell, Apple } from "lucide-react";

export default function Loading() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const minLoadingTime = 1500;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progressValue = Math.min((elapsed / minLoadingTime) * 100, 100);

      setProgress(progressValue);

      if (progressValue >= 100) {
        clearInterval(interval);
      }
    }, 16); // ~60fps for smooth animation

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4 pt-[128px]">
      <div className="text-center space-y-8 max-w-md w-full">
        <div className="space-y-4">
          <div className="flex justify-center items-center space-x-2">
            <div className="relative">
              <Dumbbell className="w-12 h-12 text-emerald-600 animate-bounce" />
              <div className="absolute -top-1 -right-1">
                <Heart className="w-6 h-6 text-red-500 animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            FitNutrition
          </h1>
          <p className="text-gray-600 text-sm">
            Your journey to wellness starts here
          </p>
        </div>

        <div className="flex justify-center space-x-8">
          <div className="animate-bounce" style={{ animationDelay: "0s" }}>
            <Dumbbell className="w-8 h-8 text-emerald-500" />
          </div>
          <div className="animate-bounce" style={{ animationDelay: "0.2s" }}>
            <Heart className="w-8 h-8 text-red-500" />
          </div>
          <div className="animate-bounce" style={{ animationDelay: "0.4s" }}>
            <Apple className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/30 animate-pulse rounded-full"></div>
            </div>
          </div>
          <p className="text-sm text-gray-500 font-medium">
            {progress < 100
              ? `Loading your personalized experience... ${Math.round(
                  progress
                )}%`
              : "Almost ready! 🎉"}
          </p>
        </div>

        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
          <div
            className="w-3 h-3 bg-teal-500 rounded-full animate-pulse"
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div
            className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse"
            style={{ animationDelay: "0.4s" }}
          ></div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-center">
            <div className="flex space-x-1">
              <span className="text-lg font-semibold text-gray-700 animate-pulse">
                L
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.1s" }}
              >
                o
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.2s" }}
              >
                a
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.3s" }}
              >
                d
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.4s" }}
              >
                i
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.5s" }}
              >
                n
              </span>
              <span
                className="text-lg font-semibold text-gray-700 animate-pulse"
                style={{ animationDelay: "0.6s" }}
              >
                g
              </span>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-emerald-300 rounded-full animate-ping opacity-75"></div>
          <div
            className="absolute top-3/4 right-1/4 w-3 h-3 bg-teal-300 rounded-full animate-ping opacity-50"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute top-1/2 left-1/6 w-1 h-1 bg-cyan-400 rounded-full animate-ping opacity-60"
            style={{ animationDelay: "2s" }}
          ></div>
          <div
            className="absolute bottom-1/4 right-1/3 w-2 h-2 bg-green-300 rounded-full animate-ping opacity-40"
            style={{ animationDelay: "1.5s" }}
          ></div>
        </div>
      </div>
    </div>
  );
}
