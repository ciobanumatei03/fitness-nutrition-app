"use client";

import { useState, useEffect } from "react";
import { Heart, Droplets, Save, CheckCircle } from "lucide-react";
import { updatePreferences } from "../actions";
import { SettingsCheckbox } from "@/components/ui/settings-checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PreferencesSection({
  profile,
  isPending,
  handleFormSubmit,
}) {
  const [dailyWaterGoal, setDailyWaterGoal] = useState(
    profile?.dailyWaterGoal || 2000
  );
  const [dietPreferences, setDietPreferences] = useState(
    profile?.preferences?.diet || {}
  );
  const [workoutPreferences, setWorkoutPreferences] = useState(
    profile?.preferences?.workout || {}
  );
  const [medicalConditions, setMedicalConditions] = useState(
    profile?.medicalConditions || []
  );

  const medicalConditionOptions = [
    { value: "diabetes", label: "Diabetes" },
    { value: "hypertension", label: "High Blood Pressure" },
    { value: "heart_disease", label: "Heart Disease" },
    { value: "arthritis", label: "Arthritis" },
    { value: "asthma", label: "Asthma" },
    { value: "back_problems", label: "Back Problems" },
    { value: "knee_problems", label: "Knee Problems" },
    { value: "other", label: "Other" },
  ];

  // Update local state when profile changes
  useEffect(() => {
    setDailyWaterGoal(profile?.dailyWaterGoal || 2000);
    setDietPreferences(profile?.preferences?.diet || {});
    setWorkoutPreferences(profile?.preferences?.workout || {});
    setMedicalConditions(profile?.medicalConditions || []);
  }, [profile]);

  const handleDietPreferenceToggle = (prefName) => {
    setDietPreferences((prev) => ({
      ...prev,
      [prefName]: !prev[prefName],
    }));
  };

  const handleWorkoutPreferenceToggle = (prefName) => {
    setWorkoutPreferences((prev) => ({
      ...prev,
      [prefName]: !prev[prefName],
    }));
  };

  const handleMedicalConditionToggle = (conditionValue) => {
    setMedicalConditions((prev) =>
      prev.includes(conditionValue)
        ? prev.filter((c) => c !== conditionValue)
        : [...prev, conditionValue]
    );
  };

  const handleFormAction = async (formData) => {
    // Add the current state values to formData
    formData.set("dailyWaterGoal", dailyWaterGoal.toString());

    // Add diet preferences
    Object.entries(dietPreferences).forEach(([key, value]) => {
      if (value) {
        formData.set(key, "on");
      }
    });

    // Add workout preferences
    Object.entries(workoutPreferences).forEach(([key, value]) => {
      if (value) {
        formData.set(key, "on");
      }
    });

    // Add medical conditions
    medicalConditions.forEach((condition) => {
      formData.append("medicalConditions", condition);
    });

    return handleFormSubmit(updatePreferences)(formData);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Heart className="w-6 h-6 text-pink-600" />
        <h2 className="text-2xl font-bold text-gray-900">
          Preferences & Health
        </h2>
      </div>

      <form action={handleFormAction} className="space-y-8">
        {/* Water Goal */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Daily Water Goal (ml)
          </label>
          <div className="flex items-center gap-3">
            <Droplets className="w-5 h-5 text-blue-500" />
            <input
              type="number"
              name="dailyWaterGoal"
              value={dailyWaterGoal}
              onChange={(e) =>
                setDailyWaterGoal(parseInt(e.target.value) || 2000)
              }
              min="500"
              max="5000"
              step="100"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Diet Preferences */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Diet Preferences
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { name: "vegetarian", label: "Vegetarian" },
              { name: "vegan", label: "Vegan" },
              { name: "glutenFree", label: "Gluten Free" },
              { name: "dairyFree", label: "Dairy Free" },
              { name: "lowCarb", label: "Low Carb" },
              { name: "keto", label: "Ketogenic" },
            ].map((pref) => {
              const isSelected = dietPreferences[pref.name];
              return (
                <label
                  key={pref.name}
                  htmlFor={pref.name}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-emerald-500 bg-emerald-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={pref.name}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleDietPreferenceToggle(pref.name)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {pref.label}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Workout Preferences */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Workout Preferences
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { name: "homeWorkouts", label: "Home Workouts" },
              { name: "gymWorkouts", label: "Gym Workouts" },
              { name: "cardio", label: "Cardio" },
              { name: "strength", label: "Strength Training" },
              { name: "yoga", label: "Yoga" },
              { name: "pilates", label: "Pilates" },
            ].map((pref) => {
              const isSelected = workoutPreferences[pref.name];
              return (
                <label
                  key={pref.name}
                  htmlFor={pref.name}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={pref.name}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleWorkoutPreferenceToggle(pref.name)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {pref.label}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Medical Conditions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Medical Conditions
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {medicalConditionOptions.map((condition) => {
              const isSelected = medicalConditions.includes(condition.value);
              return (
                <label
                  key={condition.value}
                  htmlFor={condition.value}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-red-500 bg-red-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={condition.value}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleMedicalConditionToggle(condition.value)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {condition.label}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-red-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                  )}
                </label>
              );
            })}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
