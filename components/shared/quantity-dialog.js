"use client";
import Image from "next/image";
import BreakfastImage from "/public/icons/breakfast.png";
import LunchImage from "/public/icons/lunch.png";
import DinnerImage from "/public/icons/dinner.png";
import SnackImage from "/public/icons/snack.png";
import MealImage from "/public/icons/meal.png";

export default function QuantityDialog({
  food,
  quantity,
  setQuantity,
  onSubmit,
  onCancel,
  isLogging = false,
  mealType,
}) {
  const multiplier = quantity ? parseFloat(quantity) / food.servingSize : 0;
  const calculatedNutrition = {
    calories: Math.round(food.calories * multiplier),
    protein: Math.round(food.protein * multiplier * 10) / 10,
    carbs: Math.round(food.carbs * multiplier * 10) / 10,
    fats: Math.round(food.fats * multiplier * 10) / 10,
  };

  const getMealIcon = (mealType) => {
    switch (mealType?.toLowerCase()) {
      case "breakfast":
        return BreakfastImage;
      case "lunch":
        return LunchImage;
      case "dinner":
        return DinnerImage;
      case "snacks":
        return SnackImage;
      default:
        return MealImage;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[250] flex items-end sm:items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-md sm:max-w-lg max-h-[90vh] sm:max-h-[80vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] p-4 rounded-t-3xl">
          <div className="flex items-center gap-2 mb-1">
            <div className="relative w-6 h-6">
              <Image
                src={getMealIcon(mealType)}
                alt={mealType}
                fill
                className="object-contain"
                quality={100}
              />
            </div>
            <h3 className="text-lg font-bold text-white">Add to {mealType}</h3>
          </div>
          <p className="text-white/90 text-sm">Specify the quantity consumed</p>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-start gap-3">
              {food.imageUrl && (
                <div className="relative w-20 h-20 sm:w-24 sm:h-24">
                  <Image
                    src={food.imageUrl}
                    alt={food.name}
                    fill
                    className="object-cover rounded-lg"
                    quality={100}
                  />
                </div>
              )}
              <div className="flex-1">
                <h4 className="font-bold text-gray-900">{food.name}</h4>
                {food.brand && (
                  <p className="text-sm text-gray-600">{food.brand}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Base: {food.servingSize} {food.servingUnit} • {food.calories}{" "}
                  kcal
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="quantity"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Quantity ({food.servingUnit})
              </label>
              <input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="0.1"
                step="0.1"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none text-lg font-semibold"
                placeholder="e.g. 100"
                required
              />
            </div>

            {quantity && parseFloat(quantity) > 0 && (
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                <h5 className="font-bold text-emerald-800 mb-3 flex items-center gap-2">
                  <span>📊</span> Your portion
                </h5>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-orange-600">
                      {calculatedNutrition.calories}
                    </div>
                    <div className="text-xs text-gray-600">calories</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-red-600">
                      {calculatedNutrition.protein}g
                    </div>
                    <div className="text-xs text-gray-600">protein</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-blue-600">
                      {calculatedNutrition.carbs}g
                    </div>
                    <div className="text-xs text-gray-600">carbs</div>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-yellow-600">
                      {calculatedNutrition.fats}g
                    </div>
                    <div className="text-xs text-gray-600">fats</div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLogging || !quantity}
                className="flex-1 px-4 py-3 bg-[var(--primary)] text-white rounded-xl hover:bg-[var(--primary-dark)] transition-colors font-bold disabled:opacity-50"
              >
                {isLogging ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Adding...
                  </span>
                ) : (
                  `Add to ${mealType}`
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
