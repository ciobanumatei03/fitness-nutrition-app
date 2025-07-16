"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";
import {
  Egg,
  Sandwich,
  UtensilsCrossed,
  Cookie,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export default function CustomNutritionPlanMeals({
  groupedMeals,
  planType = "custom",
}) {
  const router = useRouter();
  const [regeneratingMeal, setRegeneratingMeal] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleRegenerateClick = (mealType, optionIndex) => {
    setSelectedMeal({ mealType, optionIndex });
    setShowFeedbackModal(true);
    setFeedback("");
    setError("");
    setSuccessMessage("");
  };

  const handleRegenerateMeal = async () => {
    if (!feedback.trim()) {
      setError("Please provide feedback to regenerate the meal");
      return;
    }

    setRegeneratingMeal(`${selectedMeal.mealType}-${selectedMeal.optionIndex}`);
    setError("");

    try {
      const response = await fetch("/api/nutrition/regenerate-meal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mealType: selectedMeal.mealType,
          optionIndex: selectedMeal.optionIndex,
          userFeedback: feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error regenerating the meal");
      }

      setSuccessMessage(data.message);
      setToastMessage(data.message || "Meal was regenerated successfully!");
      setShowToast(true);
      setShowFeedbackModal(false);
      setSelectedMeal(null);
      setFeedback("");

      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setRegeneratingMeal(null);
    }
  };

  const getMealIcon = (key) => {
    switch (key) {
      case "breakfast":
        return <Egg className="h-5 w-5" />;
      case "lunch":
        return <Sandwich className="h-5 w-5" />;
      case "dinner":
        return <UtensilsCrossed className="h-5 w-5" />;
      case "snacks":
        return <Cookie className="h-5 w-5" />;
      default:
        return <UtensilsCrossed className="h-5 w-5" />;
    }
  };

  const getMealTitle = (key) => {
    switch (key) {
      case "breakfast":
        return "Breakfast";
      case "lunch":
        return "Lunch";
      case "dinner":
        return "Dinner";
      case "snacks":
        return "Snacks";
      default:
        return key;
    }
  };

  const getMealTypeForRegeneration = (key) => {
    switch (key) {
      case "breakfast":
        return "Breakfast";
      case "lunch":
        return "Lunch";
      case "dinner":
        return "Dinner";
      case "snacks":
        return "Snack";
      default:
        return key;
    }
  };

  const getMealIconColor = (key) => {
    switch (key) {
      case "breakfast":
        return "bg-amber-100 text-amber-600";
      case "lunch":
        return "bg-emerald-100 text-emerald-600";
      case "dinner":
        return "bg-indigo-100 text-indigo-600";
      case "snacks":
        return "bg-rose-100 text-rose-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <>
      {showToast && (
        <Toast
          key={toastMessage}
          duration={5000}
          onOpenChange={(open) => setShowToast(open)}
        >
          <ToastTitle>Success</ToastTitle>
          <ToastDescription>{toastMessage}</ToastDescription>
        </Toast>
      )}

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <div className="p-6">
          {Object.entries(groupedMeals).map(
            ([key, meals]) =>
              meals.length > 0 && (
                <div key={key} className="mb-10 last:mb-0">
                  <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getMealIconColor(key)}`}>
                      {getMealIcon(key)}
                    </div>
                    {getMealTitle(key)}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {meals.map((meal, index) => {
                      const getRealOptionIndex = (mealName) => {
                        const match = mealName.match(/Option (\d+)/i);
                        return match ? parseInt(match[1]) - 1 : index;
                      };

                      const realIndex = getRealOptionIndex(meal.name);

                      return (
                        <div
                          key={meal.id}
                          className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                                {meal.name}
                              </h4>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                  {meal.calories} kcal
                                </span>
                                <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                                  {meal.protein.toFixed(2)}g protein
                                </span>
                              </div>
                            </div>

                            {planType === "custom" && (
                              <button
                                onClick={() =>
                                  handleRegenerateClick(
                                    getMealTypeForRegeneration(key),
                                    realIndex
                                  )
                                }
                                disabled={
                                  regeneratingMeal ===
                                  `${getMealTypeForRegeneration(
                                    key
                                  )}-${realIndex}`
                                }
                                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-full transition-colors disabled:opacity-50"
                                title="Regenerate this meal option"
                              >
                                {regeneratingMeal ===
                                `${getMealTypeForRegeneration(
                                  key
                                )}-${realIndex}` ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Regenerating...
                                  </>
                                ) : (
                                  <>
                                    <RefreshCw className="h-4 w-4" />
                                    Regenerate
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                            <div className="bg-white p-2 rounded-lg">
                              <span className="text-gray-500">Carbs: </span>
                              <span className="font-medium">
                                {meal.carbs.toFixed(2)}g
                              </span>
                            </div>
                            <div className="bg-white p-2 rounded-lg">
                              <span className="text-gray-500">Fats: </span>
                              <span className="font-medium">
                                {meal.fats.toFixed(2)}g
                              </span>
                            </div>
                            <div className="bg-white p-2 rounded-lg">
                              <span className="text-gray-500">Fiber: </span>
                              <span className="font-medium">
                                {meal.fiber.toFixed(2)}g
                              </span>
                            </div>
                            <div className="bg-white p-2 rounded-lg">
                              <span className="text-gray-500">Sugar: </span>
                              <span className="font-medium">
                                {meal.sugar.toFixed(2)}g
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h5 className="font-semibold text-gray-700 text-sm">
                              Ingredients:
                            </h5>
                            {meal.mealFoods.map((mealFood, foodIndex) => (
                              <div
                                key={foodIndex}
                                className="bg-white p-3 rounded-lg border border-gray-100"
                              >
                                <div className="flex justify-between items-start mb-1">
                                  <span className="font-medium text-gray-800">
                                    {mealFood.name}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    {mealFood.quantity} {mealFood.unit}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500 mb-2">
                                  {mealFood.calories} kcal •{" "}
                                  {mealFood.protein.toFixed(2)}g P •{" "}
                                  {mealFood.carbs.toFixed(2)}g C •{" "}
                                  {mealFood.fats.toFixed(2)}g F •{" "}
                                  {mealFood.fiber.toFixed(2)}g Fib •{" "}
                                  {mealFood.sugar.toFixed(2)}g Sugars
                                </div>

                                {mealFood.ingredients &&
                                  Array.isArray(mealFood.ingredients) &&
                                  mealFood.ingredients.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                      <div className="text-xs font-medium text-gray-600 mb-2">
                                        Contains:
                                      </div>
                                      <div className="space-y-1">
                                        {mealFood.ingredients.map(
                                          (ingredient, ingredientIndex) => (
                                            <div
                                              key={ingredientIndex}
                                              className="flex justify-between items-center text-xs bg-gray-50 px-2 py-1 rounded"
                                            >
                                              <span className="text-gray-700">
                                                {ingredient.name}
                                              </span>
                                              <span className="text-gray-500">
                                                {ingredient.quantity}{" "}
                                                {ingredient.unit}
                                              </span>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/60 z-[250] flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Regenerate {selectedMeal?.mealType} - Option{" "}
              {(selectedMeal?.optionIndex || 0) + 1}
            </h3>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Tell us what you don&apos;t like and what you&apos;d prefer
                instead:
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-2 border rounded-md resize-none"
                rows="4"
                placeholder="Ex: I don't like eggs, I want something vegetarian with more protein..."
              />
            </div>

            {error && (
              <div className="mb-4 p-2 bg-red-100 text-red-700 rounded flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-2 bg-green-100 text-green-700 rounded flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {successMessage}
              </div>
            )}

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowFeedbackModal(false);
                  setSelectedMeal(null);
                  setFeedback("");
                  setError("");
                  setSuccessMessage("");
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                disabled={regeneratingMeal}
              >
                Cancel
              </button>
              <button
                onClick={handleRegenerateMeal}
                disabled={regeneratingMeal || !feedback.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              >
                {regeneratingMeal ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  "Regenerate meal"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
