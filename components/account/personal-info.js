"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "../ui/input";

export default function PersonalInfo() {
  const [info, setInfo] = useState({ gender: "", dob: "" });
  const router = useRouter();

  function handleChange(e) {
    setInfo({ ...info, [e.target.name]: e.target.value });
  }

  function handleNext() {
    if (!info.gender || !info.dob) {
      alert("Please select your gender and date of birth.");
      return;
    }
    router.push("/account/create/diet-preferences");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <form className="w-full max-w-lg p-15 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Tell Us More About You
        </h1>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Gender"
            type="text"
            name="gender"
            placeholder="Enter your gender"
            value={info.gender}
            onChange={handleChange}
          />
          <Input
            label="Date of Birth"
            type="date"
            name="dob"
            value={info.dob}
            onChange={handleChange}
          />
        </div>

        <button
          className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
          hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
          onClick={handleNext}
          disabled={!info.gender || !info.dob}
        >
          Next
        </button>
      </form>
    </div>
  );
}
