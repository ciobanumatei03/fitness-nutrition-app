"use client";
import { useState, useEffect, useTransition } from "react";
import { logMealAction } from "@/lib/actions";
import SearchView from "./components/SearchView";
import FoodDetailsView from "./components/FoodDetailsView";
import { useSearchParams } from "next/navigation";

export default function DiaryModal({ mealType, onClose }) {
  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState("search");
  const [loadingId, setLoadingId] = useState(null);
  const [dataType, setDataType] = useState("Foundation");
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [isPending, startTransition] = useTransition();

  console.log(date, typeof date);

  const handleSaveMeal = async (formData) => {
    if (selectedFoods.length > 0) {
      startTransition(async () => {
        formData.append("mealType", mealType);
        formData.append("foods", JSON.stringify(selectedFoods));

        const res = await logMealAction(formData, date);

        if (res.success) {
          onClose();
        } else {
          console.error("Failed to save meal:", res.error);
          alert(res.error || "Failed to save meal. Please try again.");
        }
      });
    }
  };

  const removeFood = (index) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };
  console.log(selectedFoods);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-2 sm:p-4 pt-[128px]">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bg-white w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl rounded-xl sm:rounded-2xl shadow-xl p-3 sm:p-4 md:p-6 relative border border-gray-200 animate-fadeIn max-h-[calc(100vh-32px)] sm:max-h-[calc(100vh-64px)] md:max-h-[calc(100vh-140px)] overflow-y-auto transform transition-all duration-200 ease-in-out">
        <div className="sticky top-0 bg-white z-10 pb-2 mb-2 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {view === "details" ? (
              <button
                type="button"
                onClick={() => setView("search")}
                className="text-gray-600 hover:text-gray-800 text-sm sm:text-base"
              >
                ← Back to search
              </button>
            ) : (
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                Add to <span className="capitalize ml-1">{mealType}</span>
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 text-lg sm:text-xl"
            >
              ✕
            </button>
          </div>
        </div>

        {view === "search" ? (
          <div className="flex flex-col h-full">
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
              <div className="mt-3 sm:mt-4 border-t border-gray-100 pt-3 sm:pt-4">
                <h3 className="font-medium text-gray-900 mb-2 text-sm sm:text-base">
                  Selected Foods
                </h3>
                <div className="space-y-2">
                  {selectedFoods.map((food, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg gap-2 sm:gap-0"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm sm:text-base truncate">
                          {food.name}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {food.servingSize} {food.servingUnit} •{" "}
                          {food.calories} kcal
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFood(index)}
                        className="text-red-500 hover:text-red-700 text-xs sm:text-sm font-medium self-start sm:self-center px-2 py-1 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <form action={handleSaveMeal}>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full mt-3 sm:mt-4 px-3 sm:px-4 py-2 sm:py-3 bg-[var(--primary)] text-white rounded-lg text-sm sm:text-base font-medium hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPending
                      ? "Saving..."
                      : `Save Meal (${selectedFoods.length} foods)`}
                  </button>
                </form>
              </div>
            )}
          </div>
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
