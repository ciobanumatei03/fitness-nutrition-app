"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, Zap, Settings } from "lucide-react";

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
        ? prev.availableEquipment.filter((eq) => eq !== equipment)
        : [...prev.availableEquipment, equipment],
    }));
  };

  const handleMuscleGroupChange = (muscleGroup) => {
    setFormData((prev) => ({
      ...prev,
      muscleGroups: prev.muscleGroups.includes(muscleGroup)
        ? prev.muscleGroups.filter((mg) => mg !== muscleGroup)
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
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Error generating workout:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Fitness Level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fitness Level
        </label>
        <select
          value={formData.fitnessLevel}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, fitnessLevel: e.target.value }))
          }
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:bg-white"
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
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Workout Duration
        </label>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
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
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${
                ((formData.workoutDuration - 15) / (120 - 15)) * 100
              }%, #e5e7eb ${
                ((formData.workoutDuration - 15) / (120 - 15)) * 100
              }%, #e5e7eb 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>15 min</span>
            <span className="text-blue-600 font-semibold bg-blue-100 px-2 py-1 rounded-full">
              {formData.workoutDuration} minutes
            </span>
            <span>120 min</span>
          </div>
        </div>
      </div>

      {/* Frequency */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Workout Frequency
        </label>
        <select
          value={formData.frequency}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, frequency: e.target.value }))
          }
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:bg-white"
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
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Available Equipment
        </label>
        <div className="grid grid-cols-2 gap-3">
          {equipmentOptions.map((equipment) => (
            <label
              key={equipment.value}
              className={`flex items-center space-x-3 cursor-pointer p-3 rounded-lg border-2 transition-all duration-200 ${
                formData.availableEquipment.includes(equipment.value)
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="checkbox"
                checked={formData.availableEquipment.includes(equipment.value)}
                onChange={() => handleEquipmentChange(equipment.value)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 transition-colors"
              />
              <span className="text-sm font-medium">{equipment.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Muscle Groups */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Target Muscle Groups
        </label>
        <div className="grid grid-cols-2 gap-3">
          {muscleGroupOptions.map((muscleGroup) => (
            <label
              key={muscleGroup.value}
              className={`flex items-center space-x-3 cursor-pointer p-3 rounded-lg border-2 transition-all duration-200 ${
                formData.muscleGroups.includes(muscleGroup.value)
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <input
                type="checkbox"
                checked={formData.muscleGroups.includes(muscleGroup.value)}
                onChange={() => handleMuscleGroupChange(muscleGroup.value)}
                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 transition-colors"
              />
              <span className="text-sm font-medium">{muscleGroup.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        type="submit"
        disabled={isGenerating}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Generating Your Plan...</span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <Zap className="w-4 h-4" />
            </div>
            <span>Generate AI Workout Plan</span>
          </>
        )}
      </button>

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start gap-3">
          <Settings className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900 mb-1">
              AI-Powered Personalization
            </p>
            <p className="text-xs text-blue-700">
              Our advanced AI will create a personalized workout plan based on
              your fitness level, available equipment, and goals.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
