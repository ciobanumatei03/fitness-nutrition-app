"use client";

import { useState, useEffect } from "react";
import { Activity, Calculator, Save, CheckCircle } from "lucide-react";
import { ACTIVITY_MULTIPLIERS } from "@/lib/tdee";
import { updateActivityAndGoals } from "../actions";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SettingsCheckbox } from "@/components/ui/settings-checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ActivitySection({
  profile,
  metabolicData,
  calorieRecommendations,
  isPending,
  handleFormSubmit,
}) {
  const [selectedActivityLevel, setSelectedActivityLevel] = useState(
    profile?.activityLevel || ""
  );
  const [selectedGoals, setSelectedGoals] = useState(profile?.goals || []);

  const fitnessGoals = [
    { value: "weight_loss", label: "Weight Loss" },
    { value: "muscle_gain", label: "Muscle Gain" },
    { value: "strength", label: "Build Strength" },
    { value: "endurance", label: "Improve Endurance" },
    { value: "flexibility", label: "Increase Flexibility" },
    { value: "general_fitness", label: "General Fitness" },
  ];

  // Update local state when profile changes
  useEffect(() => {
    setSelectedActivityLevel(profile?.activityLevel || "");
    setSelectedGoals(profile?.goals || []);
  }, [profile]);

  const handleGoalToggle = (goalValue) => {
    setSelectedGoals((prev) =>
      prev.includes(goalValue)
        ? prev.filter((g) => g !== goalValue)
        : [...prev, goalValue]
    );
  };

  const handleFormAction = async (formData) => {
    // Add the current state values to formData
    formData.set("activityLevel", selectedActivityLevel);
    selectedGoals.forEach((goal) => {
      formData.append("goals", goal);
    });

    return handleFormSubmit(updateActivityAndGoals)(formData);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-6 h-6 text-orange-600" />
        <h2 className="text-2xl font-bold text-gray-900">
          Activity Level & Metabolic Data
        </h2>
      </div>

      {/* TDEE Display */}
      {metabolicData && (
        <div className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200">
          <div className="flex items-center gap-3 mb-4">
            <Calculator className="w-6 h-6 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Your Metabolic Data
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 border border-orange-200">
              <div className="text-sm text-gray-600">Age</div>
              <div className="text-2xl font-bold text-gray-900">
                {metabolicData.age} years
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-orange-200">
              <div className="text-sm text-gray-600">BMR</div>
              <div className="text-2xl font-bold text-gray-900">
                {metabolicData.bmr} cal
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-orange-200">
              <div className="text-sm text-gray-600">TDEE</div>
              <div className="text-2xl font-bold text-orange-600">
                {metabolicData.tdee} cal
              </div>
            </div>
          </div>

          {calorieRecommendations && (
            <div className="bg-white rounded-lg p-4 border border-orange-200">
              <h4 className="font-semibold text-gray-900 mb-3">
                Calorie Goals by Objective
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="text-center">
                  <div className="text-red-600 font-semibold">
                    {calorieRecommendations.cutting}
                  </div>
                  <div className="text-gray-600">Weight Loss</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-600 font-semibold">
                    {calorieRecommendations.maintenance}
                  </div>
                  <div className="text-gray-600">Maintenance</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-600 font-semibold">
                    {calorieRecommendations.recomp}
                  </div>
                  <div className="text-gray-600">Recomposition</div>
                </div>
                <div className="text-center">
                  <div className="text-green-600 font-semibold">
                    {calorieRecommendations.bulking}
                  </div>
                  <div className="text-gray-600">Muscle Gain</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <form action={handleFormAction} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Activity Level
          </label>
          <RadioGroup
            value={selectedActivityLevel}
            onValueChange={setSelectedActivityLevel}
            className="space-y-3"
          >
            {Object.entries(ACTIVITY_MULTIPLIERS).map(([key, activity]) => (
              <label
                key={key}
                htmlFor={key}
                className={cn(
                  "relative flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                  selectedActivityLevel === key
                    ? "border-orange-500 bg-orange-50 shadow-lg scale-[1.02]"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                )}
              >
                <RadioGroupItem value={key} id={key} className="mt-1" />
                <div className="flex-1 min-w-0">
                  <div className="block text-sm font-medium text-gray-900">
                    {activity.label}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {activity.description}
                  </p>
                  <p className="text-xs text-orange-600 font-medium mt-1">
                    Multiplier: {activity.value}x
                  </p>
                </div>
                {selectedActivityLevel === key && (
                  <CheckCircle className="w-5 h-5 text-orange-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                )}
              </label>
            ))}
          </RadioGroup>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Fitness Goals
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {fitnessGoals.map((goal) => {
              const isSelected = selectedGoals.includes(goal.value);
              return (
                <label
                  key={goal.value}
                  htmlFor={goal.value}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-blue-500 bg-blue-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={goal.value}
                    checked={isSelected}
                    onCheckedChange={() => handleGoalToggle(goal.value)}
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {goal.label}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
