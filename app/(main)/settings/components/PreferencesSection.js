"use client";

import { useState, useEffect, useActionState } from "react";
import { Heart, Droplets, Save, CheckCircle } from "lucide-react";
import { updatePreferences } from "../actions";
import { SettingsCheckbox } from "@/components/ui/settings-checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DIET_PREFERENCES,
  WORKOUT_PREFERENCES,
  MEDICAL_CONDITIONS,
} from "@/lib/constants";

export default function PreferencesSection({ profile, onUpdateSuccess }) {
  const [dailyWaterGoal, setDailyWaterGoal] = useState(
    profile?.dailyWaterGoal || 2000
  );
  const [dietPreferences, setDietPreferences] = useState(
    profile?.preferences?.diet?.preferences || []
  );
  const [workoutPreferences, setWorkoutPreferences] = useState(
    profile?.preferences?.workout?.preferences || []
  );
  const [medicalConditions, setMedicalConditions] = useState(
    profile?.medicalConditions || []
  );

  const [state, formAction, isPending] = useActionState(updatePreferences, {
    success: false,
    error: null,
  });

  useEffect(() => {
    setDailyWaterGoal(profile?.dailyWaterGoal || 2000);
    setDietPreferences(profile?.preferences?.diet?.preferences || []);
    setWorkoutPreferences(profile?.preferences?.workout?.preferences || []);
    setMedicalConditions(profile?.medicalConditions || []);
  }, [profile]);

  useEffect(() => {
    if (state.success || state.error) {
      onUpdateSuccess(state);
    }
  }, [state, onUpdateSuccess]);

  const handleDietPreferenceToggle = (preference) => {
    setDietPreferences((prev) =>
      prev.includes(preference)
        ? prev.filter((p) => p !== preference)
        : [...prev, preference]
    );
  };

  const handleWorkoutPreferenceToggle = (preference) => {
    setWorkoutPreferences((prev) =>
      prev.includes(preference)
        ? prev.filter((p) => p !== preference)
        : [...prev, preference]
    );
  };

  const handleMedicalConditionToggle = (condition) => {
    setMedicalConditions((prev) => {
      const isNone = condition === "None";
      if (isNone) {
        return [condition];
      } else if (prev.includes(condition)) {
        return prev.filter((c) => c !== condition && c !== "None");
      } else {
        return [...prev.filter((c) => c !== "None"), condition];
      }
    });
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Heart className="w-6 h-6 text-pink-600" />
        <h2 className="text-2xl font-bold text-gray-900">
          Preferences & Health
        </h2>
      </div>

      <form action={formAction} className="space-y-8">
        {/* Hidden inputs for current state */}
        <input type="hidden" name="dailyWaterGoal" value={dailyWaterGoal} />
        {dietPreferences.map((preference) => (
          <input
            key={`diet-${preference}`}
            type="hidden"
            name="diet"
            value={preference}
          />
        ))}
        {workoutPreferences.map((preference) => (
          <input
            key={`workout-${preference}`}
            type="hidden"
            name="workout"
            value={preference}
          />
        ))}
        {medicalConditions.map((condition) => (
          <input
            key={`medical-${condition}`}
            type="hidden"
            name="medicalConditions"
            value={condition}
          />
        ))}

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
            {DIET_PREFERENCES.map((preference) => {
              const isSelected = dietPreferences.includes(preference);
              return (
                <label
                  key={preference}
                  htmlFor={`diet-${preference}`}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-green-500 bg-green-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={`diet-${preference}`}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleDietPreferenceToggle(preference)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {preference}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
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
            {WORKOUT_PREFERENCES.map((preference) => {
              const isSelected = workoutPreferences.includes(preference);
              return (
                <label
                  key={preference}
                  htmlFor={`workout-${preference}`}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-blue-500 bg-blue-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={`workout-${preference}`}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleWorkoutPreferenceToggle(preference)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {preference}
                  </span>
                  {isSelected && (
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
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
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {MEDICAL_CONDITIONS.map((condition) => {
              const isSelected = medicalConditions.includes(condition);
              return (
                <label
                  key={condition}
                  htmlFor={`medical-${condition}`}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-red-500 bg-red-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={`medical-${condition}`}
                    checked={isSelected}
                    onCheckedChange={() =>
                      handleMedicalConditionToggle(condition)
                    }
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {condition}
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
