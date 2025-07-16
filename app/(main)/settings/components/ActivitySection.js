"use client";

import { useState, useEffect, useActionState } from "react";
import { Activity, Calculator, Save, CheckCircle } from "lucide-react";
import { ACTIVITY_MULTIPLIERS } from "@/lib/tdee";
import { updateActivityAndGoals } from "../actions";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SettingsCheckbox } from "@/components/ui/settings-checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ACTIVITY_LEVELS, GOALS } from "@/lib/constants";

export default function ActivitySection({
  profile,
  metabolicData,
  calorieRecommendations,
  onUpdateSuccess,
}) {
  const [selectedActivityLevel, setSelectedActivityLevel] = useState(
    profile?.activityLevel || ""
  );
  const [selectedGoals, setSelectedGoals] = useState(profile?.goals || []);

  const [state, formAction, isPending] = useActionState(
    updateActivityAndGoals,
    {
      success: false,
      error: null,
    }
  );

  useEffect(() => {
    setSelectedActivityLevel(profile?.activityLevel || "");
    setSelectedGoals(profile?.goals || []);
  }, [profile]);

  useEffect(() => {
    if (state.success || state.error) {
      onUpdateSuccess(state);
    }
  }, [state, onUpdateSuccess]);

  const handleGoalToggle = (goalValue) => {
    setSelectedGoals((prev) =>
      prev.includes(goalValue)
        ? prev.filter((g) => g !== goalValue)
        : [...prev, goalValue]
    );
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-6 h-6 text-orange-600" />
        <h2 className="text-2xl font-bold text-gray-900">Activity & TDEE</h2>
      </div>

      <form action={formAction} className="space-y-8">
        {/* Hidden inputs for current state */}
        <input
          type="hidden"
          name="activityLevel"
          value={selectedActivityLevel}
        />
        {selectedGoals.map((goal) => (
          <input key={goal} type="hidden" name="goals" value={goal} />
        ))}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Activity Level
          </label>
          <RadioGroup
            value={selectedActivityLevel}
            onValueChange={setSelectedActivityLevel}
            className="space-y-3"
          >
            {ACTIVITY_LEVELS.map((level) => (
              <label
                key={level}
                className={cn(
                  "relative flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                  selectedActivityLevel === level
                    ? "border-orange-500 bg-orange-50 shadow-lg scale-[1.02]"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                )}
              >
                <RadioGroupItem
                  value={level}
                  id={level}
                  className="mt-1 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-gray-900">
                    {level}
                  </span>
                </div>
                {selectedActivityLevel === level && (
                  <CheckCircle className="w-5 h-5 text-orange-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
                )}
              </label>
            ))}
          </RadioGroup>
        </div>

        {metabolicData && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3 mb-4">
              <Calculator className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Your Metabolic Data
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">BMR</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(metabolicData.bmr)}
                </p>
                <p className="text-xs text-gray-500">calories/day</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">TDEE</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.round(metabolicData.tdee)}
                </p>
                <p className="text-xs text-gray-500">calories/day</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Activity Factor</p>
                <p className="text-2xl font-bold text-green-600">
                  {metabolicData.activityInfo?.value || "N/A"}
                </p>
                <p className="text-xs text-gray-500">multiplier</p>
              </div>
            </div>
            {calorieRecommendations && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">
                  Calorie Recommendations
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-red-600 font-medium">
                      Weight Loss:{" "}
                    </span>
                    <span>
                      {Math.round(calorieRecommendations.cutting)} cal
                    </span>
                  </div>
                  <div>
                    <span className="text-green-600 font-medium">
                      Maintenance:{" "}
                    </span>
                    <span>
                      {Math.round(calorieRecommendations.maintenance)} cal
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600 font-medium">
                      Weight Gain:{" "}
                    </span>
                    <span>
                      {Math.round(calorieRecommendations.bulking)} cal
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Fitness Goals
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {GOALS.map((goal) => {
              const isSelected = selectedGoals.includes(goal);
              return (
                <label
                  key={goal}
                  htmlFor={goal}
                  className={cn(
                    "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                    isSelected
                      ? "border-blue-500 bg-blue-50 shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  <SettingsCheckbox
                    id={goal}
                    checked={isSelected}
                    onCheckedChange={() => handleGoalToggle(goal)}
                    className="flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900 flex-1">
                    {goal}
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
