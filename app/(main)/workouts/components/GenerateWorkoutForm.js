"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";

export default function GenerateWorkoutForm({ profile }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    fitnessLevel: "beginner",
    workoutDuration: 45,
    frequency: "3x/week",
    availableEquipment: ["bodyweight"],
    muscleGroups: ["full body"],
    goals: profile.goals || [],
  });

  const router = useRouter();

  const fitnessLevels = [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
  ];

  const equipmentOptions = [
    { value: "bodyweight", label: "Bodyweight" },
    { value: "dumbbells", label: "Dumbbells" },
    { value: "barbell", label: "Barbell" },
    { value: "resistance_bands", label: "Resistance Bands" },
    { value: "kettlebell", label: "Kettlebell" },
    { value: "pull_up_bar", label: "Pull-up Bar" },
  ];

  const muscleGroupOptions = [
    { value: "full body", label: "Full Body" },
    { value: "upper body", label: "Upper Body" },
    { value: "lower body", label: "Lower Body" },
    { value: "chest", label: "Chest" },
    { value: "back", label: "Back" },
    { value: "shoulders", label: "Shoulders" },
    { value: "arms", label: "Arms" },
    { value: "legs", label: "Legs" },
    { value: "core", label: "Core" },
  ];

  const frequencyOptions = [
    { value: "daily", label: "Daily" },
    { value: "2x/week", label: "2x/week" },
    { value: "3x/week", label: "3x/week" },
    { value: "4x/week", label: "4x/week" },
    { value: "5x/week", label: "5x/week" },
  ];

  const handleEquipmentChange = (equipment) => {
    setFormData((prev) => ({
      ...prev,
      availableEquipment: prev.availableEquipment.includes(equipment)
        ? prev.availableEquipment.filter((e) => e !== equipment)
        : [...prev.availableEquipment, equipment],
    }));
  };

  const handleMuscleGroupChange = (muscleGroup) => {
    setFormData((prev) => ({
      ...prev,
      muscleGroups: prev.muscleGroups.includes(muscleGroup)
        ? prev.muscleGroups.filter((m) => m !== muscleGroup)
        : [...prev.muscleGroups, muscleGroup],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      const response = await fetch("/api/workouts/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          preferences: profile.preferences,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          router.refresh();
          router.push("/workouts");
        }
      } else {
        throw new Error("Failed to generate workout");
      }
    } catch (error) {
      console.error("Error generating workout:", error);
      alert("Failed to generate workout. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Fitness Level */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Fitness Level
        </label>
        <select
          value={formData.fitnessLevel}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, fitnessLevel: e.target.value }))
          }
          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {fitnessLevels.map((level) => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </select>
      </div>

      {/* Workout Duration */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Workout Duration (minutes)
        </label>
        <input
          type="range"
          min="15"
          max="120"
          step="15"
          value={formData.workoutDuration}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              workoutDuration: parseInt(e.target.value),
            }))
          }
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>15 min</span>
          <span className="text-white font-medium">
            {formData.workoutDuration} min
          </span>
          <span>120 min</span>
        </div>
      </div>

      {/* Frequency */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Workout Frequency
        </label>
        <select
          value={formData.frequency}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, frequency: e.target.value }))
          }
          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {frequencyOptions.map((freq) => (
            <option key={freq.value} value={freq.value}>
              {freq.label}
            </option>
          ))}
        </select>
      </div>

      {/* Available Equipment */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Available Equipment
        </label>
        <div className="grid grid-cols-2 gap-2">
          {equipmentOptions.map((equipment) => (
            <label
              key={equipment.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={formData.availableEquipment.includes(equipment.value)}
                onChange={() => handleEquipmentChange(equipment.value)}
                className="rounded border-white/20 bg-white/10 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">{equipment.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Muscle Groups */}
      <div>
        <label className="block text-sm font-medium text-white mb-2">
          Target Muscle Groups
        </label>
        <div className="grid grid-cols-2 gap-2">
          {muscleGroupOptions.map((muscleGroup) => (
            <label
              key={muscleGroup.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={formData.muscleGroups.includes(muscleGroup.value)}
                onChange={() => handleMuscleGroupChange(muscleGroup.value)}
                className="rounded border-white/20 bg-white/10 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-300">{muscleGroup.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        type="submit"
        disabled={isGenerating}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate AI Workout Plan
          </>
        )}
      </button>

      <p className="text-xs text-gray-400 text-center">
        Our AI will create a personalized workout plan based on your preferences
        and fitness level
      </p>
    </form>
  );
}
