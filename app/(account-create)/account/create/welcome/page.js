"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import ImageCard from "@/components/ui/ImageCard";
export default function WelcomePage() {
  return (
    <div className="relative z-10 flex flex-col items-center text-center max-w-2xl p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        <Image
          className="rounded-full"
          src="/images/logo.png"
          width={120}
          height={120}
          priority
          alt="logo"
        />
      </motion.div>

      <motion.h1
        className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-[hsl(269,85%,53%)] to-[hsl(218,97%,57%)] animate-glow"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        Welcome to FitLife
      </motion.h1>

      <motion.p
        className="text-lg font-medium text-white mt-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1 }}
      >
        Your fitness journey starts here. Personalized plans, AI-driven
        insights, and a community to keep you motivated.
      </motion.p>
      <motion.div
        className="flex justify-center gap-6 pt-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.5 }}
      >
        <ImageCard
          src={"/images/exercise.jpg"}
          alt={"workout"}
          description={"Track your progress and stay consistent"}
        />
        <ImageCard
          src={"/images/calories.jpg"}
          alt={"workout"}
          description={
            "Understand what you eat for better health and performance"
          }
        />
        <ImageCard
          src={"/images/nutrition.jpg"}
          alt={"workout"}
          description={
            "Discover balanced meals tailored for your fitness goals"
          }
        />
      </motion.div>

      <Link href="/account/create">
        <motion.div
          className="mt-8 px-8 py-4 text-xl font-semibold rounded-full bg-[var(--primary)] text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:bg-[var(--primary-dark)] hover:shadow-2xl cursor-pointer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 2 }}
        >
          Start Now
        </motion.div>
      </Link>
    </div>
  );
}
