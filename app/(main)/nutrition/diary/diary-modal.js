"use client";
import { useState, useEffect } from "react";
import { logMealAction } from "@/lib/actions";

export default function DiaryModal({ mealType, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("g");

  const handleSubmit = async (formData) => {
    const res = await logMealAction(formData);
    if (res.success) {
      onClose();
    }
  };

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    const delay = setTimeout(async () => {
      const res = await fetch(`/api/usda-search?q=${query}`);
      const data = await res.json();
      setResults(data);
    }, 500);

    return () => clearTimeout(delay);
  }, [query]);

  const searchFoods = async (term) => {
    setQuery(term);
    if (term.length > 2) {
      const mockResults = [
        { name: "Apple", calories: 52 },
        { name: "Chicken Breast", calories: 165 },
        { name: "Greek Yogurt", calories: 59 },
      ];
      setResults(mockResults);
    } else {
      setResults([]);
    }
  };

  const handleAdd = () => {
    console.log(
      "Selected food:",
      selected,
      "Qty:",
      quantity,
      unit,
      "to",
      mealType
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <form
        action={handleSubmit}
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 relative border border-gray-200"
      >
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Add Food to <span className="capitalize">{mealType}</span>
        </h2>

        <input
          type="text"
          placeholder="Search for food..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // Simulează rezultate
            setResults(
              e.target.value.length > 2
                ? [
                    { name: "Apple", calories: 52 },
                    { name: "Chicken Breast", calories: 165 },
                    { name: "Greek Yogurt", calories: 59 },
                  ]
                : []
            );
          }}
          className="w-full border px-4 py-2 rounded-lg mb-4"
        />

        {results.length > 0 && (
          <ul className="mb-4 max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
            {results.map((food, idx) => (
              <li
                key={idx}
                onClick={() => setSelected(food)}
                className={`cursor-pointer p-2 rounded-md transition ${
                  selected?.name === food.name
                    ? "bg-[var(--primary-light)] text-[var(--primary)] font-medium"
                    : "hover:bg-gray-100"
                }`}
              >
                {food.name} – {food.calories} kcal
              </li>
            ))}
          </ul>
        )}

        {selected && (
          <>
            <input type="hidden" name="mealType" value={mealType} />
            <input type="hidden" name="name" value={selected.name} />
            <input type="hidden" name="calories" value={selected.calories} />
            <input type="hidden" name="protein" value={selected.protein || 0} />
            <input type="hidden" name="carbs" value={selected.carbs || 0} />
            <input type="hidden" name="fats" value={selected.fats || 0} />

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-1 text-gray-700">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <input
                  name="quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full border px-3 py-2 rounded-lg"
                />
                <select
                  name="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="border px-2 py-2 rounded-lg"
                >
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                  <option value="pieces">pieces</option>
                </select>
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selected || !quantity}
            className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] transition disabled:opacity-50"
          >
            Add Food
          </button>
        </div>
      </form>
    </div>
  );
}
