"use client";
import { useState, useEffect } from "react";

const motivationQuotes = [
  {
    quote: "Success is the sum of small efforts, repeated day in and day out.",
    author: "Robert Collier",
  },
  {
    quote:
      "Discipline is choosing between what you want now and what you want most.",
    author: "Abraham Lincoln",
  },
  {
    quote: "It never gets easier, you just get stronger.",
    author: "Matei",
  },
  {
    quote: "Start where you are. Use what you have. Do what you can.",
    author: "Arthur Ashe",
  },
  {
    quote: "The only bad workout is the one that didn’t happen.",
    author: "Andrei",
  },
];

const focusMessages = [
  "Stay hydrated and hit your protein goal!",
  "Take a walk after meals to boost digestion.",
  "Don't skip breakfast, the most important meal of the day — fuel your morning.",
  "Limit processed sugar as much as possible.",
  "Stretch 15 minutes after your workout to stay flexible and prevent injury.",
];

const colors = [
  "bg-[#3b82f6]",
  "bg-[#06b6d4]",
  "bg-[#6366f1]",
  "bg-[#10b981]",
  "bg-[#f59e0b]",
  "bg-[#ef4444]",
  "bg-[#a855f7]",
  "bg-[#14b8a6]",
  "bg-[#9333ea]",
  "bg-[#0f172a]",
];

export default function MotivationFocusCards() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [motivationColorIndex, setMotivationColorIndex] = useState(0);
  const [focusColorIndex, setFocusColorIndex] = useState(colors.length - 1);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setQuoteIndex((prevIndex) => (prevIndex + 1) % motivationQuotes.length);
        setFocusIndex((prevIndex) => (prevIndex + 1) % focusMessages.length);
        setMotivationColorIndex((prevColorIndex) => {
          const newIndex =
            prevColorIndex === colors.length / 2 - 1 ? 0 : prevColorIndex + 1;
          return newIndex;
        });
        setFocusColorIndex((prevColorIndex) => {
          const newIndex =
            prevColorIndex === colors.length / 2 - 1
              ? colors.length - 1
              : prevColorIndex - 1;
          return newIndex;
        });
        setFade(true);
      }, 1000);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const currentMotivationQuote = motivationQuotes[quoteIndex];
  const currentFocusMessage = focusMessages[focusIndex];
  const currentMotivationColor = colors[motivationColorIndex];
  const currentFocusColor = colors[focusColorIndex];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:px-0">
      <div
        className={`transition-colors duration-1500 ease-in-out p-8 rounded-2xl shadow-lg text-white text-center ${currentFocusColor}`}
      >
        <h4 className="text-lg font-bold mb-4">
          Don&apos;t forget to follow these tips every day!
        </h4>
        <div
          className={`transition-opacity duration-1000 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="text-lg">{currentFocusMessage}</p>
        </div>
      </div>
      <div
        className={`transition-colors duration-1500 ease-in-out p-8 rounded-2xl shadow-lg text-white text-center ${currentMotivationColor}`}
      >
        <div
          className={`transition-opacity duration-1000 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="text-xl italic mb-4">
            &apos;{currentMotivationQuote.quote}&apos;
          </p>
          <p className="text-sm">– {currentMotivationQuote.author}</p>
        </div>
      </div>
    </div>
  );
}
