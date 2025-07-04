"use client";
import { useState, useEffect, useTransition } from "react";
import { logMealAction } from "@/lib/actions";
import SearchView from "./components/SearchView";
import FoodDetailsView from "./components/FoodDetailsView";
import QRScanner from "./components/QRScanner";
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
        }
      });
    }
  };

  const removeFood = (index) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    const originalPosition = document.body.style.position;
    const scrollY = window.scrollY;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalStyle;
      document.body.style.position = originalPosition;
      document.body.style.top = "";
      document.body.style.width = "";
      document.documentElement.style.overflow = "";
      window.scrollTo(0, scrollY);
    };
  }, []);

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
    <div className="fixed inset-0 z-250 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 sm:p-6 md:p-8">
      <div className="absolute inset-0" onClick={onClose} />
      <div
        className="
          relative w-full max-h-[85vh] sm:max-h-[90vh]
          max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl 
          bg-white rounded-2xl shadow-2xl 
          flex flex-col
          border border-gray-200/50
          animate-fadeIn 
          overflow-hidden
          mt-[120px] sm:mt-0 px-5 py-2
          transition-all duration-300 ease-in-out
        "
      >
        <div className="sticky top-0 bg-white z-10 px-4 sm:px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {view === "details" ? (
              <button
                type="button"
                onClick={() => setView("search")}
                className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center gap-1 transition-colors"
              >
                <span>←</span>
                <span>Back to search</span>
              </button>
            ) : view === "qr" ? (
              <button
                type="button"
                onClick={() => setView("search")}
                className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center gap-1 transition-colors"
              >
                <span>←</span>
                <span>Back to search</span>
              </button>
            ) : (
              <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                Add to <span className="capitalize ml-1">{mealType}</span>
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 min-h-0">
          {view === "search" ? (
            <div className="flex flex-col h-full">
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setView("qr")}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
                >
                  <span>📷</span>
                  Scan QR
                </button>
              </div>
              <SearchView
                query={query}
                setQuery={setQuery}
                results={results}
                isLoading={isLoading}
                dataType={dataType}
                setDataType={setDataType}
                onFoodSelect={handleFoodSelect}
                loadingId={loadingId}
                mealType={mealType}
              />

              {selectedFoods.length > 0 && (
                <div className="mt-6 border-t border-gray-100 pt-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Selected Foods ({selectedFoods.length})
                  </h3>
                  <div className="space-y-3">
                    {selectedFoods.map((food, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                      >
                        <div className="flex-1 min-w-0 mr-4">
                          <p className="font-medium text-gray-900 truncate">
                            {food.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {food.servingSize} {food.servingUnit} •{" "}
                            {food.calories} kcal
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFood(index)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <form action={handleSaveMeal} className="mt-6">
                    <button
                      type="submit"
                      disabled={isPending}
                      className="
                        w-full px-4 py-3 
                        bg-[var(--primary)] hover:bg-[var(--primary-dark)] 
                        text-white font-medium rounded-xl 
                        transition-colors
                        disabled:opacity-50 disabled:cursor-not-allowed
                        shadow-sm hover:shadow-md
                      "
                    >
                      {isPending ? "Saving..." : "Save Meal"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : view === "qr" ? (
            <QRScanner mealType={mealType} onClose={onClose} />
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
    </div>
  );
}
