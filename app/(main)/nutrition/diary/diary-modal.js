"use client";
import { useState, useEffect } from "react";
import { logMealAction } from "@/lib/actions";
import SearchView from "./components/SearchView";
import FoodDetailsView from "./components/FoodDetailsView";

export default function DiaryModal({ mealType, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState("search");
  const [loadingId, setLoadingId] = useState(null);
  const [dataType, setDataType] = useState("Foundation");
  const [selectedFoods, setSelectedFoods] = useState([]);

  const handleSubmit = async (formData) => {
    if (selected) {
      const foodData = {
        foodId: selected.uniqueId,
        name: selected.description,
        brand: selected.brandOwner,
        servingSize: formData.get("servingSize"),
        servingUnit: formData.get("servingUnit"),
        calories: formData.get("calories"),
        protein: formData.get("protein"),
        carbs: formData.get("carbs"),
        fats: formData.get("fats"),
      };
      setSelectedFoods([...selectedFoods, foodData]);
      setSelected(null);
      setView("search");
    } else if (selectedFoods.length > 0) {
      const res = await logMealAction({
        mealType,
        foods: selectedFoods,
      });

      if (res.success) {
        onClose();
      }
    }
  };

  const removeFood = (index) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (!query) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        let endpoint;
        if (dataType === "Custom") {
          endpoint = `/api/custom-foods-search?q=${encodeURIComponent(query)}`;
        } else {
          endpoint = `/api/usda-search?q=${encodeURIComponent(
            query
          )}&dataType=${dataType}`;
        }

        const res = await fetch(endpoint);
        const data = await res.json();
        setResults(data);
      } catch (e) {
        console.error("Search error:", e);
      } finally {
        setIsLoading(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query, dataType]);

  const handleFoodSelect = async (food) => {
    setLoadingId(food.uniqueId);
    try {
      if (dataType === "Custom") {
        setSelected(food);
      } else {
        const res = await fetch(
          `/api/usda-details?id=${food.uniqueId}&format=${
            dataType === "Foundation" ? "abridged" : ""
          }`
        );
        const data = await res.json();
        setSelected(data);
      }
      setView("details");
    } catch (e) {
      console.error("Food details error:", e);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 pt-[128px]">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-4 md:p-6 relative border border-gray-200 animate-fadeIn max-h-[calc(100vh-140px)] overflow-y-auto transform transition-all duration-200 ease-in-out">
        <div className="sticky top-0 bg-white z-10 pb-2 mb-2 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {view === "details" ? (
              <button
                type="button"
                onClick={() => setView("search")}
                className="text-gray-600 hover:text-gray-800"
              >
                ← Back to search
              </button>
            ) : (
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                Add to <span className="capitalize ml-1">{mealType}</span>
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        {view === "search" ? (
          <form action={handleSubmit} className="flex flex-col h-full">
            <SearchView
              query={query}
              setQuery={setQuery}
              results={results}
              isLoading={isLoading}
              dataType={dataType}
              setDataType={setDataType}
              onFoodSelect={handleFoodSelect}
              loadingId={loadingId}
            />

            {selectedFoods.length > 0 && (
              <div className="mt-4 border-t border-gray-100 pt-4">
                <h3 className="font-medium text-gray-900 mb-2">
                  Selected Foods
                </h3>
                <div className="space-y-2">
                  {selectedFoods.map((food, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{food.name}</p>
                        <p className="text-sm text-gray-500">
                          {food.servingSize} {food.servingUnit} •{" "}
                          {food.calories} kcal
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFood(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full mt-4 px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm hover:bg-[var(--primary-dark)] transition-colors"
                >
                  Save Meal ({selectedFoods.length} foods)
                </button>
              </div>
            )}
          </form>
        ) : (
          selected && (
            <FoodDetailsView
              setSelectedFoods={setSelectedFoods}
              selected={selected}
              mealType={mealType}
              onBack={() => setView("search")}
            />
          )
        )}
      </div>
    </div>
  );
}
