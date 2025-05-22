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

  const handleSubmit = async (formData) => {
    const res = await logMealAction(formData);
    if (res.success) onClose();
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
        const res = await fetch(
          `/api/usda-search?q=${encodeURIComponent(query)}&dataType=${dataType}`
        );
        const data = await res.json();
        setResults(data);
      } catch (e) {
        console.error("USDA search error:", e);
      } finally {
        setIsLoading(false);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [query, dataType]);

  const handleFoodSelect = async (food) => {
    setLoadingId(food.uniqueId);
    try {
      const res = await fetch(
        `/api/usda-details?id=${food.uniqueId}&format=${
          dataType === "Foundation" ? "abridged" : ""
        }`
      );
      const data = await res.json();
      setSelected(data);
      setView("details");
    } catch (e) {
      console.error("USDA details error:", e);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 pt-[128px]">
      <div className="absolute inset-0" onClick={onClose} />
      <form
        action={handleSubmit}
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-4 md:p-6 relative border border-gray-200 animate-fadeIn max-h-[calc(100vh-140px)] overflow-y-auto transform transition-all duration-200 ease-in-out"
      >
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

        <div className="flex flex-col h-full">
          {view === "search" ? (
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
          ) : (
            selected && (
              <FoodDetailsView
                selected={selected}
                mealType={mealType}
                onBack={() => setView("search")}
              />
            )
          )}
        </div>
      </form>
    </div>
  );
}
