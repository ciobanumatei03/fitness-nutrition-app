"use client";
import { useState } from "react";
import QuantityInput from "./QuantityInput";

export default function FoodDetailsView({
  selected,
  mealType,
  onBack,
  setSelectedFoods,
}) {
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState(
    selected.servingUnit || selected.unit || "g"
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!quantity || parseFloat(quantity) <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    const multiplier = parseFloat(quantity) / (selected.servingSize || 100);
    const foodData = {
      foodId: String(selected.uniqueId),
      name: selected.description || selected.name,
      brand: selected.brandOwner || selected.brand || "",
      servingSize: parseFloat(quantity),
      servingUnit: unit,
      calories: Math.round(selected.calories * multiplier * 100) / 100,
      protein: Math.round(selected.protein * multiplier * 100) / 100,
      carbs: Math.round(selected.carbs * multiplier * 100) / 100,
      fats: Math.round(selected.fats * multiplier * 100) / 100,
      fiber: Math.round((selected.fiber || 0) * multiplier * 100) / 100,
      sugar: Math.round((selected.sugar || 0) * multiplier * 100) / 100,
      isCustom: selected.isCustom || false,
    };

    setSelectedFoods((prev) => {
      console.log([...prev, foodData]);
      return [...prev, foodData];
    });

    onBack();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mb-4">
        <h3 className="font-semibold text-lg">{selected.name}</h3>
        {selected.brand && (
          <p className="text-sm text-gray-600">{selected.brand}</p>
        )}
      </div>

      <div className="p-4 bg-white rounded-lg border border-gray-100 mb-4">
        <p className="text-xs text-gray-500 mb-2">
          Per {selected.servingSize || 100}
          {selected.servingUnit || selected.unit || "g"}
        </p>
        <div className="grid grid-cols-3 text-sm gap-4">
          <div>
            <strong>{selected.calories}</strong> kcal
          </div>
          <div>
            <strong>{selected.protein}</strong>g protein
          </div>
          <div>
            <strong>{selected.carbs}</strong>g carbs
          </div>
          <div>
            <strong>{selected.fats}</strong>g fats
          </div>
          <div>
            <strong>{selected.fiber}</strong>g fiber
          </div>
          <div>
            <strong>{selected.sugar}</strong>g sugar
          </div>
        </div>
      </div>

      {selected.ingredients && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mb-4">
          <h4 className="font-medium text-sm mb-1">Ingredients</h4>
          <p className="text-sm text-gray-700">{selected.ingredients}</p>
        </div>
      )}

      {selected.fullDescription && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mb-4">
          <h4 className="font-medium text-sm mb-1">Description</h4>
          <p className="text-sm text-gray-700">{selected.fullDescription}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <QuantityInput
          quantity={quantity}
          setQuantity={setQuantity}
          unit={unit}
          setUnit={setUnit}
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-gray-100 rounded-lg text-sm"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={!quantity}
            className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm disabled:opacity-50"
          >
            Add to {mealType} ({quantity}
            {unit})
          </button>
        </div>
      </form>
    </div>
  );
}
