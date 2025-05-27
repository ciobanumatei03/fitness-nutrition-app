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
  const [unit, setUnit] = useState(selected.servingUnit);

  const handleSubmit = (e) => {
    e.preventDefault();

    const multiplier = parseFloat(quantity) / selected.servingSize;
    const foodData = {
      foodId: selected.uniqueId,
      name: selected.name,
      brand: selected.brand || "",
      servingSize: parseFloat(quantity),
      servingUnit: unit,
      calories: Math.round(selected.calories * multiplier),
      protein: Math.round(selected.protein * multiplier * 10) / 10,
      carbs: Math.round(selected.carbs * multiplier * 10) / 10,
      fats: Math.round(selected.fats * multiplier * 10) / 10,
      fiber: Math.round(selected.fiber * multiplier * 10) / 10,
      sugar: Math.round(selected.sugar * multiplier * 10) / 10,
    };

    setSelectedFoods((prev) => [...prev, foodData]);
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
          Per {selected.servingSize}
          {selected.servingUnit}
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

        <input type="hidden" name="mealType" value={mealType} />
        <input type="hidden" name="uniqueId" value={selected.uniqueId} />
        <input type="hidden" name="name" value={selected.name} />
        <input type="hidden" name="brand" value={selected.brand || ""} />
        <input type="hidden" name="calories" value={selected.calories} />
        <input type="hidden" name="protein" value={selected.protein} />
        <input type="hidden" name="carbs" value={selected.carbs} />
        <input type="hidden" name="fats" value={selected.fats} />
        <input type="hidden" name="fiber" value={selected.fiber} />
        <input type="hidden" name="sugar" value={selected.sugar} />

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
